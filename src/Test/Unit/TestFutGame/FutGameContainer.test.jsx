import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FutGameContainer from '../../../Containers/FutGame/FutGameContainer.jsx';

const { mockNavigate, mockSetDatosFinPartido, mockFutGame, mockFutLayout } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSetDatosFinPartido: vi.fn(),
  mockFutGame: { partidoId: 10, datosFinPartido: null },
  mockFutLayout: { onVolver: null },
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
  default: (props) => {
    mockFutLayout.onVolver = props.onVolver;
    return null;
  },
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

  it('el botón volver de un partido de liga guarda la liga y navega al lobby', () => {
    sessionStorage.setItem('partidoLiga', JSON.stringify({ partidoId: 10, ligaId: 2 }));
    render(<FutGameContainer />);
    mockFutLayout.onVolver();

    expect(sessionStorage.getItem('ligaId')).toBe('2');
    expect(sessionStorage.getItem('partidoLigaSalido')).toBe('10');
    expect(mockNavigate).toHaveBeenCalledWith('/lobby/liga');
  });

  it('el botón de un amistoso abandona el partido y vuelve al home', () => {
    render(<FutGameContainer />);
    mockFutLayout.onVolver();

    expect(mockNavigate).toHaveBeenCalledWith('/home');
    expect(mockNavigate).not.toHaveBeenCalledWith('/lobby/liga');
  });

  it('no redirige cuando termina un amistoso', () => {
    mockFutGame.datosFinPartido = { resultado: 'victoria', goles_club_izq: 2, goles_club_der: 0, ganador: 'Boca' };

    render(<FutGameContainer />);

    expect(mockSetDatosFinPartido).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
