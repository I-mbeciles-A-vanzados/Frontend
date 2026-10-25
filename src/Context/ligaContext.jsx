import { useState, useEffect } from "react";
import { LigaContext } from "./createContext";

export const LigaContextProv = ({ children }) => {
    const [ligaId, setLigaId] = useState(() => {
            const raw = sessionStorage.getItem("ligaId");
            if (!raw || raw === "undefined") {
                return null;
            }
            return raw;
    });

    const [alineacion, setAlineacion] = useState(() => {
        const raw = sessionStorage.getItem("alineacion");
        return raw ? JSON.parse(raw) : null;
    });

    const [ligaClubes, setLigaClubes] = useState(() => {
        const raw = sessionStorage.getItem("ligaClubes");
        return raw ? JSON.parse(raw) : null;
    });

    useEffect(() => {
        if (ligaId) {
            sessionStorage.setItem("ligaId", ligaId);
        } else {
            sessionStorage.removeItem("ligaId");
        }
    }, [ligaId]);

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


    return (
        <LigaContext.Provider
            value={{
                ligaId, setLigaId,
                alineacion, setAlineacion,
                ligaClubes, setLigaClubes
            }}
        >
            {children}
        </LigaContext.Provider>
    );
};