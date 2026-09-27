const DEFAULT_HOST = 'ws://127.0.0.1:8000';

const createWSService = () => {
  // Instancia del WebSocket
  let ws = null;
  // Flag del estado de conexion
  let isConnected = false;
  // Flag para evitar reconexion cuando el cierre es intencional
  let intentionalClose = false;
  // Mapa de Eventos (array de callbacks)
  const listeners = {};

  // Dispara todos los callbacks de un evento
  const emit = (event, data) => {
    if (listeners[event]) {
      listeners[event].forEach(callback => callback(data));
    }
  };

  // Construye la URL base del WS
  const buildUrl = () => {
    const env = import.meta.env.VITE_WS_URI;
    if (env && typeof env === 'string' && env.length > 0) {
      return env.replace(/\/$/, '');
    }
    return DEFAULT_HOST;
  };

  // Crea la conexion con el WS
  const connect = () => {
    // Si ya hay una conexion abierta o en proceso, ignorar
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const wsUrl = buildUrl();
    console.log('WSService: connecting to', wsUrl);

    try {
      ws = new WebSocket(wsUrl);
    } catch (err) {
      console.error('WSService failed to create WebSocket:', err);
      emit('error', err);
      return;
    }

    ws.onopen = () => {
      isConnected = true;
      intentionalClose = false;
      console.log('WebSocket connected');
      emit('connected', null);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data)) {
          emit('message', data);
        } else if (data && data.type) {
          emit(data.type, data.payload);
        } else {
          emit('message', data);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
        emit('error', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      isConnected = false;
      emit('disconnected', null);
      ws = null;
      // Reconectar automaticamente solo si el cierre no fue intencional
      if (!intentionalClose) {
        setTimeout(() => connect(), 3000);
      }
    };

    ws.onerror = (error) => {
      isConnected = false;
      console.error('WebSocket error:', error);
      emit('error', error);
    };
  };

  // Se suscribe un callback a un tipo de evento
  const on = (event, callback) => {
    if (!listeners[event]) {
      listeners[event] = [];
    }
    if (!listeners[event].includes(callback)) {
      listeners[event].push(callback);
    }
  };

  // Se desuscribe un callback de un tipo de evento
  const off = (event, callback) => {
    if (listeners[event]) {
      listeners[event] = listeners[event].filter(cb => cb !== callback);
    }
  };

  // Desconecta del WebSocket de forma intencional (no reconecta).
  // Codigo 1000 = cierre limpio segun el estandar WebSocket.
  const disconnect = () => {
    if (ws) {
      intentionalClose = true;
      try {
        ws.close(1000, 'manual-disconnect');
      } catch { /* noop */ }
    }
  };

  return {
    // Getter para que siempre refleje el estado real
    get isConnected() { return isConnected; },
    connect,
    on,
    off,
    disconnect
  };
};

export {
  createWSService
};
