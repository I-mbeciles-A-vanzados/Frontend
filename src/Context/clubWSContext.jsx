import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { useUserContext, useFutGameWSocket, ClubSocketContext} from './createContext';

export const ClubWSProv = ({ children }) => {
    const { 
        clubInfo, 
        setListaClubes, 
        setListaClubesInvitados, 
        listaClubes, 
        setListaInvitacionesRecibidas 
    } = useUserContext();

    const { conectarPartido } = useFutGameWSocket();

    const clubId = clubInfo?.id;

    const [clubWSocketService] = useState(() => createWSService());
    const [isConnected, setIsConnected] = useState(false);
    const navigate = useNavigate();

    // 1. Usamos useRef para mantener listaClubes actualizada sin forzar la reconexión del WebSocket
    const listaClubesRef = useRef(listaClubes);

    useEffect(() => {
        listaClubesRef.current = listaClubes;
    }, [listaClubes]);

    useEffect(() => {
        if (!clubId) return;

        const handleConnected = () => setIsConnected(true);
        const handleDisconnected = () => setIsConnected(false);

        const handleNuevoClub = (payload) => {
            const nuevoClubRaw = payload?.datos;
            if (nuevoClubRaw) {
                const clubFormateado = {
                club_id: nuevoClubRaw.id,
                nombre: nuevoClubRaw.nombre_club,
                avatar: nuevoClubRaw.avatar
                };

                setListaClubes((prev) => [clubFormateado, ...(prev || [])]);
            }
        };

        const handleAceptado = async (payload) => {
            const payloadId = payload?.amistoso?.amistoso_id || payload?.amistoso_id;
            if (setListaClubesInvitados) {
                setListaClubesInvitados(prev => {
                if (!payloadId) return prev;
                return prev.filter(inv => String(inv.amistoso_id || inv.partido_id || inv.id) !== String(payloadId));
                });
            }
            if (!payloadId) return;

            try {
                await conectarPartido(payloadId);
                navigate(`/partido/${payloadId}`);
            } catch (error) {
                console.error("Error al conectar con el partido:", error);
            }
        };

        const handleRechazado = (payload) => {
        const payloadId = payload?.amistoso?.amistoso_id || payload?.amistoso_id;

        if (setListaClubesInvitados) {
            setListaClubesInvitados(prev => {
                if (!payloadId) {
                    console.warn("Evento 'rechazado' recibido pero no se pudo determinar el amistoso_id", payload);
                    return prev;
                }
                return (prev).filter(inv => {
                    const invId = inv.amistoso_id || inv.partido_id || inv.id;
                    return String(invId) !== String(payloadId);
                });
            });
        }
        };

        const handleInvitacionesRecibidas = (payload) => {

            const partido = payload?.amistoso;

            if (partido) {
                const invitacionesActuales = listaClubesRef.current || [];
                const invitacionesEncontradas = invitacionesActuales.find(
                    (c) => String(c.club_id || c.id) === String(partido.club_creador_id)
                );

                const objetoInvitacion = {
                    partido_id: partido.amistoso_id,
                    club_creador_id: partido.club_creador_id,
                    club_creador_nombre: invitacionesEncontradas?.nombre,
                    club_creador_avatar: invitacionesEncontradas?.avatar,
                    estado: partido.estado,
                };

                setListaInvitacionesRecibidas((prev) => {
                    const prevLista = Array.isArray(prev) ? prev : [];

                    const yaExiste = prevLista.some(
                        (inv) => String(inv.partido_id) === String(partido.amistoso_id)
                    );

                    if (yaExiste) {
                        console.warn("La invitación ya existía en la lista recibida");
                        return prevLista;
                    }

                    console.log("Añadiendo invitación a la lista de recibidas:", objetoInvitacion);
                    return [objetoInvitacion, ...prevLista];
                });
            } else {
                console.warn("No se encontró la propiedad 'amistoso' en el payload:", payload);
            }
        };

        // Suscripción a eventos
        clubWSocketService.on('connected', handleConnected);
        clubWSocketService.on('disconnected', handleDisconnected);
        clubWSocketService.on('amistoso.aceptado', handleAceptado);
        clubWSocketService.on('amistoso_rechazado', handleRechazado);
        clubWSocketService.on('amistoso.rechazado', handleRechazado);
        clubWSocketService.on('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.on('nuevo_club', handleNuevoClub);

        // Conexión al canal
        clubWSocketService.connect(`ws/${clubId}`);

        // Limpieza al desmontar o cambiar de club
        return () => {
        clubWSocketService.off('connected', handleConnected);
        clubWSocketService.off('disconnected', handleDisconnected);
        clubWSocketService.off('nuevo_club', handleNuevoClub);
        clubWSocketService.off('amistoso_rechazado', handleRechazado);
        clubWSocketService.off('amistoso.rechazado', handleRechazado);
        clubWSocketService.off('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.off('amistoso.aceptado', handleAceptado);
        clubWSocketService.disconnect();
        };
        // 3. Matriz de dependencias fija (evita reconexiones continuas y limpia el error de hooks)
    }, [clubId, clubWSocketService, conectarPartido, setListaClubes, setListaClubesInvitados, setListaInvitacionesRecibidas, navigate]);

    return (
        <ClubSocketContext.Provider value={{
        isConnected,
        socket: clubWSocketService
        }}>
        {children}
        </ClubSocketContext.Provider>
    );
};