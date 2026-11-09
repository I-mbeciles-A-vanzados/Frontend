import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CambiarAlineacion from '../../../Containers/Leagues/Components/ChangeLineup.jsx';
import { useLigaContext, useUserContext } from '../../../Context/createContext.jsx';
import HttpService from '../../../Services/HttpService.js';

// Estado mutable para controlar el mock del PlayersSelect
const state = vi.hoisted(() => ({ formValido: true }));

vi.mock('../../../Context/createContext.jsx', () => ({
    useLigaContext: vi.fn(),
    useUserContext: vi.fn(),
}));

vi.mock('../../../Services/HttpService.js', () => ({
    default: {
        cambiarAlineacion: vi.fn(),
    },
}));

const mockPlayersSelectProps = vi.fn();

vi.mock('../../../Containers/Home/Components/PlayersSelect.jsx', () => ({
    default: (props) => {
        mockPlayersSelectProps(props);
        const { onSelectionChange } = props;

        useEffect(() => {
            onSelectionChange(
                state.formValido
                    ? {
                          titularesIds: [1, 2],
                          suplentesIds: [3],
                          comportamientosSeleccionados: {
                              1: { comportamiento_id: 101, nombre: 'Ataque' },
                              2: { comportamiento_id: 102, nombre: 'Defensa' },
                          },
                          isFormValid: true,
                      }
                    : {
                          titularesIds: [],
                          suplentesIds: [],
                          comportamientosSeleccionados: {},
                          isFormValid: false,
                      }
            );
        }, [onSelectionChange]);

        return <div data-testid="players-select-mock" />;
    },
}));

describe('CambiarAlineacion', () => {
    const mockSetAlineacion = vi.fn();
    const mockGuardarAlineacion = vi.fn();
    const mockOnClose = vi.fn();

    const defaultLigaContext = {
        ligaId: 'liga-100',
        alineacion: {
            titulares: [
                { id_jugador: '1', id_comportamiento: 101 },
                { id_jugador: '2', id_comportamiento: 102 },
            ],
            suplentes: [{ id_jugador: '3' }],
        },
        setAlineacion: mockSetAlineacion,
        guardarAlineacionLiga: mockGuardarAlineacion,
        partidoEnCurso: false,
    };

    const defaultUserContext = {
        clubInfo: { id: 'club-50' },
        comportamientos: [
            { comportamiento_id: 101, nombre: 'Ataque' },
            { comportamiento_id: 102, nombre: 'Defensa' },
        ],
        token: 'fake-token-abc',
        jugadores: [
            { jugador_id: 1, nombre: 'Messi', dorsal: 10, pacss: { speed: 90 } },
            { jugador_id: 2, nombre: 'De Paul', dorsal: 7, pacss: { speed: 85 } },
            { jugador_id: 3, nombre: 'Dibu', dorsal: 23, pacss: { speed: 88 } },
        ],
    };

    beforeEach(() => {
        vi.clearAllMocks();
        state.formValido = true;
        vi.mocked(useLigaContext).mockReturnValue(defaultLigaContext);
        vi.mocked(useUserContext).mockReturnValue(defaultUserContext);
    });

    it('no renderiza nada si isOpen es false', () => {
        const { container } = render(<CambiarAlineacion isOpen={false} onClose={mockOnClose} />);
        expect(container.firstChild).toBeNull();
    });

    it('renderiza encabezado, botón cerrar y el selector de jugadores si isOpen es true', () => {
        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        expect(screen.getByRole('heading', { level: 3, name: /cambiar alineación/i })).toBeInTheDocument();
        expect(screen.getByTestId('players-select-mock')).toBeInTheDocument();

        const botonCerrar = screen.getByRole('button', { name: '×' });
        fireEvent.click(botonCerrar);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('formatea e integra los datos de los jugadores de la alineación para PlayersSelect', () => {
        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        expect(mockPlayersSelectProps).toHaveBeenCalledWith(
            expect.objectContaining({
                jugadores: [
                    { id_jugador: '1', id_comportamiento: 101 },
                    { id_jugador: '2', id_comportamiento: 102 },
                    { id_jugador: '3' },
                ],
                comportamientos: defaultUserContext.comportamientos,
            })
        );
    });

    it('deshabilita el botón de confirmar cuando el formulario es inválido', () => {
        state.formValido = false;

        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        const botonConfirmar = screen.getByRole('button', { name: /cambiar/i });
        expect(botonConfirmar).toBeDisabled();

        fireEvent.click(botonConfirmar);
        expect(HttpService.cambiarAlineacion).not.toHaveBeenCalled();
    });

    it('deshabilita el botón y muestra "Partido en curso" cuando partidoEnCurso es true', () => {
        vi.mocked(useLigaContext).mockReturnValue({
            ...defaultLigaContext,
            partidoEnCurso: true,
        });

        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        const botonConfirmar = screen.getByRole('button', { name: /partido en curso/i });
        expect(botonConfirmar).toBeDisabled();
    });

    it('ejecuta setAlineacion con los arreglos de titulares y suplentes mapeados con sus datos completos', async () => {
        HttpService.cambiarAlineacion.mockResolvedValueOnce({ ok: true });

        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        const botonConfirmar = screen.getByRole('button', { name: /cambiar/i });
        fireEvent.click(botonConfirmar);

        await waitFor(() => {
            expect(HttpService.cambiarAlineacion).toHaveBeenCalledWith(
                'liga-100',
                'club-50',
                {
                    titulares: [
                        { id_jugador: 1, id_comportamiento: 101 },
                        { id_jugador: 2, id_comportamiento: 102 },
                    ],
                    suplentes: [
                        { id_jugador: 3, id_comportamiento: null },
                    ],
                },
                'fake-token-abc'
            );

            expect(mockSetAlineacion).toHaveBeenCalledWith({
                titulares: [
                    {
                        jugador_id: 1,
                        nombre: 'Messi',
                        dorsal: 10,
                        comportamiento_id: 101,
                        comportamiento_nombre: 'Ataque',
                        pacss: { speed: 90 },
                    },
                    {
                        jugador_id: 2,
                        nombre: 'De Paul',
                        dorsal: 7,
                        comportamiento_id: 102,
                        comportamiento_nombre: 'Defensa',
                        pacss: { speed: 85 },
                    },
                ],
                suplentes: [
                    {
                        jugador_id: 3,
                        nombre: 'Dibu',
                        dorsal: 23,
                        comportamiento_id: null,
                        comportamiento_nombre: null,
                        pacss: { speed: 88 },
                    },
                ],
            });

            expect(mockOnClose).toHaveBeenCalledTimes(1);
        });
    });

    it('guarda la nueva alineación de este club en esta liga para poder recuperarla al reingresar', async () => {
        HttpService.cambiarAlineacion.mockResolvedValueOnce({ ok: true });

        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        fireEvent.click(screen.getByRole('button', { name: /cambiar/i }));

        await waitFor(() => {
            expect(mockGuardarAlineacion).toHaveBeenCalledTimes(1);
        });

        const [ligaId, clubId, alineacionGuardada] = mockGuardarAlineacion.mock.calls[0];
        expect(ligaId).toBe('liga-100');
        expect(clubId).toBe('club-50');
        expect(alineacionGuardada).toEqual(mockSetAlineacion.mock.calls[0][0]);
    });

    it('captura el error si el backend falla al cambiar la alineación y rehabilita el estado', async () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.cambiarAlineacion.mockRejectedValueOnce({
            response: { data: { detail: 'Error de servidor simulado' } },
        });

        render(<CambiarAlineacion isOpen={true} onClose={mockOnClose} />);

        const botonConfirmar = screen.getByRole('button', { name: /cambiar/i });
        fireEvent.click(botonConfirmar);

        await waitFor(() => {
            expect(consoleErrorSpy).toHaveBeenCalledWith('Detalle de error:', 'Error de servidor simulado');
            expect(mockSetAlineacion).not.toHaveBeenCalled();
            expect(mockGuardarAlineacion).not.toHaveBeenCalled();
            expect(mockOnClose).not.toHaveBeenCalled();
        });

        consoleErrorSpy.mockRestore();
    });
});