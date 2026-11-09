import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { LigaWSContext, useLigaContext } from './createContext';

export const LigaWSProv = ({ children }) => {
    const {
        ligaId,
        setLigaId,
        setLigaClubes,
        setPartidoEnCurso,
        setTablaPosiciones,
        setFechaActual,
        setEstadoLiga,
        setCampeon,
    } = useLigaContext();
    const [ligaWSocketService] = useState(() => createWSService());
    const [fixtureVersion, setFixtureVersion] = useState(0);

    const location = useLocation();
    const navigate = useNavigate();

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

        const handleInicioSimulacion = () => setPartidoEnCurso(true);
        const handleFinSimulacion = () => setPartidoEnCurso(false);

        const handleLigaIniciada = (data) => {
            // Solo reaccionamos a la liga que esta pestaña está mostrando
            if (String(data.liga_id) !== String(ligaId)) return;

            setTablaPosiciones(data.clasificacion);
            navigate('/lobby/liga');
        }

        const handleInicioFecha = (data) => {
            setFechaActual(data.numero_fecha);
            setFixtureVersion((v) => v + 1);
        };

        // Este evento indica que un partido de liga ha comenzado
        const handlePartidoLigaIniciado = () => {
            setFixtureVersion((v) => v + 1);
        };

        const handleFinPartido = (data) => {
            setTablaPosiciones(data.clasificacion);
            setFixtureVersion((v) => v + 1);
        };

        const handleLigaFinalizada = (data) => {
            setEstadoLiga(data.estado);
            setCampeon({
                club_id: data.campeon_club_id,
                nombre: data.campeon.nombre,
                avatar: data.campeon.avatar,
            });
            setTablaPosiciones(data.clasificacion);
        };

        const handleLigaCancelada = () => {
            window.close();
            setLigaId(null);
        }

        // Suscripción a eventos si es necesario
        ligaWSocketService.on('union', handleClubUnido);
        ligaWSocketService.on('partido_inicio', handleInicioSimulacion);
        ligaWSocketService.on('partido_finalizado', handleFinSimulacion);

        // Suscripción al evento de liga iniciada
        ligaWSocketService.on('liga_iniciada', handleLigaIniciada);

        // Suscripción a eventos de la liga iniciada
        ligaWSocketService.on('inicio_fecha', handleInicioFecha);
        ligaWSocketService.on('partido_liga_iniciado', handlePartidoLigaIniciado);
        ligaWSocketService.on('fin_partido', handleFinPartido);
        ligaWSocketService.on('liga_finalizada', handleLigaFinalizada);

        // Suscripción a liga cancelada
        ligaWSocketService.on('liga_cancelada', handleLigaCancelada);

        // Conectamos el WebSocket
        ligaWSocketService.connect(`ws/ligas/${ligaId}`);

        return () => {
            // Limpieza al desmontar o cambiar de liga
            ligaWSocketService.off('union', handleClubUnido);
            ligaWSocketService.off('partido_inicio', handleInicioSimulacion);
            ligaWSocketService.off('partido_finalizado', handleFinSimulacion);
            ligaWSocketService.off('liga_iniciada', handleLigaIniciada);
            ligaWSocketService.off('inicio_fecha', handleInicioFecha);
            ligaWSocketService.off('partido_liga_iniciado', handlePartidoLigaIniciado);
            ligaWSocketService.off('fin_partido', handleFinPartido);
            ligaWSocketService.off('liga_finalizada', handleLigaFinalizada);
            ligaWSocketService.off('liga_cancelada', handleLigaFinalizada);
            ligaWSocketService.disconnect();
        };
    }, [
        ligaId,
        ligaWSocketService,
        location.pathname,
        navigate,
        setLigaClubes,
        setPartidoEnCurso,
        setTablaPosiciones,
        setFechaActual,
        setEstadoLiga,
        setCampeon,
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