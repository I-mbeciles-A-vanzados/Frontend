import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModalLeagueJoin from '../../../Containers/Home/Components/ModalLeagueJoin.jsx';

/*
    Mockeamos PLayersSelect
*/
const state = vi.hoisted(() => ({ formValido: true }))

vi.mock('../../../Containers/Home/Components/PlayersSelect', () => ({
    default: ({ onSelectionChange }) => {
        useEffect(() => {
            onSelectionChange(state.formValido ?
                {
                    titularesIds: [1, 2, 3],
                    suplentesIds: [4, 5, 6],
                    comportamientosSeleccionados: { 
                        1: JSON.stringify({ comportamiento_id: 101, nombre: 'Ataque' }), 
                        2: JSON.stringify({ comportamiento_id: 102, nombre: 'Defensivo' }), 
                        3: JSON.stringify({ comportamiento_id: 103, nombre: 'Equilibrado' }) 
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

// Datos de prueba
const ligaPublica = { liga_id: 1, nombre_liga: 'Chiqui Tapia Boton', es_privada: false }
const ligaPrivada = { liga_id: 2, nombre_liga: 'Chiqui Tapia Boton shh', es_privada: true }

// Funcion para generar los datos esperados para unirse a una liga
const datosEsperados = (clubId, data = {}) => ({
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

// Función para renderizar el modal
const renderModal = (props = {}) => render(
    <ModalLeagueJoin
        isOpen={true}
        onClose={vi.fn()}
        liga={ligaPublica}
        clubId={7}
        onUnirse={vi.fn().mockResolvedValue({})}
        jugadores={[]}
        comportamientos={[]}
        {...props}
    />
)

describe('ModalLeagueJoin', () => {
    // Referencia al objeto retornado por el mock de window.open (pestaña del lobby)
    let mockWindowOpen;

    // Limpiamos los mocks antes de cada test
    beforeEach(() => {
        vi.clearAllMocks();
        state.formValido = true;
        mockWindowOpen = {
            location: { href: '' },
            close: vi.fn(),
        };
        vi.spyOn(window, 'open').mockReturnValue(mockWindowOpen);
    });

    it('No renderiza nada si el modal está cerrado o no hay liga', () => {
        // Renderizamos el modal cerrado
        const { container } = render(
            <ModalLeagueJoin isOpen={false} liga={ligaPublica} clubId={7}/>
        )
        // Verificamos que no se renderice nada
        expect(container.firstChild).toBeNull();

        // Renderizamos el modal abierto pero sin liga
        const { container: container2 } = render(
            <ModalLeagueJoin isOpen={true} liga={null} clubId={7}/>
        )
        expect(container2.firstChild).toBeNull();
    });

    it('Renderiza el título con el nombre de la liga y el selector de jugadores', () => {
        renderModal();

        // Verificamos que se renderice el título con el nombre de la liga
        expect(screen.getByText('Unirse a Chiqui Tapia Boton')).toBeInTheDocument()
        // Verificamos que se renderice el selector de jugadores
        expect(screen.getByTestId('players-select')).toBeInTheDocument()
    })

    it('Con selección inválida el botón Aceptar está deshabilitado y no envía', () => {
        state.formValido = false;

        const onUnirseMock = vi.fn();
        renderModal({ onUnirse: onUnirseMock });

        const aceptarButton = screen.getByRole('button', { name: /Aceptar/i });
        // Verificamos que el botón esté deshabilitado
        expect(aceptarButton).toBeDisabled();

        fireEvent.click(aceptarButton);
        // Verificamos que no se haya llamado a la función onUnirse
        expect(onUnirseMock).not.toHaveBeenCalled();
        // Tampoco se debe abrir la pestaña del lobby
        expect(window.open).not.toHaveBeenCalled();
    })

    it('Liga pública: no pide contraseña, envía la solicitud y cierra el modal', async () => {
        // Mockeamos la función onUnirse (para que nos devuelva una promesa resuelta) y onClose
        const onUnirseMock = vi.fn().mockResolvedValue({ ok: true });
        const onCloseMock = vi.fn();

        renderModal({ liga: ligaPublica, onUnirse: onUnirseMock, onClose: onCloseMock });

        //Al ser pública no se deberia mostrar el campo de contraseña
        expect(document.getElementById('contraseña-liga')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));
        // Esperamos que se haya llamado a la función onUnirse con los datos correctos
        await waitFor(() => expect(onUnirseMock).toHaveBeenCalledTimes(1));
        // verificamos con que argumento fue llamado onUnirseMock
        expect(onUnirseMock).toHaveBeenCalledWith(1, datosEsperados(7));

        // Se abre una pestaña nueva con el lobby de la liga
        expect(window.open).toHaveBeenCalledWith('about:blank', '_blank');
        await waitFor(() => expect(mockWindowOpen.location.href).toBe('/liga/1'));

        // Esperamos que se haya llamado a la función onClose para cerrar el modal
        await waitFor(() => expect(onCloseMock).toHaveBeenCalledTimes(1))
    })

    it('Liga privada: exige contraseña y la incluye en la solicitud', async () => {
        const onUnirseMock = vi.fn().mockResolvedValue({});
        renderModal({ liga: ligaPrivada, onUnirse: onUnirseMock });

        const aceptarButton = screen.getByRole('button', { name: /Aceptar/i });
        // Aunque la selección sea válida, falta la contraseña
        expect(aceptarButton).toBeDisabled();

        // Ingresamos la contraseña
        const inputPass = document.getElementById('contraseña-liga');
        expect(inputPass).toBeInTheDocument();
        fireEvent.change(inputPass, { target: { value: 'pepito' } });

        await waitFor(() => expect(aceptarButton).not.toBeDisabled());
        fireEvent.click(aceptarButton);

        // Esperamos que se haya llamado a la función onUnirse con los datos correctos, incluyendo la contraseña
        await waitFor(() =>
            expect(onUnirseMock).toHaveBeenCalledWith(2, datosEsperados(7, { contrasena: 'pepito' }))
        );

        // Se abre una pestaña nueva con el lobby de la liga privada
        await waitFor(() => expect(mockWindowOpen.location.href).toBe('/liga/2'));
    });

    // Test para verificar que se muestren los mensajes de error correctos según el status code
    it.each([
        [403, /Contraseña incorrecta\. Intenta nuevamente\./i],
        [409, /La liga no está disponible para unirse\./i],
        [500, /Ocurrió un error al intentar unirse a la liga\. Intenta nuevamente\./i],
    ])('Muestra el mensaje de error correspondiente al status %i y queda abierto', async (status, mensaje) => {
        const onUnirseMock = vi.fn().mockRejectedValue({ response: { status } });
        const onCloseMock = vi.fn();
        renderModal({ liga: ligaPublica, onUnirse: onUnirseMock, onClose: onCloseMock });

        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent(mensaje);
        // El modal no se debe cerrar cuando falla
        expect(onCloseMock).not.toHaveBeenCalled();
        // Se cierra la pestaña abierta y no se navega al lobby
        expect(mockWindowOpen.close).toHaveBeenCalledTimes(1);
        expect(mockWindowOpen.location.href).toBe('');
    });

    it('Cancelar llama a onClose y limpia contraseña y mensaje de error', async () => {
        const onUnirseMock = vi.fn().mockRejectedValue({ response: { status: 500 } });
        const onCloseMock = vi.fn();
        renderModal({ liga: ligaPrivada, onUnirse: onUnirseMock, onClose: onCloseMock });

        const inputPass = document.getElementById('contraseña-liga');
        fireEvent.change(inputPass, { target: { value: 'pepito' } });
        fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }));

        // Esperamos a que aparezca el error del backend
        expect(await screen.findByRole('alert')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

        expect(onCloseMock).toHaveBeenCalledTimes(1);
        // handleCerrar resetea la contraseña y el mensaje de error
        expect(inputPass.value).toBe('');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
})