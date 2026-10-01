import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InfoClub from '../../../Containers/Home/Components/InfoClub.jsx';

describe('InfoClub Component', () => {
    const mockClub = { nombre: 'Club Test', logo: 'logo.png' };
    const mockJugadores = [{ id: 1, nombre: 'Messi' }];
    const mockComportamientos = [{ id: 1, nombre: 'Presión' }];

    it('muestra "Cargando..." cuando el club es null', () => {
        render(<InfoClub club={null} />);
        expect(screen.getByText('Cargando...')).toBeInTheDocument();
    });

    it('muestra el nombre y logo del club cuando se pasan los datos', () => {
        render(<InfoClub club={mockClub} />);
        expect(screen.getByText('Club Test')).toBeInTheDocument();
        expect(screen.getByAltText('Club Test')).toHaveAttribute('src', 'logo.png');
    });

    it('renderiza ambos dropdowns (Jugadores y Comportamientos)', () => {
        render(
            <InfoClub 
                club={mockClub} 
                jugadores={mockJugadores} 
                comportamientos={mockComportamientos}
                dropdownJugadores={false}
                dropdownComportamientos={false}
                handlerDropdownJugadores={() => {}}
                handlerDropdownComportamientos={() => {}}
            />
        );
        expect(screen.getByText('Jugadores')).toBeInTheDocument();
        expect(screen.getByText('Comportamientos')).toBeInTheDocument();
    });

    it('llama a los handlers correctos al hacer click en los dropdowns', () => {
        const handlerJugadores = vi.fn();
        const handlerComportamientos = vi.fn();

        render(
            <InfoClub 
                club={mockClub} 
                handlerDropdownJugadores={handlerJugadores}
                handlerDropdownComportamientos={handlerComportamientos}
            />
        );

        fireEvent.click(screen.getByText('Jugadores'));
        expect(handlerJugadores).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByText('Comportamientos'));
        expect(handlerComportamientos).toHaveBeenCalledTimes(1);
    });

    it('le pasa el estado isOpen correctamente a cada dropdown', () => {
        render(
            <InfoClub 
                club={mockClub} 
                jugadores={mockJugadores} 
                comportamientos={mockComportamientos}
                dropdownJugadores={true}
                dropdownComportamientos={true}
            />
        );

        // Si ambos están open, sus items deberían estar en el documento
        expect(screen.getByText('Messi')).toBeInTheDocument();
        expect(screen.getByText('Presión')).toBeInTheDocument();
    });
});
