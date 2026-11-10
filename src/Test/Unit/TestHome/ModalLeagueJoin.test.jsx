import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModalLeagueJoin from '../../../Containers/Home/Components/ModalLeagueJoin.jsx';
import { useLigaContext } from '../../../Context/createContext.jsx';

const state = vi.hoisted(() => ({ formValido: true }));

vi.mock('../../../Context/createContext.jsx', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useLigaContext: vi.fn(),
    };
});

vi.mock('../../../Containers/Home/Components/PlayersSelect', () => ({
    default: ({ onSelectionChange }) => {
        useEffect(() => {
            onSelectionChange(state.formValido ? 
                {
                    titularesIds: [1, 2, 3],
                    suplentesIds: [4, 5, 6],
                    comportamientosSeleccionados: { 
                        1: { comportamiento_id: 101, nombre: 'Ataque' }, 
                        2: { comportamiento_id: 102, nombre: 'Defensivo' }, 
                        3: { comportamiento_id: 103, nombre: 'Equilibrado' } 
                    },
                    isFormValid: true,
                } : {
                    titularesIds: [],
                    suplentesIds: [],
                    comportamientosSeleccionados: {},
                    isFormValid: false,
                });
        }, [onSelectionChange]);

        return <div data-testid="players-select"/>
    },
}));

const ligaPublica = { liga_id: 1, nombre_liga: 'Chiqui Tapia Boton', es_privada: false }
const ligaPrivada = { liga_id: 2, nombre_liga: 'Chiqui Tapia Boton shh', es_privada: true }

const datosEsperadosAPI = (clubId, data = {}) => ({
    club_id: clubId,
    seleccion: {
        titulares: [
            {id_jugador: 1, id_comportamiento: 101},
            {id_jugador: 2, id_comportamiento: 102},
            {id_jugador: 3, id_comportamiento: 103},
        ],
        suplentes: [{id_jugador: 4}, {id_jugador: 5}, {id_jugador: 6}],
    },
    ...data,
});

const mockJugadores = [
    { jugador_id: 1, nombre: 'Messi', dorsal: 10, speed: { speed: 90 } },
    { jugador_id: 2, nombre: 'De Paul', dorsal: 7, speed: { speed: 85 } },
    { jugador_id: 3, nombre: 'Di Maria', dorsal: 11, speed: { speed: 88 } },
    { jugador_id: 4, nombre: 'Dibu', dorsal: 23, speed: { speed: 70 } },
    { jugador_id: 5, nombre: 'Cuti', dorsal: 13, speed: { speed: 75 } },
    { jugador_id: 6, nombre: 'Molina', dorsal: 26, speed: { speed: 82 } },
];

const mockComportamientos = [
    { comportamiento_id: 101, nombre: 'Ataque' },
    { comportamiento_id: 102, nombre: 'Defensivo' },
    { comportamiento_id: 103, nombre: 'Equilibrado' },
];

const alineacionEsperadaContext = {
    titulares: [
        { jugador_id: 1, nombre: 'Messi', dorsal: 10, comportamiento_id: 101, comportamiento_nombre: 'Ataque', speed: { speed: 90 } },
        { jugador_id: 2, nombre: 'De Paul', dorsal: 7, comportamiento_id: 102, comportamiento_nombre: 'Defensivo', speed: { speed: 85 } },
        { jugador_id: 3, nombre: 'Di Maria', dorsal: 11, comportamiento_id: 103, comportamiento_nombre: 'Equilibrado', speed: { speed: 88 } },
    ],
    suplentes: [
        { jugador_id: 4, nombre: 'Dibu', dorsal: 23, comportamiento_id: null, comportamiento_nombre: null, speed: { speed: 70 } },
        { jugador_id: 5, nombre: 'Cuti', dorsal: 13, comportamiento_id: null, comportamiento_nombre: null, speed: { speed: 75 } },
        { jugador_id: 6, nombre: 'Molina', dorsal: 26, comportamiento_id: null, comportamiento_nombre: null, speed: { speed: 82 } },
    ],
};

const renderModal = (props = {}) => render(
    <ModalLeagueJoin
        isOpen={true}
        onClose={vi.fn()}
        liga={ligaPublica}
        clubId={7}
        onUnirse={vi.fn().mockResolvedValue({})}
        jugadores={mockJugadores}
        comportamientos={mockComportamientos}
        {...props}
    />
)

describe('ModalLeagueJoin', () => {
    const mockSetAlineacion = vi.fn();
    const mockGuardarAlineacion = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        state.formValido = true;
        vi.mocked(useLigaContext).mockReturnValue({
            setAlineacion: mockSetAlineacion,
            guardarAlineacionLiga: mockGuardarAlineacion,
        });
    });

    it('No renderiza nada si el modal está cerrado o no hay liga', () => {
        const { container } = render(
            <ModalLeagueJoin isOpen={false} liga={ligaPublica} clubId={7}/>
        )
        expect(container.firstChild).toBeNull();

        const { container: container2 } = render(
            <ModalLeagueJoin isOpen={true} liga={null} clubId={7}/>
        )
        expect(container2.firstChild).toBeNull();
    });

    it('Renderiza el título con el nombre de la liga y el selector de jugadores', () => {
        renderModal();

        expect(screen.getByText('Unirse a Chiqui Tapia Boton')).toBeInTheDocument()
        expect(screen.getByTestId('players-select')).toBeInTheDocument()
    })

    it('Con selección inválida el botón Aceptar está deshabilitado y no envía', () => {
        state.formValido = false;

        const onUnirseMock = vi.fn();
        renderModal({ onUnirse: onUnirseMock });

        const aceptarButton = screen.getByRole('button', { name: /Aceptar/i });
        expect(aceptarButton).toBeDisabled();

        fireEvent.click(aceptarButton);
        expect(onUnirseMock).not.toHaveBeenCalled();
    });

    it('Liga pública: no pide contraseña, envía la solicitud, actualiza alineación y cierra el modal', async () => {
        const onUnirseMock = vi.fn().mockResolvedValue({ ok: true });
        const onCloseMock = vi.fn();

        renderModal({ liga: ligaPublica, onUnirse: onUnirseMock, onClose: onCloseMock });

        expect(document.getElementById('contraseña-liga')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        await waitFor(() => {
            expect(onUnirseMock).toHaveBeenCalledTimes(1);
            expect(onUnirseMock).toHaveBeenCalledWith(1, datosEsperadosAPI(7));
            expect(mockSetAlineacion).toHaveBeenCalledTimes(1);
            expect(mockSetAlineacion).toHaveBeenCalledWith(alineacionEsperadaContext);
            expect(onCloseMock).toHaveBeenCalledTimes(1);
        });
    });

    it('Guarda la alineación de este club en la liga una vez que se unió con éxito', async () => {
        renderModal({ liga: ligaPublica });

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        await waitFor(() => {
            expect(mockGuardarAlineacion).toHaveBeenCalledTimes(1);
            expect(mockGuardarAlineacion).toHaveBeenCalledWith(1, 7, alineacionEsperadaContext);
        });
    });

    it('No guarda la alineación si unirse a la liga falla', async () => {
        const onUnirseMock = vi.fn().mockRejectedValue({ response: { status: 409 } });

        renderModal({ liga: ligaPublica, onUnirse: onUnirseMock });

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        await screen.findByRole('alert');
        expect(mockGuardarAlineacion).not.toHaveBeenCalled();
    });

    it('Liga privada: exige contraseña y la incluye en la solicitud', async () => {
        const onUnirseMock = vi.fn().mockResolvedValue({});
        const onCloseMock = vi.fn();

        renderModal({ liga: ligaPrivada, onUnirse: onUnirseMock, onClose: onCloseMock });

        const aceptarButton = screen.getByRole('button', { name: /Aceptar/i });
        expect(aceptarButton).toBeDisabled();

        const inputPass = document.getElementById('contraseña-liga');
        expect(inputPass).toBeInTheDocument();

        fireEvent.change(inputPass, { target: { value: 'pepito' } });

        await waitFor(() => expect(aceptarButton).not.toBeDisabled());
        fireEvent.click(aceptarButton);

        await waitFor(() => {
            expect(onUnirseMock).toHaveBeenCalledWith(2, datosEsperadosAPI(7, { contrasena: 'pepito' }));
            expect(mockSetAlineacion).toHaveBeenCalledWith(alineacionEsperadaContext);
            expect(onCloseMock).toHaveBeenCalledTimes(1);
        });
    });

    it.each([
        [403, /Contraseña incorrecta\. Intenta nuevamente\./i],
        [409, /La liga no está disponible para unirse\./i],
        [500, /Ocurrió un error al intentar unirse a la liga\. Intenta nuevamente\./i],
    ])('Muestra el mensaje de error correspondiente al status %i y queda abierto', async (status, mensaje) => {
        const onUnirseMock = vi.fn().mockRejectedValue({ response: { status } });
        const onCloseMock = vi.fn();

        renderModal({ liga: ligaPublica, onUnirse: onUnirseMock, onClose: onCloseMock });

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent(mensaje);
        expect(onCloseMock).not.toHaveBeenCalled();
    });

    it('Cancelar llama a onClose y limpia la contraseña, selección y mensaje de error', async () => {
        const onUnirseMock = vi.fn().mockRejectedValue({ response: { status: 500 } });
        const onCloseMock = vi.fn();

        renderModal({ liga: ligaPrivada, onUnirse: onUnirseMock, onClose: onCloseMock });

        const inputPass = document.getElementById('contraseña-liga');
        fireEvent.change(inputPass, { target: { value: 'pepito' } });
        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        expect(await screen.findByRole('alert')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

        expect(onCloseMock).toHaveBeenCalledTimes(1);
        expect(inputPass.value).toBe('');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('envía los datos de alineación mapeados y enriquecidos a setAlineacion al unirse', async () => {
        const onUnirseMock = vi.fn().mockResolvedValue({ ok: true });
        renderModal({ onUnirse: onUnirseMock });

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));
        await waitFor(() => {
            expect(mockSetAlineacion).toHaveBeenCalledWith(alineacionEsperadaContext);
        });
    });
});