import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import LeagueLobbyStartedContainer from '../../../Containers/Leagues/LeagueLobbyStartedContainer';
import HttpService from '../../../Services/HttpService';

const mockSetLigaClubes = vi.fn();
const mockSetTablaPosiciones = vi.fn();
const mockSetFechaActual = vi.fn();
const mockSetEstadoLiga = vi.fn();
const mockSetCampeonClubId = vi.fn();
const mockSetCampeonNombre = vi.fn();
const mockSetCampeonAvatar = vi.fn();
const { mockSocketListeners, mockLigaState, mockNavigate } = vi.hoisted(() => ({
  mockSocketListeners: {},
  mockLigaState: { estadoLiga: null, campeonNombre: null, campeonAvatar: null },
  mockNavigate: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('../../../Context/createContext', () => ({
  useLigaContext: () => ({
    ...mockLigaState,
    ligaId: '123',
    ligaClubes: [
      { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
      { id: 2, nombre: 'River Plate', avatar: 'river.png' },
    ],
    setLigaClubes: mockSetLigaClubes,
    tablaPosiciones: [
      { posicion: 1, club_id: 1, nombre: 'Boca Juniors', avatar: 'boca.png', partidos_jugados: 0, victorias: 0, empates: 0, derrotas: 0, goles_a_favor: 0, goles_en_contra: 0, diferencia_gol: 0, puntos: 0 },
      { posicion: 2, club_id: 2, nombre: 'River Plate', avatar: 'river.png', partidos_jugados: 0, victorias: 0, empates: 0, derrotas: 0, goles_a_favor: 0, goles_en_contra: 0, diferencia_gol: 0, puntos: 0 },
    ],
    setTablaPosiciones: mockSetTablaPosiciones,
    setFechaActual: mockSetFechaActual,
    setEstadoLiga: mockSetEstadoLiga,
    setCampeonClubId: mockSetCampeonClubId,
    setCampeonNombre: mockSetCampeonNombre,
    setCampeonAvatar: mockSetCampeonAvatar,
  }),
  useLigaWSContext: () => ({
    socket: {
      on: (evento, callback) => { mockSocketListeners[evento] = callback; },
      off: (evento) => { delete mockSocketListeners[evento]; },
    },
  }),
}));

vi.mock('../../../Services/HttpService', () => ({
  default: {
    obtenerClubesLiga: vi.fn(),
    obtenerFixture: vi.fn(),
    obtenerLigas: vi.fn(),
  },
}));

const fixtureConPartidos = {
  liga_id: 123,
  fechas: [
    {
      numero_fecha: 1,
      partidos: [
        { partido_id: 10, club_creador_id: 1, club_invitado_id: 2, estado: 'PENDIENTE' },
      ],
    },
  ],
};

describe('LeagueLobbyStartedContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    HttpService.obtenerClubesLiga.mockResolvedValue({
      clubes_liga: [{ id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' }],
    });
    HttpService.obtenerFixture.mockResolvedValue(fixtureConPartidos);
    HttpService.obtenerLigas.mockResolvedValue([
      { liga_id: 123, nombre_liga: 'Liga Test' },
      { liga_id: 999, nombre_liga: 'Otra liga' },
    ]);
    localStorage.setItem('token', 'token');
  });

  it('muestra el título de liga iniciada', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByRole('heading', { level: 1, name: 'Liga iniciada' })).toBeInTheDocument();
  });

  it('muestra el nombre de la liga cuando lo obtiene del listado de ligas', async () => {
    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Liga Test' })).toBeInTheDocument();
    expect(HttpService.obtenerLigas).toHaveBeenCalledWith('token');
  });

  it('muestra el título genérico mientras no tiene el nombre de la liga', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByRole('heading', { level: 1, name: 'Liga iniciada' })).toBeInTheDocument();
  });

  it('muestra los clubes de la liga del contexto', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.getByText('River Plate')).toBeInTheDocument();
  });

  it('carga los clubes de la liga con el token y el ligaId, y los guarda en el contexto', async () => {
    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(HttpService.obtenerClubesLiga).toHaveBeenCalledWith('token', '123');
    });
    await waitFor(() => {
      expect(mockSetLigaClubes).toHaveBeenCalledWith([
        { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
      ]);
    });
  });

  it('pide el fixture una sola vez con el ligaId y el token al montarse', async () => {
    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(HttpService.obtenerFixture).toHaveBeenCalledWith('123', 'token');
    });
    expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(1);
  });

  it('muestra el fixture cuando llega desde el backend', async () => {
    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByText('Fecha 1')).toBeInTheDocument();
    expect(screen.getByText('PENDIENTE')).toBeInTheDocument();
  });

  it('muestra el mensaje de problemas si el fixture llega vacío y no vuelve a pedirlo', async () => {
    HttpService.obtenerFixture.mockResolvedValue({ liga_id: 123, fechas: [] });

    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByText('Problemas para generar los partidos')).toBeInTheDocument();
    expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(1);
  });

  it('no se rompe si falla la carga del fixture y deja los clubes visibles', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.obtenerFixture.mockRejectedValue(new Error('Error de red'));

    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error al cargar el fixture de la liga',
        expect.any(Error)
      );
    });
    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.queryByText('Fecha 1')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  describe('liga finalizada', () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      window.close = vi.fn();
      mockNavigate.mockClear();
    });

    afterEach(() => {
      vi.useRealTimers();
      mockLigaState.estadoLiga = null;
      mockLigaState.campeonNombre = null;
      mockLigaState.campeonAvatar = null;
    });

    it('no muestra el pop up mientras la liga está iniciada', () => {
      mockLigaState.estadoLiga = 'INICIADA';

      render(<LeagueLobbyStartedContainer />);

      expect(screen.queryByText('Liga Finalizada')).not.toBeInTheDocument();
    });

    it('muestra el pop up con el nombre y el avatar del campeón', () => {
      mockLigaState.estadoLiga = 'FINALIZADA';
      mockLigaState.campeonNombre = 'River Plate';
      mockLigaState.campeonAvatar = 'river.png';

      const { container } = render(<LeagueLobbyStartedContainer />);

      expect(screen.getByText('Liga Finalizada')).toBeInTheDocument();
      expect(screen.getByText('Campeón: River Plate')).toBeInTheDocument();
      expect(container.querySelector('.liga-finalizada-avatar')).toHaveAttribute('src', 'river.png');
    });

    it('el botón Volver cierra la pestaña', () => {
      mockLigaState.estadoLiga = 'FINALIZADA';
      mockLigaState.campeonNombre = 'River Plate';

      render(<LeagueLobbyStartedContainer />);
      screen.getByRole('button', { name: 'Volver' }).click();

      expect(window.close).toHaveBeenCalledTimes(1);
    });

    it('si la pestaña no se puede cerrar, el botón Volver navega al home', async () => {
      mockLigaState.estadoLiga = 'FINALIZADA';
      mockLigaState.campeonNombre = 'River Plate';

      render(<LeagueLobbyStartedContainer />);
      screen.getByRole('button', { name: 'Volver' }).click();

      await act(async () => {
        vi.advanceTimersByTime(150);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/home');
    });
  });

  describe('eventos WebSocket', () => {
    it('vuelve a pedir el fixture y guarda la fecha al recibir inicio_fecha', async () => {
      render(<LeagueLobbyStartedContainer />);
      await screen.findByText('PENDIENTE');

      HttpService.obtenerFixture.mockResolvedValue({
        liga_id: 123,
        fechas: [{ numero_fecha: 1, partidos: [{ ...fixtureConPartidos.fechas[0].partidos[0], estado: 'JUGANDO' }] }],
      });

      await act(async () => {
        mockSocketListeners['inicio_fecha']({
          event: 'inicio_fecha',
          numero_fecha: 1,
          partidos: [{ partido_id: 10 }],
        });
      });

      expect(await screen.findByText('JUGANDO')).toBeInTheDocument();
      expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(2);
      expect(mockSetFechaActual).toHaveBeenCalledWith(1);
    });

    it('guarda la tabla y vuelve a pedir el fixture al recibir fin_partido', async () => {
      render(<LeagueLobbyStartedContainer />);
      await screen.findByText('PENDIENTE');

      const clasificacion = [{ posicion: 1, club_id: 1, puntos: 3 }];
      HttpService.obtenerFixture.mockResolvedValue({
        liga_id: 123,
        fechas: [{
          numero_fecha: 1,
          partidos: [{
            ...fixtureConPartidos.fechas[0].partidos[0],
            estado: 'FINALIZADO',
            goles_club_creador: 2,
            goles_club_invitado: 1,
          }],
        }],
      });

      await act(async () => {
        mockSocketListeners['fin_partido']({
          event: 'fin_partido',
          partido_id: 10,
          resultado: { goles_club_creador: 2, goles_club_invitado: 1 },
          clasificacion,
        });
      });

      expect(await screen.findByText('2 - 1')).toBeInTheDocument();
      expect(mockSetTablaPosiciones).toHaveBeenCalledWith(clasificacion);
      expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(2);
    });

    it('guarda FINALIZADA y el campeón al recibir liga_finalizada', () => {
      render(<LeagueLobbyStartedContainer />);

      act(() => {
        mockSocketListeners['liga_finalizada']({
          event: 'liga_finalizada',
          estado: 'FINALIZADA',
          campeon_club_id: 1,
          campeon: { club_id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
          clasificacion: [{ posicion: 1, club_id: 1 }],
        });
      });

      expect(mockSetEstadoLiga).toHaveBeenCalledWith('FINALIZADA');
      expect(mockSetCampeonClubId).toHaveBeenCalledWith(1);
      expect(mockSetCampeonNombre).toHaveBeenCalledWith('Boca Juniors');
      expect(mockSetCampeonAvatar).toHaveBeenCalledWith('boca.png');
      expect(mockSetTablaPosiciones).toHaveBeenCalledWith([{ posicion: 1, club_id: 1 }]);
    });
  });
});
