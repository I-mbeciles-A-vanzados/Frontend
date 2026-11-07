import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import HttpService from '../Services/HttpService';
import { useUserContext, useFutGameContext, ClubSocketContext} from './createContext';

export const ClubWSProv = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const { 
        clubInfo, 
        setListaClubes, listaClubes, 
        setListaClubesInvitados, 
        setListaInvitacionesRecibidas,
        setListaLigas
    } = useUserContext();
    const { setPartidoId } = useFutGameContext();
    const clubId = clubInfo?.id;

    const [clubWSocketService] = useState(() => createWSService());

    // 1. Usamos useRef para mantener listaClubes actualizada sin forzar la reconexión del WebSocket
    const listaClubesRef = useRef(listaClubes);

    useEffect(() => {
        listaClubesRef.current = listaClubes;
    }, [listaClubes]);

    useEffect(() => {
        if (!clubId ||
            location.pathname.startsWith('/liga') ||
            location.pathname.startsWith('/partido')
        ) return;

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
                await setPartidoId(payloadId);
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

        // Vuelve a pedir la lista de ligas para reflejar el cambio de estado
        const handleActualizarLigas = async () => {
            try {
                const token = localStorage.getItem("token");
                const ligas = await HttpService.obtenerLigas(token);
                setListaLigas(ligas);
            } catch (error) {
                console.error("Error al actualizar la lista de ligas", error);
            }
        };

        // Suscripción a eventos
        clubWSocketService.on('amistoso.aceptado', handleAceptado);
        clubWSocketService.on('amistoso_rechazado', handleRechazado);
        clubWSocketService.on('amistoso.rechazado', handleRechazado);
        clubWSocketService.on('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.on('nuevo_club', handleNuevoClub);
        clubWSocketService.on('nueva_liga', handleActualizarLigas);
        clubWSocketService.on('liga_iniciada', handleActualizarLigas);
        clubWSocketService.on('liga_finalizada', handleActualizarLigas);

        // Conexión al canal
        clubWSocketService.connect(`ws/${clubId}`);

        // Limpieza al desmontar o cambiar de club
        return () => {
        clubWSocketService.off('nuevo_club', handleNuevoClub);
        clubWSocketService.off('amistoso_rechazado', handleRechazado);
        clubWSocketService.off('amistoso.rechazado', handleRechazado);
        clubWSocketService.off('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.off('amistoso.aceptado', handleAceptado);
        clubWSocketService.off('nueva_liga', handleActualizarLigas);
        clubWSocketService.off('liga_iniciada', handleActualizarLigas);
        clubWSocketService.off('liga_finalizada', handleActualizarLigas);
        clubWSocketService.disconnect();
        };
        // 3. Matriz de dependencias fija (evita reconexiones continuas y limpia el error de hooks)
    }, [clubId, clubWSocketService, setListaClubes, setListaClubesInvitados, setListaInvitacionesRecibidas, setListaLigas, navigate]);

    return (
        <ClubSocketContext.Provider value={{
        socket: clubWSocketService
        }}>
        {children}
        </ClubSocketContext.Provider>
    );
};