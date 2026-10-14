import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useContext } from 'react';
import { UserContextProv } from '../../../Context/userContext.jsx';
import { UserContext } from '../../../Context/createContext';

const useUserContext = () => useContext(UserContext);

const wrapper = ({ children }) => <UserContextProv>{children}</UserContextProv>;

describe('UserContextProv', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    describe('Inicialización de estado desde localStorage', () => {
        it('inicializa los estados en null cuando localStorage está vacío', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.token).toBeNull();
            expect(result.current.clubInfo).toBeNull();
            expect(result.current.comportamientos).toBeNull();
            expect(result.current.jugadores).toBeNull();
        });

        it('inicializa token cuando existe en localStorage', () => {
            localStorage.setItem('token', 'mock-token');

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.token).toBe('mock-token');
        });

        it('retorna null para token si localStorage contiene "undefined" o "null"', () => {
            localStorage.setItem('token', 'undefined');

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.token).toBeNull();
        });

        it('inicializa objetos y arrays parseando JSON desde localStorage', () => {
            const mockClub = { nombre: 'Belgrano' };
            const mockComportamientos = [{ id: 1, nombre: 'Presión alta' }];
            const mockJugadores = [{ id: 10, nombre: 'Messi' }];

            localStorage.setItem('clubInfo', JSON.stringify(mockClub));
            localStorage.setItem('comportamientos', JSON.stringify(mockComportamientos));
            localStorage.setItem('jugadores', JSON.stringify(mockJugadores));

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.clubInfo).toEqual(mockClub);
            expect(result.current.comportamientos).toEqual(mockComportamientos);
            expect(result.current.jugadores).toEqual(mockJugadores);
        });

        it('maneja errores de lectura en localStorage para token de forma segura', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            
            vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
                throw new Error('Access Denied');
            });

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.token).toBeNull();
            expect(warnSpy).toHaveBeenCalledWith(
                'Error leyendo el token de localStorage:',
                expect.any(Error)
            );
        });

        it('inicializa listaClubes como un array vacío [] cuando sessionStorage está vacío', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.listaClubes).toEqual([]);
        });

        it('inicializa listaClubes parseando JSON desde sessionStorage', () => {
            const mockListaClubes = [
                { id: 1, nombre: 'Club 1', logo: '/escudo1.png' },
                { id: 2, nombre: 'Club 2', logo: '/escudo2.png' }
            ];
            sessionStorage.setItem('listaClubes', JSON.stringify(mockListaClubes));

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.listaClubes).toEqual(mockListaClubes);
        });

        it('inicializa listaClubesInvitados parseando JSON desde sessionStorage', () => {
            const mockLista = [{ id: 1, nombre: 'Club 1' }];
            sessionStorage.setItem('listaClubesInvitados', JSON.stringify(mockLista));

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.listaClubesInvitados).toEqual(mockLista);
        });

        it('inicializa listaInvitacionesRecibidas parseando JSON desde sessionStorage', () => {
            const mockLista = [{ partido_id: 1, estado: 'pendiente' }];
            sessionStorage.setItem('listaInvitacionesRecibidas', JSON.stringify(mockLista));

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.listaInvitacionesRecibidas).toEqual(mockLista);
        });

        it('maneja errores de lectura en sessionStorage retornando [] de forma segura', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // Interceptamos la clase base Storage filtrando por la clave objetivo
            vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
                if (key === 'listaClubes') {
                    throw new Error('Access Denied');
                }
                return null; // O el valor por defecto para el resto de los estados (token, comportamientos, etc.)
            });

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.listaClubes).toEqual([]);
            expect(warnSpy).toHaveBeenCalledWith(
                'Error al leer listaClubes de sessionStorage:',
                expect.any(Error)
            );
        });
    });

    describe('Sincronización de useEffects con localStorage', () => {
        it('guarda el token en localStorage al actualizarlo y lo elimina al setearlo en null', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            // Actualizar token dentro de act()
            act(() => {
                result.current.setToken('mock-jwt-token');
            });

            expect(localStorage.getItem('token')).toBe('mock-jwt-token');
            expect(result.current.token).toBe('mock-jwt-token');

            // Limpiar token
            act(() => {
                result.current.setToken(null);
            });

            expect(localStorage.getItem('token')).toBeNull();
            expect(result.current.token).toBeNull();
        });

        it('guarda clubInfo serializado en localStorage o lo remueve si es null', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            act(() => {
                result.current.setClubInfo({ nombre: 'Belgrano' });
            });
            expect(localStorage.getItem('clubInfo')).toBe(JSON.stringify({ nombre: 'Belgrano' }));

            act(() => {
                result.current.setClubInfo(null);
            });
            expect(localStorage.getItem('clubInfo')).toBeNull();
        });

        it('guarda comportamientos en localStorage solo si tiene elementos y lo remueve si está vacío', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            // Setear array con contenido
            act(() => {
                result.current.setComportamientos([{ id: 1, nombre: 'Presión alta' }]);
            });
            expect(localStorage.getItem('comportamientos')).toBe(
                JSON.stringify([{ id: 1, nombre: 'Presión alta' }])
            );

            // Setear array vacío
            act(() => {
                result.current.setComportamientos([]);
            });
            expect(localStorage.getItem('comportamientos')).toBeNull();
        });

        it('guarda jugadores en localStorage cuando tiene contenido', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            act(() => {
                result.current.setJugadores([{ id: 10, nombre: 'Messi' }]);
            });
            expect(localStorage.getItem('jugadores')).toBe(
                JSON.stringify([{ id: 10, nombre: 'Messi' }])
            );

            act(() => {
                result.current.setJugadores(null);
            });
            expect(localStorage.getItem('jugadores')).toBeNull();
        });

        it('guarda listaClubes serializado en sessionStorage al actualizar el estado', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            const nuevoClub = { id: 30, nombre: 'Nuevo Club', logo: '/logo.png' };

            act(() => {
                result.current.setListaClubes([nuevoClub]);
            });

            expect(sessionStorage.getItem('listaClubes')).toBe(
                JSON.stringify([nuevoClub])
            );
            expect(result.current.listaClubes).toEqual([nuevoClub]);
        });

        it('guarda listaClubesInvitados serializado en sessionStorage al actualizar el estado', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });
            const mockLista = [{ id: 1 }];

            act(() => {
                result.current.setListaClubesInvitados(mockLista);
            });

            expect(sessionStorage.getItem('listaClubesInvitados')).toBe(JSON.stringify(mockLista));
        });

        it('guarda listaInvitacionesRecibidas serializado en sessionStorage al actualizar el estado', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });
            const mockLista = [{ partido_id: 1 }];

            act(() => {
                result.current.setListaInvitacionesRecibidas(mockLista);
            });

            expect(sessionStorage.getItem('listaInvitacionesRecibidas')).toBe(JSON.stringify(mockLista));
        });
    });
});