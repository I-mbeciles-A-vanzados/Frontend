import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HomeContainer from '../../../Containers/Home/HomeContainer.jsx';
import { FutGameProvider } from '../../../Context/futGameContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import HttpService from '../../../Services/HttpService.js';

/*
  * Se mockea HttpService para que los tests no hagan llamados HTTP reales.
  * Cada test define qué respuesta simulada devuelve obtenerClub.
*/
vi.mock('../../../Services/HttpService.js', () => ({
    default: {
        obtenerClub: vi.fn(),
        obtenerComportamientos: vi.fn(),
        obtenerJugadores: vi.fn(),
        obtenerListaClubes: vi.fn(),
        crearJugador: vi.fn(),
        crearPartidoAmistoso: vi.fn(),
        crearLiga: vi.fn(),
        crearComportamiento: vi.fn(),
        obtenerLigas: vi.fn(),
        unirseLiga: vi.fn(),
    },
}));

// Mock compartido de navigate para poder verificar las redirecciones
const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

const renderHome = () => render(
    <UserContextProv>
        <FutGameProvider>
            <HomeContainer />
        </FutGameProvider>
    </UserContextProv>
);

// Referencia al objeto retornado por el mock de window.open para verificar la redirección
let mockWindowOpen;

// Reseteamos el mock para que cada test no afecte al siguiente.
beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'token') return 'mock-token';
        return null;
    });

    mockWindowOpen = {
        location: { href: '' },
        close: vi.fn(),
    };
    vi.spyOn(window, 'open').mockReturnValue(mockWindowOpen);

    HttpService.obtenerClub.mockReset();
    HttpService.obtenerComportamientos.mockReset();
    HttpService.obtenerJugadores.mockReset();
    HttpService.obtenerListaClubes.mockReset();
    HttpService.crearJugador.mockReset();
    HttpService.crearPartidoAmistoso.mockReset();
    HttpService.crearLiga.mockReset();
    HttpService.crearComportamiento.mockReset();
    HttpService.obtenerLigas.mockReset();
    HttpService.unirseLiga.mockReset();
    mockNavigate.mockReset();
    /*
        Default seguro: si obtenerLigas devuelve undefined, setListaLigas(undefined)
        rompe LeaguesList (hace ligas.length sin null-check) y React desmonta todo el árbol.
        Los tests que necesiten ligas hacen override con mockResolvedValue([...]).
    */
    HttpService.obtenerLigas.mockResolvedValue([]);
});

/*
  ========== TEST ==========
*/

describe('HomeContainer', () => {
    it('muestra "Cargando..." antes de que llegue la respuesta de la API', () => {
        // La promesa nunca resuelve durante este test, simulando la espera
        HttpService.obtenerClub.mockReturnValue(new Promise(() => { }));
        renderHome();

        expect(screen.getByText('Cargando...')).toBeInTheDocument();
    });

    it('muestra el nombre y logo del club cuando la API responde correctamente', async () => {
        const clubResponse = { clubs: [{ club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' }] };
        HttpService.obtenerClub.mockResolvedValue(clubResponse);
        HttpService.obtenerJugadores.mockResolvedValue({ jugadores: [] });
        HttpService.obtenerComportamientos.mockResolvedValue({ comportamientos: [] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [{ club_id: 2, nombre: 'Talleres' }] });

        renderHome();

        await waitFor(() => {
            expect(screen.getByText('Belgrano')).toBeInTheDocument();
            expect(screen.getByAltText('Belgrano')).toHaveAttribute('src', 'belgrano.png');
            expect(screen.getByText('Invitaciones a Amistosos Enviadas')).toBeInTheDocument();
        });
    });

    it('los dropdowns se alternan: abrir uno cierra el otro automáticamente', async () => {
        // usamos la API real, entonces mockeamos las respuestas
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerJugadores.mockResolvedValue([{ id: 1, nombre: 'Lionel Messi' }]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'Presión alta', codigo: 'print("Presión alta")' }]);
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });

        renderHome();

        // Esperamos a que la petición fetchClub inicial no interfiera (aunque no haya mock de club en este test, es buena práctica)
        await waitFor(() => {});

        // 1. Abrimos Jugadores
        fireEvent.click(screen.getByText('Jugadores'));
        await waitFor(() => {
            expect(screen.getByText('Lionel Messi')).toBeInTheDocument();
        });

        // 2. Abrimos Comportamientos
        fireEvent.click(screen.getByText('Comportamientos'));
        await waitFor(() => {
            // Comportamientos debería estar visible
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
            // Jugadores debería haberse cerrado
            expect(screen.queryByText('Lionel Messi')).not.toBeInTheDocument();
        });

        // 3. Volvemos a abrir Jugadores
        fireEvent.click(screen.getByText('Jugadores'));
        await waitFor(() => {
            expect(screen.getByText('Lionel Messi')).toBeInTheDocument();
            expect(screen.queryByText('Presión alta')).not.toBeInTheDocument();
        });
    });

    it('abre el modal con el comportamiento seleccionado', async () => {
        const clubResponse = { clubs: [{ club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' }] };
        const comportamientosResponse = [
            { id: 1, nombre: 'Presión alta', codigo: 'print("Presión alta")' },
        ];

        HttpService.obtenerClub.mockResolvedValue(clubResponse);
        HttpService.obtenerComportamientos.mockResolvedValue(comportamientosResponse);
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });

        renderHome();

        await waitFor(() => {
            expect(screen.getByText('Belgrano')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Presión alta'));

        await waitFor(() => {
            expect(screen.getByRole('heading', { level: 2, name: 'Presión alta' })).toBeInTheDocument();
            expect(screen.getByText('print("Presión alta")')).toBeInTheDocument();
        });
    });

    it('abre el modal de crear jugador y maneja la creacion correctamente', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([]);
        HttpService.obtenerComportamientos.mockResolvedValue([]);
        HttpService.crearJugador.mockResolvedValue({ id: 10, nombre: 'Nuevo Jugador', velocidad: 80, remate: 75 });

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Abrir modal (botón "+" del dropdown Jugadores)
        const jugadoresHeader = screen.getByText('Jugadores').closest('.dropdown-header');
        const crearJugadorBtn = within(jugadoresHeader).getByRole('button', { name: '+' });
        fireEvent.click(crearJugadorBtn);

        await waitFor(() => {
            expect(screen.getByText('Crear Jugador')).toBeInTheDocument();
        });

        // Completar formulario
        fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: 'Nuevo Jugador' } });
        fireEvent.change(screen.getByLabelText(/Número de Camiseta/i), { target: { value: '10' } });

        // Click en guardar
        fireEvent.click(screen.getByText('Crear'));

        await waitFor(() => {
            expect(HttpService.crearJugador).toHaveBeenCalled();
        });
    });

    it('abre el modal de invitar a amistoso y maneja la invitacion', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [{ club_id: 2, nombre: 'Talleres', escudo: 't.png' }] });
        HttpService.obtenerJugadores.mockResolvedValue([
            { id: 1, nombre: 'J1' }, { id: 2, nombre: 'J2' }, { id: 3, nombre: 'J3' },
            { id: 4, nombre: 'J4' }, { id: 5, nombre: 'J5' }, { id: 6, nombre: 'J6' }
        ]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'C1' }]);
        HttpService.crearPartidoAmistoso.mockResolvedValue({ amistoso_id: 99 });

        renderHome();

        await waitFor(() => {
            expect(screen.getByText('Talleres')).toBeInTheDocument();
        });

        const invitarBtn = screen.getByText('Invitar');
        fireEvent.click(invitarBtn);

        await waitFor(() => {
            expect(screen.getByText('Invitar a Talleres')).toBeInTheDocument();
        });

        // Seleccionamos titulares
        fireEvent.click(screen.getByText('J1'));
        fireEvent.click(screen.getByText('J2'));
        fireEvent.click(screen.getByText('J3'));

        // Seleccionamos comportamiento
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: '1' } });
        fireEvent.change(selects[1], { target: { value: '1' } });
        fireEvent.change(selects[2], { target: { value: '1' } });

        // Cambiamos a suplentes
        fireEvent.click(screen.getByRole('button', { name: /Suplentes/i }));

        // Seleccionamos suplentes
        fireEvent.click(screen.getByText('J4'));
        fireEvent.click(screen.getByText('J5'));
        fireEvent.click(screen.getByText('J6'));

        const invitarSubmit = screen.getByRole('button', { name: 'Crear' });

        await waitFor(() => {
            expect(invitarSubmit).not.toBeDisabled();
        });

        fireEvent.click(invitarSubmit);

        await waitFor(() => {
            expect(HttpService.crearPartidoAmistoso).toHaveBeenCalled();
        });
    });

    it('maneja el error al obtener jugadores en el dropdown', async () => {
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerJugadores.mockRejectedValue(new Error('Fetch error'));

        renderHome();

        await waitFor(() => {});

        fireEvent.click(screen.getByText('Jugadores'));
        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Error al intentar obtener los Jugadores del usuario", expect.any(Error));
        });
        consoleSpy.mockRestore();
    });

    it('maneja error al crear amistoso', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [{ club_id: 2, nombre: 'Talleres', escudo: 't.png' }] });
        HttpService.obtenerJugadores.mockResolvedValue([
            { id: 1, nombre: 'J1' }, { id: 2, nombre: 'J2' }, { id: 3, nombre: 'J3' },
            { id: 4, nombre: 'J4' }, { id: 5, nombre: 'J5' }, { id: 6, nombre: 'J6' }
        ]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'C1' }]);
        HttpService.crearPartidoAmistoso.mockRejectedValue(new Error('Amistoso error'));

        renderHome();

        await waitFor(() => expect(screen.getByText('Talleres')).toBeInTheDocument());

        fireEvent.click(screen.getByText('Invitar'));

        await waitFor(() => expect(screen.getByText('Invitar a Talleres')).toBeInTheDocument());

        // Seleccionamos titulares
        fireEvent.click(screen.getByText('J1'));
        fireEvent.click(screen.getByText('J2'));
        fireEvent.click(screen.getByText('J3'));

        // Seleccionamos comportamiento
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: '1' } });
        fireEvent.change(selects[1], { target: { value: '1' } });
        fireEvent.change(selects[2], { target: { value: '1' } });

        // Cambiamos a suplentes
        fireEvent.click(screen.getByRole('button', { name: /Suplentes/i }));

        // Seleccionamos suplentes
        fireEvent.click(screen.getByText('J4'));
        fireEvent.click(screen.getByText('J5'));
        fireEvent.click(screen.getByText('J6'));

        const invitarSubmit = screen.getByRole('button', { name: 'Crear' });

        await waitFor(() => {
            expect(invitarSubmit).not.toBeDisabled();
        });

        fireEvent.click(invitarSubmit);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Error al crear amistoso:", expect.any(Error));
        });
        consoleSpy.mockRestore();
    });

    it('maneja error en cargarDatosIniciales', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.obtenerClub.mockRejectedValue(new Error('Initial error'));

        renderHome();

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Error al cargar datos iniciales", expect.any(Error));
        });
        consoleSpy.mockRestore();
    });

    it('maneja error al crear jugador', async () => {
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.crearJugador.mockRejectedValue(new Error('Crear jugador error'));

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Abrir modal (botón "+" del dropdown Jugadores)
        fireEvent.click(
            within(screen.getByText('Jugadores').closest('.dropdown-header')).getByRole('button', { name: '+' })
        );

        await waitFor(() => expect(screen.getByText('Crear Jugador')).toBeInTheDocument());

        fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: 'Nuevo Jugador' } });
        fireEvent.change(screen.getByLabelText(/Número de Camiseta/i), { target: { value: '10' } });

        fireEvent.click(screen.getByText('Crear'));

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Error al intentar crear un nuevo jugador", expect.any(Error));
        });
        consoleSpy.mockRestore();
    });

    it('obtiene jugadores exitosamente al abrir el dropdown si no hay', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValueOnce([]); // Primero vacío en mount

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Ahora mockeamos que devuelva jugadores
        HttpService.obtenerJugadores.mockResolvedValueOnce([{ id: 99, nombre: 'Jugador 99' }]);
        fireEvent.click(screen.getByText('Jugadores'));

        await waitFor(() => {
            expect(screen.getByText('Jugador 99')).toBeInTheDocument();
        });
    });

    it('obtiene comportamientos exitosamente al abrir el dropdown si no hay', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([]);
        HttpService.obtenerComportamientos.mockResolvedValueOnce([]); // Vacío en mount

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Mock que devuelva comportamientos
        HttpService.obtenerComportamientos.mockResolvedValueOnce([{ id: 88, nombre: 'Comportamiento 88', codigo: 'x' }]);
        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Comportamiento 88')).toBeInTheDocument();
        });
    });

    it('cierra el modal de comportamiento', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'Comp', codigo: 'y' }]);

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        fireEvent.click(screen.getByText('Comportamientos'));
        await waitFor(() => expect(screen.getByText('Comp')).toBeInTheDocument());
        fireEvent.click(screen.getByText('Comp'));

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Comp' })).toBeInTheDocument());

        // click close
        const closeBtn = screen.getByText('X');
        fireEvent.click(closeBtn);

        await waitFor(() => {
            expect(screen.queryByRole('heading', { name: 'Comp' })).not.toBeInTheDocument();
        });
    });

    it('llama a console.log al seleccionar un club en la lista', async () => {
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [{ club_id: 2, nombre: 'River' }] });

        renderHome();

        await waitFor(() => expect(screen.getByText('River')).toBeInTheDocument());

        fireEvent.click(screen.getByText('River'));

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'River' }));
        });
        consoleSpy.mockRestore();
    });

    it('crea una liga exitosamente cuando el modal de crear liga es enviado', async () => {
        // Mockeamos las respuestas de la API
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([
            { jugador_id: 1, nombre_jugador: 'J1', dorsal: 1 },
            { jugador_id: 2, nombre_jugador: 'J2', dorsal: 2 },
            { jugador_id: 3, nombre_jugador: 'J3', dorsal: 3 },
            { jugador_id: 4, nombre_jugador: 'J4', dorsal: 4 },
            { jugador_id: 5, nombre_jugador: 'J5', dorsal: 5 },
            { jugador_id: 6, nombre_jugador: 'J6', dorsal: 6 }
        ]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ comportamiento_id: 101, nombre: 'C1', codigo: 'c1' }]);
        HttpService.crearLiga.mockResolvedValue({ liga_id: 99, nombre: 'Chiqui Tapia Boton' });

        // Renderizamos el HomeContainer
        renderHome();

        // Esperamos a que el club se cargue
        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Abrir el modal de crear liga
        const btnCrearLiga = screen.getByRole('button', { name: /crear liga/i });
        fireEvent.click(btnCrearLiga);

        // Esperamos a que el modal se abra
        await waitFor(() => {
            expect(screen.getByText('Creación de Liga')).toBeInTheDocument();
        });

        // Llenar el formulario básico
        fireEvent.change(document.getElementById('nombre-liga'), { target: { value: 'Chiqui Tapia Boton' } });
        fireEvent.change(document.getElementById('duracion-partido'), { target: { value: '10' } });
        fireEvent.change(document.getElementById('min-clubes'), { target: { value: '3' } });
        fireEvent.change(document.getElementById('max-clubes'), { target: { value: '8' } });

        // Seleccionar 3 titulares
        fireEvent.click(screen.getByText('J1'));
        fireEvent.click(screen.getByText('J2'));
        fireEvent.click(screen.getByText('J3'));

        // Asignar comportamientos a los titulares
        await waitFor(() => {
            const selects = screen.getAllByRole('combobox');
            expect(selects.length).toBeGreaterThan(0);
        });

        // Asignar comportamiento 101 a los 3 titulares
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: '101' } });
        fireEvent.change(selects[1], { target: { value: '101' } });
        fireEvent.change(selects[2], { target: { value: '101' } });

        // Seleccionar 3 suplentes
        fireEvent.click(screen.getByText('J4'));
        fireEvent.click(screen.getByText('J5'));
        fireEvent.click(screen.getByText('J6'));

        // Enviar el formulario
        const btnSubmit = document.querySelector('.btn-crearLiga');
        fireEvent.click(btnSubmit);

        // Esperamos a que la función crearLiga sea llamada con los datos correctos
        await waitFor(() => {
            expect(HttpService.crearLiga).toHaveBeenCalledWith(
                expect.objectContaining({
                    nombre_liga: 'Chiqui Tapia Boton',
                    duracion_partido: '10',
                    min_equipos: '3',
                    max_equipos: '8',
                }),
                'mock-token'
            );
        });
    });

    it('maneja error al crear liga y lo registra en console.log', async () => {
        // Mockeamos console.log para verificar que se llame con el error
        const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        // Mockeamos las respuestas de la API
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([
            { jugador_id: 1, nombre_jugador: 'J1', dorsal: 1 },
            { jugador_id: 2, nombre_jugador: 'J2', dorsal: 2 },
            { jugador_id: 3, nombre_jugador: 'J3', dorsal: 3 },
            { jugador_id: 4, nombre_jugador: 'J4', dorsal: 4 },
            { jugador_id: 5, nombre_jugador: 'J5', dorsal: 5 },
            { jugador_id: 6, nombre_jugador: 'J6', dorsal: 6 }
        ]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ comportamiento_id: 101, nombre: 'C1', codigo: 'c1' }]);
        HttpService.crearLiga.mockRejectedValue(new Error('Error al crear liga'));

        renderHome();

        // Esperamos a que el club se cargue
        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Abrir el modal de crear liga
        const btnCrearLiga = screen.getByRole('button', { name: /crear liga/i });
        fireEvent.click(btnCrearLiga);

        // Esperamos a que el modal se abra
        await waitFor(() => {
            expect(screen.getByText('Creación de Liga')).toBeInTheDocument();
        });

        // Llenar el formulario básico
        fireEvent.change(document.getElementById('nombre-liga'), { target: { value: 'Nueva Liga' } });
        fireEvent.change(document.getElementById('duracion-partido'), { target: { value: '10' } });
        fireEvent.change(document.getElementById('min-clubes'), { target: { value: '3' } });
        fireEvent.change(document.getElementById('max-clubes'), { target: { value: '8' } });

        // Seleccionar 3 titulares
        fireEvent.click(screen.getByText('J1'));
        fireEvent.click(screen.getByText('J2'));
        fireEvent.click(screen.getByText('J3'));

        // Asignar comportamientos a los titulares
        await waitFor(() => {
            const selects = screen.getAllByRole('combobox');
            expect(selects.length).toBeGreaterThan(0);
        });
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: '101' } });
        fireEvent.change(selects[1], { target: { value: '101' } });
        fireEvent.change(selects[2], { target: { value: '101' } });

        // Seleccionar 3 suplentes
        fireEvent.click(screen.getByText('J4'));
        fireEvent.click(screen.getByText('J5'));
        fireEvent.click(screen.getByText('J6'));

        // Enviar el formulario
        const btnSubmit = document.querySelector('.btn-crearLiga');
        fireEvent.click(btnSubmit);

        // Esperamos a que la función crearLiga sea llamada y que el error sea registrado en console.log
        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Error al intentar crear una liga", expect.any(Error));
        });
        consoleSpy.mockRestore();
    });

    it('crea un comportamiento y lo agrega a la lista', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([]);
        HttpService.obtenerComportamientos.mockResolvedValue([]);
        HttpService.crearComportamiento.mockResolvedValue({
            id_comportamiento: 9,
            id_usuario: 1,
            nombre_comportamiento: 'Presión alta',
            codigo_python: 'def comportamiento():\n    pass',
        });

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        // Abrimos el modal de crear comportamiento con el "+" del dropdown Comportamientos
        const header = screen.getByText('Comportamientos').closest('.dropdown-header');
        fireEvent.click(within(header).getByRole('button', { name: '+' }));

        await waitFor(() => expect(screen.getByText('Crear Comportamiento')).toBeInTheDocument());

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'Presión alta' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento():\n    pass' } });

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(HttpService.crearComportamiento).toHaveBeenCalledWith(
                'Presión alta',
                'def comportamiento():\n    pass',
                'mock-token'
            );
        });

        // El modal se cierra tras crear con éxito
        await waitFor(() => expect(screen.queryByText('Crear Comportamiento')).not.toBeInTheDocument());

        // Reabrimos el dropdown y verificamos que el nuevo comportamiento aparezca
        fireEvent.click(screen.getByText('Comportamientos'));
        await waitFor(() => expect(screen.getByText('Presión alta')).toBeInTheDocument());
    });

    it('no crea un comportamiento con nombre duplicado (insensible a mayúsculas)', async () => {
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([]);
        HttpService.obtenerComportamientos.mockResolvedValue([
            { comportamiento_id: 1, nombre: 'Presión Alta', codigo: 'x' },
        ]);

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        const header = screen.getByText('Comportamientos').closest('.dropdown-header');
        fireEvent.click(within(header).getByRole('button', { name: '+' }));

        await waitFor(() => expect(screen.getByText('Crear Comportamiento')).toBeInTheDocument());

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'presión alta' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento():\n    pass' } });

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByText('Ya existe un comportamiento con ese nombre')).toBeInTheDocument();
        });

        expect(HttpService.crearComportamiento).not.toHaveBeenCalled();
    });

    it('muestra el error del backend al crear un comportamiento', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
        HttpService.obtenerJugadores.mockResolvedValue([]);
        HttpService.obtenerComportamientos.mockResolvedValue([]);
        HttpService.crearComportamiento.mockRejectedValue({
            response: { status: 400, data: { detail: ['Error de sintaxis: algo (línea 1)'] } },
        });

        renderHome();

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());

        const header = screen.getByText('Comportamientos').closest('.dropdown-header');
        fireEvent.click(within(header).getByRole('button', { name: '+' }));

        await waitFor(() => expect(screen.getByText('Crear Comportamiento')).toBeInTheDocument());

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'y' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent('Error de sintaxis: algo (línea 1)');
        });
        consoleSpy.mockRestore();

      
    /*
      ========== TEST: UNIRSE A UNA LIGA ==========
    */
    describe('Unirse a una liga', () => {
        // Liga que no pertenece al club actual (creador_id != club_id) para que se muestre el botón "Unirse"
        const mockLigaAjena = {
            liga_id: 5,
            nombre_liga: 'Liga Ajena',
            duracion_partido: 10,
            min_equipos: 4,
            max_equipos: 10,
            es_privada: false,
            creador_id: 99,
            estado: 'ABIERTA',
        };

        const seisJugadores = [
            { id: 1, nombre: 'J1' }, { id: 2, nombre: 'J2' }, { id: 3, nombre: 'J3' },
            { id: 4, nombre: 'J4' }, { id: 5, nombre: 'J5' }, { id: 6, nombre: 'J6' },
        ];

        // Mockea las respuestas del Home incluyendo una lista de ligas cargada
        const mockearHomeConLiga = (jugadores = seisJugadores) => {
            HttpService.obtenerClub.mockResolvedValue({ clubs: [{ club_id: 1, nombre: 'Belgrano' }] });
            HttpService.obtenerJugadores.mockResolvedValue(jugadores);
            HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'C1' }]);
            HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [] });
            HttpService.obtenerLigas.mockResolvedValue([mockLigaAjena]);
        };

        // Selecciona 3 titulares con comportamiento y 3 suplentes (mismo patrón que los tests de amistoso)
        const llenarSeleccionJugadores = () => {
            fireEvent.click(screen.getByText('J1'));
            fireEvent.click(screen.getByText('J2'));
            fireEvent.click(screen.getByText('J3'));

            const selects = screen.getAllByRole('combobox');
            fireEvent.change(selects[0], { target: { value: '1' } });
            fireEvent.change(selects[1], { target: { value: '1' } });
            fireEvent.change(selects[2], { target: { value: '1' } });

            fireEvent.click(screen.getByRole('button', { name: /Suplentes/i }));
            fireEvent.click(screen.getByText('J4'));
            fireEvent.click(screen.getByText('J5'));
            fireEvent.click(screen.getByText('J6'));
        };

        // Abre el modal de unirse a la liga desde el botón de la lista
        const abrirModalUnirse = async () => {
            await waitFor(() => expect(screen.getByText('Liga Ajena')).toBeInTheDocument());

            fireEvent.click(screen.getByRole('button', { name: /Unirse/i }));
            await waitFor(() => expect(screen.getByText('Unirse a Liga Ajena')).toBeInTheDocument());
        };

        it('abre el modal de unirse y envía la solicitud con el token del localStorage', async () => {
            mockearHomeConLiga();
            HttpService.unirseLiga.mockResolvedValue({ ok: true });

            renderHome();
            await abrirModalUnirse();

            llenarSeleccionJugadores();

            const aceptar = screen.getByRole('button', { name: /Aceptar/i });
            await waitFor(() => expect(aceptar).not.toBeDisabled());
            fireEvent.click(aceptar);

            await waitFor(() => expect(HttpService.unirseLiga).toHaveBeenCalledTimes(1));
            const [ligaId, datos, token] = HttpService.unirseLiga.mock.calls[0];
            expect(ligaId).toBe(5);
            expect(token).toBe('mock-token');
            expect(datos.club_id).toBe(1);
            expect(datos.seleccion.titulares).toEqual([
                { id_jugador: 1, id_comportamiento: '1' },
                { id_jugador: 2, id_comportamiento: '1' },
                { id_jugador: 3, id_comportamiento: '1' },
            ]);
            expect(datos.seleccion.suplentes).toEqual([
                { id_jugador: 4 }, { id_jugador: 5 }, { id_jugador: 6 },
            ]);

            // El modal se cierra tras el éxito
            await waitFor(() => expect(screen.queryByText('Unirse a Liga Ajena')).not.toBeInTheDocument());
        });

        it('abre el lobby de la liga (/liga/{liga_id}) en una pestaña nueva tras unirse con éxito', async () => {
            mockearHomeConLiga();
            HttpService.unirseLiga.mockResolvedValue({ ok: true });

            renderHome();
            await abrirModalUnirse();
            llenarSeleccionJugadores();

            const aceptar = screen.getByRole('button', { name: /Aceptar/i });
            await waitFor(() => expect(aceptar).not.toBeDisabled());
            fireEvent.click(aceptar);

            // Se envió la solicitud y luego se abrió el lobby de la liga 5 en una pestaña nueva
            await waitFor(() => expect(HttpService.unirseLiga).toHaveBeenCalledTimes(1));
            await waitFor(() => expect(mockWindowOpen.location.href).toBe('/liga/5'));
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('mantiene el modal abierto y muestra el error si unirseLiga falla (409)', async () => {
            mockearHomeConLiga();
            HttpService.unirseLiga.mockRejectedValue({ response: { status: 409 } });

            renderHome();
            await abrirModalUnirse();

            llenarSeleccionJugadores();

            const aceptar = screen.getByRole('button', { name: /Aceptar/i });
            await waitFor(() => expect(aceptar).not.toBeDisabled());
            fireEvent.click(aceptar);

            expect(await screen.findByRole('alert'))
                .toHaveTextContent(/La liga no está disponible para unirse/i);
            // El modal sigue abierto
            expect(screen.getByText('Unirse a Liga Ajena')).toBeInTheDocument();

            // No debe abrir el lobby si la solicitud falla: se cierra la pestaña abierta
            expect(mockWindowOpen.location.href).toBe('');
            expect(mockWindowOpen.close).toHaveBeenCalledTimes(1);
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('deshabilita el botón Unirse cuando el club tiene menos de 6 jugadores', async () => {
            mockearHomeConLiga([
                { id: 1, nombre: 'J1' }, { id: 2, nombre: 'J2' }, { id: 3, nombre: 'J3' },
            ]);

            renderHome();
            await waitFor(() => expect(screen.getByText('Liga Ajena')).toBeInTheDocument());

            const botonUnirse = screen.getByRole('button', { name: /Unirse/i });
            expect(botonUnirse).toBeDisabled();

            // Al estar deshabilitado, el click no abre el modal
            fireEvent.click(botonUnirse);
            expect(screen.queryByText('Unirse a Liga Ajena')).not.toBeInTheDocument();
        });
    });
});

