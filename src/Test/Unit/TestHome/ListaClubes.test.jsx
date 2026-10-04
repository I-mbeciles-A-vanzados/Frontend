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

        const botones = screen.getAllByRole('button');

        // El primer club no debe estar seleccionado
        expect(botones[0]).not.toHaveClass('selected');

        // El segundo club (id: 2) debe tener la clase "selected"
        expect(botones[1]).toHaveClass('selected');
    });

    it('llama a la función onSelectClub con el objeto del club cuando se hace click', () => {
        const handleSelectClub = vi.fn();

        render(<ListaClubes clubes={mockClubes} onSelectClub={handleSelectClub} />);

        const botonPrimerClub = screen.getByText('Club Atlético 1').closest('button');
        fireEvent.click(botonPrimerClub);

        expect(handleSelectClub).toHaveBeenCalledTimes(1);
        expect(handleSelectClub).toHaveBeenCalledWith(mockClubes[0]);
    });

    it('no lanza un error si se hace click y no se pasa la prop onSelectClub', () => {
        render(<ListaClubes clubes={mockClubes} />);

        const botonPrimerClub = screen.getByText('Club Atlético 1').closest('button');

        // Verificar que al hacer click no rompa la ejecución
        expect(() => fireEvent.click(botonPrimerClub)).not.toThrow();
    });
});