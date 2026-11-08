import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FutGameContainer from '../../../Containers/FutGame/FutGameContainer.jsx';

const { mockNavigate, mockSetDatosFinPartido, mockFutGame } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSetDatosFinPartido: vi.fn(),
  mockFutGame: { partidoId: 10, datosFinPartido: null },
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('../../../Context/createContext.jsx', () => ({
  useUserContext: () => ({ token: 'token', clubInfo: { id: 1 }, comportamientos: [] }),
  useFutGameContext: () => ({
    partidoId: mockFutGame.partidoId,
    clubDer: null,
    clubIzq: null,
    golesPorClub: {},
    datosFinPartido: mockFutGame.datosFinPartido,
    setDatosFinPartido: mockSetDatosFinPartido,
  }),
  useFutGameWSContext: () => ({
    posicionesPartido: { current: { pelota: null, jugadores: [] } },
    timer: {},
    cambiosEntretiempo: null,
  }),
}));

vi.mock('../../../Containers/FutGame/FutGameLayout.jsx', () => ({
  default: () => null,
}));

describe('FutGameContainer: fin de partido', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mockFutGame.partidoId = 10;
    mockFutGame.datosFinPartido = null;
  });

  it('redirige al lobby sin mostrar el modal cuando termina un partido de liga', () => {
    sessionStorage.setItem('partidoLiga', JSON.stringify({ partidoId: 10, ligaId: 2 }));
    mockFutGame.datosFinPartido = { resultado: 'empate', goles_club_izq: 1, goles_club_der: 1 };

    render(<FutGameContainer />);

    expect(mockSetDatosFinPartido).toHaveBeenCalledWith(null);
    expect(sessionStorage.getItem('ligaId')).toBe('2');
    expect(mockNavigate).toHaveBeenCalledWith('/lobby/liga');
  });

  it('no redirige cuando termina un amistoso', () => {
    mockFutGame.datosFinPartido = { resultado: 'victoria', goles_club_izq: 2, goles_club_der: 0, ganador: 'Boca' };

    render(<FutGameContainer />);

    expect(mockSetDatosFinPartido).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
