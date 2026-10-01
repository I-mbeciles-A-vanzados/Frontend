import { useState, useEffect } from "react";
import { UserContext } from "./createContext";

export const UserContextProv = ({ children }) => {
    const [token, setToken] = useState(() => {
        const raw = localStorage.getItem("token");
        return raw ? JSON.parse(raw) : null;
    });

    const [clubInfo, setClubInfo] = useState(() => {
        const raw = localStorage.getItem("clubInfo");
        return raw ? JSON.parse(raw) : null;
    });

    const [behaviorsInfo, setBehaviorsInfo] = useState(() => {
        const raw = localStorage.getItem("behaviorsInfo");
        return raw ? JSON.parse(raw) : null;
    });

    const [playersInfo, setPlayersInfo] = useState(() => {
        const raw = localStorage.getItem("playersInfo");
        return raw ? JSON.parse(raw) : null;
    });

    useEffect(() => {
    if (token) {
        localStorage.setItem("token", JSON.stringify(token));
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
    if (behaviorsInfo && Object.keys(behaviorsInfo).length > 0) {
        localStorage.setItem("behaviorsInfo", JSON.stringify(behaviorsInfo));
    } else {
        localStorage.removeItem("behaviorsInfo");
    }
    }, [behaviorsInfo]);

    useEffect(() => {
    if (playersInfo && Object.keys(playersInfo).length > 0) {
        localStorage.setItem("playersInfo", JSON.stringify(playersInfo));
    } else {
        localStorage.removeItem("playersInfo");
    }
    }, [playersInfo]);


    return (
        <UserContext.Provider
            value={{
                token,
                setToken,
                clubInfo,
                setClubInfo,
                behaviorsInfo,
                setBehaviorsInfo,
                playersInfo,
                setPlayersInfo
            }}
        >
            {children}
        </UserContext.Provider>
    );
};