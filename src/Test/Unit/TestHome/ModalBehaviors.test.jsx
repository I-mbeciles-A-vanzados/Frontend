import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ModalBehaviors from '../../../Containers/Home/Components/ModalBehaviors.jsx';

describe('ModalBehaviors', () => {

    it('no renderiza nada si isOpen es false', () => {
        const { container } = render(
            <ModalBehaviors
                isOpen={false}
                onClose={vi.fn()}
                comportamiento={{ nombre: 'Presión alta', codigo: 'print("hola")' }}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it('muestra el nombre y el código cuando está abierto', () => {
        render(
            <ModalBehaviors
                isOpen={true}
                onClose={vi.fn()}
                comportamiento={{ nombre: 'Presión alta', codigo: 'print("hola")' }}
            />
        );

        expect(screen.getByRole('heading', { level: 2, name: 'Presión alta' })).toBeInTheDocument();
        expect(screen.getByText('print("hola")')).toBeInTheDocument();
    });

    it('cierra al hacer click en la X', () => {
        const onClose = vi.fn();

        render(
            <ModalBehaviors
                isOpen={true}
                onClose={onClose}
                comportamiento={{ nombre: 'Presión alta', codigo: 'print("hola")' }}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'X' }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('cierra al hacer click en el background overlay', () => {
        const onClose = vi.fn();

        const { container } = render(
            <ModalBehaviors
                isOpen={true}
                onClose={onClose}
                comportamiento={{ nombre: 'Test', codigo: 'pass' }}
            />
        );

        // La div-modal es el wrapper (primer elemento hijo)
        fireEvent.click(container.firstChild);

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('no propaga el click si se clickea dentro del div-codigo', () => {
        const onClose = vi.fn();

        const { container } = render(
            <ModalBehaviors
                isOpen={true}
                onClose={onClose}
                comportamiento={{ nombre: 'Test', codigo: 'pass' }}
            />
        );

        const divCodigo = container.querySelector('.div-codigo');
        fireEvent.click(divCodigo);

        expect(onClose).not.toHaveBeenCalled();
    });

    it('renderiza null con las props por defecto', () => {
        const { container } = render(<ModalBehaviors />);
        expect(container.firstChild).toBeNull();
    });

    it('muestra el botón Eliminar para un comportamiento propio', () => {
        render(
            <ModalBehaviors
                isOpen={true}
                onClose={vi.fn()}
                comportamiento={{ comportamiento_id: 5, nombre: 'Test', codigo: 'pass', es_default: false }}
            />
        );

        expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
    });

    it('no muestra el botón Eliminar para un comportamiento predeterminado', () => {
        render(
            <ModalBehaviors
                isOpen={true}
                onClose={vi.fn()}
                comportamiento={{ comportamiento_id: 1, nombre: 'Default', codigo: 'pass', es_default: true }}
            />
        );

        expect(screen.queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument();
    });

    it('llama a onEliminar con el comportamiento al hacer click en Eliminar', async () => {
        const onEliminar = vi.fn().mockResolvedValue();
        const comportamiento = { comportamiento_id: 5, nombre: 'Test', codigo: 'pass', es_default: false };

        render(
            <ModalBehaviors
                isOpen={true}
                onClose={vi.fn()}
                comportamiento={comportamiento}
                onEliminar={onEliminar}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

        await waitFor(() => {
            expect(onEliminar).toHaveBeenCalledWith(comportamiento);
        });
    });

    it('muestra el mensaje de error del backend si onEliminar falla', async () => {
        const onEliminar = vi.fn().mockRejectedValue({
            response: { data: { error: 'No se puede eliminar un comportamiento mientras el usuario está en un partido activo' } }
        });

        render(
            <ModalBehaviors
                isOpen={true}
                onClose={vi.fn()}
                comportamiento={{ comportamiento_id: 5, nombre: 'Test', codigo: 'pass', es_default: false }}
                onEliminar={onEliminar}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

        expect(
            await screen.findByText('No se puede eliminar un comportamiento mientras el usuario está en un partido activo')
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
    });

    it('no llama a onEliminar al cerrar con la X', () => {
        const onEliminar = vi.fn();
        const onClose = vi.fn();

        render(
            <ModalBehaviors
                isOpen={true}
                onClose={onClose}
                comportamiento={{ comportamiento_id: 5, nombre: 'Test', codigo: 'pass', es_default: false }}
                onEliminar={onEliminar}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'X' }));

        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onEliminar).not.toHaveBeenCalled();
    });
});