import { useCallback, useEffect, useState } from "react";
import { LigaContext } from "./createContext";

export const LigaContextProv = ({ children }) => {
    const [ligaId, setLigaId] = useState(() => {
            const raw = sessionStorage.getItem("ligaId");
            if (!raw || raw === "undefined") {
                return null;
            }
            return raw;
    });

    const [esCreador, setEsCreador] = useState(() => {
        const raw = sessionStorage.getItem("esCreador");
        return raw === "true";
    });

    const [minEquipos, setMinEquipos] = useState(() => {
        const raw = sessionStorage.getItem("minEquipos");
        return raw ? Number(raw) : null;
    });

    const [minEquiposLigaId, setMinEquiposLigaId] = useState(() => {
        return sessionStorage.getItem("minEquiposLigaId");
    });

    const [alineacion, setAlineacion] = useState(() => {
        const raw = sessionStorage.getItem("alineacion");
        return raw ? JSON.parse(raw) : [];
    });

    const [ligaClubes, setLigaClubes] = useState(() => {
        const raw = sessionStorage.getItem("ligaClubes");
        return raw ? JSON.parse(raw) : [];
    });

    const [tablaPosiciones, setTablaPosiciones] = useState(() => {
        const raw = sessionStorage.getItem("tablaPosiciones");
        return raw ? JSON.parse(raw) : [];
    });

    const [estadoLiga, setEstadoLiga] = useState(() => {
        return sessionStorage.getItem("estadoLiga");
    });

    const [fechaActual, setFechaActual] = useState(() => {
        const raw = sessionStorage.getItem("fechaActual");
        return raw ? Number(raw) : null;
    });

    const [campeon, setCampeon] = useState(() => {
        const raw = sessionStorage.getItem("campeon");
        return raw ? JSON.parse(raw) : null;
    });

    const [partidoEnCurso, setPartidoEnCurso] = useState(() => {
        const raw = sessionStorage.getItem("partidoEnCurso");
        return raw === "true";
    });

    useEffect(() => {
        if (ligaId) {
            sessionStorage.setItem("ligaId", ligaId);
        } else {
            sessionStorage.removeItem("ligaId");
            sessionStorage.removeItem("esCreador");
            setEsCreador(false);
        }
    }, [ligaId]);

    useEffect(() => {
        sessionStorage.setItem("esCreador", String(esCreador));
    }, [esCreador]);

    useEffect(() => {
        if (minEquipos !== null) {
            sessionStorage.setItem("minEquipos", String(minEquipos));
        } else {
            sessionStorage.removeItem("minEquipos");
        }
    }, [minEquipos]);

    useEffect(() => {
        if (minEquiposLigaId) {
            sessionStorage.setItem("minEquiposLigaId", minEquiposLigaId);
        } else {
            sessionStorage.removeItem("minEquiposLigaId");
        }
    }, [minEquiposLigaId]);

    useEffect(() => {
        if (alineacion) {
            sessionStorage.setItem("alineacion", JSON.stringify(alineacion));
        } else {
            sessionStorage.removeItem("alineacion");
        }
    }, [alineacion]);

    useEffect(() => {
        if (ligaClubes) {
            sessionStorage.setItem("ligaClubes", JSON.stringify(ligaClubes));
        } else {
            sessionStorage.removeItem("ligaClubes");
        }
    }, [ligaClubes]);

    useEffect(() => {
        if (tablaPosiciones) {
            sessionStorage.setItem("tablaPosiciones", JSON.stringify(tablaPosiciones));
        } else {
            sessionStorage.removeItem("tablaPosiciones");
        }
    }, [tablaPosiciones]);

    useEffect(() => {
        if (estadoLiga) {
            sessionStorage.setItem("estadoLiga", estadoLiga);
        } else {
            sessionStorage.removeItem("estadoLiga");
        }
    }, [estadoLiga]);

    useEffect(() => {
        if (fechaActual !== null) {
            sessionStorage.setItem("fechaActual", String(fechaActual));
        } else {
            sessionStorage.removeItem("fechaActual");
        }
    }, [fechaActual]);

    useEffect(() => {
        if (campeon) {
            sessionStorage.setItem("campeon", JSON.stringify(campeon));
        } else {
            sessionStorage.removeItem("campeon");
        }
    }, [campeon]);

    useEffect(() => {
        sessionStorage.setItem("partidoEnCurso", String(partidoEnCurso));
    }, [partidoEnCurso]);

    /*
        La alineación de cada club en cada liga se guarda también en localStorage para poder recuperarla
        al reingresar desde otra pestaña o sesión, ya que el backend no tiene un endpoint para consultarla.
    */
    /*
        Se memoizan para que las referencias sean estables entre renders:
        así pueden usarse como dependencias de un useEffect sin provocar ejecuciones infinitas.
    */
    const guardarAlineacionLiga = useCallback((idLiga, idClub, alineacionLiga) => {
        localStorage.setItem(`alineacion_${idLiga}_${idClub}`, JSON.stringify(alineacionLiga));
    }, []);

    const cargarAlineacionLiga = useCallback((idLiga, idClub) => {
        try {
            const raw = localStorage.getItem(`alineacion_${idLiga}_${idClub}`);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            console.warn("Error al leer la alineación de la liga de localStorage:", error);
            return null;
        }
    }, []);

    const borrarAlineacionLiga = useCallback((idLiga, idClub) => {
        localStorage.removeItem(`alineacion_${idLiga}_${idClub}`);
    }, []);

    return (
        <LigaContext.Provider
            value={{
                ligaId, setLigaId,
                esCreador, setEsCreador,
                minEquipos, setMinEquipos,
                minEquiposLigaId, setMinEquiposLigaId,
                alineacion, setAlineacion,
                guardarAlineacionLiga, cargarAlineacionLiga, borrarAlineacionLiga,
                ligaClubes, setLigaClubes,
                tablaPosiciones, setTablaPosiciones,
                estadoLiga, setEstadoLiga,
                fechaActual, setFechaActual,
                campeon, setCampeon,
                partidoEnCurso, setPartidoEnCurso
            }}
        >
            {children}
        </LigaContext.Provider>
    );
};