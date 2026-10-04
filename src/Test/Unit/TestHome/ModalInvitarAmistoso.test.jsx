import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalInvitarAmistoso from '../../../Containers/Home/Components/ModalInvitarAmistoso.jsx';

const mockClubInvitado = { id: 99, nombre: 'Club Rival' };

const mockJugadores = [
    { jugador_id: 1, nombre_jugador: 'Juan Pérez', dorsal: 10 },
    { jugador_id: 2, nombre_jugador: 'Carlos López', dorsal: 7 },
    { jugador_id: 3, nombre_jugador: 'Martín Gómez', dorsal: 5 },
    { jugador_id: 4, nombre_jugador: 'Diego Torres', dorsal: 3 },
    { jugador_id: 5, nombre_jugador: 'Lucas Sánchez', dorsal: 1 },
    { jugador_id: 6, nombre_jugador: 'Andrés Rojas', dorsal: 9 },
];

describe('ModalInvitarAmistoso', () => {

    it('no renderiza nada si isOpen es falso', () => {
        render(
            <ModalInvitarAmistoso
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
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );
        expect(screen.getByText('Invitar a Club Rival')).toBeInTheDocument();
    });

    it('muestra la lista de jugadores al abrirse', () => {
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );
        mockJugadores.forEach(j => {
            expect(screen.getByText(j.nombre_jugador)).toBeInTheDocument();
        });
    });

    it('cambia automáticamente al paso SUPLENTES al seleccionar 3 titulares', () => {
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Debe pasar automáticamente al paso 2
        expect(screen.getByText(/Paso 2: Selecciona 3 jugadores SUPLENTES/i)).toBeInTheDocument();
    });

    it('no permite elegir un mismo jugador como titular y suplente', () => {
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Ahora estamos en SUPLENTES. Intentamos clickear un titular (debe estar deshabilitado).
        const jugadorTitular = screen.getByText('Juan Pérez').closest('.jugador-item');
        expect(jugadorTitular).toHaveClass('is-disabled');
    });

    it('habilita el botón Crear sólo cuando se seleccionan 3 titulares y 3 suplentes', () => {
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Todavía el botón Crear debe estar deshabilitado
        expect(screen.getByText('Crear')).toBeDisabled();

        // Seleccionamos 3 suplentes
        fireEvent.click(screen.getByText('Diego Torres').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Lucas Sánchez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Andrés Rojas').closest('.jugador-item'));

        // Ahora el botón Crear debe estar habilitado
        expect(screen.getByText('Crear')).not.toBeDisabled();
    });

    it('llama a onCreateAmistoso con los ids correctos al enviar el formulario', () => {
        const handleCreate = vi.fn();
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={handleCreate}
            />
        );

        // Titulares: jugadores 1, 2, 3
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Suplentes: jugadores 4, 5, 6
        fireEvent.click(screen.getByText('Diego Torres').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Lucas Sánchez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Andrés Rojas').closest('.jugador-item'));

        fireEvent.click(screen.getByText('Crear'));

        expect(handleCreate).toHaveBeenCalledTimes(1);
        expect(handleCreate).toHaveBeenCalledWith(
            mockClubInvitado.id,
            [1, 2, 3],
            [4, 5, 6]
        );
    });

    it('llama a onClose al hacer click en Cancelar', () => {
        const handleClose = vi.fn();
        render(
            <ModalInvitarAmistoso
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

    it('permite deseleccionar un titular clickeando dos veces sobre él', () => {
        render(
            <ModalInvitarAmistoso
                isOpen={true}
                clubInvitado={mockClubInvitado}
                jugadores={mockJugadores}
                onClose={vi.fn()}
                onCreateAmistoso={vi.fn()}
            />
        );

        const jugadorItem = screen.getByText('Juan Pérez').closest('.jugador-item');

        // Primer click: se selecciona como titular
        fireEvent.click(jugadorItem);
        expect(jugadorItem).toHaveClass('is-titular');

        // Segundo click: se deselecciona
        fireEvent.click(jugadorItem);
        expect(jugadorItem).not.toHaveClass('is-titular');
    });
});
