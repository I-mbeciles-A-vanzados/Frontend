import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ClubList from '../../../Containers/Home/Components/ClubList.jsx';

const mockClubes = [
    { 
        club_id: 1,
        nombre: 'Belgrano',
        avatar: 'belgrano.png',
        puntos: 10,
        goles_a_favor: 5,
        goles_en_contra: 2,
        diferencia_de_goles: 3
    },
    { 
        club_id: 2,
        nombre: 'Talleres',
        avatar: 't.png',
        puntos: 0,
        goles_a_favor: 0,
        goles_en_contra: 0,
        diferencia_de_goles: 0
    }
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

        const cardsNormales = container.querySelectorAll('.sett-club-card');
        expect(cardsNormales).toHaveLength(1);
        expect(cardsNormales[0]).toHaveTextContent('Talleres');
    });

    it('muestra las estadísticas de los clubes', () => {
        clubListRender();

        expect(screen.getByText('10')).toBeInTheDocument(); // PTS
        expect(screen.getByText('5')).toBeInTheDocument();  // GF
        expect(screen.getByText('2')).toBeInTheDocument();  // GC
        expect(screen.getByText('3')).toBeInTheDocument();  // DG
    });

    it('valor por defecto (0) si las estadísticas son null o undefined', () => {
        const clubesSinStats = [
            { club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' },
            { club_id: 2, nombre: 'Talleres', avatar: 't.png' }
        ];

        clubListRender({ clubes: clubesSinStats });

        const valoresCero = screen.getAllByText('0');
        expect(valoresCero.length).toBeGreaterThan(0);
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

        const botonInvitar = screen.getByText('Invitar');
        expect(botonInvitar).toBeDisabled();
    });

    it('el botón "Invitar" está habilitado si cantidadJugadores >= 6', () => {
        clubListRender();

        const botonInvitar = screen.getByText('Invitar');
        expect(botonInvitar).not.toBeDisabled();
    });

    it('llama a onInviteClick cuando se hace click en Invitar', () => {
        const handleInviteClick = vi.fn();
        clubListRender({ onInviteClick: handleInviteClick });

        const botonInvitar = screen.getByText('Invitar');
        fireEvent.click(botonInvitar);

        expect(handleInviteClick).toHaveBeenCalledTimes(1);
        expect(handleInviteClick).toHaveBeenCalledWith(mockClubes[1]);
    });

    it('no rompe al hacer click en Invitar si onInviteClick no está definido', () => {
        clubListRender({ onInviteClick: undefined });

        const botonInvitar = screen.getByText('Invitar');
        expect(() => fireEvent.click(botonInvitar)).not.toThrow();
    });
});