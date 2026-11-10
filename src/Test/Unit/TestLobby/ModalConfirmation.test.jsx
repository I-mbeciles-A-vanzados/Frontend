import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalConfirmacion from '../../../Containers/Leagues/Components/ModalConfirmation.jsx';

describe('ModalConfirmacion', () => {
    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        onConfirm: vi.fn(),
        titulo: 'Abandonar Liga',
        mensaje: '¿Estás seguro que quieres abandonar la liga?',
        textoBotonConfirmar: 'Abandonar',
        textoBotonCancelar: 'Cancelar',
    };

    it('no renderiza nada cuando isOpen es false', () => {
        const { container } = render(
            <ModalConfirmacion {...defaultProps} isOpen={false} />
        );

        expect(container.firstChild).toBeNull();
    });

    it('renderiza el título, mensaje y textos de los botones cuando isOpen es true', () => {
        render(<ModalConfirmacion {...defaultProps} />);

        expect(screen.getByRole('heading', { name: 'Abandonar Liga' })).toBeInTheDocument();
        expect(screen.getByText('¿Estás seguro que quieres abandonar la liga?')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Abandonar' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    });

    it('ejecuta la función onConfirm al hacer clic en el botón de confirmar', () => {
        const onConfirmMock = vi.fn();
        render(<ModalConfirmacion {...defaultProps} onConfirm={onConfirmMock} />);

        const botonConfirmar = screen.getByRole('button', { name: 'Abandonar' });
        fireEvent.click(botonConfirmar);

        expect(onConfirmMock).toHaveBeenCalledTimes(1);
    });

    it('ejecuta la función onClose al hacer clic en el botón de cancelar', () => {
        const onCloseMock = vi.fn();
        render(<ModalConfirmacion {...defaultProps} onClose={onCloseMock} />);

        const botonCancelar = screen.getByRole('button', { name: 'Cancelar' });
        fireEvent.click(botonCancelar);

        expect(onCloseMock).toHaveBeenCalledTimes(1);
    });
});