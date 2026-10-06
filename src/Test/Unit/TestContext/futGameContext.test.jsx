import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { FutGameProvider } from '../../../Context/futGameContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { useUserContext, useFutGameWSocket } from '../../../Context/createContext.jsx';

// Mocks
const { mockCreateWSService } = vi.hoisted(() => ({
  mockCreateWSService: vi.fn(),
}));

vi.mock('../../../Services/WSService', () => ({
  createWSService: mockCreateWSService,
}));

const wrapper = ({ children }) => (
  <UserContextProv>
    <FutGameProvider>{children}</FutGameProvider>
  </UserContextProv>
);

describe('FutGameProvider & useFutGameWSocket', () => {
  let mockWSService;
  let eventListeners;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    eventListeners = {};

    mockWSService = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      on: vi.fn((event, callback) => {
        if (!eventListeners[event]) eventListeners[event] = [];
        eventListeners[event].push(callback);
      }),
      off: vi.fn((event, callback) => {
        if (eventListeners[event]) {
          eventListeners[event] = eventListeners[event].filter(cb => cb !== callback);
        }
      }),
      get isConnected() { return true; }
    };

    mockCreateWSService.mockReturnValue(mockWSService);
  });

  describe('Conexión y Estado Inicial', () => {
    it('inicia desconectado y sin partidoId', () => {
      const { result } = renderHook(() => useFutGameWSocket(), { wrapper });

      expect(result.current.isConnected).toBe(false);
      expect(result.current.partidoId).toBeNull();
      expect(mockWSService.connect).not.toHaveBeenCalled();
    });
  });

  describe('Manejo de Eventos WebSocket', () => {
    it('actualiza los clubes cuando llega el evento inicio_partido', async () => {
      sessionStorage.setItem('listaClubes', JSON.stringify([
        { club_id: 1, nombre: 'Club Local', avatar: 'local.png' },
        { club_id: 2, nombre: 'Club Visitante', avatar: 'visitante.png' }
      ]));

      const { result } = renderHook(() => useFutGameWSocket(), { wrapper });

      // Conectar
      let promise;
      act(() => {
        promise = result.current.conectarPartido(10);
      });

      // Disparar evento connected
      act(() => {
        if (eventListeners['connected']) {
          eventListeners['connected'].forEach(cb => cb());
        }
      });

      await act(async () => {
        await promise;
      });

      expect(result.current.partidoId).toBe(10);

      // Simular inicio de partido
      const mockPayload = {
        evento: 'inicio_partido',
        club_izquierda: { club_id: 1, nombre: 'Local', titulares: [], suplentes: [] },
        club_derecha: { club_id: 2, nombre: 'Visitante', titulares: [], suplentes: [] }
      };

      act(() => {
        if (eventListeners['inicio_partido']) {
          eventListeners['inicio_partido'].forEach(cb => cb(mockPayload));
        }
      });

      expect(result.current.clubIzq).toMatchObject({ id: 1, nombre: 'Club Local', avatar: 'local.png' });
      expect(result.current.clubDer).toMatchObject({ id: 2, nombre: 'Club Visitante', avatar: 'visitante.png' });
    });
  });

  describe('conectarPartido y desconectarPartido', () => {
    it('conecta correctamente y desconecta reseteando el estado', async () => {
      const { result } = renderHook(() => useFutGameWSocket(), { wrapper });

      let promise;
      act(() => {
        promise = result.current.conectarPartido(99);
      });

      act(() => {
        if (eventListeners['connected']) {
          eventListeners['connected'].forEach(cb => cb());
        }
      });

      await act(async () => {
        await promise;
      });

      expect(result.current.partidoId).toBe(99);
      expect(mockWSService.connect).toHaveBeenCalledWith('ws/partido/99');

      act(() => {
        result.current.desconectarPartido();
      });

      expect(result.current.partidoId).toBeNull();
      expect(result.current.clubDer).toBeUndefined();
      expect(result.current.clubIzq).toBeUndefined();
    });
  });
});
