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
    },
}));

vi.mock('react-router-dom', () => ({
    useNavigate: () => vi.fn(),
}));

// Reseteamos el mock para que cada test no afecte al siguiente.
beforeEach(() => {
    HttpService.obtenerClub.mockReset();
    HttpService.obtenerComportamientos.mockReset();
    HttpService.obtenerJugadores.mockReset();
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
        HttpService.obtenerJugadores.mockResolvedValue([{ id: 1, nombre: 'Lionel Messi' }]);
        HttpService.obtenerComportamientos.mockResolvedValue([{ id: 1, nombre: 'Presión alta', codigo: 'print("Presión alta")' }]);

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
});
