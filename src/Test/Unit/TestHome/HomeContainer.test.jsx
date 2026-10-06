import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import HomeContainer from '../../../Containers/Home/HomeContainer.jsx';
import HttpService from '../../../Services/HttpService.js';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { FutGameProvider } from '../../../Context/futGameContext.jsx';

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
    },
}));

vi.mock('react-router-dom', () => ({
    useNavigate: () => vi.fn(),
}));

// Reseteamos el mock para que cada test no afecte al siguiente.
beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'token') return 'mock-token';
        return null; // Return null for clubInfo and others so JSON.parse doesn't break if not explicitly set
    });
    HttpService.obtenerClub.mockReset();
    HttpService.obtenerComportamientos.mockReset();
    HttpService.obtenerJugadores.mockReset();
    HttpService.obtenerListaClubes.mockReset();
    HttpService.crearJugador.mockReset();
    HttpService.crearPartidoAmistoso.mockReset();
});

/*
  ========== TEST ==========
*/

describe('HomeContainer', () => {
    it('muestra "Cargando..." antes de que llegue la respuesta de la API', () => {
        // La promesa nunca resuelve durante este test, simulando la espera
        HttpService.obtenerClub.mockReturnValue(new Promise(() => { }));
        render(
            <UserContextProv>
                <FutGameProvider>
                    <HomeContainer/>
                </FutGameProvider>
            </UserContextProv>
            );

        expect(screen.getByText('Cargando...')).toBeInTheDocument();
    });

    it('muestra el nombre y logo del club cuando la API responde correctamente', async () => {
        const clubResponse = { clubs: [{ club_id: 1, nombre: 'Belgrano', avatar: 'belgrano.png' }] };
        HttpService.obtenerClub.mockResolvedValue(clubResponse);
        HttpService.obtenerJugadores.mockResolvedValue({ jugadores: [] });
        HttpService.obtenerComportamientos.mockResolvedValue({ comportamientos: [] });
        HttpService.obtenerListaClubes.mockResolvedValue({ clubs: [{ club_id: 2, nombre: 'Talleres' }] });

        render(
            <UserContextProv>
                <FutGameProvider>
                    <HomeContainer/>
                </FutGameProvider>
            </UserContextProv>
            );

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

        render(
            <UserContextProv>
                <FutGameProvider>
                    <HomeContainer/>
                </FutGameProvider>
            </UserContextProv>
            );
        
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

        render(
            <UserContextProv>
                <FutGameProvider>
                    <HomeContainer/>
                </FutGameProvider>
            </UserContextProv>
            );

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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());
        
        // Abrir modal
        const crearJugadorBtn = screen.getByText('+');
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );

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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );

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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );

        await waitFor(() => expect(screen.getByText('Belgrano')).toBeInTheDocument());
        
        fireEvent.click(screen.getByText('+'));
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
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
        
        render(
            <UserContextProv>
                <HomeContainer/>
            </UserContextProv>
        );
        
        await waitFor(() => expect(screen.getByText('River')).toBeInTheDocument());
        
        fireEvent.click(screen.getByText('River'));
        
        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'River' }));
        });
        consoleSpy.mockRestore();
    });
});

