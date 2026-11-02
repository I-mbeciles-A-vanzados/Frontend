import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { useLigaContext, LigaWSContext } from './createContext';

export const LigaWSProv = ({ children }) => {
    const location = useLocation();

    const { ligaId, setLigaId, setLigaClubes } = useLigaContext();
    const [ligaWSocketService] = useState(() => createWSService());

    useEffect(() => {
        if (!ligaId ||
            !location.pathname.startsWith('/liga')
        ) return;

        const handleClubUnido = (data) => {
            const nuevoClub = {
                id: data.nuevo_club_id,
                nombre: data.nuevo_club_nombre,
                avatar: data.avatar
            }
            setLigaClubes((prevClubes) => [
                ...(prevClubes),
                nuevoClub
            ]);
        }

        // Suscripción a eventos si es necesario
        ligaWSocketService.on('union', handleClubUnido);

        // Conectamos el WebSocket
        ligaWSocketService.connect(`ws/ligas/${ligaId}`);

        return () => {
            // Limpieza al desmontar o cambiar de liga
            ligaWSocketService.off('union', handleClubUnido);
            ligaWSocketService.disconnect();
        };
    }, [ligaId, ligaWSocketService]);

    const conectarLiga = useCallback((id) => {
        if (!id) return;
        setLigaId(id);
    }, [setLigaId]);

    return (
        <LigaWSContext.Provider value={{
        conectarLiga,
        socket: ligaWSocketService
        }}>
        {children}
        </LigaWSContext.Provider>
    );
};