import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Fixture from '../../../Containers/Leagues/Components/Fixture';
import { FutGameContext } from '../../../Context/createContext';

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mockNavigate,
}));

const mockSetPartidoId = vi.fn(() => Promise.resolve());

const renderFixture = (props) =>
  render(
    <MemoryRouter>
      <FutGameContext.Provider value={{ setPartidoId: mockSetPartidoId }}>
        <Fixture {...props} />
      </FutGameContext.Provider>
    </MemoryRouter>
  );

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
  beforeEach(() => {
    mockNavigate.mockClear();
    mockSetPartidoId.mockClear();
  });

  it('no renderiza nada si todavía no hay fixture', () => {
    const { container } = renderFixture({ fixture: null });

    expect(container).toBeEmptyDOMElement();
  });

  it('muestra las fechas en el orden recibido', () => {
    renderFixture({ fixture });

    const titulos = screen.getAllByRole('heading', { level: 3 });
    expect(titulos.map((t) => t.textContent)).toEqual(['Fecha 1', 'Fecha 2']);
  });

  it('muestra nombre y escudo de local y visitante tal como vienen en el fixture', () => {
    renderFixture({ fixture });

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

    renderFixture({ fixture: fixtureSinEscudo });

    expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
    expect(screen.queryByAltText('Boca Juniors')).not.toBeInTheDocument();
    expect(screen.getByAltText('River Plate')).toBeInTheDocument();
  });

  it('muestra el estado de cada partido tal como lo devuelve el endpoint', () => {
    renderFixture({ fixture });

    expect(screen.getByText('PENDIENTE')).toBeInTheDocument();
    expect(screen.getByText('INICIADO')).toBeInTheDocument();
    expect(screen.getByText('FINALIZADO')).toBeInTheDocument();
  });

  it('muestra el mensaje de problemas cuando no hay fechas', () => {
    renderFixture({ fixture: { liga_id: 123, fechas: [] } });

    expect(screen.getByText('Problemas para generar los partidos')).toBeInTheDocument();
    expect(screen.queryByText('Fecha 1')).not.toBeInTheDocument();
  });

  it('muestra el botón "Ver partido" solo para partidos JUGANDO', () => {
    const fixtureConJugando = {
      liga_id: 123,
      fechas: [
        {
          numero_fecha: 1,
          partidos: [
            { ...fixture.fechas[0].partidos[0], estado: 'JUGANDO' },
            { ...fixture.fechas[0].partidos[1], estado: 'PENDIENTE' },
          ],
        },
        { numero_fecha: 2, partidos: [{ ...fixture.fechas[1].partidos[0], estado: 'FINALIZADO' }] },
      ],
    };

    renderFixture({ fixture: fixtureConJugando });

    expect(screen.getAllByRole('button', { name: 'Ver partido' })).toHaveLength(1);
  });

  it('no muestra el botón "Ver partido" para partidos PENDIENTE ni FINALIZADO', () => {
    renderFixture({ fixture });

    expect(screen.queryByRole('button', { name: 'Ver partido' })).not.toBeInTheDocument();
  });

  it('al pulsar "Ver partido" guarda el partidoId y redirige en la misma pestaña', async () => {
    const fixtureConJugando = {
      liga_id: 123,
      fechas: [
        {
          numero_fecha: 1,
          partidos: [{ ...fixture.fechas[0].partidos[0], estado: 'JUGANDO' }],
        },
      ],
    };

    renderFixture({ fixture: fixtureConJugando });

    fireEvent.click(screen.getByRole('button', { name: 'Ver partido' }));

    await waitFor(() => {
      expect(mockSetPartidoId).toHaveBeenCalledWith(10);
      expect(mockNavigate).toHaveBeenCalledWith('/partido/10');
    });
  });

  describe('botón según el club del usuario', () => {
    const fixtureJugando = {
      liga_id: 123,
      fechas: [
        {
          numero_fecha: 1,
          partidos: [{ ...fixture.fechas[0].partidos[0], estado: 'JUGANDO' }],
        },
      ],
    };

    it('dice "Volver al partido" si el club del usuario juega el partido', () => {
      renderFixture({ fixture: fixtureJugando, clubId: 2 });

      expect(screen.getByRole('button', { name: 'Volver al partido' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Ver partido' })).not.toBeInTheDocument();
    });

    it('dice "Ver partido" si el club del usuario no juega el partido', () => {
      renderFixture({ fixture: fixtureJugando, clubId: 99 });

      expect(screen.getByRole('button', { name: 'Ver partido' })).toBeInTheDocument();
    });
  });
});
