import { useState, useEffect } from "react";
import { UserContext } from "./createContext";

export const UserContextProv = ({ children }) => {
    const [token, setToken] = useState(() => {
        try {
            const raw = localStorage.getItem("token");
            if (!raw || raw === "undefined" || raw === "null") {
                return null;
            }
            return raw;
        } catch (error) {
            console.warn("Error leyendo el token de localStorage:", error);
            localStorage.removeItem("token");
            return null;
        }
    });

    const [clubInfo, setClubInfo] = useState(() => {
        const raw = localStorage.getItem("clubInfo");
        return raw ? JSON.parse(raw) : null;
    });

    const [behaviors, setBehaviors] = useState(() => {
        const raw = localStorage.getItem("behaviors");
        return raw ? JSON.parse(raw) : null;
    });

    const [players, setPlayers] = useState(() => {
        const raw = localStorage.getItem("players");
        return raw ? JSON.parse(raw) : null;
    });

    const [listaClubes, setListaClubes] = useState(() => {
        try {
            const raw = sessionStorage.getItem("listaClubes");
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            console.warn("Error al leer listaClubes de sessionStorage:", error);
            return [];
        }
    });

    const [listaClubesInvitados, setListaClubesInvitados] = useState(() => {
        try {
            const raw = sessionStorage.getItem("listaClubesInvitados");
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            console.warn("Error al leer listaClubesInvitados de sessionStorage:", error);
            return [];
        }
    });

    const [listaInvitacionesRecibidas, setListaInvitacionesRecibidas] = useState(() => {
        try {
            const raw = sessionStorage.getItem("listaInvitacionesRecibidas");
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            console.warn("Error al leer listaInvitacionesRecibidas de sessionStorage:", error);
            return [];
        }
    });

    useEffect(() => {
        if (token) {
            localStorage.setItem("token", token);
        } else {
            localStorage.removeItem("token");
        }
    }, [token]);

    useEffect(() => {
        if (clubInfo) {
            localStorage.setItem("clubInfo", JSON.stringify(clubInfo));
        } else {
            localStorage.removeItem("clubInfo");
        }
    }, [clubInfo]);

    useEffect(() => {
        if (behaviors && Object.keys(behaviors).length > 0) {
            localStorage.setItem("behaviors", JSON.stringify(behaviors));
        } else {
            localStorage.removeItem("behaviors");
        }
    }, [behaviors]);

    useEffect(() => {
        if (players && Object.keys(players).length > 0) {
            localStorage.setItem("players", JSON.stringify(players));
        } else {
            localStorage.removeItem("players");
        }
    }, [players]);

    useEffect(() => {
        if (Array.isArray(listaClubes)) {
            sessionStorage.setItem("listaClubes", JSON.stringify(listaClubes));
        }
    }, [listaClubes]);

    useEffect(() => {
        if (Array.isArray(listaClubesInvitados)) {
            sessionStorage.setItem("listaClubesInvitados", JSON.stringify(listaClubesInvitados));
        }
    }, [listaClubesInvitados]);

    useEffect(() => {
        if (Array.isArray(listaClubesInvitados)) {
            sessionStorage.setItem("listaInvitacionesRecibidas", JSON.stringify(listaInvitacionesRecibidas));
        }
    }, [listaInvitacionesRecibidas]);

    return (
        <UserContext.Provider
            value={{
                token, setToken,
                clubInfo, setClubInfo,
                behaviors, setBehaviors,
                players, setPlayers,
                listaClubes, setListaClubes,
                listaClubesInvitados, setListaClubesInvitados,
                listaInvitacionesRecibidas, setListaInvitacionesRecibidas
            }}
        >
            {children}
        </UserContext.Provider>
    );
};