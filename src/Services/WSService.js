const DEFAULT_HOST = 'ws://127.0.0.1:8000';

const createWSService = () => {
  // Instancia del WebSocket
  let ws = null;
  // Flag del estado de conexion
  let isConnected = false;
  // Flag para evitar reconexion cuando el cierre es intencional
  let intentionalClose = false;
  let reconnectTimer = null;
  // Mapa de Eventos (array de callbacks)
  const listeners = {};

  // Dispara todos los callbacks de un evento
  const emit = (event, data) => {
    if (listeners[event]) {
      listeners[event].forEach(callback => callback(data));
    }
  };

  // Construye la URL del WS para un canal específico
  const buildUrl = (path = '') => {
    const env = import.meta.env.VITE_WS_URI;
    const base = (env && typeof env === 'string' && env.length > 0)
      ? env.replace(/\/$/, '')
      : DEFAULT_HOST;
    return path ? `${base}/${path}` : base;
  };

  // Crea la conexion con el canal WS indicado
  const connect = (path = '') => {
    // Si ya hay una conexion abierta o en proceso de conexión, se resuelve inmediatamente
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return Promise.resolve();
    }

    const wsUrl = buildUrl(path);
    console.log('WSService: connecting to', wsUrl);

    return new Promise((resolve, reject) => {
      try {
        ws = new WebSocket(wsUrl);
      } catch (err) {
        console.error('WSService failed to create WebSocket:', err);
        emit('error', err);
        return reject(err);
      }

      ws.onopen = () => {
        isConnected = true;
        intentionalClose = false;
        console.log('WebSocket connected');
        emit('connected', null);
        resolve();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[WS Mensaje Recibido]:', data);
          // El backend envía { "event": "nombre", ...resto }
          // Se emite con el nombre del evento y se pasa el objeto completo al listener.
          // Se hace la validación de event o evento por problemas del backend que a veces envía "event" y otras "evento".
          const nombreEvento = data && (data.event ?? data.evento);
          if (nombreEvento) {
            emit(nombreEvento, data);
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
          reconnectTimer = setTimeout(() => connect(path), 3000);
        }
      };

      ws.onerror = (error) => {
        isConnected = false;
        if (intentionalClose) return;
        console.error('WebSocket error:', error);
        emit('error', error);
        reject(error);
      };
    });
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
      ws.onopen = null;
      ws.onmessage = null;
      ws.onclose = null;
      ws.onerror = null;
      intentionalClose = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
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

