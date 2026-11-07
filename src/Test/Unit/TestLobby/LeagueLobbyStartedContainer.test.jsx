import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import LeagueLobbyStartedContainer from '../../../Containers/Leagues/LeagueLobbyStartedContainer';
import HttpService from '../../../Services/HttpService';

const mockSetLigaClubes = vi.fn();

vi.mock('../../../Context/createContext', () => ({
  useLigaContext: () => ({
    ligaId: '123',
    ligaClubes: [
      { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
      { id: 2, nombre: 'River Plate', avatar: 'river.png' },
    ],
    setLigaClubes: mockSetLigaClubes,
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
});
