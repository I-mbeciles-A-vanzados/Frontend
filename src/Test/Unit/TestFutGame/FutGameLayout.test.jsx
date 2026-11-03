import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FutGameLayout from '../../../Containers/FutGame/Components/FutGameLayout';

// Mocks de componentes secundarios para aislar la prueba del Timer
vi.mock('../../../Containers/FutGame/Components/ClubInfo', () => ({
    default: () => <div data-testid="club-info-mock" />,
}));

vi.mock('../../../Containers/FutGame/Components/FinishedGame', () => ({
    default: () => <div data-testid="modal-fin-partido-mock" />,
}));

describe('Timer', () => {
    const mockClubIzq = { id: 1, nombre: 'Club Izquierda', avatar: 'logo1.png' };
    const mockClubDer = { id: 2, nombre: 'Club Derecha', avatar: 'logo2.png' };

    const defaultProps = {
        clubIzq: mockClubIzq,
        clubDer: mockClubDer,
        comportamientos: [],
        currentClubId: 1,
        golesPorClub: {},
        canvasRef: { current: null },
        datosFinPartido: null,
        onCerrarModalFP: vi.fn(),
    };

    it('renderiza el valor de inicio "00:00"', () => {
        render(<FutGameLayout {...defaultProps} />);

        const timerElement = screen.getByText('00:00');
        expect(timerElement).toBeInTheDocument();
        expect(timerElement).toHaveClass('timer');
    });

    it('renderiza correctamente el tiempo formateado proporcionado en el objeto timer', () => {
        const timerProps = {
            tiempoFormateado: '04:15',
            estadoPartido: 'JUGANDO',
        };

        render(<FutGameLayout {...defaultProps} timer={timerProps} />);

        expect(screen.getByText('04:15')).toBeInTheDocument();
    });
});