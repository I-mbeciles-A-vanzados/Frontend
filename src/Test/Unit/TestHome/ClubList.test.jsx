import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ClubList from '../../../Containers/Home/Components/ClubList.jsx';

const mockClubes = [
    { 
        club_id: 1,
        nombre: 'Belgrano',
        avatar: 'belgrano.png',
        puntos: 10,
        posicion: 1,
        goles_a_favor: 5,
        goles_en_contra: 2,
        diferencia_de_goles: 3
    },
    {
        club_id: 3,
        nombre: 'Tercero',
        avatar: '3.png',
        puntos: 6,
        posicion: 2,
        goles_a_favor: 3,
        goles_en_contra: 2,
        diferencia_de_goles: 1
    },
    {
        club_id: 4,
        nombre: 'Cuarto',
        avatar: '4.png',
        puntos: 4,
        posicion: 3,
        goles_a_favor: 2,
        goles_en_contra: 3,
        diferencia_de_goles: -1
    },
    { 
        club_id: 2,
        nombre: 'Talleres',
        avatar: 't.png',
        puntos: 0,
        posicion: 4,
        goles_a_favor: 0,
        goles_en_contra: 0,
        diferencia_de_goles: 0
    },
];

const clubListRender = (overrideProps = {}) => render(
    <ClubList
        currentClubId={1}
        clubes={mockClubes}
        cantidadJugadores={6}
        {...overrideProps}
    />
);

describe('ClubList Component', () => {

    it('muestra el mensaje "No hay clubes disponibles." cuando la lista está vacía', () => {
        clubListRender({ clubes: [] });
        expect(screen.getByText('No hay clubes disponibles.')).toBeInTheDocument();
    });

    it('muestra el mensaje "No hay clubes disponibles." cuando la prop clubes es undefined/null', () => {
        clubListRender({ clubes: null });
        expect(screen.getByText('No hay clubes disponibles.')).toBeInTheDocument();
    });

    it('renderiza el título y la lista de clubes correctamente', () => {
        clubListRender();

        // Verifica que el título esté presente
        expect(screen.getByText('INVITAR AMISTOSO')).toBeInTheDocument();

        // Verifica que se muestren todos los nombres de los clubes
        expect(screen.getByText('Belgrano')).toBeInTheDocument();
        expect(screen.getByText('Talleres')).toBeInTheDocument();

        // Verifica que los logos tengan el atributo alt y src correspondiente
        const imgLogo1 = screen.getByAltText('Belgrano');
        expect(imgLogo1).toHaveAttribute('src', 'belgrano.png');

        const imgLogo2 = screen.getByAltText('Talleres');
        expect(imgLogo2).toHaveAttribute('src', 't.png');
    });

    it('aplica la clase de club propio al club que le corresponda el id y oculta botón de invitación', () => {
        const { container } = clubListRender({ currentClubId: 1 });

        const cardPropio = container.querySelector('.sett-club-card-propio');
        expect(cardPropio).toBeInTheDocument();
        expect(cardPropio).toHaveTextContent('Belgrano');

        const cardPropioScope = within(cardPropio);
        expect(cardPropioScope.queryByText('Invitar')).not.toBeInTheDocument();

        const cardsNormales = container.querySelectorAll('.sett-club-card');
        expect(cardsNormales).toHaveLength(3);
    });

    it('muestra las estadísticas de los clubes', () => {
        clubListRender();

        // Scope a la tarjeta de Belgrano
        const tarjetaBelgrano = screen.getByText('Belgrano').closest('.sett-club-card-propio, .sett-club-card');
        const belgranoScope = within(tarjetaBelgrano);

        expect(belgranoScope.getByText('10')).toBeInTheDocument(); // PTS
        expect(belgranoScope.getByText('5')).toBeInTheDocument();  // GaF
        expect(belgranoScope.getByText('2')).toBeInTheDocument();  // GeC
        expect(belgranoScope.getByText('3')).toBeInTheDocument();  // DdG

        // Scope a la tarjeta de Tercero
        const tarjetaTercero = screen.getByText('Tercero').closest('.sett-club-card-propio, .sett-club-card');
        const terceroScope = within(tarjetaTercero);

        expect(terceroScope.getByText('6')).toBeInTheDocument(); // PTS
        expect(terceroScope.getByText('3')).toBeInTheDocument(); // GaF
        expect(terceroScope.getByText('2')).toBeInTheDocument(); // GeC
        expect(terceroScope.getByText('1')).toBeInTheDocument(); // DdG
    });

    // ===================== Tests del botón Invitar =====================
    it('renderiza el botón "Invitar" para los clubes que no son el propio', () => {
        clubListRender();

        const botonesInvitar = screen.getAllByText('Invitar');
        // La cantidad de botones debe ser el largo
        // de la lista de clubes -1 por el club propio
        expect(botonesInvitar).toHaveLength(mockClubes.length - 1);
    });

    it('el botón "Invitar" está deshabilitado si cantidadJugadores < 6', () => {
        clubListRender({ cantidadJugadores: 3 });

        const botonInvitar = screen.getAllByText('Invitar')[0];
        expect(botonInvitar).toBeDisabled();
    });

    it('el botón "Invitar" está habilitado si cantidadJugadores >= 6', () => {
        clubListRender();

        const botonInvitar = screen.getAllByText('Invitar')[0];
        expect(botonInvitar).not.toBeDisabled();
    });

    it('llama a onInviteClick cuando se hace click en Invitar', () => {
        const handleInviteClick = vi.fn();
        clubListRender({ onInviteClick: handleInviteClick });

        const botonInvitar = screen.getAllByText('Invitar')[0];
        fireEvent.click(botonInvitar);

        expect(handleInviteClick).toHaveBeenCalledTimes(1);
        expect(handleInviteClick).toHaveBeenCalledWith(mockClubes[1]);
    });

    it('no rompe al hacer click en Invitar si onInviteClick no está definido', () => {
        clubListRender({ onInviteClick: undefined });

        const botonInvitar = screen.getAllByText('Invitar')[0];
        expect(() => fireEvent.click(botonInvitar)).not.toThrow();
    });
});

describe('Buscador de clubes', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renderiza el input de búsqueda de clubes', () => {
    clubListRender();
    expect(screen.getByPlaceholderText('Buscar club...')).toBeInTheDocument();
  });

  it('filtra la lista de clubes por nombre en tiempo real', () => {
    clubListRender();
    const inputBusqueda = screen.getByPlaceholderText('Buscar club...');

    fireEvent.change(inputBusqueda, { target: { value: 'Talleres' } });

    expect(screen.getByText('Talleres')).toBeInTheDocument();
  });

  it('no incluye el club del usuario cuando se busca el nombre de otro club', () => {
    // currentClubId = 1 correspondientes a 'Belgrano'
    clubListRender({ currentClubId: 1 });
    const inputBusqueda = screen.getByPlaceholderText('Buscar club...');

    fireEvent.change(inputBusqueda, { target: { value: 'Talleres' } });

    expect(screen.getByText('Talleres')).toBeInTheDocument();
    expect(screen.queryByText('Belgrano')).not.toBeInTheDocument();
  });

  it('preserva la posición original (#4) del club al filtrar', () => {
    clubListRender();
    const inputBusqueda = screen.getByPlaceholderText('Buscar club...');

    // Talleres es la posición #4 originalmente
    fireEvent.change(inputBusqueda, { target: { value: 'Talleres' } });

    expect(screen.getByText('#4')).toBeInTheDocument();
    expect(screen.queryByText('#1')).not.toBeInTheDocument();
  });

  it('muestra mensaje alternativo cuando ningún club coincide con el término', () => {
    clubListRender();
    const inputBusqueda = screen.getByPlaceholderText('Buscar club...');

    fireEvent.change(inputBusqueda, { target: { value: 'Boca' } });

    expect(
      screen.getByText('No se encontraron clubes con el nombre "Boca".')
    ).toBeInTheDocument();
    expect(screen.queryByText('Belgrano')).not.toBeInTheDocument();
    expect(screen.queryByText('Talleres')).not.toBeInTheDocument();
  });

  it('filtra correctamente sin importar mayúsculas/minúsculas ni espacios alrededor', () => {
    clubListRender();
    const inputBusqueda = screen.getByPlaceholderText('Buscar club...');

    fireEvent.change(inputBusqueda, { target: { value: '   tAlLeReS   ' } });

    expect(screen.getByText('Talleres')).toBeInTheDocument();
    expect(screen.queryByText('Belgrano')).not.toBeInTheDocument();
  });
});