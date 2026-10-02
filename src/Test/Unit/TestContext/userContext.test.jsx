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
        vi.restoreAllMocks();
    });

    describe('Inicialización de estado desde localStorage', () => {
        it('inicializa los estados en null cuando localStorage está vacío', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.token).toBeNull();
            expect(result.current.clubInfo).toBeNull();
            expect(result.current.behaviors).toBeNull();
            expect(result.current.players).toBeNull();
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
            const mockBehaviors = [{ id: 1, nombre: 'Presión alta' }];
            const mockPlayers = [{ id: 10, nombre: 'Messi' }];

            localStorage.setItem('clubInfo', JSON.stringify(mockClub));
            localStorage.setItem('behaviors', JSON.stringify(mockBehaviors));
            localStorage.setItem('players', JSON.stringify(mockPlayers));

            const { result } = renderHook(() => useUserContext(), { wrapper });

            expect(result.current.clubInfo).toEqual(mockClub);
            expect(result.current.behaviors).toEqual(mockBehaviors);
            expect(result.current.players).toEqual(mockPlayers);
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

        it('guarda behaviors en localStorage solo si tiene elementos y lo remueve si está vacío', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            // Setear array con contenido
            act(() => {
                result.current.setBehaviors([{ id: 1, nombre: 'Presión alta' }]);
            });
            expect(localStorage.getItem('behaviors')).toBe(
                JSON.stringify([{ id: 1, nombre: 'Presión alta' }])
            );

            // Setear array vacío
            act(() => {
                result.current.setBehaviors([]);
            });
            expect(localStorage.getItem('behaviors')).toBeNull();
        });

        it('guarda players en localStorage cuando tiene contenido', () => {
            const { result } = renderHook(() => useUserContext(), { wrapper });

            act(() => {
                result.current.setPlayers([{ id: 10, nombre: 'Messi' }]);
            });
            expect(localStorage.getItem('players')).toBe(
                JSON.stringify([{ id: 10, nombre: 'Messi' }])
            );

            act(() => {
                result.current.setPlayers(null);
            });
            expect(localStorage.getItem('players')).toBeNull();
        });
    });
});