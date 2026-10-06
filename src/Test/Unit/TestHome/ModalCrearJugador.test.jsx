import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalCrearJugador from '../../../Containers/Home/Components/ModalCrearJugador.jsx';

describe('ModalCrearJugador', () => {
    it('no renderiza nada si isOpen es falso', () => {
        render(<ModalCrearJugador isOpen={false} />);
        expect(screen.queryByText('Crear Jugador')).not.toBeInTheDocument();
    });

    it('renderiza correctamente si isOpen es verdadero', () => {
        render(<ModalCrearJugador isOpen={true} />);
        expect(screen.getByText('Crear Jugador')).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre del Jugador/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Número de Camiseta/i)).toBeInTheDocument();
    });

    it('llama a onClose al hacer click en Cancelar', () => {
        const handleClose = vi.fn();
        render(<ModalCrearJugador isOpen={true} onClose={handleClose} />);
        
        fireEvent.click(screen.getByText('Cancelar'));
        
        expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('el botón Crear está deshabilitado si la suma no es 300', () => {
        render(<ModalCrearJugador isOpen={true} />);
        
        const btnCrear = screen.getByText('Crear');
        // Por defecto la suma es 60*5 = 300, así que debería estar habilitado.
        expect(btnCrear).not.toBeDisabled();
        
        // Cambiamos un atributo para que la suma no sea 300
        const inputsNumero = screen.getAllByRole('spinbutton');
        // inputsNumero contiene Dorsal y los 5 atributos
        // El index 1 debería ser el primer atributo (Power) porque el index 0 es el dorsal
        fireEvent.change(inputsNumero[1], { target: { value: '80' } });
        
        // Ahora la suma es 320, debe estar deshabilitado
        expect(btnCrear).toBeDisabled();
    });

    it('llama a onCrearJugador con los datos correctos si la suma es 300', () => {
        const handleCrearJugador = vi.fn();
        render(<ModalCrearJugador isOpen={true} onCrearJugador={handleCrearJugador} onClose={() => {}} />);
        
        // Llenar datos básicos
        fireEvent.change(screen.getByLabelText(/Nombre del Jugador/i), { target: { value: 'Test Player' } });
        fireEvent.change(screen.getByLabelText(/Número de Camiseta/i), { target: { value: '10' } });
        
        // La suma ya es 300 por defecto
        const btnCrear = screen.getByText('Crear');
        fireEvent.click(btnCrear);
        
        expect(handleCrearJugador).toHaveBeenCalledTimes(1);
        expect(handleCrearJugador).toHaveBeenCalledWith({
            nombre_jugador: 'Test Player',
            dorsal: 10,
            power: 60,
            agility: 60,
            control: 60,
            speed: 60,
            strength: 60
        });
    });

    it('actualiza los otros atributos (agility, control, speed, strength) y previene submit si suma != 300', () => {
        const handleCrearJugador = vi.fn();
        render(<ModalCrearJugador isOpen={true} onCrearJugador={handleCrearJugador} onClose={() => {}} />);

        const inputsNumero = screen.getAllByRole('spinbutton');
        // Dorsal es 0, Atributos son 1 a 5
        fireEvent.change(inputsNumero[2], { target: { value: '50' } }); // Agility
        fireEvent.change(inputsNumero[3], { target: { value: '70' } }); // Control
        fireEvent.change(inputsNumero[4], { target: { value: '40' } }); // Speed
        fireEvent.change(inputsNumero[5], { target: { value: '50' } }); // Strength

        // Suma actual: 60(P) + 50(A) + 70(C) + 40(S) + 50(St) = 270 (Inválido)
        const btnCrear = screen.getByText('Crear');
        expect(btnCrear).toBeDisabled();

        // Forzar submit en el form
        fireEvent.submit(screen.getByRole('button', { name: 'Crear' }).closest('form'));
        expect(handleCrearJugador).not.toHaveBeenCalled();
    });

    it('llama a onCrearJugador (fallback) si se pasa evento al submit', () => {
        // En el componente onCrearJugador tiene uso opcional con onCrearJugador?.(datosJugador)
        render(<ModalCrearJugador isOpen={true} />);
        
        const inputsNumero = screen.getAllByRole('spinbutton');
        fireEvent.change(screen.getByLabelText(/Nombre del Jugador/i), { target: { value: 'Opcional' } });
        fireEvent.change(inputsNumero[0], { target: { value: '11' } });

        // Suma es 300
        const form = screen.getByRole('button', { name: 'Crear' }).closest('form');
        expect(() => fireEvent.submit(form)).not.toThrow();
    });
});
