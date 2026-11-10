import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useContext } from 'react';

import { LigaContextProv } from '../../../Context/ligaContext.jsx';
import { LigaContext } from '../../../Context/createContext';

const useLigaContext = () => useContext(LigaContext);

const wrapper = ({ children }) => <LigaContextProv>{children}</LigaContextProv>;

describe('LigaContextProv', () => {
    beforeEach(() => {
        sessionStorage.clear();
        localStorage.clear();
        vi.restoreAllMocks();
    });

    describe('Inicialización de estado desde sessionStorage', () => {
        it('inicializa los estados por defecto cuando sessionStorage está vacío', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.ligaId).toBeNull();
            expect(result.current.esCreador).toBe(false);
            expect(result.current.minEquipos).toBeNull();
            expect(result.current.minEquiposLigaId).toBeNull();
            expect(result.current.alineacion).toEqual([]);
            expect(result.current.ligaClubes).toEqual([]);
            expect(result.current.partidoEnCurso).toBe(false);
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

        it('inicializa esCreador como true si sessionStorage guarda "true" y existe un ligaId', () => {
            sessionStorage.setItem('ligaId', '123');
            sessionStorage.setItem('esCreador', 'true');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.esCreador).toBe(true);
        });

        it('inicializa minEquipos formateado como número', () => {
            sessionStorage.setItem('minEquipos', '4');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.minEquipos).toBe(4);
        });

        it('inicializa minEquiposLigaId desde sessionStorage', () => {
            sessionStorage.setItem('minEquiposLigaId', 'liga-456');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.minEquiposLigaId).toBe('liga-456');
        });

        it('setea alineacion y ligaClubes desde sessionStorage', () => {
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

        it('inicializa partidoEnCurso como true si sessionStorage guarda "true"', () => {
            sessionStorage.setItem('partidoEnCurso', 'true');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.partidoEnCurso).toBe(true);
        });
    });

    describe('Sincronización de useEffects con sessionStorage', () => {
        it('guarda ligaId en sessionStorage al actualizarlo y resetea esCreador al setearlo en null', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setEsCreador(true);
                result.current.setLigaId('999');
            });

            expect(sessionStorage.getItem('ligaId')).toBe('999');
            expect(result.current.ligaId).toBe('999');
            expect(sessionStorage.getItem('esCreador')).toBe('true');

            act(() => {
                result.current.setLigaId(null);
            });

            expect(sessionStorage.getItem('ligaId')).toBeNull();
            expect(result.current.ligaId).toBeNull();
            expect(sessionStorage.getItem('esCreador')).toBe('false');
            expect(result.current.esCreador).toBe(false);
        });

        it('sincroniza esCreador con sessionStorage al cambiar', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setEsCreador(true);
            });

            expect(sessionStorage.getItem('esCreador')).toBe('true');
            expect(result.current.esCreador).toBe(true);

            act(() => {
                result.current.setEsCreador(false);
            });

            expect(sessionStorage.getItem('esCreador')).toBe('false');
            expect(result.current.esCreador).toBe(false);
        });

        it('guarda minEquipos en sessionStorage como string o lo remueve si es null', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setMinEquipos(6);
            });

            expect(sessionStorage.getItem('minEquipos')).toBe('6');
            expect(result.current.minEquipos).toBe(6);

            act(() => {
                result.current.setMinEquipos(null);
            });

            expect(sessionStorage.getItem('minEquipos')).toBeNull();
            expect(result.current.minEquipos).toBeNull();
        });

        it('guarda minEquiposLigaId en sessionStorage o lo remueve si es falsy', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setMinEquiposLigaId('liga-777');
            });

            expect(sessionStorage.getItem('minEquiposLigaId')).toBe('liga-777');
            expect(result.current.minEquiposLigaId).toBe('liga-777');

            act(() => {
                result.current.setMinEquiposLigaId(null);
            });

            expect(sessionStorage.getItem('minEquiposLigaId')).toBeNull();
            expect(result.current.minEquiposLigaId).toBeNull();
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

            act(() => {
                result.current.setAlineacion(nuevaAlineacion);
            });

            expect(sessionStorage.getItem('alineacion')).toBe(JSON.stringify(nuevaAlineacion));
            expect(result.current.alineacion).toEqual(nuevaAlineacion);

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

        it('sincroniza partidoEnCurso con sessionStorage al cambiar', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.setPartidoEnCurso(true);
            });

            expect(sessionStorage.getItem('partidoEnCurso')).toBe('true');
            expect(result.current.partidoEnCurso).toBe(true);

            act(() => {
                result.current.setPartidoEnCurso(false);
            });

            expect(sessionStorage.getItem('partidoEnCurso')).toBe('false');
            expect(result.current.partidoEnCurso).toBe(false);
        });
    });

    describe('Alineación guardada por liga y club en localStorage', () => {
        const alineacionEjemplo = {
            titulares: [{ jugador_id: 1, nombre: 'Messi', dorsal: 10, comportamiento_id: 101 }],
            suplentes: [{ jugador_id: 2, nombre: 'Dibu', dorsal: 23, comportamiento_id: null }],
        };

        it('guarda la alineación con la clave alineacion_{ligaId}_{clubId}', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.guardarAlineacionLiga(10, 7, alineacionEjemplo);
            });

            expect(JSON.parse(localStorage.getItem('alineacion_10_7'))).toEqual(alineacionEjemplo);
        });

        it('carga la alineación guardada para esa liga y ese club', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.guardarAlineacionLiga(10, 7, alineacionEjemplo);
            });

            expect(result.current.cargarAlineacionLiga(10, 7)).toEqual(alineacionEjemplo);
        });

        it('no mezcla alineaciones de otra liga ni de otro club', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.guardarAlineacionLiga(10, 7, alineacionEjemplo);
            });

            expect(result.current.cargarAlineacionLiga(11, 7)).toBeNull();
            expect(result.current.cargarAlineacionLiga(10, 8)).toBeNull();
        });

        it('devuelve null si no hay alineación guardada', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.cargarAlineacionLiga(10, 7)).toBeNull();
        });

        it('devuelve null y no lanza si el contenido guardado es un JSON inválido', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            localStorage.setItem('alineacion_10_7', '{no es json');

            const { result } = renderHook(() => useLigaContext(), { wrapper });

            expect(result.current.cargarAlineacionLiga(10, 7)).toBeNull();
            expect(warnSpy).toHaveBeenCalled();
        });

        it('borra la alineación guardada', () => {
            const { result } = renderHook(() => useLigaContext(), { wrapper });

            act(() => {
                result.current.guardarAlineacionLiga(10, 7, alineacionEjemplo);
                result.current.borrarAlineacionLiga(10, 7);
            });

            expect(localStorage.getItem('alineacion_10_7')).toBeNull();
        });
    });
});