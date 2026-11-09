import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PrevisualizacionJugador from '../../../Containers/Leagues/Components/PlayerPreview.jsx';

describe('PrevisualizacionJugador', () => {
  const mockJugadorTitular = {
    jugador_id: 1,
    nombre: 'Lionel Messi',
    dorsal: 10,
    comportamiento_id: 101,
    pacss: {
      power: 90,
      agility: 95,
      control: 99,
      speed: 88,
      strength: 82,
    },
  };

  const mockJugadorSuplente = {
    jugador_id: 2,
    nombre: 'Angel Di Maria',
    dorsal: 11,
    comportamiento_id: null,
    pacss: {
      power: 80,
      agility: 90,
      control: 92,
      speed: 85,
      strength: 70,
    },
  };

  it('renderiza la información del jugador correctamente (dorsal, nombre y estadísticas PACSS)', () => {
    render(<PrevisualizacionJugador jugador={mockJugadorTitular} />);

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Lionel Messi')).toBeInTheDocument();

    expect(screen.getByText('Power:')).toBeInTheDocument();
    expect(screen.getByText('90')).toBeInTheDocument();

    expect(screen.getByText('Agility:')).toBeInTheDocument();
    expect(screen.getByText('95')).toBeInTheDocument();

    expect(screen.getByText('Control:')).toBeInTheDocument();
    expect(screen.getByText('99')).toBeInTheDocument();

    expect(screen.getByText('Speed:')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();

    expect(screen.getByText('Strength:')).toBeInTheDocument();
    expect(screen.getByText('82')).toBeInTheDocument();
  });

  it('aplica la clase CSS de titular cuando comportamiento_id no es nulo', () => {
    const { container } = render(<PrevisualizacionJugador jugador={mockJugadorTitular} />);

    const redondito = container.querySelector('.jugador-redondito');
    expect(redondito).toHaveClass('jugador-redondito--titular');
  });

  it('aplica la clase CSS de suplente cuando comportamiento_id es nulo o undefined', () => {
    const { container } = render(<PrevisualizacionJugador jugador={mockJugadorSuplente} />);

    const redondito = container.querySelector('.jugador-redondito');
    expect(redondito).toHaveClass('jugador-redondito--suplente');
  });
});