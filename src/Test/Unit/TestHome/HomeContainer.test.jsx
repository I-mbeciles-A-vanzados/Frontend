import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HomeContainer from '../../../Containers/Home/HomeContainer.jsx';

import { FutGameWSProv } from '../../../Context/futGameWSContext.jsx';
import { FutGameContextProv } from '../../../Context/futGameContext.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { ClubWSProv } from '../../../Context/clubWSContext.jsx';

import HttpService from '../../../Services/HttpService.js';
/*
    Se mockea HttpService general para los tests.
*/
vi.mock('../../../Services/HttpService.js', () => ({
    default: {
        obtenerClub: vi.fn().mockImplementation(() => Promise.resolve({ 
            clubs: [{ club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' }] 
        })),
        obtenerComportamientos: vi.fn().mockImplementation(() => Promise.resolve({
            comportamientos: [
                { comportamiento_id: 101, nombre: 'Ataque', codigo: 'c1' },
                { comportamiento_id: 102, nombre: 'Defensivo', codigo: 'c2' }
            ]
        })),
        obtenerJugadores: vi.fn().mockImplementation(() => Promise.resolve({
            jugadores: [
                { jugador_id: 1, nombre: 'J1', dorsal: 1, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
                { jugador_id: 2, nombre: 'J2', dorsal: 2, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
                { jugador_id: 3, nombre: 'J3', dorsal: 3, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
                { jugador_id: 4, nombre: 'J4', dorsal: 4, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
                { jugador_id: 5, nombre: 'J5', dorsal: 5, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
                { jugador_id: 6, nombre: 'J6', dorsal: 6, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } }
            ]
        })),
        obtenerRanking: vi.fn().mockImplementation(() => Promise.resolve({ 
            clubs: [
                { club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png', puntos: 10, goles_a_favor: 5, goles_en_contra: 2, diferencia_de_goles: 3 },
                { club_id: 2, nombre: 'Talleres', avatar: 't.png', puntos: 0, goles_a_favor: 0, goles_en_contra: 0, diferencia_de_goles: 0 }
            ]
        })),
        crearJugador: vi.fn().mockImplementation(() => Promise.resolve({ id: 10, nombre: 'Nuevo Jugador' })),
        crearPartidoAmistoso: vi.fn().mockImplementation(() => Promise.resolve({ amistoso_id: 99 })),
        obtenerAmistososPendientes: vi.fn().mockImplementation(() => Promise.resolve({ enviadas: [], recibidas: [] })),
        rechazarInvitacion: vi.fn().mockImplementation(() => Promise.resolve({ mensaje: 'Invitación rechazada' })),
        crearLiga: vi.fn().mockImplementation(() => Promise.resolve({ liga_id: 99, nombre: 'Liga Test' })),
        obtenerLigas: vi.fn().mockImplementation(() => Promise.resolve([])),
        unirseLiga: vi.fn().mockImplementation(() => Promise.resolve({ ok: true })),
        crearComportamiento: vi.fn().mockImplementation(() => Promise.resolve({ comportamiento_id: 101, nombre: 'Ataque', codigo: 'c1' })),
        eliminarComportamiento: vi.fn().mockImplementation(() => Promise.resolve({ mensaje: 'Comportamiento eliminado exitosamente' })),
    },
}));

vi.mock('../../../Services/WSService', () => ({
    createWSService: () => ({
        connect: vi.fn().mockResolvedValue(true),
        disconnect: vi.fn(),
        on: vi.fn(),
        off: vi.fn(),
        emit: vi.fn(),
        isConnected: vi.fn().mockReturnValue(true),
    }),
}));

// Mock compartido de navigate para poder verificar las redirecciones
const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/home' })
}));

const renderHome = () => render(
    <UserContextProv>
        <LigaContextProv>
            <FutGameContextProv>
                <FutGameWSProv>
                    <ClubWSProv>
                        <HomeContainer />
                    </ClubWSProv>
                </FutGameWSProv>
            </FutGameContextProv>
        </LigaContextProv>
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

    Object.keys(HttpService).forEach((key) => {
        if (vi.isMockFunction(HttpService[key])) {
            HttpService[key].mockClear();
        }
    });

    mockNavigate.mockReset();

    // Restauramos la implementación por defecto en lugar de usar mockResolvedValue
    HttpService.obtenerClub.mockImplementation(() => Promise.resolve({ 
        clubs: [{ club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' }] 
    }));

    HttpService.obtenerComportamientos.mockImplementation(() => Promise.resolve({ 
        comportamientos: [
            { comportamiento_id: 101, nombre: 'Ataque', codigo: 'c1' },
            { comportamiento_id: 102, nombre: 'Defensivo', codigo: 'c2' }
        ] 
    }));

    HttpService.obtenerJugadores.mockImplementation(() => Promise.resolve({
        jugadores: [
            { jugador_id: 1, nombre: 'J1', dorsal: 1, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
            { jugador_id: 2, nombre: 'J2', dorsal: 2, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
            { jugador_id: 3, nombre: 'J3', dorsal: 3, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
            { jugador_id: 4, nombre: 'J4', dorsal: 4, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
            { jugador_id: 5, nombre: 'J5', dorsal: 5, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } },
            { jugador_id: 6, nombre: 'J6', dorsal: 6, pacss: { power: 80, agility: 75, control: 70, speed: 85, strength: 78 } }
        ]
    }));

    HttpService.obtenerRanking.mockImplementation(() => Promise.resolve({ 
        clubs: [
            { club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png', puntos: 10, goles_a_favor: 5, goles_en_contra: 2, diferencia_de_goles: 3 },
            { club_id: 2, nombre: 'Talleres', avatar: 't.png', puntos: 0, goles_a_favor: 0, goles_en_contra: 0, diferencia_de_goles: 0 }
        ] 
    }));

    HttpService.obtenerLigas.mockImplementation(() => Promise.resolve([
        { liga_id: 10, nombre_liga: 'Liga Master', es_privada: false, cant_clubes: 2, max_clubes: 8 }
    ]));

    HttpService.obtenerAmistososPendientes.mockImplementation(() => Promise.resolve({ enviadas: [], recibidas: [] }));
    HttpService.rechazarInvitacion.mockImplementation(() => Promise.resolve({ mensaje: 'Invitación rechazada' }));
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
        renderHome();

        await waitFor(() => {
            expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument();
            expect(screen.getAllByAltText('Belgrano')[0]).toHaveAttribute('src', 'belgrano.png');
            expect(screen.getByText('Invitaciones a Amistosos Enviadas')).toBeInTheDocument();
        });
    });

    it('los dropdowns se alternan: abrir uno cierra el otro automáticamente', async () => {
        renderHome();

        // Esperamos a que la petición fetchClub inicial no interfiera (aunque no haya mock de club en este test, es buena práctica)
        await waitFor(() => {});

        // 1. Abrimos Jugadores
        fireEvent.click(screen.getByText('Jugadores'));
        await waitFor(() => {
            expect(screen.getByText('J1')).toBeInTheDocument();
        });

        // 2. Abrimos Comportamientos
        fireEvent.click(screen.getByText('Comportamientos'));
        await waitFor(() => {
            // Comportamientos debería estar visible
            expect(screen.getByText('Ataque')).toBeInTheDocument();
            // Jugadores debería haberse cerrado
            expect(screen.queryByText('J1')).not.toBeInTheDocument();
        });

        // 3. Volvemos a abrir Jugadores
        fireEvent.click(screen.getByText('Jugadores'));
        await waitFor(() => {
            expect(screen.getByText('J1')).toBeInTheDocument();
            expect(screen.queryByText('Ataque')).not.toBeInTheDocument();
        });
    });

    it('abre el modal con el comportamiento seleccionado', async () => {
        renderHome();

        await waitFor(() => {
            expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Ataque')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Ataque'));

        await waitFor(() => {
            expect(screen.getByRole('heading', { level: 2, name: 'Ataque' })).toBeInTheDocument();
            expect(screen.getByText('c1')).toBeInTheDocument();
        });
    });

    it('abre el modal de crear jugador y maneja la creacion correctamente', async () => {
        HttpService.crearJugador.mockResolvedValue({ id: 10, nombre: 'Nuevo Jugador', velocidad: 80, remate: 75 });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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

    it('elimina el comportamiento desde el modal, lo quita de la lista y cierra el modal', async () => {
        renderHome();

        await waitFor(() => {
            expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Ataque')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Ataque'));

        await waitFor(() => {
            expect(screen.getByRole('heading', { level: 2, name: 'Ataque' })).toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

        await waitFor(() => {
            expect(HttpService.eliminarComportamiento).toHaveBeenCalledWith(101, 'mock-token');
            expect(screen.queryByRole('heading', { level: 2, name: 'Ataque' })).not.toBeInTheDocument();
            expect(screen.queryByText('Ataque')).not.toBeInTheDocument();
        });

        expect(screen.getByText('Defensivo')).toBeInTheDocument();
    });

it('si falla la eliminación, mantiene el modal abierto y muestra el error', async () => {
    HttpService.eliminarComportamiento.mockRejectedValueOnce({
        response: { data: { error: 'No se puede eliminar un comportamiento mientras el usuario está en un partido activo' } }
    });

    renderHome();

    await waitFor(() => {
        expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Comportamientos'));

    await waitFor(() => {
        expect(screen.getByText('Ataque')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Ataque'));

    await waitFor(() => {
        expect(screen.getByRole('heading', { level: 2, name: 'Ataque' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(
        await screen.findByText('No se puede eliminar un comportamiento mientras el usuario está en un partido activo')
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Ataque' })).toBeInTheDocument();
});

    it('abre el modal de invitar a amistoso y maneja la invitacion', async () => {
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
        const comp1 = { comportamiento_id: 101, nombre: 'Ataque' };
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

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
        const comp1 = { comportamiento_id: 101, nombre: 'Ataque' };
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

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
        HttpService.crearJugador.mockRejectedValue(new Error('Crear jugador error'));

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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
        HttpService.obtenerJugadores.mockResolvedValueOnce({ jugadores: [] });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

        // Ahora mockeamos que devuelva jugadores
        HttpService.obtenerJugadores.mockResolvedValueOnce({ 
            jugadores: [{ jugador_id: 99, nombre: 'Jugador 99', dorsal: 99 }] 
        });
        fireEvent.click(screen.getByText('Jugadores'));

        await waitFor(() => {
            expect(screen.getByText('Jugador 99')).toBeInTheDocument();
        });
    });

    it('obtiene comportamientos exitosamente al abrir el dropdown si no hay', async () => {
        HttpService.obtenerComportamientos.mockResolvedValueOnce({ comportamientos: [] });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

        // Mock que devuelva comportamientos
        HttpService.obtenerComportamientos.mockResolvedValueOnce({ 
            comportamientos: [{ comportamiento_id: 88, nombre: 'Comportamiento 88', codigo: 'x' }] 
        });
        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Comportamiento 88')).toBeInTheDocument();
        });
    });

    it('cierra el modal de comportamiento', async () => {
        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

        fireEvent.click(screen.getByText('Comportamientos'));
        await waitFor(() => expect(screen.getByText('Ataque')).toBeInTheDocument());
        fireEvent.click(screen.getByText('Ataque'));

        await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: 'Ataque' })).toBeInTheDocument());

        // click close
        const closeBtn = screen.getByText('X');
        fireEvent.click(closeBtn);

        await waitFor(() => {
            expect(screen.queryByRole('heading', { level: 2, name: 'Ataque' })).not.toBeInTheDocument();
        });
    });

    it('crea una liga exitosamente cuando el modal de crear liga es enviado', async () => {
        HttpService.crearLiga.mockResolvedValue({ liga_id: 99, nombre: 'Chiqui Tapia Boton' });

        // Renderizamos el HomeContainer
        renderHome();

        // Esperamos a que el club se cargue
        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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
        const comp1 = { comportamiento_id: 101, nombre: 'Ataque' };
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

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
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.crearLiga.mockRejectedValue(new Error('Error al crear liga'));

        renderHome();

        // Esperamos a que el club se cargue
        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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

        const comp1 = { comportamiento_id: 101, nombre: 'Ataque' };
        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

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
        HttpService.crearComportamiento.mockResolvedValue({
            comportamiento_id: 9,
            id_usuario: 1,
            nombre_comportamiento: 'Presión alta',
            codigo_python: 'def comportamiento():\n    pass',
        });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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
        HttpService.obtenerComportamientos.mockResolvedValue({
            comportamientos: [{ comportamiento_id: 1, nombre: 'Presión Alta', codigo: 'x' }],
        });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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
        HttpService.crearComportamiento.mockRejectedValue({
            response: { status: 400, data: { detail: ['Error de sintaxis: algo (línea 1)'] } },
        });

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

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
    });
});

/*
  ========== TEST: AMISTOSOS PENDIENTES ==========
*/
describe('Amistosos pendientes', () => {
    const pendientesMock = {
        enviadas: [
            {
                amistoso_id: 6,
                tipo: 'AMISTOSO',
                estado: 'PENDIENTE',
                club_creador: { club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' },
                club_invitado: { club_id: 20, nombre: 'Independiente', avatar: 'independiente.png' },
            },
        ],
        recibidas: [
            {
                amistoso_id: 7,
                tipo: 'AMISTOSO',
                estado: 'PENDIENTE',
                club_creador: { club_id: 30, nombre: 'Racing Club', avatar: 'racing.png' },
                club_invitado: { club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' },
            },
        ],
    };

    it('consulta los amistosos pendientes del club y muestra enviadas y recibidas', async () => {
        HttpService.obtenerAmistososPendientes.mockResolvedValue(pendientesMock);

        renderHome();

        await waitFor(() => {
            expect(HttpService.obtenerAmistososPendientes).toHaveBeenCalledWith(1, 'mock-token');
            expect(screen.getByText('Racing Club')).toBeInTheDocument();
            expect(screen.getByText('Independiente')).toBeInTheDocument();
        });

        expect(screen.getByAltText('Racing Club')).toHaveAttribute('src', 'racing.png');
        expect(screen.getByAltText('Independiente')).toHaveAttribute('src', 'independiente.png');
        expect(screen.getByText('Invitación en espera')).toBeInTheDocument();
    });

    it('muestra los textos por defecto cuando no hay amistosos pendientes', async () => {
        renderHome();

        await waitFor(() => expect(HttpService.obtenerAmistososPendientes).toHaveBeenCalled());

        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();
        expect(screen.getByText('No has enviado invitaciones.')).toBeInTheDocument();
    });

    it('rechaza una invitación cargada desde el endpoint usando su amistoso_id y la quita de la lista', async () => {
        HttpService.obtenerAmistososPendientes.mockResolvedValue(pendientesMock);

        renderHome();

        await waitFor(() => expect(screen.getByText('Racing Club')).toBeInTheDocument());

        fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

        await waitFor(() => {
            expect(HttpService.rechazarInvitacion).toHaveBeenCalledWith(7, 'mock-token');
            expect(screen.queryByText('Racing Club')).not.toBeInTheDocument();
        });
    });

    it('si falla la consulta registra el error y el resto de la pantalla se sigue cargando', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.obtenerAmistososPendientes.mockRejectedValue({ response: { status: 404 } });

        renderHome();

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith(
                'Error al obtener los amistosos pendientes',
                expect.anything()
            );
        });

        // El resto de los datos iniciales se cargan igual
        await waitFor(() => {
            expect(screen.getByText('Belgrano')).toBeInTheDocument();
            expect(screen.getByText('Talleres')).toBeInTheDocument();
        });
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();
        expect(screen.getByText('No has enviado invitaciones.')).toBeInTheDocument();
        consoleSpy.mockRestore();
    });
});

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

    const mockearHomeConLiga = (jugadores) => {
        HttpService.obtenerLigas.mockResolvedValue([mockLigaAjena]);
        if (jugadores) {
            HttpService.obtenerJugadores.mockResolvedValueOnce({ jugadores });
        }
    };

    // Selecciona 3 titulares con comportamiento y 3 suplentes (mismo patrón que los tests de amistoso)
    const llenarSeleccionJugadores = () => {
        fireEvent.click(screen.getByText('J1'));
        fireEvent.click(screen.getByText('J2'));
        fireEvent.click(screen.getByText('J3'));

        const comp1 = { comportamiento_id: 101, nombre: 'Ataque' };
        const selects = screen.getAllByRole('combobox');

        fireEvent.change(selects[0], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[1], { target: { value: comp1.comportamiento_id } });
        fireEvent.change(selects[2], { target: { value: comp1.comportamiento_id } });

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
            { id_jugador: 1, id_comportamiento: 101 },
            { id_jugador: 2, id_comportamiento: 101 },
            { id_jugador: 3, id_comportamiento: 101 },
        ]);
        expect(datos.seleccion.suplentes).toEqual([
            { id_jugador: 4 }, { id_jugador: 5 }, { id_jugador: 6 },
        ]);

        // El modal se cierra tras el éxito
        await waitFor(() => expect(screen.queryByText('Unirse a Liga Ajena')).not.toBeInTheDocument());
    });

    it('abre el lobby de la liga (/liga/{liga_id}) en una pestaña nueva tras unirse con éxito', async () => {
        mockearHomeConLiga();

        renderHome();
        await abrirModalUnirse();
        llenarSeleccionJugadores();

        const aceptar = screen.getByRole('button', { name: /Aceptar/i });
        await waitFor(() => expect(aceptar).not.toBeDisabled());
        fireEvent.click(aceptar);

        // Se envió la solicitud y luego se abrió el lobby de la liga 5 en una pestaña nueva
        await waitFor(() => expect(HttpService.unirseLiga).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(window.open).toHaveBeenCalledWith('/liga/5', '_blank'));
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
    });

    it('deshabilita el botón Unirse cuando el club tiene menos de 6 jugadores', async () => {
        mockearHomeConLiga([
            { jugador_id: 1, nombre: 'J1', dorsal: 1 },
            { jugador_id: 2, nombre: 'J2', dorsal: 2 },
            { jugador_id: 3, nombre: 'J3', dorsal: 3 },
        ]);

        renderHome();
        await waitFor(() => expect(screen.getByText('Liga Ajena')).toBeInTheDocument());

        const botonUnirse = screen.getByRole('button', { name: /Unirse/i });
        expect(botonUnirse).toBeDisabled();
    });
});

/*
  ========== TEST: BOTÓN UNIRSE EN LIGAS INICIADAS ==========
*/
describe('Botón Unirse en ligas iniciadas', () => {

    const ligaIniciada = (id, nombre, participa) => ({
        liga_id: id,
        nombre_liga: nombre,
        duracion_partido: 10,
        min_equipos: 4,
        max_equipos: 10,
        es_privada: false,
        creador_id: 99,
        estado: 'INICIADA',
        participa,
    });

    const cardDe = (nombre) => screen.getByText(nombre).closest('.sett-liga-card');

    it('pide las ligas con el id del club y muestra el botón sólo en las iniciadas donde participa', async () => {
        HttpService.obtenerLigas.mockResolvedValue([
            ligaIniciada(10, 'Liga Propia', true),
            ligaIniciada(20, 'Liga Ajena', false),
        ]);

        renderHome();

        await waitFor(() => expect(cardDe('Liga Propia').querySelector('button')).not.toBeNull());
        expect(cardDe('Liga Ajena').querySelector('button')).toBeNull();
        expect(HttpService.obtenerLigas).toHaveBeenCalledWith(1, 'mock-token');
    });

    it('al hacer click en Unirse reingresa al lobby de la liga sin abrir el modal ni llamar a unirseLiga', async () => {
        const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
        HttpService.obtenerLigas.mockResolvedValue([ligaIniciada(10, 'Liga Propia', true)]);

        renderHome();

        await waitFor(() => expect(cardDe('Liga Propia').querySelector('button')).not.toBeNull());
        fireEvent.click(cardDe('Liga Propia').querySelector('button'));

        expect(window.open).toHaveBeenCalledWith('/lobby/liga', '_blank');
        expect(setItemSpy).toHaveBeenCalledWith('ligaId', '10');
        expect(setItemSpy).toHaveBeenCalledWith('esCreador', 'false');
        expect(setItemSpy).toHaveBeenCalledWith('minEquipos', '4');
        expect(setItemSpy).toHaveBeenCalledWith('minEquiposLigaId', '10');
        expect(screen.queryByText('Unirse a Liga Propia')).not.toBeInTheDocument();
        expect(HttpService.unirseLiga).not.toHaveBeenCalled();
    });

    it('marca esCreador en true al reingresar a una liga iniciada creada por el club', async () => {
        const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
        HttpService.obtenerLigas.mockResolvedValue([{ ...ligaIniciada(10, 'Liga Creada', true), creador_id: 1 }]);

        renderHome();

        await waitFor(() => expect(cardDe('Liga Creada').querySelector('button')).not.toBeNull());
        fireEvent.click(cardDe('Liga Creada').querySelector('button'));

        expect(setItemSpy).toHaveBeenCalledWith('esCreador', 'true');
        expect(window.open).toHaveBeenCalledWith('/lobby/liga', '_blank');
    });
});

/*
  ========== TEST: PRUEBA DE COMPORTAMIENTO ==========
*/
describe('Prueba de comportamiento', () => {
    it('ejecuta handlerProbarComportamiento al clickear el boton de ver comportamiento', async () => {
        // Mock de HttpService.probarComportamiento
        HttpService.probarComportamiento = vi.fn().mockResolvedValue('partido-prueba-123');
        const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

        // Render
        renderHome();

        // Esperamos a que los datos del club y comportamientos se carguen
        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

        // Desplegar el dropdown de Comportamientos
        const btnDropdown = screen.getByRole('button', { name: /comportamientos/i });
        fireEvent.click(btnDropdown);

        // Verificar que se listan los comportamientos
        await waitFor(() => {
            expect(screen.getByText('Ataque')).toBeInTheDocument();
        });

        // Clickear botón de ver comportamiento
        const btnVerComp = screen.getAllByText('👁️‍🗨️')[0];
        fireEvent.click(btnVerComp);

        // Verificar
        await waitFor(() => {
            expect(HttpService.probarComportamiento).toHaveBeenCalledWith('mock-token', 101);
            expect(setItemSpy).toHaveBeenCalledWith('partidoId', 'partido-prueba-123');
            expect(window.open).toHaveBeenCalledWith('/prueba_comportamiento', '_blank');
        });
    });

    it('maneja el error si HttpService.probarComportamiento falla', async () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.probarComportamiento = vi.fn().mockRejectedValue(new Error('500 Server Error'));

        renderHome();

        await waitFor(() => expect(screen.getAllByText('Belgrano')[0]).toBeInTheDocument());

        const btnDropdown = screen.getByRole('button', { name: /comportamientos/i });
        fireEvent.click(btnDropdown);

        await waitFor(() => {
            expect(screen.getByText('Ataque')).toBeInTheDocument();
        });

        const btnVerComp = screen.getAllByText('👁️‍🗨️')[0];
        fireEvent.click(btnVerComp);

        await waitFor(() => {
            expect(consoleErrorSpy).toHaveBeenCalledWith(
                'Error al ver prueba de comportamiento:',
                expect.any(Error)
            );
        });

        expect(window.open).not.toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
    });
});