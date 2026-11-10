import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createWSService } from '../../../Services/WSService.js';

/*
  Mock del WebSocket:
  Mock que expone las callbacks (onopen, onmessage, etc.) para dispararlas manualmente.
*/

class MockWebSocket {
  onopen = null;
  onmessage = null;
  onerror = null;
  onclose = null;

  /* 
    Guardamos la URL, ponemos el estado en CONNECTING, y se registra en `lastInstance`
    para que los tests puedan agarrarlo
  */
  constructor(url) {
    this.url = url;
    this.readyState = MockWebSocket.CONNECTING;
    this.closed = false;
    MockWebSocket.lastInstance = this;
  }

  // Simulamos que la conexión se abrió
  triggerOpen() {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.();
  }

  // Simulamos un mensaje entrante
  triggerMessage(data) {
    this.onmessage?.({ data: JSON.stringify(data) });
  }

  // Simulamos un mensaje con JSON inválido
  triggerRawMessage(raw) {
    this.onmessage?.({ data: raw });
  }

  // Simulamos cierre
  triggerClose() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.();
  }

  // Simulamos un error
  triggerError(err) {
    this.onerror?.(err);
  }

  // Simulamos el cierre intencionado
  close() {
    this.closed = true;
    this.readyState = MockWebSocket.CLOSED;
  }
}

MockWebSocket.CONNECTING = 0;
MockWebSocket.OPEN = 1;
MockWebSocket.CLOSING = 2;
MockWebSocket.CLOSED = 3;
MockWebSocket.lastInstance = null;

/*
  * Antes de cada test se hace 2 cosas:
    
    1. Se reemplaza el websocket global con el mock, o sea cuando WSService haga 
    `new WebSocket(...)` en realidad crea un MockWebSocket.
    
    2. Activa un timer falso, esto permite controlar manualmente setTimeout,
    esto se usa para la reconexión del WebSocket
*/
beforeEach(() => {
  // Inyectamos el mock antes de cada test
  global.WebSocket = MockWebSocket;
  vi.useFakeTimers();
});

/*
  ========== TEST ==========
*/

describe('createWSService - on / off', () => {
  it('registra y dispara un callback al emitir un evento', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('connected', handler);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();

    expect(handler).toHaveBeenCalledOnce();
  });

  it('no registra el mismo callback dos veces', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('connected', handler);
    ws.on('connected', handler); // duplicado
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();

    expect(handler).toHaveBeenCalledOnce();
  });

  it('elimina el callback con off', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('connected', handler);
    ws.off('connected', handler);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();

    expect(handler).not.toHaveBeenCalled();
  });

  it('off no falla si el evento nunca fue registrado', () => {
    const ws = createWSService();
    expect(() => ws.off('inexistente', vi.fn())).not.toThrow();
  });

  it('off elimina solo el callback indicado, no los demas', () => {
    const ws = createWSService();
    const handlerA = vi.fn();
    const handlerB = vi.fn();
    ws.on('connected', handlerA);
    ws.on('connected', handlerB);
    ws.off('connected', handlerA);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();

    expect(handlerA).not.toHaveBeenCalled();
    expect(handlerB).toHaveBeenCalledOnce();
  });
});

describe('createWSService - connect', () => {
  it('isConnected es true al abrir y false al cerrar', () => {
    const ws = createWSService();
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();
    expect(ws.isConnected).toBe(true);

    MockWebSocket.lastInstance.triggerClose();
    expect(ws.isConnected).toBe(false);
  });

  it('no crea una segunda conexion si ya esta abierta o conectando', () => {
    const ws = createWSService();
    ws.connect();
    const first = MockWebSocket.lastInstance;
    ws.connect(); // CONNECTING — debe ignorarse
    expect(MockWebSocket.lastInstance).toBe(first);

    first.triggerOpen();
    ws.connect(); // OPEN — debe ignorarse
    expect(MockWebSocket.lastInstance).toBe(first);
  });

  it('emite "connected" al abrir y "disconnected" al cerrar', () => {
    const ws = createWSService();
    const onConn = vi.fn();
    const onDisc = vi.fn();
    ws.on('connected', onConn);
    ws.on('disconnected', onDisc);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();
    MockWebSocket.lastInstance.triggerClose();

    expect(onConn).toHaveBeenCalledOnce();
    expect(onDisc).toHaveBeenCalledOnce();
  });

  it('construye la URL correcta para cada canal', () => {
    const casos = [
      ['ws/partidos/5', 'ws://127.0.0.1:8000/ws/partidos/5'],
      ['ws/liga/3', 'ws://127.0.0.1:8000/ws/liga/3'],
      ['ws/42', 'ws://127.0.0.1:8000/ws/42'],
    ];
    for (const [path, expected] of casos) {
      const ws = createWSService();
      ws.connect(path);
      expect(MockWebSocket.lastInstance.url).toBe(expected);
    }
  });

  it('conecta a la URL base si no se pasa path', () => {
    const ws = createWSService();
    ws.connect();
    expect(MockWebSocket.lastInstance.url).toBe('ws://127.0.0.1:8000');
  });

  it('devuelve una promesa que se resuelve con triggerOpen', async () => {
    const ws = createWSService();
    const promise = ws.connect();
    MockWebSocket.lastInstance.triggerOpen();

    await expect(promise).resolves.toBeUndefined();
  });
});

describe('createWSService - mensajes entrantes', () => {
  it('emite el evento por campo "event" pasando el objeto completo', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('gol', handler);
    ws.connect('ws/partidos/5');
    MockWebSocket.lastInstance.triggerOpen();
    const msg = { event: 'gol', anotador: 1 };
    MockWebSocket.lastInstance.triggerMessage(msg);

    expect(handler).toHaveBeenCalledWith(msg);
  });

  it('emite el evento también cuando el backend envía la clave "evento"', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('liga_iniciada', handler);
    ws.connect('ws/ligas/1');
    MockWebSocket.lastInstance.triggerOpen();
    const msg = { evento: 'liga_iniciada' };
    MockWebSocket.lastInstance.triggerMessage(msg);

    expect(handler).toHaveBeenCalledWith(msg);
  });

  it('emite "message" si el objeto no tiene campo "event"', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('message', handler);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();
    MockWebSocket.lastInstance.triggerMessage({ datos: 'sin event' });

    expect(handler).toHaveBeenCalledWith({ datos: 'sin event' });
  });

  it('emite "error" si el JSON es invalido', () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('error', handler);
    ws.connect();
    MockWebSocket.lastInstance.triggerOpen();
    MockWebSocket.lastInstance.triggerRawMessage('INVALIDO{{{{');

    expect(handler).toHaveBeenCalled();
  });

  it('emite "error" ante un error nativo del socket y rechaza la promesa', async () => {
    const ws = createWSService();
    const handler = vi.fn();
    ws.on('error', handler);

    const connectPromise = ws.connect();
    connectPromise.catch(() => {});

    const err = new Error('fallo de red');
    MockWebSocket.lastInstance.triggerError(err);

    expect(handler).toHaveBeenCalledWith(err);
    await expect(connectPromise).rejects.toThrow('fallo de red');
  });

  it('enruta correctamente multiples eventos distintos en secuencia', () => {
    const ws = createWSService();
    const onTick = vi.fn();
    const onGol = vi.fn();
    ws.on('tick', onTick);
    ws.on('gol', onGol);
    ws.connect('ws/partidos/5');
    MockWebSocket.lastInstance.triggerOpen();

    MockWebSocket.lastInstance.triggerMessage({ event: 'tick', pelota: [50, 50] });
    MockWebSocket.lastInstance.triggerMessage({ event: 'gol', anotador: 2 });

    expect(onTick).toHaveBeenCalledWith({ event: 'tick', pelota: [50, 50] });
    expect(onGol).toHaveBeenCalledWith({ event: 'gol', anotador: 2 });
  });
});

describe('createWSService - disconnect', () => {
  it('no reconecta si el cierre fue intencional', () => {
    const ws = createWSService();
    ws.connect('ws/partidos/5');
    const first = MockWebSocket.lastInstance;
    first.triggerOpen();
    ws.disconnect();
    first.triggerClose();
    vi.advanceTimersByTime(5000);

    expect(MockWebSocket.lastInstance).toBe(first);
  });

  it('reconecta automaticamente tras cierre inesperado', () => {
    const ws = createWSService();
    ws.connect('ws/partidos/5');
    const first = MockWebSocket.lastInstance;
    first.triggerOpen();
    first.triggerClose();
    vi.advanceTimersByTime(3500);

    expect(MockWebSocket.lastInstance).not.toBe(first);
  });

  it('reconecta al mismo canal (path) tras cierre inesperado', () => {
    const ws = createWSService();
    ws.connect('ws/liga/3');
    MockWebSocket.lastInstance.triggerOpen();
    MockWebSocket.lastInstance.triggerClose();
    vi.advanceTimersByTime(3500);

    expect(MockWebSocket.lastInstance.url).toBe('ws://127.0.0.1:8000/ws/liga/3');
  });

  it('no reconecta antes de que pasen los 3000ms', () => {
    const ws = createWSService();
    ws.connect('ws/partidos/5');
    const first = MockWebSocket.lastInstance;
    first.triggerOpen();
    first.triggerClose();
    vi.advanceTimersByTime(2999);

    expect(MockWebSocket.lastInstance).toBe(first);
  });

  it('disconnect marca el socket como cerrado', () => {
    const ws = createWSService();
    ws.connect('ws/partidos/5');
    MockWebSocket.lastInstance.triggerOpen();
    ws.disconnect();

    expect(MockWebSocket.lastInstance.closed).toBe(true);
  });
});
