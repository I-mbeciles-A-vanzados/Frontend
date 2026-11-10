import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import HttpService from '../Services/HttpService';
import { createWSService } from '../Services/WSService';
import { ClubSocketContext, useFutGameContext, useUserContext, useLigaContext } from './createContext';

export const ClubWSProv = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    /*
        Usamos useRef para mantener un Set de partidos abiertos y evitar abrir múltiples pestañas para el mismo partido
        Set es un objeto que permite almacenar valores únicos de cualquier tipo,
        lo que nos permite verificar rápidamente si un partido ya ha sido abierto en otra pestaña.
    */
    const partidosAbiertosRef = useRef(new Set());

    const {
        clubInfo,
        setListaClubes, listaClubes,
        setListaClubesInvitados,
        setListaInvitacionesRecibidas,
        setListaLigas
    } = useUserContext();

    const { setPartidoEnCurso } = useLigaContext();
    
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
            const posicion = (listaClubes?.length);
            if (nuevoClubRaw) {
                const clubFormateado = {
                    club_id: nuevoClubRaw.id,
                    nombre: nuevoClubRaw.nombre_club,
                    avatar: nuevoClubRaw.avatar,
                    puntos: 0,
                    posicion: posicion,
                    goles_a_favor: 0,
                    goles_en_contra: 0,
                    diferencia_de_goles: 0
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
                        (inv) => String(inv.amistoso_id ?? inv.partido_id) === String(partido.amistoso_id)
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

        // Maneja el evento de inicio de un partido de liga
        const handlePartidoLigaIniciado = async (payload) => {
            // La redirección solo ocurre desde el lobby de la liga; en otras páginas el usuario queda donde está
            if (!location.pathname.startsWith('/lobby/liga')) return;

            const partidoId = payload.partido_id;

            // Si el usuario salió del partido a propósito, no lo volvemos a redirigir al reconectar
            if (sessionStorage.getItem("partidoLigaSalido") === String(partidoId)) return;

            // Evita redirigir más de una vez si el mismo evento llega dos veces
            if (partidosAbiertosRef.current.has(String(partidoId))) return;
            partidosAbiertosRef.current.add(String(partidoId));

            try {
                // Guardamos el partidoId y ligaId en sessionStorage
                setPartidoEnCurso(true)
                sessionStorage.setItem("partidoLiga", JSON.stringify({ partidoId, ligaId: payload.liga_id }));
                await setPartidoId(partidoId);
                navigate(`/partido/${partidoId}`);
            } catch (error) {
                console.error("Error al redirigir al partido de liga:", error);
            }
        };

        // Vuelve a pedir la lista de ligas para reflejar el cambio de estado
        const handleActualizarLigas = async () => {
            try {
                const token = localStorage.getItem("token");
                const ligas = await HttpService.obtenerLigas(clubId, token);
                setListaLigas(ligas);
            } catch (error) {
                console.error("Error al actualizar la lista de ligas", error);
            }
        };

        // Actualiza ranking y listaLigas
        const handleLigaFinalizada = async () => {
            try {
                const token = localStorage.getItem("token");
                const ligas = await HttpService.obtenerLigas(clubId, token);
                setListaLigas(ligas);

                const ranking = await HttpService.obtenerRanking(token);
                setListaClubes(ranking.clubs);
            } catch (error) {
                console.error("Error al actualizar ranking o listaLigas", error);
            }
        };

        // Suscripción a eventos
        clubWSocketService.on('amistoso.aceptado', handleAceptado);
        clubWSocketService.on('amistoso.rechazado', handleRechazado);
        clubWSocketService.on('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.on('nuevo_club', handleNuevoClub);
        clubWSocketService.on('nueva_liga', handleActualizarLigas);
        clubWSocketService.on('liga_cancelada', handleActualizarLigas);
        clubWSocketService.on('liga_iniciada', handleActualizarLigas);
        clubWSocketService.on('liga_finalizada', handleLigaFinalizada);
        clubWSocketService.on('partido_liga_iniciado', handlePartidoLigaIniciado);

        // Conexión al canal
        clubWSocketService.connect(`ws/${clubId}`);

        // Limpieza al desmontar o cambiar de club
        return () => {
        clubWSocketService.off('nuevo_club', handleNuevoClub);
        clubWSocketService.off('amistoso.rechazado', handleRechazado);
        clubWSocketService.off('amistoso.invitacion_creada', handleInvitacionesRecibidas);
        clubWSocketService.off('amistoso.aceptado', handleAceptado);
        clubWSocketService.off('nueva_liga', handleActualizarLigas);
        clubWSocketService.off('liga_iniciada', handleActualizarLigas);
        clubWSocketService.off('liga_finalizada', handleActualizarLigas);
        clubWSocketService.off('partido_liga_iniciado', handlePartidoLigaIniciado);
        clubWSocketService.disconnect();
        };
        // 3. La ruta forma parte de las dependencias: el efecto decide si conecta según
        // la pantalla actual (por ejemplo /liga/:id no conecta, /lobby/liga sí), así que
        // debe volver a evaluarse al navegar entre ellas.
    }, [clubId, clubWSocketService, location.pathname, setListaClubes, setListaClubesInvitados, setListaInvitacionesRecibidas, setListaLigas, setPartidoEnCurso, navigate]);

    return (
        <ClubSocketContext.Provider value={{
        socket: clubWSocketService
        }}>
        {children}
        </ClubSocketContext.Provider>
    );
};