import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { UserContextProv } from '../../../Context/userContext.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { LigaWSProv } from '../../../Context/ligaWSContext.jsx';

import { useLigaContext, useLigaWSContext } from '../../../Context/createContext.jsx';

// Mock createWSService
const { mockCreateWSService } = vi.hoisted(() => ({
  mockCreateWSService: vi.fn(),
}));

const { mockNavigate } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
    useLocation: () => ({ pathname: '/liga' }),
    useNavigate: () => mockNavigate,
}));

vi.mock('../../../Services/WSService', () => ({
  createWSService: mockCreateWSService,
}));

// Wrapper para envolver renders en contexto y ws
const wrapper = ({ children }) => (
  <UserContextProv>
      <LigaContextProv>
          <LigaWSProv>
            {children}
          </LigaWSProv>
      </LigaContextProv>
  </UserContextProv>
);

describe('LigaWSProv y useLigaWSContext', () => {
  let mockWSService;
  let eventListeners;

  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
    eventListeners = {};

    // Mock mockWSService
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

  afterEach(() => {
    sessionStorage.clear();
  });

  describe('Conexión y Estado Inicial', () => {
    it('no intenta conectar el WebSocket si ligaId no existe en el contexto', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      expect(result.current.socket).toBeDefined();
      expect(mockWSService.connect).not.toHaveBeenCalled();
      expect(mockWSService.on).not.toHaveBeenCalled();
    });

    it('conecta al WebSocket con la URL ws/ligas/{id} cuando ligaId cambia', () => {
      sessionStorage.setItem('ligaId', '123');

      renderHook(() => useLigaWSContext(), { wrapper });

      expect(mockWSService.connect).toHaveBeenCalledWith('ws/ligas/123');
      expect(mockWSService.on).toHaveBeenCalledWith('union', expect.any(Function));
    });
  });

  describe('Funcion conectarLiga', () => {
    it('actualiza el ligaId global al ejecutar conectarLiga', () => {
      const { result } = renderHook(
        () => ({
          wsContext: useLigaWSContext(),
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      expect(result.current.ligaContext.ligaId).toBeNull();

      act(() => {
        result.current.wsContext.conectarLiga('999');
      });

      expect(result.current.ligaContext.ligaId).toBe('999');
      expect(mockWSService.connect).toHaveBeenCalledWith('ws/ligas/999');
    });

    it('ignora la ejecución de conectarLiga si el id provisto es nulo o undefined', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      act(() => {
        result.current.conectarLiga(null);
      });

      expect(mockWSService.connect).not.toHaveBeenCalled();
    });
  });

  describe('Manejo de Eventos WebSocket', () => {
    it('actualiza la lista de ligaClubes en el contexto al recibir el evento "union"', () => {
      sessionStorage.setItem('ligaId', '456');

      const { result } = renderHook(
        () => ({
          wsContext: useLigaWSContext(),
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );
      act(() => {
        result.current.wsContext.conectarLiga('456');
      });

      const mockPayload = {
        nuevo_club_id: 10,
        nuevo_club_nombre: 'Hola',
        avatar: 'avatar_hola.png',
      };

      // Simula emisión del evento 'union'
      act(() => {
        if (eventListeners['union']) {
          eventListeners['union'](mockPayload);
        }
      });

      expect(result.current.ligaContext.ligaClubes).toEqual([
        {
          id: 10,
          nombre: 'Hola',
          avatar: 'avatar_hola.png',
        },
      ]);
    });

    it('redirige a /lobby/liga al recibir el evento "liga_iniciada"', () => {
      sessionStorage.setItem('ligaId', '456');

      renderHook(() => useLigaWSContext(), { wrapper });

      act(() => {
        eventListeners['liga_iniciada']({ event: 'liga_iniciada' });
      });

      expect(mockNavigate).toHaveBeenCalledWith('/lobby/liga');
    });

    it('guarda la clasificación inicial en el contexto al recibir "liga_iniciada"', () => {
      sessionStorage.setItem('ligaId', '456');

      const clasificacion = [
        { posicion: 1, club_id: 1, nombre: 'Boca', avatar: 'boca.png', puntos: 0 },
        { posicion: 2, club_id: 2, nombre: 'River', avatar: 'river.png', puntos: 0 },
      ];

      const { result } = renderHook(
        () => ({
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      act(() => {
        eventListeners['liga_iniciada']({ event: 'liga_iniciada', clasificacion });
      });

      expect(result.current.ligaContext.tablaPosiciones).toEqual(clasificacion);
    });

    it('guarda la fecha actual y aumenta fixtureVersion al recibir "inicio_fecha"', () => {
      sessionStorage.setItem('ligaId', '456');

      const { result } = renderHook(
        () => ({
          wsContext: useLigaWSContext(),
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      act(() => {
        eventListeners['inicio_fecha']({ event: 'inicio_fecha', numero_fecha: 3 });
      });

      expect(result.current.ligaContext.fechaActual).toBe(3);
      expect(result.current.wsContext.fixtureVersion).toBe(1);
    });

    it('guarda la tabla y aumenta fixtureVersion al recibir "fin_partido"', () => {
      sessionStorage.setItem('ligaId', '456');

      const clasificacion = [{ posicion: 1, club_id: 1, puntos: 3 }];
      const { result } = renderHook(
        () => ({
          wsContext: useLigaWSContext(),
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      act(() => {
        eventListeners['fin_partido']({ event: 'fin_partido', clasificacion });
      });

      expect(result.current.ligaContext.tablaPosiciones).toEqual(clasificacion);
      expect(result.current.wsContext.fixtureVersion).toBe(1);
    });

    it('guarda FINALIZADA y el campeón al recibir "liga_finalizada"', () => {
      sessionStorage.setItem('ligaId', '456');

      const { result } = renderHook(
        () => ({
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      act(() => {
        eventListeners['liga_finalizada']({
          event: 'liga_finalizada',
          estado: 'FINALIZADA',
          campeon_club_id: 1,
          campeon: { club_id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
          clasificacion: [{ posicion: 1, club_id: 1 }],
        });
      });

      expect(result.current.ligaContext.estadoLiga).toBe('FINALIZADA');
      expect(result.current.ligaContext.campeonClubId).toBe(1);
      expect(result.current.ligaContext.campeonNombre).toBe('Boca Juniors');
      expect(result.current.ligaContext.campeonAvatar).toBe('boca.png');
      expect(result.current.ligaContext.tablaPosiciones).toEqual([{ posicion: 1, club_id: 1 }]);
    });
  });

  describe('Desmontaje', () => {
    it('limpia los listeners y desconecta el WebSocket al desmontar', () => {
      sessionStorage.setItem('ligaId', '789');

      const { unmount } = renderHook(() => useLigaWSContext(), { wrapper });

      unmount();

      expect(mockWSService.disconnect).toHaveBeenCalledTimes(1);
    });
  });
});