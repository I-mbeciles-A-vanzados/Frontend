import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { LigaWSContext, useLigaContext } from './createContext';

export const LigaWSProv = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const { ligaId, setLigaId, setLigaClubes, setTablaPosiciones } = useLigaContext();
    const [ligaWSocketService] = useState(() => createWSService());

    useEffect(() => {
        const esRutaLiga = location.pathname.startsWith('/liga') ||
            location.pathname.startsWith('/lobby/liga');

        if (!ligaId || !esRutaLiga) return;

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

        const handleLigaIniciada = (data) => {
            setTablaPosiciones(data.clasificacion);
            navigate('/lobby/liga');
        }

        // Suscripción a eventos si es necesario
        ligaWSocketService.on('union', handleClubUnido);

        // Suscripción al evento de liga iniciada
        ligaWSocketService.on('liga_iniciada', handleLigaIniciada);

        // Conectamos el WebSocket
        ligaWSocketService.connect(`ws/ligas/${ligaId}`);

        return () => {
            // Limpieza al desmontar o cambiar de liga
            ligaWSocketService.off('union', handleClubUnido);
            ligaWSocketService.off('liga_iniciada', handleLigaIniciada);
            ligaWSocketService.disconnect();
        };
    }, [ligaId, ligaWSocketService, navigate, setTablaPosiciones]);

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