import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PlayersSelect from '../../../Containers/Home/Components/PlayersSelect.jsx';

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

describe('PlayersSelect', () => {

    it('muestra la lista de jugadores al renderizarse', () => {
        render(
            <PlayersSelect
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onSelectionChange={vi.fn()}
            />
        );
        mockJugadores.forEach(j => {
            expect(screen.getByText(j.nombre_jugador)).toBeInTheDocument();
        });
    });

    it('cambia automáticamente al paso SUPLENTES al seleccionar 3 titulares y asignarles comportamiento', () => {
        render(
            <PlayersSelect
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onSelectionChange={vi.fn()}
            />
        );

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // No debe haber pasado al paso 2 todavía
        expect(screen.queryByText(/Paso 2: Selecciona 3 jugadores SUPLENTES/i)).not.toBeInTheDocument();

        // Asignamos comportamientos a los 3 titulares
        const comp1 = mockComportamientos[0];
        const comp2 = mockComportamientos[1];

        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp2.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

        // Debe pasar automáticamente al paso 2
        expect(screen.getByText(/Paso 2: Selecciona 3 jugadores SUPLENTES/i)).toBeInTheDocument();
    });

    it('no permite elegir un mismo jugador como titular y suplente', () => {
        render(
            <PlayersSelect
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onSelectionChange={vi.fn()}
            />
        );

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        // Asignamos comportamientos para pasar a suplentes
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: '101' } });
        fireEvent.change(selects[1], { target: { value: '102' } });
        fireEvent.change(selects[2], { target: { value: '101' } });

        // Ahora estamos en SUPLENTES. Los titulares NO están deshabilitados
        // (se pueden clickear para deseleccionarlos y volver a TITULARES).
        const jugadorTitular = screen.getByText('Juan Pérez').closest('.jugador-item');
        expect(jugadorTitular).not.toHaveClass('is-disabled');

        // Al hacer click en un titular desde SUPLENTES, se deselecciona
        // y se vuelve al paso TITULARES
        fireEvent.click(jugadorTitular);
        expect(screen.getByText(/Paso 1: Selecciona 3 jugadores TITULARES/i)).toBeInTheDocument();
        // El jugador ya no es titular
        expect(jugadorTitular).not.toHaveClass('is-titular');
    });

    it('emite onSelectionChange con isFormValid=true cuando se seleccionan 3 titulares y 3 suplentes', () => {
        const handleSelectionChange = vi.fn();

        render(
            <PlayersSelect
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onSelectionChange={handleSelectionChange}
            />
        );

        // Al inicio debe emitir con isFormValid = false
        expect(handleSelectionChange).toHaveBeenCalledWith(expect.objectContaining({ isFormValid: false }));

        // Seleccionamos 3 titulares
        fireEvent.click(screen.getByText('Juan Pérez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Carlos López').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Martín Gómez').closest('.jugador-item'));

        const comp1 = mockComportamientos[0];
        const comp2 = mockComportamientos[1];
        // Asignamos comportamientos a los titulares
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp2.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id }});

        // Seleccionamos 3 suplentes
        fireEvent.click(screen.getByText('Diego Torres').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Lucas Sánchez').closest('.jugador-item'));
        fireEvent.click(screen.getByText('Andrés Rojas').closest('.jugador-item'));

        // La ultima llamada debe indicar isFormValid = true
        const lastCall = handleSelectionChange.mock.calls[handleSelectionChange.mock.calls.length - 1][0];
        expect(lastCall.isFormValid).toBe(true);
        expect(lastCall.titularesIds).toEqual([1, 2, 3]);
        expect(lastCall.suplentesIds).toEqual([4, 5, 6]);
    });

    it('permite deseleccionar un titular clickeando dos veces sobre él', () => {
        render(
            <PlayersSelect
                jugadores={mockJugadores}
                comportamientos={mockComportamientos}
                onSelectionChange={vi.fn()}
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
