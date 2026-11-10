import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocation } from 'react-router-dom';

import { UserContextProv } from '../../../Context/userContext.jsx';
import { FutGameContextProv } from '../../../Context/futGameContext.jsx';
import { FutGameWSProv } from '../../../Context/futGameWSContext.jsx';
import { ClubWSProv } from '../../../Context/clubWSContext.jsx';
import { LigaContextProv } from '../../../Context/ligaContext.jsx';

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
        <LigaContextProv>
            <FutGameContextProv>
                <FutGameWSProv>
                    <ClubWSProv>
                        {children}
                    </ClubWSProv>
                </FutGameWSProv>
            </FutGameContextProv>
        </LigaContextProv>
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

    describe('Conexión y Filtros de URL', () => {
		it('NO conecta al WebSocket si la URL es /home', () => {
			// Definís la ruta en este test sin tocar variables fuera del it
			vi.mocked(useLocation).mockReturnValue({ pathname: '/home' });
			sessionStorage.setItem('partidoId', '10');

			renderHook(() => useFutGameWSContext(), { wrapper });

			expect(mockWSService.connect).not.toHaveBeenCalled();
			expect(mockWSService.on).not.toHaveBeenCalled();
		});

		it('Conecta al WebSocket si la URL empieza con /partido', () => {
			sessionStorage.setItem('partidoId', '10');

			renderHook(() => useFutGameWSContext(), { wrapper });

			expect(mockWSService.connect).toHaveBeenCalledWith('ws/partido/10?token=null');
		});

		it('conecta al WebSocket del partido al navegar a /partido después de setear partidoId en el lobby', () => {
			vi.mocked(useLocation).mockReturnValue({ pathname: '/lobby/liga' });

			const { result, rerender } = renderHook(
				() => ({ game: useFutGameContext() }),
				{ wrapper }
			);

			// Simula la redirección de liga: primero se actualiza partidoId estando en el lobby
			act(() => {
				result.current.game.setPartidoId('77');
			});

			expect(mockWSService.connect).not.toHaveBeenCalled();

			// Luego cambia la ruta: el efecto debe volver a evaluarse y conectar
			vi.mocked(useLocation).mockReturnValue({ pathname: '/partido/77' });
			rerender();

			expect(mockWSService.connect).toHaveBeenCalledWith('ws/partido/77?token=null');
		});

		it('desconecta el WebSocket del partido al salir de la ruta del partido', () => {
			vi.mocked(useLocation).mockReturnValue({ pathname: '/partido/10' });
			sessionStorage.setItem('partidoId', '10');

			const { rerender } = renderHook(() => useFutGameWSContext(), { wrapper });

			expect(mockWSService.connect).toHaveBeenCalledWith('ws/partido/10?token=null');

			vi.mocked(useLocation).mockReturnValue({ pathname: '/lobby/liga' });
			rerender();

			expect(mockWSService.disconnect).toHaveBeenCalled();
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

        it('Evento "inicio_partido" de un snapshot en curso conserva marcador y tiempo transcurrido', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1, nombre: 'Belgrano', titulares: [], suplentes: [] },
                    club_derecha: { club_id: 2, nombre: 'Talleres', titulares: [], suplentes: [] },
                    pelota: [50, 25],
                    Jugadores: [],
                    goles_por_club: { '1': 2, '2': 1 },
                    tiempo_transcurrido: 125.4,
                });
            });

            expect(result.current.game.golesPorClub).toEqual({ '1': 2, '2': 1 });
            expect(result.current.ws.timer.segundosTranscurridos).toBe(125);
            expect(result.current.ws.timer.tiempoFormateado).toBe('02:05');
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

        it('Evento "entretiempo": cambia el estado a PAUSADO y vuelve a EN_JUEGO a los 8 segundos', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                });
            });

            expect(result.current.timer.estadoPartido).toBe('EN_JUEGO');

            act(() => {
                emitEvent('entretiempo', { cambios: [] });
            });

            expect(result.current.timer.estadoPartido).toBe('PAUSADO');

            // Avanzamos 4 segundos: debe seguir en PAUSADO
            act(() => {
                vi.advanceTimersByTime(4000);
            });
            expect(result.current.timer.estadoPartido).toBe('PAUSADO');

            // Completamos los 8 segundos: debe volver a EN_JUEGO
            act(() => {
                vi.advanceTimersByTime(4000);
            });
            expect(result.current.timer.estadoPartido).toBe('EN_JUEGO');
        });

        it('Evento "entretiempo": cambio de titulares y suplentes segun las sustituciones recibidas', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            // Inicializacion de clubes
            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: {
                        club_id: 1,
                        nombre: 'Belgrano',
                        titulares: [{ id: 10, nombre: 'Titular Izq', seleccion_partido_id: 100 }],
                        suplentes: [{ id: 20, nombre: 'Suplente Izq', seleccion_partido_id: 200 }],
                    },
                    club_derecha: {
                        club_id: 2,
                        nombre: 'Talleres',
                        titulares: [{ id: 30, nombre: 'Titular Der', seleccion_partido_id: 300 }],
                        suplentes: [{ id: 40, nombre: 'Suplente Der', seleccion_partido_id: 400 }],
                    },
                });
            });

            // Evento de entretiempo
            act(() => {
                emitEvent('entretiempo', {
                    cambios: [
                        { sale: 100, entra: 200 },
                        { sale: 300, entra: 400 },
                    ],
                });
            });

            // Actualizacion club izquierdo
            expect(result.current.game.clubIzq.jugadoresTitulares).toEqual([
                { id: 20, nombre: 'Suplente Izq', seleccion_partido_id: 200 },
            ]);
            expect(result.current.game.clubIzq.jugadoresSuplentes).toEqual([
                { id: 10, nombre: 'Titular Izq', seleccion_partido_id: 100 },
            ]);

            // Actualizacion club derecho
            expect(result.current.game.clubDer.jugadoresTitulares).toEqual([
                { id: 40, nombre: 'Suplente Der', seleccion_partido_id: 400 },
            ]);
            expect(result.current.game.clubDer.jugadoresSuplentes).toEqual([
                { id: 30, nombre: 'Titular Der', seleccion_partido_id: 300 },
            ]);
        });

        it('Evento "entretiempo": expone los cambios recibidos en cambiosEntretiempo', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            expect(result.current.cambiosEntretiempo).toBeNull();

            const cambios = [{ sale: 100, entra: 200 }];

            act(() => {
                emitEvent('entretiempo', { cambios });
            });

            expect(result.current.cambiosEntretiempo).toEqual({ cambios });
        });

        it('Evento "entretiempo" sin cambios: expone una lista vacía', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('entretiempo', { cambios: [] });
            });

            expect(result.current.cambiosEntretiempo).toEqual({ cambios: [] });
        });

        it('Evento "entretiempo" con cada pausa crea un nuevo objeto para re-mostrar el popup', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('entretiempo', { cambios: [{ sale: 100, entra: 200 }] });
            });
            const primero = result.current.cambiosEntretiempo;

            act(() => {
                emitEvent('entretiempo', { cambios: [{ sale: 100, entra: 200 }] });
            });

            expect(result.current.cambiosEntretiempo).not.toBe(primero);
            expect(result.current.cambiosEntretiempo).toEqual(primero);
        });

        it('Evento "partido_finalizado": guarda los datos finales, desconecta el socket y cancela el timeout de entretiempo', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(
                () => ({
                    ws: useFutGameWSContext(),
                    game: useFutGameContext(),
                }),
                { wrapper }
            );

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                });
            });

            act(() => {
                emitEvent('entretiempo', { cambios: [] });
            });

            expect(result.current.ws.timer.estadoPartido).toBe('PAUSADO');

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
            expect(result.current.ws.timer.estadoPartido).toBe('FINALIZADO');
            expect(mockWSService.disconnect).toHaveBeenCalled();

            // Verificar que no se reanude a EN_JUEGO al pasar los 8 segundos del entretiempo cancelado
            act(() => {
                vi.advanceTimersByTime(8000);
            });
            expect(result.current.ws.timer.estadoPartido).toBe('FINALIZADO');
        });
    });

    describe('Timer del Partido', () => {
        it('Inicializa el timer en estado ESPERANDO y en 00:00', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            expect(result.current.timer).toEqual({
                segundosTranscurridos: 0,
                tiempoFormateado: '00:00',
                estadoPartido: 'ESPERANDO',
            });
        });

        it('Inicia el cronómetro al recibir "inicio_partido" y cambia el estado a EN_JUEGO', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            const mockInicioData = {
                club_izquierda: { club_id: 1, nombre: 'Belgrano' },
                club_derecha: { club_id: 2, nombre: 'Talleres' },
            };

            act(() => {
                emitEvent('inicio_partido', mockInicioData);
            });

            expect(result.current.timer.estadoPartido).toBe('EN_JUEGO');
            expect(result.current.timer.tiempoFormateado).toBe('00:00');

            // Avanzamos 5 segundos simulados
            act(() => {
                vi.advanceTimersByTime(5000);
            });

            expect(result.current.timer.segundosTranscurridos).toBe(5);
            expect(result.current.timer.tiempoFormateado).toBe('00:05');

            // Avanzamos hasta 65 segundos (01:05)
            act(() => {
                vi.advanceTimersByTime(60000);
            });

            expect(result.current.timer.segundosTranscurridos).toBe(65);
            expect(result.current.timer.tiempoFormateado).toBe('01:05');
        });

        it('Detiene el incremento del timer cuando el estado pasa a PAUSADO durante el entretiempo', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                });
            });

            act(() => {
                vi.advanceTimersByTime(10000); // 10 seg
            });

            expect(result.current.timer.segundosTranscurridos).toBe(10);

            act(() => {
                emitEvent('entretiempo', { cambios: [] });
            });

            // Mientras está PAUSADO no debe incrementar segundos
            act(() => {
                vi.advanceTimersByTime(4000);
            });

            expect(result.current.timer.segundosTranscurridos).toBe(10);
            expect(result.current.timer.tiempoFormateado).toBe('00:10');
        });

        it('Quien entra durante el entretiempo ve el partido en PAUSADO y no avanza el cronómetro', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                    estado: 'ENTRETIEMPO',
                    tiempo_transcurrido: 60,
                });
            });

            expect(result.current.timer.estadoPartido).toBe('PAUSADO');

            act(() => {
                vi.advanceTimersByTime(5000);
            });

            expect(result.current.timer.segundosTranscurridos).toBe(60);
        });

        it('Vuelve a EN_JUEGO al recibir el primer tick después de una pausa', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                    estado: 'ENTRETIEMPO',
                    tiempo_transcurrido: 60,
                });
            });

            expect(result.current.timer.estadoPartido).toBe('PAUSADO');

            act(() => {
                emitEvent('tick', { pelota: [50, 25], Jugadores: [] });
            });

            expect(result.current.timer.estadoPartido).toBe('EN_JUEGO');
        });

        it('Quien entra durante el entretiempo recibe los cambios ya realizados', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            const cambios = [{ sale: 100, entra: 200, club_id: 1, sale_dorsal: 7, entra_dorsal: 12 }];

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                    estado: 'ENTRETIEMPO',
                    cambios_entretiempo: cambios,
                });
            });

            expect(result.current.cambiosEntretiempo).toEqual({ cambios });
        });

        it('Un inicio_partido en juego no expone cambios de entretiempo', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                    estado: 'JUGANDO',
                });
            });

            expect(result.current.cambiosEntretiempo).toBeNull();
        });

        it('Un inicio_partido en juego deja el estado en EN_JUEGO', () => {
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                    estado: 'JUGANDO',
                });
            });

            expect(result.current.timer.estadoPartido).toBe('EN_JUEGO');
        });

        it('Detiene el timer al recibir "partido_finalizado"', () => {
            vi.useFakeTimers();
            sessionStorage.setItem('partidoId', '10');

            const { result } = renderHook(() => useFutGameWSContext(), { wrapper });

            act(() => {
                emitEvent('inicio_partido', {
                    club_izquierda: { club_id: 1 },
                    club_derecha: { club_id: 2 },
                });
            });

            act(() => {
                vi.advanceTimersByTime(10000); // 10s
            });

            expect(result.current.timer.segundosTranscurridos).toBe(10);

            act(() => {
                emitEvent('partido_finalizado', {
                    ganador: 1,
                    goles_club_derecha: 0,
                    goles_club_izquierda: 1,
                    resultado: 'victoria',
                });
            });

            expect(result.current.timer.estadoPartido).toBe('FINALIZADO');

            // Verificar que no siga sumando segundos tras haber finalizado
            act(() => {
                vi.advanceTimersByTime(5000);
            });

            expect(result.current.timer.segundosTranscurridos).toBe(10);
            expect(result.current.timer.tiempoFormateado).toBe('00:10');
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