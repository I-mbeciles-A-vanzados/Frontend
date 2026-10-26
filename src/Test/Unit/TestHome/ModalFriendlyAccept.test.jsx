import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalFrendlyAccept from '../../../Containers/Home/Components/ModalFriendlyAccept.jsx';

vi.mock('../../../Containers/Home/Components/PlayersSelect', () => ({
    default: ({ onSelectionChange }) => (
        <div data-testid="selector-jugadores">
            <button
                data-testid="simulate-selection"
                onClick={() => onSelectionChange({
                    titularesIds: [1, 2],
                    suplentesIds: [3],
                    comportamientosSeleccionados: { 
                        1: JSON.stringify({ comportamiento_id: 10, nombre: 'C1' }), 
                        2: JSON.stringify({ comportamiento_id: 11, nombre: 'C2' }) 
                    },
                    isFormValid: true
                })}
            >
                Simulate Selection
            </button>
            <button
                data-testid="simulate-invalid-selection"
                onClick={() => onSelectionChange({
                    titularesIds: [],
                    suplentesIds: [],
                    comportamientosSeleccionados: {},
                    isFormValid: false
                })}
            >
                Simulate Invalid Selection
            </button>
        </div>
    )
}));

describe('ModalFrendlyAccept', () => {
    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        invitacion: { id: 1, partido_id: 1, club_creador_nombre: 'Rival FC' },
        jugadores: [
            { jugador_id: 1, nombre: 'J1', dorsal: 1 }, 
            { jugador_id: 2, nombre: 'J2', dorsal: 2 }, 
            { jugador_id: 3, nombre: 'J3', dorsal: 3 }
        ],
        comportamientos: [
            { comportamiento_id: 10, nombre: 'C1' }, 
            { comportamiento_id: 11, nombre: 'C2' }
        ],
        onAceptarAmistoso: vi.fn(),
    };

    it('no se renderiza si isOpen es falso', () => {
        const { container } = render(<ModalFrendlyAccept {...defaultProps} isOpen={false} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('no se renderiza si falta invitacion o jugadores', () => {
        const { container, rerender } = render(<ModalFrendlyAccept {...defaultProps} invitacion={null} />);
        expect(container).toBeEmptyDOMElement();

        rerender(<ModalFrendlyAccept {...defaultProps} jugadores={null} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('renderiza correctamente el título con el nombre del rival', () => {
        render(<ModalFrendlyAccept {...defaultProps} />);
        expect(screen.getByText('Aceptar amistoso contra Rival FC')).toBeInTheDocument();
    });

    it('llama onClose cuando se hace click en Cancelar', () => {
        render(<ModalFrendlyAccept {...defaultProps} />);
        fireEvent.click(screen.getByText('Cancelar'));
        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it('el boton de aceptar está deshabilitado por defecto', () => {
        render(<ModalFrendlyAccept {...defaultProps} />);
        expect(screen.getByText('Aceptar')).toBeDisabled();
    });

    it('llama onAceptarAmistoso con los datos correctos y cierra el modal', () => {
        render(<ModalFrendlyAccept {...defaultProps} />);

        // Simular selección válida
        fireEvent.click(screen.getByTestId('simulate-selection'));

        const btnAceptar = screen.getByText('Aceptar');
        expect(btnAceptar).not.toBeDisabled();

        fireEvent.click(btnAceptar);

        expect(defaultProps.onAceptarAmistoso).toHaveBeenCalledWith(
            1, // partido_id
            [
                { id_jugador: 1, id_comportamiento: 10 },
                { id_jugador: 2, id_comportamiento: 11 }
            ], // titulares
            [
                { id_jugador: 3 }
            ] // suplentes
        );
        expect(defaultProps.onClose).toHaveBeenCalled();
    });
});
