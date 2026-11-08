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
        sessionStorage.setItem("partidoEnCurso", String(partidoEnCurso));
    }, [partidoEnCurso]);


    return (
        <LigaContext.Provider
            value={{
                ligaId, setLigaId,
                esCreador, setEsCreador,
                minEquipos, setMinEquipos,
                minEquiposLigaId, setMinEquiposLigaId,
                alineacion, setAlineacion,
                ligaClubes, setLigaClubes,
                partidoEnCurso, setPartidoEnCurso
            }}
        >
            {children}
        </LigaContext.Provider>
    );
};