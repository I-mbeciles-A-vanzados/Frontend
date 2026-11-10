import { render, screen, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import Pausa from '../../../Containers/FutGame/Components/Pause.jsx';

describe('Componente Pausa', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.runOnlyPendingTimers();
        vi.useRealTimers();
    });

    it('no renderiza el cartel de pausa por defecto cuando el estado es distinto de "PAUSADO"', () => {
        const timerProps = { estadoPartido: 'JUGANDO' };

        render(<Pausa timer={timerProps} />);

        expect(screen.queryByText('PAUSA')).not.toBeInTheDocument();
    });

    it('no renderiza el cartel si timer es un objeto vacío o no incluye estadoPartido', () => {
        render(<Pausa timer={{}} />);

        expect(screen.queryByText('PAUSA')).not.toBeInTheDocument();
    });

    it('muestra el cartel de pausa cuando estadoPartido es "PAUSADO"', () => {
        const timerProps = { estadoPartido: 'PAUSADO' };

        render(<Pausa timer={timerProps} />);

        const tituloPausa = screen.getByRole('heading', { level: 1, name: /PAUSA/i });
        expect(tituloPausa).toBeInTheDocument();
        expect(tituloPausa).toHaveClass('modal-pausa-titulo');
    });

    it('oculta el cartel de pausa automáticamente transcurridos 3 segundos', () => {
        const timerProps = { estadoPartido: 'PAUSADO' };

        render(<Pausa timer={timerProps} />);

        expect(screen.getByText('PAUSA')).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(3000);
        });

        expect(screen.queryByText('PAUSA')).not.toBeInTheDocument();
    });

    it('oculta el cartel inmediatamente si el estado cambia antes de cumplirse los 3 segundos', () => {
        const { rerender } = render(<Pausa timer={{ estadoPartido: 'PAUSADO' }} />);

        expect(screen.getByText('PAUSA')).toBeInTheDocument();

        rerender(<Pausa timer={{ estadoPartido: 'JUGANDO' }} />);

        expect(screen.queryByText('PAUSA')).not.toBeInTheDocument();
    });

    it('limpia el setTimeout pendiente al desmontar el componente para evitar fugas de memoria', () => {
        const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
        const { unmount } = render(<Pausa timer={{ estadoPartido: 'PAUSADO' }} />);

        unmount();

        expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
        clearTimeoutSpy.mockRestore();
    });
});