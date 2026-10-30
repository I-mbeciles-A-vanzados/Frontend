import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useContext } from 'react';

import { LigaContextProv } from '../../../Context/ligaContext.jsx'; // Ajustá la ruta según tu proyecto
import { LigaContext } from '../../../Context/createContext';

const useLigaContext = () => useContext(LigaContext);

const wrapper = ({ children }) => <LigaContextProv>{children}</LigaContextProv>;

describe('LigaContextProv', () => {
    beforeEach(() => {
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    describe('Inicialización de estado desde sessionStorage', () => {
        it('inicializa los estados en null cuando sessionStorage está vacío', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.ligaId).toBeNull();
            expect(result.current.alineacion).toEqual([]);
            expect(result.current.ligaClubes).toEqual([]);
        });

        it('setea ligaId cuando cambia en sessionStorage', () => {
            sessionStorage.setItem('ligaId', '123');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.ligaId).toBe('123');
        });

        it('retorna null para ligaId si sessionStorage contiene "undefined"', () => {
            sessionStorage.setItem('ligaId', 'undefined');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.ligaId).toBeNull();
        });

        it('setea alineacion y ligaClubes', () => {
            const mockAlineacion = {
                titulares: [
                    { id_jugador: 10, id_comportamiento: 2 },
                    { id_jugador: 11, id_comportamiento: 1 },
                ],
                suplentes: [
                    { id_jugador: 12 },
                    { id_jugador: 13 },
                ],
            };
            const mockLigaClubes = [{ id: 1, nombre: 'FC Barcelona' }];

            sessionStorage.setItem('alineacion', JSON.stringify(mockAlineacion));
            sessionStorage.setItem('ligaClubes', JSON.stringify(mockLigaClubes));

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.alineacion).toEqual(mockAlineacion);
            expect(result.current.alineacion.titulares).toHaveLength(2);
            expect(result.current.alineacion.suplentes).toHaveLength(2);
            expect(result.current.ligaClubes).toEqual(mockLigaClubes);
        });
    });

    describe('Sincronización de useEffects con sessionStorage', () => {
        it('guarda ligaId en sessionStorage al actualizarlo y lo elimina al setearlo en null', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setLigaId('999');
            });

            expect(sessionStorage.getItem('ligaId')).toBe('999');
            expect(result.current.ligaId).toBe('999');

            act(() => {
                result.current.setLigaId(null);
            });

            expect(sessionStorage.getItem('ligaId')).toBeNull();
            expect(result.current.ligaId).toBeNull();
        });

        it('guarda alineacion con titulares y suplentes en sessionStorage o la remueve si es null', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            const nuevaAlineacion = {
                titulares: [
                    { id_jugador: 7, id_comportamiento: 3 },
                ],
                suplentes: [
                    { id_jugador: 14 },
                ],
            };

            // act() actualiza el render con la informacion mas nueva
            // antes de ejecutar siguiente linea
            act(() => {
                result.current.setAlineacion(nuevaAlineacion);
            });

            expect(sessionStorage.getItem('alineacion')).toBe(JSON.stringify(nuevaAlineacion));
            expect(result.current.alineacion).toEqual(nuevaAlineacion);

            // Remover alineación
            act(() => {
                result.current.setAlineacion(null);
            });

            expect(sessionStorage.getItem('alineacion')).toBeNull();
            expect(result.current.alineacion).toBeNull();
        });

        it('guarda ligaClubes serializado en sessionStorage o lo remueve si es null', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });
            const mockClubes = { 1: { nombre: ' Chau ' } };

            act(() => {
                result.current.setLigaClubes(mockClubes);
            });

            expect(sessionStorage.getItem('ligaClubes')).toBe(JSON.stringify(mockClubes));
            expect(result.current.ligaClubes).toEqual(mockClubes);

            act(() => {
                result.current.setLigaClubes(null);
            });

            expect(sessionStorage.getItem('ligaClubes')).toBeNull();
            expect(result.current.ligaClubes).toBeNull();
        });
    });
});