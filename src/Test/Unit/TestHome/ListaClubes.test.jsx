import { render, screen, fireEvent } from '@testing-library/react';
import ListaClubes from '../../../Containers/Home/Components/ListaClubes';

describe('ListaClubes Component', () => {
    const mockClubes = [
        { club_id: 1, nombre: 'Club Atlético 1', avatar: '/logo1.png' },
        { club_id: 2, nombre: 'Club Atlético 2', avatar: '/logo2.png' },
    ];

    it('muestra el mensaje "No hay clubes disponibles." cuando la lista está vacía', () => {
        render(<ListaClubes clubes={[]} />);
        expect(screen.getByText('No hay clubes disponibles.')).toBeInTheDocument();
    });

    it('muestra el mensaje "No hay clubes disponibles." cuando la prop clubes es undefined/null', () => {
        render(<ListaClubes clubes={null} />);
        expect(screen.getByText('No hay clubes disponibles.')).toBeInTheDocument();
    });

    it('renderiza el título y la lista de clubes correctamente', () => {
        render(<ListaClubes clubes={mockClubes} />);

        // Verifica que el título esté presente
        expect(screen.getByText('INVITAR AMISTOSO')).toBeInTheDocument();

        // Verifica que se muestren todos los nombres de los clubes
        expect(screen.getByText('Club Atlético 1')).toBeInTheDocument();
        expect(screen.getByText('Club Atlético 2')).toBeInTheDocument();

        // Verifica que los logos tengan el atributo alt y src correspondiente
        const imgLogo1 = screen.getByAltText('Club Atlético 1');
        expect(imgLogo1).toHaveAttribute('src', '/logo1.png');
    });

    it('aplica la clase "selected" al club seleccionado según clubSeleccionadoId', () => {
        render(<ListaClubes clubes={mockClubes} clubSeleccionadoId={2} />);

        const card1 = screen.getByText('Club Atlético 1').closest('.sett-club-card');
        const card2 = screen.getByText('Club Atlético 2').closest('.sett-club-card');

        // El primer club no debe estar seleccionado
        expect(card1).not.toHaveClass('selected');

        // El segundo club (id: 2) debe tener la clase "selected"
        expect(card2).toHaveClass('selected');
    });

    it('llama a la función onSelectClub con el objeto del club cuando se hace click', () => {
        const handleSelectClub = vi.fn();

        render(<ListaClubes clubes={mockClubes} onSelectClub={handleSelectClub} />);

        const botonPrimerClub = screen.getByText('Club Atlético 1').closest('.sett-club-card');
        fireEvent.click(botonPrimerClub);

        expect(handleSelectClub).toHaveBeenCalledTimes(1);
        expect(handleSelectClub).toHaveBeenCalledWith(mockClubes[0]);
    });

    it('no lanza un error si se hace click y no se pasa la prop onSelectClub', () => {
        render(<ListaClubes clubes={mockClubes} />);

        const botonPrimerClub = screen.getByText('Club Atlético 1').closest('.sett-club-card');

        // Verificar que al hacer click no rompa la ejecución
        expect(() => fireEvent.click(botonPrimerClub)).not.toThrow();
    });

    // ===================== Tests del botón Invitar =====================

    it('renderiza el botón "Invitar" para los clubes que no están seleccionados', () => {
        render(
            <ListaClubes
                clubes={mockClubes}
                clubSeleccionadoId={1}
                cantidadJugadores={6}
            />
        );

        // El club seleccionado (id:1) no tiene botón Invitar, pero el otro sí
        const botonesInvitar = screen.getAllByText('Invitar');
        expect(botonesInvitar).toHaveLength(1);
    });

    it('el botón "Invitar" está deshabilitado si cantidadJugadores < 6', () => {
        render(
            <ListaClubes
                clubes={mockClubes}
                clubSeleccionadoId={1}
                cantidadJugadores={3}
            />
        );

        const botonInvitar = screen.getByText('Invitar');
        expect(botonInvitar).toBeDisabled();
    });

    it('el botón "Invitar" está habilitado si cantidadJugadores >= 6', () => {
        render(
            <ListaClubes
                clubes={mockClubes}
                clubSeleccionadoId={1}
                cantidadJugadores={6}
            />
        );

        const botonInvitar = screen.getByText('Invitar');
        expect(botonInvitar).not.toBeDisabled();
    });

    it('llama a onInviteClick cuando se hace click en Invitar', () => {
        const handleInviteClick = vi.fn();
        render(
            <ListaClubes
                clubes={mockClubes}
                clubSeleccionadoId={1}
                cantidadJugadores={6}
                onInviteClick={handleInviteClick}
            />
        );

        const botonInvitar = screen.getByText('Invitar');
        fireEvent.click(botonInvitar);

        expect(handleInviteClick).toHaveBeenCalledTimes(1);
        expect(handleInviteClick).toHaveBeenCalledWith(mockClubes[1]);
    });

    it('no rompe si onInviteClick no está definido', () => {
        render(
            <ListaClubes
                clubes={mockClubes}
                clubSeleccionadoId={1}
                cantidadJugadores={6}
            />
        );

        const botonInvitar = screen.getByText('Invitar');
        expect(() => fireEvent.click(botonInvitar)).not.toThrow();
    });

    it('no rompe si onSelectClub no está definido', () => {
        render(
            <ListaClubes
                clubes={mockClubes}
            />
        );

        const clubButton = screen.getByText('Club Atlético 1');
        expect(() => fireEvent.click(clubButton)).not.toThrow();
    });
});