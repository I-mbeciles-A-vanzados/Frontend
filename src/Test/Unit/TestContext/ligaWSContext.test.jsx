import { act, renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useLocation, useNavigate } from 'react-router-dom';

import { LigaWSProv } from '../../../Context/ligaWSContext.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { useLigaContext, useLigaWSContext } from '../../../Context/createContext.jsx';

const mockNavigate = vi.fn();

const { mockWSService, mockCreateWSService } = vi.hoisted(() => {
  const ws = {
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  };
  return {
    mockWSService: ws,
    mockCreateWSService: vi.fn(() => ws),
  };
});

vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(() => ({ pathname: '/liga/10' })),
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
  let currentWSService;
  let eventListeners;

  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    eventListeners = {};

    currentWSService = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      on: vi.fn((event, callback) => {
        eventListeners[event] = callback;
      }),
      off: vi.fn((event) => {
        delete eventListeners[event];
      }),
    };

    mockCreateWSService.mockReturnValue(currentWSService);
    vi.mocked(useLocation).mockReturnValue({ pathname: '/liga/10' });
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  describe('Conexión y Estado Inicial', () => {
    it('no intenta conectar el WebSocket si ligaId no existe en el contexto', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      expect(result.current.socket).toBeDefined();
      expect(currentWSService.connect).not.toHaveBeenCalled();
      expect(currentWSService.on).not.toHaveBeenCalled();
    });

    it('conecta al WebSocket con la URL ws/ligas/{id} cuando ligaId cambia', () => {
      sessionStorage.setItem('ligaId', '123');

      renderHook(() => useLigaWSContext(), { wrapper });

      expect(currentWSService.connect).toHaveBeenCalledWith('ws/ligas/123');
      expect(currentWSService.on).toHaveBeenCalledWith('union', expect.any(Function));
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
      expect(currentWSService.connect).toHaveBeenCalledWith('ws/ligas/999');
    });

    it('ignora la ejecución de conectarLiga si el id provisto es nulo o undefined', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      act(() => {
        result.current.conectarLiga(null);
      });

      expect(currentWSService.connect).not.toHaveBeenCalled();
    });
  });

  describe('Manejo de Eventos WebSocket', () => {
    it('actualiza la lista de ligaClubes en el contexto al recibir el evento "union"', () => {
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

    it('actualiza la lista de ligaClubes al recibir el evento "club_abandono""', () => {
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

      // Se agregan 2 clubes a la lista
      act(() => {
        if (eventListeners['union']) {
          eventListeners['union']({ nuevo_club_id: 10, nuevo_club_nombre: 'Boca', avatar: 'boca.png' });
          eventListeners['union']({ nuevo_club_id: 20, nuevo_club_nombre: 'River', avatar: 'river.png' });
        }
      });

      expect(result.current.ligaContext.ligaClubes).toHaveLength(2);

      // Se emite la salida del club con ID 10
      act(() => {
        if (eventListeners['club_abandono']) {
          eventListeners['club_abandono']({ club_abandono_id: 10 });
        }
      });

      expect(result.current.ligaContext.ligaClubes).toEqual([
        {
          id: 20,
          nombre: 'River',
          avatar: 'river.png',
        },
      ]);
    });

    it('redirige a /lobby/liga al recibir el evento "liga_iniciada"', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      act(() => {
        result.current.conectarLiga('456');
      });

      act(() => {
        if (eventListeners['liga_iniciada']) {
          eventListeners['liga_iniciada']({ event: 'liga_iniciada', liga_id: 456 });
        }
      });

      expect(mockNavigate).toHaveBeenCalledWith('/lobby/liga');
    });

    it('no redirige si "liga_iniciada" corresponde a otra liga', () => {
      const { result } = renderHook(() => useLigaWSContext(), { wrapper });

      act(() => {
        result.current.conectarLiga('456');
      });

      act(() => {
        eventListeners['liga_iniciada']({ event: 'liga_iniciada', liga_id: 999, clasificacion: [] });
      });

      expect(mockNavigate).not.toHaveBeenCalled();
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
        eventListeners['liga_iniciada']({ event: 'liga_iniciada', liga_id: 456, clasificacion });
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
      expect(result.current.ligaContext.campeon).toEqual({
        club_id: 1,
        nombre: 'Boca Juniors',
        avatar: 'boca.png',
      });
      expect(result.current.ligaContext.tablaPosiciones).toEqual([{ posicion: 1, club_id: 1 }]);
    });
  });

  it('cierra la ventana y resetea ligaId a null al recibir "liga_cancelada"', () => {
      const spyWindowClose = vi.spyOn(window, 'close').mockImplementation(() => {});
      sessionStorage.setItem('ligaId', '456');

      const { result } = renderHook(
        () => ({
          wsContext: useLigaWSContext(),
          ligaContext: useLigaContext(),
        }),
        { wrapper }
      );

      act(() => {
        if (eventListeners['liga_cancelada']) {
          eventListeners['liga_cancelada']();
        }
      });

      expect(spyWindowClose).toHaveBeenCalledTimes(1);
      expect(result.current.ligaContext.ligaId).toBeNull();

      spyWindowClose.mockRestore();
    });

  describe('Desmontaje', () => {
    it('limpia los listeners y desconecta el WebSocket al desmontar', () => {
      sessionStorage.setItem('ligaId', '123');

      const { unmount } = renderHook(() => useLigaWSContext(), { wrapper });

      unmount();

      expect(currentWSService.off).toHaveBeenCalledWith('union', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('liga_iniciada', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('inicio_fecha', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('partido_liga_iniciado', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('fin_partido', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('liga_finalizada', expect.any(Function));
      expect(currentWSService.off).toHaveBeenCalledWith('liga_cancelada', expect.any(Function));
      expect(currentWSService.disconnect).toHaveBeenCalled();
    });
  });
});