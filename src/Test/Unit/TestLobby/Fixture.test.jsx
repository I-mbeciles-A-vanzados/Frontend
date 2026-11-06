import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Fixture from '../../../Containers/Leagues/Components/Fixture';

const fixture = {
  liga_id: 123,
  fechas: [
    {
      numero_fecha: 1,
      partidos: [
        {
          partido_id: 10,
          club_creador_id: 1,
          club_invitado_id: 2,
          club_creador_nombre: 'Boca Juniors',
          club_creador_avatar: 'boca.png',
          club_invitado_nombre: 'River Plate',
          club_invitado_avatar: 'river.png',
          estado: 'PENDIENTE',
        },
        {
          partido_id: 11,
          club_creador_id: 3,
          club_invitado_id: 4,
          club_creador_nombre: 'Racing Club',
          club_creador_avatar: 'racing.png',
          club_invitado_nombre: 'Independiente',
          club_invitado_avatar: 'independiente.png',
          estado: 'INICIADO',
        },
      ],
    },
    {
      numero_fecha: 2,
      partidos: [
        {
          partido_id: 12,
          club_creador_id: 2,
          club_invitado_id: 3,
          club_creador_nombre: 'River Plate',
          club_creador_avatar: 'river.png',
          club_invitado_nombre: 'Racing Club',
          club_invitado_avatar: 'racing.png',
          estado: 'FINALIZADO',
        },
      ],
    },
  ],
};

describe('Fixture', () => {
  it('no renderiza nada si todavía no hay fixture', () => {
    const { container } = render(<Fixture fixture={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('muestra las fechas en el orden recibido', () => {
    render(<Fixture fixture={fixture} />);

    const titulos = screen.getAllByRole('heading', { level: 3 });
    expect(titulos.map((t) => t.textContent)).toEqual(['Fecha 1', 'Fecha 2']);
  });

  it('muestra nombre y escudo de local y visitante tal como vienen en el fixture', () => {
    render(<Fixture fixture={fixture} />);

    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.getAllByText('River Plate')).toHaveLength(2);
    expect(screen.getByAltText('Boca Juniors')).toHaveAttribute('src', 'boca.png');
    expect(screen.getAllByAltText('River Plate')[0]).toHaveAttribute('src', 'river.png');
  });

  it('no muestra imagen si el club no tiene escudo', () => {
    const fixtureSinEscudo = {
      liga_id: 123,
      fechas: [
        {
          numero_fecha: 1,
          partidos: [
            {
              partido_id: 10,
              club_creador_id: 1,
              club_invitado_id: 2,
              club_creador_nombre: 'Boca Juniors',
              club_creador_avatar: null,
              club_invitado_nombre: 'River Plate',
              club_invitado_avatar: 'river.png',
              estado: 'PENDIENTE',
            },
          ],
        },
      ],
    };

    render(<Fixture fixture={fixtureSinEscudo} />);

    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.queryByAltText('Boca Juniors')).not.toBeInTheDocument();
    expect(screen.getByAltText('River Plate')).toBeInTheDocument();
  });

  it('muestra el estado de cada partido tal como lo devuelve el endpoint', () => {
    render(<Fixture fixture={fixture} />);

    expect(screen.getByText('PENDIENTE')).toBeInTheDocument();
    expect(screen.getByText('INICIADO')).toBeInTheDocument();
    expect(screen.getByText('FINALIZADO')).toBeInTheDocument();
  });

  it('muestra el mensaje de problemas cuando no hay fechas', () => {
    render(<Fixture fixture={{ liga_id: 123, fechas: [] }} />);

    expect(screen.getByText('Problemas para generar los partidos')).toBeInTheDocument();
    expect(screen.queryByText('Fecha 1')).not.toBeInTheDocument();
  });
});
