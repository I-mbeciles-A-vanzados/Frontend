import { useEffect, useState } from "react";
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

    const [campeonClubId, setCampeonClubId] = useState(() => {
        const raw = sessionStorage.getItem("campeonClubId");
        return raw ? Number(raw) : null;
    });

    const [campeonNombre, setCampeonNombre] = useState(() => {
        return sessionStorage.getItem("campeonNombre");
    });

    const [campeonAvatar, setCampeonAvatar] = useState(() => {
        return sessionStorage.getItem("campeonAvatar");
    });

    useEffect(() => {
        if (ligaId) {
            sessionStorage.setItem("ligaId", ligaId);
        } else {
            sessionStorage.removeItem("ligaId");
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
        if (campeonClubId !== null) {
            sessionStorage.setItem("campeonClubId", String(campeonClubId));
        } else {
            sessionStorage.removeItem("campeonClubId");
        }
    }, [campeonClubId]);

    useEffect(() => {
        if (campeonNombre) {
            sessionStorage.setItem("campeonNombre", campeonNombre);
        } else {
            sessionStorage.removeItem("campeonNombre");
        }
    }, [campeonNombre]);

    useEffect(() => {
        if (campeonAvatar) {
            sessionStorage.setItem("campeonAvatar", campeonAvatar);
        } else {
            sessionStorage.removeItem("campeonAvatar");
        }
    }, [campeonAvatar]);


    return (
        <LigaContext.Provider
            value={{
                ligaId, setLigaId,
                esCreador, setEsCreador,
                minEquipos, setMinEquipos,
                minEquiposLigaId, setMinEquiposLigaId,
                alineacion, setAlineacion,
                ligaClubes, setLigaClubes,
                tablaPosiciones, setTablaPosiciones,
                estadoLiga, setEstadoLiga,
                fechaActual, setFechaActual,
                campeonClubId, setCampeonClubId,
                campeonNombre, setCampeonNombre,
                campeonAvatar, setCampeonAvatar
            }}
        >
            {children}
        </LigaContext.Provider>
    );
};