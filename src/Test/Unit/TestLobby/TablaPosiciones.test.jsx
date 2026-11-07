import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TablaPosiciones from '../../../Containers/Leagues/Components/LeagueTable';

const tabla = [
  {
    posicion: 1,
    club_id: 1,
    nombre: 'Boca Juniors',
    avatar: 'boca.png',
    partidos_jugados: 1,
    victorias: 1,
    empates: 0,
    derrotas: 0,
    goles_a_favor: 2,
    goles_en_contra: 1,
    diferencia_gol: 1,
    puntos: 3,
  },
];

describe('TablaPosiciones', () => {
  it('muestra el título de la tabla', () => {
    render(<TablaPosiciones tabla={tabla} />);

    expect(screen.getByText('TABLA DE PUNTUACIÓN')).toBeInTheDocument();
  });

  it('muestra una fila por club con sus estadísticas', () => {
    render(<TablaPosiciones tabla={tabla} />);

    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1', { selector: 'td:nth-child(1)' })).toBeInTheDocument();
  });

  it('no renderiza nada si no hay tabla', () => {
    const { container } = render(<TablaPosiciones tabla={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});
