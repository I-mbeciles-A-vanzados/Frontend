import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { FutGameContextProv } from '../../../Context/futGameContext.jsx';
import { FutGameWSProv } from '../../../Context/futGameWSContext.jsx';
import { ClubWSProv } from '../../../Context/clubWSContext.jsx';

import { useFutGameContext, useFutGameWSContext } from '../../../Context/createContext.jsx';

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));
const { mockCreateWSService } = vi.hoisted(() => ({ mockCreateWSService: vi.fn() }));

// Mock de React Router
vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useLocation: vi.fn(() => ({ pathname: '/partido/10' })),
}));

// Mock de WSService
vi.mock('../../../Services/WSService', () => ({
    createWSService: mockCreateWSService,
}));

// Wrapper
const wrapper = ({ children }) => (
    <UserContextProv>
        <FutGameContextProv>
            <FutGameWSProv>
                <ClubWSProv>
                    {children}
                </ClubWSProv>
            </FutGameWSProv>
        </FutGameContextProv>
    </UserContextProv>
);

describe('FutGameWSProv & useFutGameWSContext', () => {
    let mockWSService;
    let eventListeners;

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();

		vi.mocked(useLocation).mockReturnValue({ pathname: '/partido/10' });

        eventListeners = {};

        mockWSService = {
            connect: vi.fn(),
            disconnect: vi.fn(),
            on: vi.fn((event, callback) => {
                if (!eventListeners[event]) eventListeners[event] = [];
                eventListeners[event].push(callback);
            }),
            off: vi.fn((event, callback) => {
                if (eventListeners[event]) {
                    eventListeners[event] = eventListeners[event].filter(cb => cb !== callback);
                }
            }),
        };

        mockCreateWSService.mockReturnValue(mockWSService);
    });

    afterEach(() => {
        sessionStorage.clear();
    });

    const emitEvent = (eventName, data) => {
        if (eventListeners[eventName]) {
            eventListeners[eventName].forEach((cb) => cb(data));
        }
    };

    describe('Conexión y Filtros de Ruta', () => {
		it('NO conecta al WebSocket si la ruta es /home', () => {
			// Definís la ruta en este test sin tocar variables fuera del it
			vi.mocked(useLocation).mockReturnValue({ pathname: '/home' });
			sessionStorage.setItem('partidoId', '10');

			renderHook(() => useFutGameWSContext(), { wrapper });

			expect(mockWSService.connect).not.toHaveBeenCalled();
			expect(mockWSService.on).not.toHaveBeenCalled();
		});

		it('Conecta al WebSocket si la ruta es /partido/10', () => {
			sessionStorage.setItem('partidoId', '10');

			renderHook(() => useFutGameWSContext(), { wrapper });

			expect(mockWSService.connect).toHaveBeenCalledWith('ws/partido/10');
		});
    });

    describe('Manejo de Eventos WebSocket', () => {
        it('Evento "inicio_partido": actualiza datos de clubes y calcula posiciones iniciales', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            const mockData = {
                club_izquierda: { club_id: 1, nombre: 'Belgrano', avatar: 'b.png', titulares: [{ id: 10, dorsal: 1 }] },
                club_derecha: { club_id: 2, nombre: 'Talleres', avatar: 't.png', titulares: [{ id: 20, dorsal: 9 }] },
                pelota: [50, 25],
                Jugadores: [
                    { id: 10, dorsal: 1, posicion: [20, 25] },
                    { id: 20, dorsal: 9, posicion: [80, 25] },
                ],
            };

            act(() => {
                emitEvent('inicio_partido', mockData);
            });

            // Verifica actualización en FutGameContext
            expect(result.current.game.clubIzq).toEqual({
                id: 1,
                nombre: 'Belgrano',
                avatar: 'b.png',
                jugadoresTitulares: [{ id: 10, dorsal: 1 }],
                jugadoresSuplentes: [],
            });
            expect(result.current.game.clubDer).toEqual({
                id: 2,
                nombre: 'Talleres',
                avatar: 't.png',
                jugadoresTitulares: [{ id: 20, dorsal: 9 }],
                jugadoresSuplentes: [],
            });

            // Verifica posiciones en la Ref posicionesPartido (Scalar: X * 8, Y * 11)
            const posiciones = result.current.ws.posicionesPartido.current;
            expect(posiciones.pelota).toEqual({ x: 400, y: 275, targetX: 400, targetY: 275 });
            expect(posiciones.jugadores).toHaveLength(2);
            expect(posiciones.jugadores[0]).toEqual({ id: 10, dorsal: 1, x: 160, y: 275, targetX: 160, targetY: 275 });
        });

        it('Evento "tick": actualiza targetX y targetY de pelota y jugadores existentes', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            // Primer tick (Inicialización)
            act(() => {
                emitEvent('tick', {
                    pelota: [50, 25],
                    Jugadores: [{ id: 5, dorsal: 10, posicion: [10, 10] }],
                });
            });

            // Segundo tick (Actualización de targets)
            act(() => {
                emitEvent('tick', {
                    pelota: [60, 30],
                    Jugadores: [{ id: 5, dorsal: 10, posicion: [15, 20] }],
                });
            });

            const posiciones = result.current.posicionesPartido.current;
            expect(posiciones.pelota.targetX).toBe(480); // (60 / 100) * 800
            expect(posiciones.pelota.targetY).toBe(330); // (30 / 50) * 550
            expect(posiciones.jugadores[0].targetX).toBe(120); // (15 / 100) * 800
            expect(posiciones.jugadores[0].targetY).toBe(220); // (20 / 50) * 550
        });

        it('Evento "gol": incrementa el contador de goles para el club correspondiente', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            act(() => {
                emitEvent('gol', { id_club: 1 });
            });

            expect(result.current.game.golesPorClub).toEqual({ 1: 1 });

            act(() => {
                emitEvent('gol', { id_club: 1 });
            });

            expect(result.current.game.golesPorClub).toEqual({ 1: 2 });
        });

        it('Evento "partido_finalizado": guarda los datos finales y desconecta el socket', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            const mockFinData = {
                ganador: 1,
                goles_club_derecha: 1,
                goles_club_izquierda: 2,
                resultado: 'Ganador Club Izquierda',
            };

            act(() => {
                emitEvent('partido_finalizado', mockFinData);
            });

            expect(result.current.game.datosFinPartido).toEqual({
                ganador: 1,
                goles_club_der: 1,
                goles_club_izq: 2,
                resultado: 'Ganador Club Izquierda',
            });
            expect(mockWSService.disconnect).toHaveBeenCalled();
        });
    });

    describe('Desmontaje y Cleanup', () => {
        it('desregistra eventos, desconecta el socket y resetea datosFinPartido al desmontar', () => {
            sessionStorage.setItem('partidoId', '10');

            const { unmount } = renderHook(() => useFutGameWSContext(), { wrapper });

            unmount();

            expect(mockWSService.off).toHaveBeenCalledWith('inicio_partido', expect.any(Function));
            expect(mockWSService.off).toHaveBeenCalledWith('tick', expect.any(Function));
            expect(mockWSService.off).toHaveBeenCalledWith('gol', expect.any(Function));
            expect(mockWSService.off).toHaveBeenCalledWith('partido_finalizado', expect.any(Function));
            expect(mockWSService.disconnect).toHaveBeenCalledTimes(1);
        });
    });
});