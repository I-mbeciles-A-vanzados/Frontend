import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TarjetaClub from '../../../Containers/Leagues/Components/ClubCard.jsx';

// Mock del componente hijo CambiarAlineacion para aislar la prueba unitaria
vi.mock('../../../Containers/Leagues/Components/ChangeLineup.jsx', () => ({
    default: ({ isOpen, onClose }) => (
        isOpen ? (
            <div data-testid="modal-cambiar-alineacion">
                <button type="button" onClick={onClose}>
                    Cerrar Modal
                </button>
            </div>
        ) : null
    ),
}));

describe('TarjetaClub', () => {
    const defaultClubInfo = {
        nombre: 'Boca Juniors',
        logo: 'boca_logo.png',
    };

    const defaultComportamientos = [
        { comportamiento_id: 1, nombre: 'Ataque Total' },
        { comportamiento_id: 2, nombre: 'Defensa Bajas' },
    ];

    const defaultProps = {
        clubInfo: defaultClubInfo,
        comportamientos: defaultComportamientos,
        dropdownAbierto: false,
        handlerDropdownComportamientos: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renderiza la información del club (nombre e imagen)', () => {
        render(<TarjetaClub {...defaultProps} />);

        const logoImg = screen.getByRole('img');
        expect(logoImg).toHaveAttribute('src', 'boca_logo.png');
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Boca Juniors');
    });

    it('ejecuta handlerDropdownComportamientos al hacer clic en el botón Comportamientos', () => {
        const handlerMock = vi.fn();
        render(<TarjetaClub {...defaultProps} handlerDropdownComportamientos={handlerMock} />);

        const botonComportamientos = screen.getByRole('button', { name: /comportamientos/i });
        fireEvent.click(botonComportamientos);

        expect(handlerMock).toHaveBeenCalledTimes(1);
    });

    it('no renderiza la lista de comportamientos si dropdownAbierto es false', () => {
        render(<TarjetaClub {...defaultProps} dropdownAbierto={false} />);

        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(screen.queryByText('Ataque Total')).not.toBeInTheDocument();
    });

    it('renderiza la lista de comportamientos cuando dropdownAbierto es true', () => {
        render(<TarjetaClub {...defaultProps} dropdownAbierto={true} />);

        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(screen.getByText('Ataque Total')).toBeInTheDocument();
        expect(screen.getByText('Defensa Bajas')).toBeInTheDocument();
    });

    it('no rompe si comportamientos llega como null o undefined estando el dropdown abierto', () => {
        render(
            <TarjetaClub
                clubInfo={defaultClubInfo}
                comportamientos={null}
                dropdownAbierto={true}
                handlerDropdownComportamientos={vi.fn()}
            />
        );

        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('gestiona la apertura y cierre del modal de alineación', () => {
        render(<TarjetaClub {...defaultProps} />);

        // El modal inicia cerrado
        expect(screen.queryByTestId('modal-cambiar-alineacion')).not.toBeInTheDocument();

        // Clic en "Cambiar Alineación" -> abre el modal
        const botonCambiarAlineacion = screen.getByRole('button', { name: /cambiar alineación/i });
        fireEvent.click(botonCambiarAlineacion);

        expect(screen.getByTestId('modal-cambiar-alineacion')).toBeInTheDocument();

        // Clic en cerrar dentro del modal -> cierra el modal
        const botonCerrarModal = screen.getByRole('button', { name: /cerrar modal/i });
        fireEvent.click(botonCerrarModal);

        expect(screen.queryByTestId('modal-cambiar-alineacion')).not.toBeInTheDocument();
    });
});