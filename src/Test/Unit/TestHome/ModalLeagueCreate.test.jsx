import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModalLeagueCreate from '../../../Containers/Home/Components/ModalLeagueCreate.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { useLigaContext } from '../../../Context/createContext.jsx';

vi.mock('../../../Context/createContext.jsx', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useLigaContext: vi.fn(),
    };
});

/*
    Mockeamos la componente PlayersSelect
    Al mockear se envia los id de los jugadores con sus comportamientos y se indica que el formulario es valido
*/
vi.mock('../../../Containers/Home/Components/PlayersSelect.jsx', () => ({
    default: ({ onSelectionChange }) => {
        // este useEffect se ejecuta despues de renderizar
        useEffect(() => {
            // Simulamos la seleccion de 3 titulares y 3 suplentes con comportamientos
            onSelectionChange({
                titularesIds: [1, 2, 3],
                suplentesIds: [4, 5, 6],
                comportamientosSeleccionados: {
                    1: { comportamiento_id: 101, nombre: 'Ataque' },
                    2: { comportamiento_id: 102, nombre: 'Defensa' },
                    3: { comportamiento_id: 103, nombre: 'Equilibrado' },
                },
                isFormValid: true,
            });
        }, [onSelectionChange]);

        // retornamos un div con un data-testid para poder testear que se renderiza correctamente
        return <div data-testid="players-select" />;
    },
}));

/*
    Funcion auxiliar para llenar el formulario con datos validos
    Esto nos sirve ya que en varios test se deben llenar el formulario
*/
const fillValidForm = () => {
    fireEvent.change(document.getElementById('nombre-liga'), { target: { value: 'Chiqui Tapia Boton' } });
    fireEvent.change(document.getElementById('duracion-partido'), { target: { value: '10' } });
    fireEvent.change(document.getElementById('min-clubes'), { target: { value: '3' } });
    fireEvent.change(document.getElementById('max-clubes'), { target: { value: '8' } });
};
const handleClose = vi.fn();
const handleCreate = vi.fn();
const handleSetAlineacion = vi.fn();
const handleGuardarAlineacion = vi.fn();

const defaultProps = {
    isOpen: false,
    onClose: handleClose,
    onCrearLiga: handleCreate,
    setAlineacion: handleSetAlineacion,
    jugadores: [
        { jugador_id: 1, nombre: 'Messi', dorsal: 10, power: { power: 90 } },
        { jugador_id: 2, nombre: 'De Paul', dorsal: 7, power: { power: 85 } },
        { jugador_id: 3, nombre: 'Otamendi', dorsal: 19, power: { power: 80 } },
        { jugador_id: 4, nombre: 'Dibu', dorsal: 23, power: { power: 88 } },
        { jugador_id: 5, nombre: 'Juliana', dorsal: 9, power: { power: 84 } },
        { jugador_id: 6, nombre: 'Paredes', dorsal: 5, power: { power: 82 } },
    ],
    comportamientos: [
        { comportamiento_id: 101, nombre: 'Ataque' },
        { comportamiento_id: 102, nombre: 'Defensa' },
        { comportamiento_id: 103, nombre: 'Equilibrado' },
    ],
    clubId: 7,
};

const renderModalLeagueCreate = (overrideProps = {}) =>
    render(
        <LigaContextProv>
            <ModalLeagueCreate {...defaultProps} {...overrideProps} />
        </LigaContextProv>
    );

describe('ModalLeagueCreate', () => {
    /*
        Limpiamos los mocks antes de cada test
        Esto hace que cada test sea independiente
    */

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(useLigaContext).mockReturnValue({
            setAlineacion: handleSetAlineacion,
            guardarAlineacionLiga: handleGuardarAlineacion,
        });
    });

    it('no renderiza nada cuando isOpen es false', () => {
        renderModalLeagueCreate({ isOpen: false });

        expect(screen.queryByText(/Creación de Liga/i)).not.toBeInTheDocument();
    });

    it('muestra el campo de contraseña cuando la liga es privada y lo pide al enviar', async () => {
        // Renderizamos el popup
        renderModalLeagueCreate({
            isOpen: true,
        });

        // Busca el checkbox de liga privada
        const privadaInput = document.getElementById('privada');
        // Verifica que el checkbox existe xd
        expect(privadaInput).toBeInTheDocument();
        // Verifica que el campo de contraseña no se muestra, ya que no es privada
        expect(document.getElementById('contrasena')).toBeNull();

        // Hace click en el checkbox
        fireEvent.click(privadaInput);

        // Verifica que el campo de contraseña ahora se muestra
        expect(document.getElementById('contrasena')).toBeInTheDocument();

        // Llamamos la función auxiliar para llenar el form, excepto la contraseña
        fillValidForm();
        /*
            Hacemos click en el botón de crear liga
            La 'i' en /Crear Liga/i es la flag de expresión regular que indica que ignore case
        */
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        // Verifica que las funciones onCrearLiga y setAlineacion no se hayan llamado
        expect(handleCreate).not.toHaveBeenCalled();
        expect(handleSetAlineacion).not.toHaveBeenCalled();
        // Verifica que se muestre un error relacionado con la contraseña
        expect(screen.getByRole('alert')).toHaveTextContent(/contraseña/i);
    });

    it('oculta el campo de contraseña cuando la liga no es privada', () => {
        renderModalLeagueCreate({ isOpen: true });

        const privadaInput = document.getElementById('privada');
        expect(document.getElementById('contrasena')).toBeNull();

        fireEvent.click(privadaInput);
        expect(document.getElementById('contrasena')).toBeInTheDocument();

        fireEvent.click(privadaInput);
        expect(document.getElementById('contrasena')).toBeNull();
    });

    it('muestra errores en los campos obligatorios al enviar sin datos', () => {

        renderModalLeagueCreate({
            isOpen: true
        });

        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));
        expect(screen.getByText(/El nombre de la liga es obligatorio/i)).toBeInTheDocument();

        fireEvent.change(document.getElementById('nombre-liga'), { target: { value: 'Chiqui Tapia Boton' } });
        fireEvent.change(document.getElementById('duracion-partido'), { target: { value: '0' } });
        fireEvent.change(document.getElementById('min-clubes'), { target: { value: '2' } });
        fireEvent.change(document.getElementById('max-clubes'), { target: { value: '2' } });

        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));
        expect(screen.getByText(/La duración del partido debe estar entre 1 y 10 minutos/i)).toBeInTheDocument();
        expect(handleCreate).not.toHaveBeenCalled();
        expect(handleSetAlineacion).not.toHaveBeenCalled();
    });

    it('llama a onClose y no hace nada más al hacer click en Cancelar', () => {

        renderModalLeagueCreate({
            isOpen: true
        });

        fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

        expect(handleClose).toHaveBeenCalledTimes(1);
        expect(handleCreate).not.toHaveBeenCalled();
        expect(handleSetAlineacion).not.toHaveBeenCalled();
    });

    it('redirecciona a la liga creada cuando onCrearLiga se resuelve correctamente', async () => {
        handleCreate.mockResolvedValueOnce({ liga_id: 123 });

        renderModalLeagueCreate({
            isOpen: true,
        });

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        await waitFor(() => {
            expect(handleCreate).toHaveBeenCalledTimes(1);
        });
    });

    it('mantiene el popup abierto y muestra el error si la creación falla', async () => {
        handleCreate.mockRejectedValueOnce(new Error('No se pudo crear la liga'));

        renderModalLeagueCreate({
            isOpen: true,
        });

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        await waitFor(() => {
            expect(handleCreate).toHaveBeenCalledTimes(1);
            expect(screen.getByText('Creación de Liga')).toBeInTheDocument();
        });
    });

    it('guarda la alineación con el id de la liga creada cuando onCrearLiga devuelve el liga_id', async () => {
        handleCreate.mockResolvedValueOnce({ liga_id: 123 });

        renderModalLeagueCreate({ isOpen: true });

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        await waitFor(() => {
            expect(handleGuardarAlineacion).toHaveBeenCalledTimes(1);
        });

        const [ligaId, clubId, alineacionGuardada] = handleGuardarAlineacion.mock.calls[0];
        expect(ligaId).toBe(123);
        expect(clubId).toBe(7);
        expect(alineacionGuardada).toEqual(handleSetAlineacion.mock.calls[0][0]);
    });

    it('no guarda la alineación si la creación no devuelve el id de la liga', async () => {
        handleCreate.mockResolvedValueOnce(undefined);

        renderModalLeagueCreate({ isOpen: true });

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        await waitFor(() => {
            expect(handleCreate).toHaveBeenCalledTimes(1);
        });
        expect(handleGuardarAlineacion).not.toHaveBeenCalled();
    });

    it('actualiza el contexto de alineación con objetos enriquecidos al crear liga', async () => {
        handleCreate.mockResolvedValueOnce({ liga_id: 123 });

        renderModalLeagueCreate({ isOpen: true });

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        await waitFor(() => {
            expect(handleSetAlineacion).toHaveBeenCalledWith({
                titulares: [
                    { jugador_id: 1, nombre: 'Messi', dorsal: 10, comportamiento_id: 101, comportamiento_nombre: 'Ataque', power: { power: 90 } },
                    { jugador_id: 2, nombre: 'De Paul', dorsal: 7, comportamiento_id: 102, comportamiento_nombre: 'Defensa', power: { power: 85 } },
                    { jugador_id: 3, nombre: 'Otamendi', dorsal: 19, comportamiento_id: 103, comportamiento_nombre: 'Equilibrado', power: { power: 80 } },
                ],
                suplentes: [
                    { jugador_id: 4, nombre: 'Dibu', dorsal: 23, comportamiento_id: null, comportamiento_nombre: null, power: { power: 88 } },
                    { jugador_id: 5, nombre: 'Juliana', dorsal: 9, comportamiento_id: null, comportamiento_nombre: null, power: { power: 84 } },
                    { jugador_id: 6, nombre: 'Paredes', dorsal: 5, comportamiento_id: null, comportamiento_nombre: null, power: { power: 82 } },
                ],
            });
        });
    });
});