import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { LigaWSContext, useLigaContext } from './createContext';

export const LigaWSProv = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const {
        ligaId,
        setLigaId,
        setLigaClubes,
        setTablaPosiciones,
        setFechaActual,
        setEstadoLiga,
        setCampeonClubId,
        setCampeonNombre,
        setCampeonAvatar,
    } = useLigaContext();
    const [ligaWSocketService] = useState(() => createWSService());
    const [fixtureVersion, setFixtureVersion] = useState(0);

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

        const handleInicioFecha = (data) => {
            setFechaActual(data.numero_fecha);
            setFixtureVersion((v) => v + 1);
        };

        const handleFinPartido = (data) => {
            setTablaPosiciones(data.clasificacion);
            setFixtureVersion((v) => v + 1);
        };

        const handleLigaFinalizada = (data) => {
            setEstadoLiga(data.estado);
            setCampeonClubId(data.campeon_club_id);
            setCampeonNombre(data.campeon.nombre);
            setCampeonAvatar(data.campeon.avatar);
            setTablaPosiciones(data.clasificacion);
        };

        // Suscripción a eventos si es necesario
        ligaWSocketService.on('union', handleClubUnido);

        // Suscripción al evento de liga iniciada
        ligaWSocketService.on('liga_iniciada', handleLigaIniciada);

        // Suscripción a eventos de la liga iniciada
        ligaWSocketService.on('inicio_fecha', handleInicioFecha);
        ligaWSocketService.on('fin_partido', handleFinPartido);
        ligaWSocketService.on('liga_finalizada', handleLigaFinalizada);

        // Conectamos el WebSocket
        ligaWSocketService.connect(`ws/ligas/${ligaId}`);

        return () => {
            // Limpieza al desmontar o cambiar de liga
            ligaWSocketService.off('union', handleClubUnido);
            ligaWSocketService.off('liga_iniciada', handleLigaIniciada);
            ligaWSocketService.off('inicio_fecha', handleInicioFecha);
            ligaWSocketService.off('fin_partido', handleFinPartido);
            ligaWSocketService.off('liga_finalizada', handleLigaFinalizada);
            ligaWSocketService.disconnect();
        };
    }, [
        ligaId,
        ligaWSocketService,
        navigate,
        setTablaPosiciones,
        setFechaActual,
        setEstadoLiga,
        setCampeonClubId,
        setCampeonNombre,
        setCampeonAvatar,
    ]);

    const conectarLiga = useCallback((id) => {
        if (!id) return;
        setLigaId(id);
    }, [setLigaId]);

    return (
        <LigaWSContext.Provider value={{
        conectarLiga,
        socket: ligaWSocketService,
        fixtureVersion
        }}>
        {children}
        </LigaWSContext.Provider>
    );
};