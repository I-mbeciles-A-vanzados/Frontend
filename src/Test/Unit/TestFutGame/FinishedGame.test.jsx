import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModalFinPartido from '../../../Containers/FutGame/Components/FinishedGame.jsx';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('../../../Context/createContext.jsx', () => ({
  useFutGameContext: () => ({ partidoId: 10 }),
}));

describe('ModalFinPartido', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devuelve null y no renderiza nada si datosFinPartido es falsy', () => {
    const { container } = render(
      <ModalFinPartido datosFinPartido={null} onClose={mockOnClose} />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renderiza correctamente el modal de victoria con el ganador y marcador', () => {
    const datosFinPartidoVictoria = {
      resultado: 'victoria',
      goles_club_izq: 3,
      goles_club_der: 1,
      ganador: 'Boca Juniors',
    };

    render(
      <ModalFinPartido
        datosFinPartido={datosFinPartidoVictoria}
        onClose={mockOnClose}
      />
    );

    // Título e info de resultado
    const titulo = screen.getByRole('heading', { level: 2 });
    expect(titulo).toHaveTextContent('GANADOR:');
    expect(titulo).toHaveClass('resultado-victoria');

    // Ganador
    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.getByText('👑')).toBeInTheDocument();

    // Marcador
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('renderiza correctamente el modal de empate y no muestra la sección de ganador', () => {
    const datosFinPartidoEmpate = {
      resultado: 'empate',
      goles_club_izq: 2,
      goles_club_der: 2,
      ganador: null,
    };

    render(
      <ModalFinPartido
        datosFinPartido={datosFinPartidoEmpate}
        onClose={mockOnClose}
      />
    );

    // Título de empate
    const titulo = screen.getByRole('heading', { level: 2 });
    expect(titulo).toHaveTextContent('¡EMPATE!');
    expect(titulo).toHaveClass('resultado-empate');

    // Marcador
    expect(screen.getAllByText('2')).toHaveLength(2);

    // La sección del ganador no debe aparecer
    expect(screen.queryByText('👑')).not.toBeInTheDocument();
  });

  it('llama a onClose y redirige a /home al hacer clic en el botón "Volver a Home"', () => {
    const datosFinPartido = {
      resultado: 'victoria',
      goles_club_izq: 1,
      goles_club_der: 0,
      ganador: 'River Plate',
    };

    render(
      <ModalFinPartido
        datosFinPartido={datosFinPartido}
        onClose={mockOnClose}
      />
    );

    const botonVolver = screen.getByRole('button', { name: /volver a home/i });
    fireEvent.click(botonVolver);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/home');
  });

  it('no muestra el modal y redirige directo al lobby si el partido terminado es de liga', () => {
    sessionStorage.setItem('partidoLiga', JSON.stringify({ partidoId: 10, ligaId: 2 }));
    const datosFinPartido = {
      resultado: 'empate',
      goles_club_izq: 1,
      goles_club_der: 1,
    };

    const { container } = render(
      <ModalFinPartido
        datosFinPartido={datosFinPartido}
        onClose={mockOnClose}
      />
    );

    expect(container.firstChild).toBeNull();
    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('ligaId')).toBe('2');
    expect(mockNavigate).toHaveBeenCalledWith('/lobby/liga');
    sessionStorage.clear();
  });
});