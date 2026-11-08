import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MatchBanner from '../../../Containers/FutGame/Components/MatchBanner.jsx';

describe('MatchBanner Component', () => {
  const mockClubIzq = {
    id: 1,
    nombre: 'Club1',
    avatar: 'club1-logo.png',
  };

  const mockClubDer = {
    id: 2,
    nombre: 'Club2',
    avatar: 'club2-logo.png',
  };

  it('renderiza nombres, avatares, timer y marcador correctamente con props completas', () => {
    const golesPorClub = { '1': 2, '2': 1 };

    render(
      <MatchBanner
        clubIzq={mockClubIzq}
        clubDer={mockClubDer}
        golesPorClub={golesPorClub}
        tiempoFormateado="00:00"
      />
    );

    // Timer
    expect(screen.getByText('00:00')).toBeInTheDocument();

    // Nombres de clubes
    expect(screen.getByRole('heading', { level: 1, name: 'Club1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Club2' })).toBeInTheDocument();

    // Goles y separador
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('VS')).toBeInTheDocument();

    // Avatares
    const logos = screen.getAllByRole('img', { name: 'logo' });
    expect(logos).toHaveLength(2);
    expect(logos[0]).toHaveAttribute('src', 'club1-logo.png');
    expect(logos[1]).toHaveAttribute('src', 'club2-logo.png');
  });

  it('muestra 0 en el marcador si golesPorClub está vacío', () => {
    render(
      <MatchBanner
        clubIzq={mockClubIzq}
        clubDer={mockClubDer}
        tiempoFormateado="00:00"
      />
    );

    const ceros = screen.getAllByText('0');
    expect(ceros).toHaveLength(2);
  });

  it('renderiza logo "E.R" en clubDer cuando no tiene avatar (prueba de comportamiento)', () => {
    const clubDerSinAvatar = { id: 2, nombre: 'Club2', avatar: null };

    render(
      <MatchBanner
        clubIzq={mockClubIzq}
        clubDer={clubDerSinAvatar}
        tiempoFormateado="05:00"
      />
    );

    expect(screen.getByText('E.R')).toBeInTheDocument();
  });
});