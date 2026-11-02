import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

import { FutGameContextProv } from '../../../Context/futGameContext.jsx';
import { useFutGameContext } from '../../../Context/createContext.jsx';

const wrapper = ({ children }) => (
    <FutGameContextProv>
        {children}
    </FutGameContextProv>
);

describe('FutGameContextProv & useFutGameContext', () => {
    beforeEach(() => {
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    afterEach(() => {
        sessionStorage.clear();
    });

    describe('Estado Inicial y Lectura de sessionStorage', () => {
        it('inicializa los estados con valores por defecto si sessionStorage está vacío', () => {
            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            expect(result.current.partidoId).toBeNull();
            expect(result.current.clubDer).toBeNull();
            expect(result.current.clubIzq).toBeNull();
            expect(result.current.golesPorClub).toEqual({});
            expect(result.current.datosFinPartido).toBeNull();
        });

        it('inicializa correctamente los estados desde sessionStorage si existen datos preguardados', () => {
            const mockClubDer = { id: 1, nombre: 'Belgrano' };
            const mockClubIzq = { id: 2, nombre: 'Talleres' };
            const mockGoles = { 1: 2, 2: 0 };
            const mockFin = { ganador: 1, resultado: 'Victoria Belgrano' };

            sessionStorage.setItem('partidoId', '100');
            sessionStorage.setItem('clubDer', JSON.stringify(mockClubDer));
            sessionStorage.setItem('clubIzq', JSON.stringify(mockClubIzq));
            sessionStorage.setItem('golesPorClub', JSON.stringify(mockGoles));
            sessionStorage.setItem('datosFinPartido', JSON.stringify(mockFin));

            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            expect(result.current.partidoId).toBe('100');
            expect(result.current.clubDer).toEqual(mockClubDer);
            expect(result.current.clubIzq).toEqual(mockClubIzq);
            expect(result.current.golesPorClub).toEqual(mockGoles);
            expect(result.current.datosFinPartido).toEqual(mockFin);
        });
    });

    describe('Manejo de sessionStorage', () => {
        it('actualiza partidoId en el contexto y lo guarda/remueve en sessionStorage', () => {
            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            act(() => {
                result.current.setPartidoId('200');
            });

            expect(result.current.partidoId).toBe('200');
            expect(sessionStorage.getItem('partidoId')).toBe('200');

            act(() => {
                result.current.setPartidoId(null);
            });

            expect(result.current.partidoId).toBeNull();
            expect(sessionStorage.getItem('partidoId')).toBeNull();
        });

        it('actualiza clubDer y clubIzq de sessionStorage', () => {
            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            const club1 = { id: 10, nombre: 'Club A' };
            const club2 = { id: 20, nombre: 'Club B' };

            act(() => {
                result.current.setClubDer(club1);
                result.current.setClubIzq(club2);
            });

            expect(result.current.clubDer).toEqual(club1);
            expect(result.current.clubIzq).toEqual(club2);
            expect(JSON.parse(sessionStorage.getItem('clubDer'))).toEqual(club1);
            expect(JSON.parse(sessionStorage.getItem('clubIzq'))).toEqual(club2);

            act(() => {
                result.current.setClubDer(null);
                result.current.setClubIzq(null);
            });

            expect(sessionStorage.getItem('clubDer')).toBeNull();
            expect(sessionStorage.getItem('clubIzq')).toBeNull();
        });

        it('actualiza golesPorClub y los guarda/remueve de sessionStorage', () => {
            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            const nuevosGoles = { 10: 3, 20: 1 };

            act(() => {
                result.current.setGolesPorClub(nuevosGoles);
            });

            expect(result.current.golesPorClub).toEqual(nuevosGoles);
            expect(JSON.parse(sessionStorage.getItem('golesPorClub'))).toEqual(nuevosGoles);

            act(() => {
                result.current.setGolesPorClub(null);
            });

            expect(sessionStorage.getItem('golesPorClub')).toBeNull();
        });

        it('actualiza datosFinPartido y los guarda/remueve de sessionStorage', () => {
            const { result } = renderHook(() => useFutGameContext(), { wrapper });

            const datosFin = { ganador: 10, goles_club_der: 1, goles_club_izq: 3 };

            act(() => {
                result.current.setDatosFinPartido(datosFin);
            });

            expect(result.current.datosFinPartido).toEqual(datosFin);
            expect(JSON.parse(sessionStorage.getItem('datosFinPartido'))).toEqual(datosFin);

            act(() => {
                result.current.setDatosFinPartido(null);
            });

            expect(sessionStorage.getItem('datosFinPartido')).toBeNull();
        });
    });
});