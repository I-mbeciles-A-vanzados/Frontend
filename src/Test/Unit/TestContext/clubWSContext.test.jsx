import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { ClubWSProv, useClubSocket } from '../../../Context/clubWSContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { useUserContext } from '../../../Context/createContext.jsx';

// Un solo mock aislado para interceptar la conexión de red WebSocket
const { mockCreateWSService } = vi.hoisted(() => ({
  mockCreateWSService: vi.fn(),
}));

vi.mock('../../../Services/WSService', () => ({
  createWSService: mockCreateWSService,
}));

// Wrapper anidado real: UserContextProv provee el usuario, ClubWSProv provee el socket
const wrapper = ({ children }) => (
  <UserContextProv>
    <ClubWSProv>{children}</ClubWSProv>
  </UserContextProv>
);

describe('ClubWSProv & useClubSocket', () => {
  let mockWSService;
  let eventListeners;

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    eventListeners = {};

    // Mock funcional limpio del servicio WS
    mockWSService = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      on: vi.fn((event, callback) => {
        eventListeners[event] = callback;
      }),
      off: vi.fn((event) => {
        delete eventListeners[event];
      }),
    };

    mockCreateWSService.mockReturnValue(mockWSService);
  });

  describe('Conexión y Estado Inicial', () => {
    it('no intenta conectar el WebSocket si localStorage no tiene clubInfo', () => {
      const { result } = renderHook(() => useClubSocket(), { wrapper });

      expect(result.current.isConnected).toBe(false);
      expect(mockWSService.connect).not.toHaveBeenCalled();
    });

    it('conecta al WebSocket con la URL ws/{id} cuando existe clubInfo en localStorage', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      renderHook(() => useClubSocket(), { wrapper });

      expect(mockWSService.connect).toHaveBeenCalledWith('ws/16');
      expect(mockWSService.on).toHaveBeenCalledWith('connected', expect.any(Function));
      expect(mockWSService.on).toHaveBeenCalledWith('disconnected', expect.any(Function));
    });
  });

  describe('Manejo de Eventos WebSocket', () => {
    it('actualiza isConnected a true cuando se emite el evento "connected"', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { result } = renderHook(() => useClubSocket(), { wrapper });

      // Simular que el backend WebSocket respondió la conexión
      act(() => {
        if (eventListeners['connected']) {
          eventListeners['connected']();
        }
      });

      expect(result.current.isConnected).toBe(true);
    });

    it('actualiza isConnected a false cuando se emite el evento "disconnected"', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { result } = renderHook(() => useClubSocket(), { wrapper });

      // Conectar
      act(() => {
        if (eventListeners['connected']) eventListeners['connected']();
      });
      expect(result.current.isConnected).toBe(true);

      // Desconectar
      act(() => {
        if (eventListeners['disconnected']) eventListeners['disconnected']();
      });
      expect(result.current.isConnected).toBe(false);
    });

    it('actualiza la listaClubes global en UserContext al recibir el evento "nuevo_club"', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      // Renderizamos un hook compuesto para consultar la listaClubes desde el mismo wrapper
      const { result } = renderHook(
        () => ({
          socket: useClubSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      // Estado inicial de la lista
      expect(result.current.userContext.listaClubes).toEqual([]);

      // Simular evento "nuevo_club" enviado por el servidor WebSocket
      const mockPayload = {
        tipo: 'nuevo_club',
        datos: {
          id: 30,
          nombre_club: 'Club Amistoso',
          avatar: '/src/Images/Shields/escudo1.png',
        },
      };

      act(() => {
        if (eventListeners['nuevo_club']) {
          eventListeners['nuevo_club'](mockPayload);
        }
      });

      // Verificamos que se haya formateado e insertado al inicio
      expect(result.current.userContext.listaClubes).toEqual([
        {
          id: 30,
          nombre: 'Club Amistoso',
          logo: '/src/Images/Shields/escudo1.png',
        },
      ]);
    });
  });

  describe('Ciclo de vida y Desmontaje', () => {
    it('limpia los listeners y ejecuta disconnect al desmontar el componente', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { unmount } = renderHook(() => useClubSocket(), { wrapper });

      unmount();

      expect(mockWSService.off).toHaveBeenCalledWith('connected', expect.any(Function));
      expect(mockWSService.off).toHaveBeenCalledWith('disconnected', expect.any(Function));
      expect(mockWSService.disconnect).toHaveBeenCalled();
    });
  });
});