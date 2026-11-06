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
  },
}));

describe('LeagueLobbyStartedContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    HttpService.obtenerClubesLiga.mockResolvedValue({
      clubes_liga: [{ id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' }],
    });
    localStorage.setItem('token', 'token');
  });

  it('muestra el título de liga iniciada', () => {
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
});
