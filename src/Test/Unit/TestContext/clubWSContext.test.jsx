import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

import { FutGameWSProv } from '../../../Context/futGameWSContext.jsx';
import { FutGameContextProv } from '../../../Context/futGameContext.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { ClubWSProv } from '../../../Context/clubWSContext.jsx';

import { useUserContext, useClubWSocket, UserContext } from '../../../Context/createContext.jsx';
import HttpService from '../../../Services/HttpService';

// Mocks
const { mockCreateWSService, mockNavigate, mockLocation } = vi.hoisted(() => ({
  mockCreateWSService: vi.fn(),
  mockNavigate: vi.fn(),
  mockLocation: vi.fn(() => ({ pathname: '/' }))
}));

vi.mock('../../../Services/WSService', () => ({
  createWSService: mockCreateWSService,
}));

vi.mock('../../../Services/HttpService', () => ({
  default: {
    obtenerLigas: vi.fn(),
  },
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation(),
}));

vi.mock('../../../Context/createContext.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useFutGameWSContext: () => ({
      conectarPartido: vi.fn().mockResolvedValue(true)
    })
  };
});



// Wrapper para envolver renders en contexto y ws
const wrapper = ({ children }) => (
  <UserContextProv>
    <LigaContextProv>
      <FutGameContextProv>
        <FutGameWSProv>
          <ClubWSProv>{children}</ClubWSProv>
        </FutGameWSProv>
      </FutGameContextProv>
    </LigaContextProv>
  </UserContextProv>
);

describe('ClubWSProv: actualización de la lista de ligas', () => {
  let mockWSService;
  let eventListeners;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    mockNavigate.mockClear();
    eventListeners = {};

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
    localStorage.setItem('clubInfo', JSON.stringify({ id: 16, nombre: 'Belgrano' }));
    localStorage.setItem('token', 'token');
  });

  it.each(['nueva_liga', 'liga_iniciada', 'liga_finalizada'])(
    'vuelve a pedir la lista de ligas al recibir "%s"',
    async (evento) => {
      const ligasActualizadas = [{ liga_id: 1, nombre_liga: 'Liga Nueva', estado: 'ABIERTA' }];
      HttpService.obtenerLigas.mockResolvedValue(ligasActualizadas);

      const { result } = renderHook(() => useUserContext(), { wrapper });

      await act(async () => {
        eventListeners[evento]({ event: evento });
      });

      await waitFor(() => {
        expect(result.current.listaLigas).toEqual(ligasActualizadas);
      });
      expect(HttpService.obtenerLigas).toHaveBeenCalledWith(16, 'token');
    }
  );

  it('no rompe la lista si falla la petición de ligas', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.obtenerLigas.mockRejectedValue(new Error('Error de red'));

    const { result } = renderHook(() => useUserContext(), { wrapper });
    const listaAntes = result.current.listaLigas;

    await act(async () => {
      eventListeners['nueva_liga']({ event: 'nueva_liga' });
    });

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error al actualizar la lista de ligas',
        expect.any(Error)
      );
    });
    expect(result.current.listaLigas).toEqual(listaAntes);

    consoleSpy.mockRestore();
  });

  it('quita los listeners de liga al desmontar', () => {
    const { unmount } = renderHook(() => useUserContext(), { wrapper });

    unmount();

    expect(mockWSService.off).toHaveBeenCalledWith('nueva_liga', expect.any(Function));
    expect(mockWSService.off).toHaveBeenCalledWith('liga_iniciada', expect.any(Function));
    expect(mockWSService.off).toHaveBeenCalledWith('liga_finalizada', expect.any(Function));
  });
});

describe('ClubWSProv & useClubWSocket', () => {
  let mockWSService;
  let eventListeners;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    mockNavigate.mockClear();
    mockLocation.mockClear();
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
      renderHook(() => useClubWSocket(), { wrapper });

      expect(mockWSService.connect).not.toHaveBeenCalled();
    });

    it('conecta al WebSocket con la URL ws/{id} cuando existe clubInfo en localStorage', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      renderHook(() => useClubWSocket(), { wrapper });

      expect(mockWSService.connect).toHaveBeenCalledWith('ws/16');
    });

    it('conecta al WebSocket del club al navegar de /liga/:id a /lobby/liga', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));
      mockLocation.mockReturnValue({ pathname: '/liga/1' });

      const { rerender } = renderHook(() => useClubWSocket(), { wrapper });

      // En la pantalla de la liga sin iniciar no se abre el canal del club
      expect(mockWSService.connect).not.toHaveBeenCalled();

      mockLocation.mockReturnValue({ pathname: '/lobby/liga' });
      rerender();

      expect(mockWSService.connect).toHaveBeenCalledWith('ws/16');
      mockLocation.mockReturnValue({ pathname: '/' });
    });
  });

  describe('Manejo de Eventos WebSocket', () => {
    it('actualiza la listaClubes global en UserContext al recibir el evento "nuevo_club"', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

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

      expect(result.current.userContext.listaClubes).toEqual([
        {
          club_id: 30,
          nombre: 'Club Amistoso',
          avatar: '/src/Images/Shields/escudo1.png',
          puntos: 0,
          posicion: 0,
          goles_a_favor: 0,
          goles_en_contra: 0,
          diferencia_de_goles: 0
        },
      ]);
    });

    it('elimina la invitación de listaClubesInvitados al recibir evento amistoso.rechazado', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));
      

      const mockInvitaciones = [
        { amistoso_id: 100 }, 
        { amistoso_id: 200 }
      ];
      sessionStorage.setItem('listaClubesInvitados', JSON.stringify(mockInvitaciones));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      const mockPayload = { amistoso: { amistoso_id: 100 } };

      act(() => {
        if (eventListeners['amistoso.rechazado']) {
          eventListeners['amistoso.rechazado'](mockPayload);
        }
      });

      expect(result.current.userContext.listaClubesInvitados).toEqual([
        { amistoso_id: 200 }
      ]);
    });

    it('añade una invitación a listaInvitacionesRecibidas al recibir evento amistoso.invitacion_creada', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));
      sessionStorage.setItem('listaClubes', JSON.stringify([{ club_id: 5, nombre: 'Rival FC', avatar: 'avatar.png' }]));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      const mockPayload = { amistoso: { amistoso_id: 300, club_creador_id: 5, estado: 'pendiente' } };

      act(() => {
        if (eventListeners['amistoso.invitacion_creada']) {
          eventListeners['amistoso.invitacion_creada'](mockPayload);
        }
      });

      expect(result.current.userContext.listaInvitacionesRecibidas).toEqual([{
        partido_id: 300,
        club_creador_id: 5,
        club_creador_nombre: 'Rival FC',
        club_creador_avatar: 'avatar.png',
        estado: 'pendiente'
      }]);
    });

    it('elimina la invitación y redirige a /partido al recibir evento amistoso.aceptado', async () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));
      const mockInvitaciones = [{ amistoso_id: 100 }, { amistoso_id: 200 }];
      sessionStorage.setItem('listaClubesInvitados', JSON.stringify(mockInvitaciones));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      const mockPayload = { amistoso: { amistoso_id: 200 } };

      act(() => {
        if (eventListeners['amistoso.aceptado']) {
          eventListeners['amistoso.aceptado'](mockPayload);
        }
      });

      await waitFor(() => {
        expect(result.current.userContext.listaClubesInvitados).toEqual([{ amistoso_id: 100 }]);
        expect(mockNavigate).toHaveBeenCalledWith('/partido/200');
      });
    });

    it('redirige en la misma pestaña al recibir partido_liga_iniciado en el lobby de la liga', async () => {
      localStorage.setItem('clubInfo', JSON.stringify({ id: 16 }));
      mockLocation.mockReturnValue({ pathname: '/lobby/liga' });

      renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      await act(async () => {
        await eventListeners['partido_liga_iniciado']({
          partido_id: 77,
          club_creador: { club_id: 16 },
          club_invitado: { club_id: 99 },
        });
      });

      expect(mockNavigate).toHaveBeenCalledWith('/partido/77');
      mockLocation.mockReturnValue({ pathname: '/' });
    });

    it('no vuelve a redirigir al partido si el usuario salió de él a propósito', async () => {
      localStorage.setItem('clubInfo', JSON.stringify({ id: 16 }));
      sessionStorage.setItem('partidoLigaSalido', '77');
      mockLocation.mockReturnValue({ pathname: '/lobby/liga' });

      renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      await act(async () => {
        await eventListeners['partido_liga_iniciado']({
          partido_id: 77,
          club_creador: { club_id: 16 },
          club_invitado: { club_id: 99 },
        });
      });

      expect(mockNavigate).not.toHaveBeenCalled();
      sessionStorage.removeItem('partidoLigaSalido');
      mockLocation.mockReturnValue({ pathname: '/' });
    });

    it('no redirige desde /home aunque el club participe en partido_liga_iniciado', async () => {
      localStorage.setItem('clubInfo', JSON.stringify({ id: 16 }));
      mockLocation.mockReturnValue({ pathname: '/home' });

      renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      await act(async () => {
        await eventListeners['partido_liga_iniciado']({
          partido_id: 77,
          club_creador: { club_id: 16 },
          club_invitado: { club_id: 99 },
        });
      });

      expect(mockNavigate).not.toHaveBeenCalled();
      mockLocation.mockReturnValue({ pathname: '/' });
    });
  });

  describe('Ciclo de vida y Desmontaje', () => {
    it('limpia los listeners y ejecuta disconnect al desmontar el componente', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { unmount } = renderHook(() => useClubWSocket(), { wrapper });

      unmount();

      expect(mockWSService.disconnect).toHaveBeenCalled();
    });

    it('no rompe si setListaClubesInvitados no está definido al recibir "amistoso_rechazado"', () => {
      const mockClub = { id: 16 };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const WrapperCustom = ({ children }) => {
        const mockContextValue = {
          listaClubesInvitados: [],
          setListaClubesInvitados: undefined,
          listaClubes: [],
          setListaClubes: vi.fn(),
        };
        return <UserContext.Provider value={mockContextValue}>{children}</UserContext.Provider>
      };

      renderHook(() => useClubWSocket(), { wrapper: WrapperCustom });

      act(() => {
        if (eventListeners['amistoso_rechazado']) {
          eventListeners['amistoso_rechazado']({ amistoso_id: 100 });
        }
      });
      // No debe tirar error
    });

    it('ignora el evento "nuevo_club" si no trae datos', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      act(() => {
        if (eventListeners['nuevo_club']) {
          eventListeners['nuevo_club']({}); // datos es undefined
        }
      });

      expect(result.current.userContext.listaClubes).toEqual([]);
    });

    it('maneja el caso de prev falsy al recibir "nuevo_club"', () => {
      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      const { result } = renderHook(
        () => ({
          socket: useClubWSocket(),
          userContext: useUserContext(),
        }),
        { wrapper }
      );

      // forzamos lista a null
      act(() => {
        result.current.userContext.setListaClubes(null);
      });

      act(() => {
        if (eventListeners['nuevo_club']) {
          eventListeners['nuevo_club']({ datos: { id: 99, nombre_club: 'X', avatar: 'Y' } });
        }
      });

      expect(result.current.userContext.listaClubes).toEqual([{ 
        club_id: 99,
        nombre: 'X',
        avatar: 'Y',
        puntos: 0,
        posicion: 0,
        goles_a_favor: 0,
        goles_en_contra: 0,
        diferencia_de_goles: 0
      }]);
    });
  });

  describe('Validación de Ruta (location.pathname)', () => {
    it('no conecta al WebSocket si la ruta comienza con /liga', () => {
      // Simulamos que el usuario está dentro de una ruta de liga
      mockLocation.mockReturnValue({ pathname: '/liga/123' });

      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      renderHook(() => useClubWSocket(), { wrapper });

      expect(mockWSService.connect).not.toHaveBeenCalled();
    });

    it('conecta al WebSocket si la ruta NO comienza con /liga', () => {
      // Ruta habitual fuera de liga
      mockLocation.mockReturnValue({ pathname: '/home' });

      const mockClub = { id: 16, nombre: 'Belgrano' };
      localStorage.setItem('clubInfo', JSON.stringify(mockClub));

      renderHook(() => useClubWSocket(), { wrapper });

      expect(mockWSService.connect).toHaveBeenCalledWith('ws/16');
    });
  });
});
