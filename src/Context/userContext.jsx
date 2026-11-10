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

    const [comportamientos, setComportamientos] = useState(() => {
        const raw = localStorage.getItem("comportamientos");
        return raw ? JSON.parse(raw) : null;
    });

    const [jugadores, setJugadores] = useState(() => {
        const raw = localStorage.getItem("jugadores");
        return raw ? JSON.parse(raw) : null;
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

    const [listaClubes, setListaClubes] = useState(() => {
        try {
            const raw = sessionStorage.getItem("listaClubes");
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            console.warn("Error al leer listaClubes de sessionStorage:", error);
            return [];
        }
    });

    const [listaLigas, setListaLigas] = useState(() => {
        try {
            const raw = sessionStorage.getItem("listaLigas");
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            console.warn("Error al leer listaLigas de sessionStorage:", error);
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
        if (comportamientos && Object.keys(comportamientos).length > 0) {
            localStorage.setItem("comportamientos", JSON.stringify(comportamientos));
        } else {
            localStorage.removeItem("comportamientos");
        }
    }, [comportamientos]);

    useEffect(() => {
        if (jugadores && Object.keys(jugadores).length > 0) {
            localStorage.setItem("jugadores", JSON.stringify(jugadores));
        } else {
            localStorage.removeItem("jugadores");
        }
    }, [jugadores]);

    useEffect(() => {
        if (Array.isArray(listaClubesInvitados)) {
            sessionStorage.setItem("listaClubesInvitados", JSON.stringify(listaClubesInvitados));
        }
    }, [listaClubesInvitados]);

    useEffect(() => {
        if (Array.isArray(listaInvitacionesRecibidas)) {
            sessionStorage.setItem("listaInvitacionesRecibidas", JSON.stringify(listaInvitacionesRecibidas));
        }
    }, [listaInvitacionesRecibidas]);

    useEffect(() => {
        if (Array.isArray(listaClubes)) {
            sessionStorage.setItem("listaClubes", JSON.stringify(listaClubes));
        }
    }, [listaClubes]);

    useEffect(() => {
        if (Array.isArray(listaLigas)) {
            sessionStorage.setItem("listaLigas", JSON.stringify(listaLigas));
        }
    }, [listaLigas]);

    return (
        <UserContext.Provider
            value={{
                token, setToken,
                clubInfo, setClubInfo,
                comportamientos, setComportamientos,
                jugadores, setJugadores,
                listaClubesInvitados, setListaClubesInvitados,
                listaInvitacionesRecibidas, setListaInvitacionesRecibidas,
                listaClubes, setListaClubes,
                listaLigas, setListaLigas
            }}
        >
            {children}
        </UserContext.Provider>
    );
};