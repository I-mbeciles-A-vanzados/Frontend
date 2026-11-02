import { useState, useEffect } from "react";
import { FutGameContext } from "./createContext";

export const FutGameContextProv = ({ children }) => {
    const [partidoId, setPartidoId] = useState(() => {
        const raw = sessionStorage.getItem("partidoId");
        return raw && raw !== "undefined" ? raw : null;
    });

    const [clubDer, setClubDer] = useState(() => {
        const raw = sessionStorage.getItem("clubDer");
        return raw ? JSON.parse(raw) : null;
    });

    const [clubIzq, setClubIzq] = useState(() => {
        const raw = sessionStorage.getItem("clubIzq");
        return raw ? JSON.parse(raw) : null;
    });

    const [golesPorClub, setGolesPorClub] = useState(() => {
        const raw = sessionStorage.getItem("golesPorClub");
        return raw ? JSON.parse(raw) : {};
    });

    const [datosFinPartido, setDatosFinPartido] = useState(() => {
        const raw = sessionStorage.getItem("datosFinPartido");
        return raw ? JSON.parse(raw) : null;
    });

    useEffect(() => {
        if (partidoId) {
            sessionStorage.setItem("partidoId", partidoId);
        } else {
            sessionStorage.removeItem("partidoId");
        }
    }, [partidoId]);

    useEffect(() => {
        if (clubDer) {
            sessionStorage.setItem("clubDer", JSON.stringify(clubDer));
        } else {
            sessionStorage.removeItem("clubDer");
        }
    }, [clubDer]);

    useEffect(() => {
        if (clubIzq) {
            sessionStorage.setItem("clubIzq", JSON.stringify(clubIzq));
        } else {
            sessionStorage.removeItem("clubIzq");
        }
    }, [clubIzq]);

    useEffect(() => {
        if (golesPorClub) {
            sessionStorage.setItem("golesPorClub", JSON.stringify(golesPorClub));
        } else {
            sessionStorage.removeItem("golesPorClub");
        }
    }, [golesPorClub]);

    useEffect(() => {
        if (datosFinPartido) {
            sessionStorage.setItem("datosFinPartido", JSON.stringify(datosFinPartido));
        } else {
            sessionStorage.removeItem("datosFinPartido");
        }
    }, [datosFinPartido]);


    return (
        <FutGameContext.Provider
            value={{
              partidoId, setPartidoId,
              clubDer, setClubDer,
              clubIzq, setClubIzq,
              golesPorClub, setGolesPorClub,
              datosFinPartido, setDatosFinPartido
            }}
        >
            {children}
        </FutGameContext.Provider>
    );
};
