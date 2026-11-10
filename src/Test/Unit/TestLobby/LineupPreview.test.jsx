import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PrevisualizacionAlineacion from '../../../Containers/Leagues/Components/LineupPreview.jsx';
import { useLigaContext } from '../../../Context/createContext.jsx';

// Mock del contexto
vi.mock('../../../Context/createContext.jsx', () => ({
    useLigaContext: vi.fn(),
}));

// Mock del componente hijo PrevisualizacionJugador para aislar la prueba
vi.mock('../../../Containers/Leagues/Components/PlayerPreview.jsx', () => ({
    default: ({ jugador }) => (
        <div data-testid="player-preview-mock">
            {jugador.nombre}
        </div>
    ),
}));

describe('PrevisualizacionAlineacion', () => {
    const titularesMock = [
        { jugador_id: 1, nombre: 'Messi', dorsal: 10 },
        { jugador_id: 2, nombre: 'De Paul', dorsal: 7 },
    ];

    const suplentesMock = [
        { jugador_id: 3, nombre: 'Dibu', dorsal: 23 },
    ];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('no se rompe si no hay alineación guardada (valor por defecto [])', () => {
        vi.mocked(useLigaContext).mockReturnValue({
            alineacion: [],
        });

        render(<PrevisualizacionAlineacion />);

        expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
        expect(screen.queryAllByTestId('player-preview-mock')).toHaveLength(0);
    });

    it('renderiza correctamente los títulos de titulares y suplentes', () => {
        vi.mocked(useLigaContext).mockReturnValue({
            alineacion: { titulares: [], suplentes: [] },
        });

        render(<PrevisualizacionAlineacion />);

        expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
    });

    it('renderiza la lista de titulares y suplentes cuando existen en el contexto', () => {
        vi.mocked(useLigaContext).mockReturnValue({
            alineacion: {
                titulares: titularesMock,
                suplentes: suplentesMock,
            },
        });

        render(<PrevisualizacionAlineacion />);

        const jugadoresRenderizados = screen.getAllByTestId('player-preview-mock');
        expect(jugadoresRenderizados).toHaveLength(3);

        expect(screen.getByText('Messi')).toBeInTheDocument();
        expect(screen.getByText('De Paul')).toBeInTheDocument();
        expect(screen.getByText('Dibu')).toBeInTheDocument();
    });
});