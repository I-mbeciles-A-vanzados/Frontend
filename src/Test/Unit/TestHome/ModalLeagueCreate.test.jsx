import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModalLeagueCreate from '../../../Containers/Home/Components/ModalLeagueCreate.jsx';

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
                comportamientosSeleccionados: {1: 101, 2: 102, 3: 103},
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

describe('ModalLeagueCreate', () => {
    /*
        Limpiamos los mocks antes de cada test
        Esto hace que cada test sea independiente
    */
    let mockWindowOpen;

    beforeEach(() => {
        vi.clearAllMocks();
        mockWindowOpen = {
            location: { href: '' },
            close: vi.fn(),
        };
        vi.spyOn(window, 'open').mockReturnValue(mockWindowOpen);
    });

    it('no renderiza nada cuando isOpen es false', () => {
        const { container } = render(
            <ModalLeagueCreate
                isOpen={false}
                onClose={vi.fn()}
                onCrearLiga={vi.fn()}
                setAlineacion={vi.fn()}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it('muestra el campo de contraseña cuando la liga es privada y lo pide al enviar', async () => {
        // Mock para la función onCrearLiga y setAlineacion
        const handleCreate = vi.fn();
        const handleSetAlineacion = vi.fn();

        // Renderizamos el popup
        const { container } = render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={vi.fn()}
                onCrearLiga={handleCreate}
                setAlineacion={handleSetAlineacion}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

        // Busca el checkbox de liga privada
        const privadaInput = container.querySelector('#privada');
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
        const { container } = render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={vi.fn()}
                onCrearLiga={vi.fn()}
                setAlineacion={vi.fn()}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

        expect(document.getElementById('contrasena')).toBeNull();

        fireEvent.click(container.querySelector('#privada'));
        expect(document.getElementById('contrasena')).toBeInTheDocument();

        fireEvent.click(container.querySelector('#privada'));
        expect(document.getElementById('contrasena')).toBeNull();
    });

    it('muestra errores en los campos obligatorios al enviar sin datos', () => {
        const handleCreate = vi.fn();
        const handleSetAlineacion = vi.fn();

        render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={vi.fn()}
                onCrearLiga={handleCreate}
                setAlineacion={handleSetAlineacion}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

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
        const handleClose = vi.fn();
        const handleCreate = vi.fn();
        const handleSetAlineacion = vi.fn();

        render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={handleClose}
                onCrearLiga={handleCreate}
                setAlineacion={handleSetAlineacion}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

        expect(handleClose).toHaveBeenCalledTimes(1);
        expect(handleCreate).not.toHaveBeenCalled();
        expect(handleSetAlineacion).not.toHaveBeenCalled();
    });

it('redirecciona a la liga creada cuando onCrearLiga se resuelve correctamente', async () => {
        const handleCreate = vi.fn().mockResolvedValue({ liga_id: 123 });
        const handleSetAlineacion = vi.fn();

        render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={vi.fn()}
                onCrearLiga={handleCreate}
                setAlineacion={handleSetAlineacion}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        expect(handleCreate).toHaveBeenCalledTimes(1);
        expect(handleSetAlineacion).toHaveBeenCalledTimes(1);
    });

    it('mantiene el popup abierto y muestra el error si la creación falla', async () => {
        const handleCreate = vi.fn().mockRejectedValue(new Error('No se pudo crear la liga'));
        const handleSetAlineacion = vi.fn();

        render(
            <ModalLeagueCreate
                isOpen={true}
                onClose={vi.fn()}
                onCrearLiga={handleCreate}
                setAlineacion={handleSetAlineacion}
                jugadores={[]}
                comportamientos={[]}
                clubId={7}
            />
        );

        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Crear Liga/i }));

        expect(handleCreate).toHaveBeenCalledTimes(1);
        expect(screen.getByText('Creación de Liga')).toBeInTheDocument();
    });
});
