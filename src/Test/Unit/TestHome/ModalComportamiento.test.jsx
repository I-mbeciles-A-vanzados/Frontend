import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ModalComportamiento from '../../../Containers/Home/Components/ModalComportamiento.jsx';

describe('ModalComportamiento', () => {

    it('no renderiza nada si isOpen es false', () => {
        const { container } = render(
            <ModalComportamiento
                isOpen={false}
                onClose={vi.fn()}
                comportamiento={{ nombre: 'Presión alta', codigo: 'print("hola")' }}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it('muestra el nombre y el código cuando está abierto', () => {
        render(
            <ModalComportamiento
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
            <ModalComportamiento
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
            <ModalComportamiento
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
            <ModalComportamiento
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
        const { container } = render(<ModalComportamiento />);
        expect(container.firstChild).toBeNull();
    });
});