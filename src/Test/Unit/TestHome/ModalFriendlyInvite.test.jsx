import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalFriendlyInvite from '../../../Containers/Home/Components/ModalFriendlyInvite.jsx';

const mockClubInvitado = { id: 99, club_id: 99, nombre: 'Club Rival' };

const mockJugadores = [
    { jugador_id: 1, nombre_jugador: 'Juan Pérez', dorsal: 10 },
    { jugador_id: 2, nombre_jugador: 'Carlos López', dorsal: 7 },
    { jugador_id: 3, nombre_jugador: 'Martín Gómez', dorsal: 5 },
    { jugador_id: 4, nombre_jugador: 'Diego Torres', dorsal: 3 },
    { jugador_id: 5, nombre_jugador: 'Lucas Sánchez', dorsal: 1 },
    { jugador_id: 6, nombre_jugador: 'Andrés Rojas', dorsal: 9 },
];

const mockComportamientos = [
    { comportamiento_id: 101, nombre: 'Ataque' },
    { comportamiento_id: 102, nombre: 'Defensa' }
];

describe('ModalFriendlyInvite', () => {

    it('no renderiza nada si isOpen es falso', () => {
        render(
            <ModalFriendlyInvite
                isOpen={false}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );
        expect(screen.queryByText(/Invitar a/i)).not.toBeInTheDocument();
    });

    it('renderiza el título y el nombre del club invitado al abrirse', () => {
        render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );
        expect(screen.getByText('Invitar a Club Rival')).toBeInTheDocument();
    });

    it('habilita el botón Crear sólo cuando SelectorJugadores reporta una selección válida', () => {
        render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );

        // Al inicio, está deshabilitado
        expect(screen.getByText('Crear')).toBeDisabled();

        // Completamos todo el flujo para validar el form
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        const comp101 = mockComportamientos[0];
        const comp102 = mockComportamientos[1];

        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp101.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp102.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp101.comportamiento_id } });

        fireEvent.click(screen.getByText('Diego Torres').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Lucas Sánchez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Andrés Rojas').closest('.jugador-item'));

        // Ahora el botón Crear debe estar habilitado
        expect(screen.getByText('Crear')).not.toBeDisabled();
    });

    it('llama a onCreateAmistoso con los ids correctos al enviar el formulario', () => {
        const handleCreate = vi.fn();
        render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onClose={vi.fn()}
                onCreateAmistoso={handleCreate}
            />
        );

        // Titulares: jugadores 1, 2, 3
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Asignamos comportamientos a los titulares
        const comp101 = mockComportamientos[0];
        const comp102 = mockComportamientos[1];

        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp101.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp102.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp101.comportamiento_id } });

        // Suplentes: jugadores 4, 5, 6
        fireEvent.click(screen.getByText('Diego Torres').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Lucas Sánchez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Andrés Rojas').closest('.jugador-item'));

        fireEvent.click(screen.getByText('Crear'));

        expect(handleCreate).toHaveBeenCalledTimes(1);
        expect(handleCreate).toHaveBeenCalledWith(
            mockClubInvitado.club_id,
            [
                { id_jugador: 1, id_comportamiento: 101 },
                { id_jugador: 2, id_comportamiento: 102 },
                { id_jugador: 3, id_comportamiento: 101 }
            ],
            [
                { id_jugador: 4 },
                { id_jugador: 5 },
                { id_jugador: 6 }
            ]
        );
    });

    it('llama a onClose al hacer click en Cancelar', () => {
        const handleClose = vi.fn();
        render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={handleClose}
                onCreateAmistoso={vi.fn()}
            />
        );

        fireEvent.click(screen.getByText('Cancelar'));
        expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('no renderiza nada si clubInvitado o jugadores no están presentes', () => {
        const { container } = render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={null}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );
        expect(container.firstChild).toBeNull();
    });

    it('no llama a onCreateAmistoso si se simula submit con formulario inválido', () => {
        const handleCreate = vi.fn();
        render(
            <ModalFriendlyInvite
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onClose={vi.fn()}
                onCreateAmistoso={handleCreate}
            />
        );

        // Simulamos submit en el formulario (bypass al botón disabled)
        const form = screen.getByRole('button', { name: 'Crear' }).closest('form');
        fireEvent.submit(form);

        expect(handleCreate).not.toHaveBeenCalled();
    });
});
