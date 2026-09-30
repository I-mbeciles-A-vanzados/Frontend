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
});