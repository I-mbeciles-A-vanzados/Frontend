import { useEffect, useState } from "react";
import { useUserContext } from '../../Context/createContext';
import HttpService from "../../Services/HttpService";

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";
import ModalCrearJugador from "./Components/ModalCrearJugador";
import ModalInvitarAmistoso from "./Components/ModalInvitarAmistoso";
import ModalAceptarAmistoso from "./Components/ModalAceptarAmistoso";
import ListaClubes from "./Components/ListaClubes";
import InvitacionesList from "./Components/InvitationList";
import { useNavigate } from "react-router-dom";
import { useFutGameWSocket } from '../../Context/createContext';

import "../../Styles/Home/Home.css";

export default function HomeContainer() {
    // UserContext
    const { token,
            clubInfo,
            setClubInfo,
            behaviors,
            setBehaviors,
            players,
            setPlayers,
            listaClubes,
            setListaClubes ,
            listaClubesInvitados,
            setListaClubesInvitados,
            listaInvitacionesRecibidas,
            setListaInvitacionesRecibidas
        } = useUserContext();

    const { conectarPartido, desconectarPartido } = useFutGameWSocket();

    // DropDown
    const [dropdownComportamientos, setDropdownComportamientos] = useState(false)
    const [dropdownJugadores, setDropdownJugadores] = useState(false)

    // Pop up
    const [selectedComportamiento, setSelectedComportamiento] = useState(null)
    const [isModalComportamientoOpen, setIsModalComportamientoOpen] = useState(false)
    const [isModalCrearJugadorOpen, setIsModalCrearJugadorOpen] = useState(false)
    const [isModalInvitarOpen, setIsModalInvitarOpen] = useState(false)
    const [isModalAceptarOpen, setIsModalAceptarOpen] = useState(false)
    const [clubAInvitar, setClubAInvitar] = useState(null)
    const [invitacionAAceptar, setInvitacionAAceptar] = useState(null)
    const navigate = useNavigate();

    // Llamado al endpoint de obtenerComportamientos
    const fetchComportamientos = async () => {
        try {
            const token = localStorage.getItem("token");
            const dataComportamiento = await HttpService.obtenerComportamientos(token)
            setBehaviors(Array.isArray(dataComportamiento) ? dataComportamiento : (dataComportamiento.comportamientos || []))
        } catch (e) {
            console.log("Error al intentar obtener los Comportamientos del usuario", e)
        }
    }

    // Llamado al endpoint de obtenerJugadores
    const fetchJugadores = async () => {
        try {
            const token = localStorage.getItem("token");
            const dataJugadores = await HttpService.obtenerJugadores(clubInfo.id, token)
            console.log("dataJugadores from API:", dataJugadores);
            setPlayers(Array.isArray(dataJugadores) ? dataJugadores : (dataJugadores.jugadores || []))
        } catch (e) {
            console.log("Error al intentar obtener los Jugadores del usuario", e)
        }
    }

    /*
        ========== Handlers ==========
    */

    // Manejador del dropdown comportamientos
    const handlerDropdownComportamientos = async () => {
        if (!behaviors || behaviors.length === 0) {
            await fetchComportamientos()
        }
        setDropdownComportamientos(!dropdownComportamientos)
        setDropdownJugadores(false) // Cerramos el otro dropdown
    }

    // Handler para cuando se crea un jugador
    const handlerCrearJugador = async (datosJugador) => {
        try {
            const nuevoJugador = await HttpService.crearJugador(clubInfo.id, datosJugador)
            // Seteamos la lista de jugadores completa con el nuevo jugador
            setPlayers((prevPlayers) => [...(prevPlayers || []), nuevoJugador])

            return nuevoJugador
        } catch (e) {
            console.log("Error al intentar crear un nuevo jugador", e)
            throw e
        }
    }

    // Hanlder del dropdown jugadores
    const handlerDropdownJugadores = async () => {
        if (!players || players.length === 0) {
            await fetchJugadores()
        }
        setDropdownJugadores(!dropdownJugadores)
        setDropdownComportamientos(false) // Cerramos el otro dropdown
    }

    // Handler pop up comportamiento
    const handlerComportamientoClick = (comportamiento) => {
        setSelectedComportamiento(comportamiento)
        setIsModalComportamientoOpen(true)
    }

    // Handler para crear amistoso
    const handlerCrearAmistoso = async (idInvitado, titulares, suplentes) => {
        try {
            const token = localStorage.getItem("token");
            const response = await HttpService.crearPartidoAmistoso(clubInfo.id, idInvitado, titulares, suplentes, token);

            setListaClubesInvitados(prev => {
                const exists = prev.find(c => c.club_id === clubAInvitar.club_id);
                if (exists) return prev;
                // Guardamos el clubAInvitar sumándole el partido_id
                return [...prev, { ...clubAInvitar, partido_id: response.amistoso_id }];
            });
        } catch (error) {
            console.error("Error al crear amistoso:", error);
        }
    }

    const handleRechazarInvitacion = async (partidoId) => {
        try {
            await HttpService.rechazarInvitacion(partidoId, token);
            // Criterio de aceptación: eliminar amistoso rechazado de la lista
            setListaInvitacionesRecibidas((lista) =>
                lista.filter((inv) => (inv.partido_id || inv.id) !== partidoId)
            );
        } catch (error) {
            console.error("Error al rechazar la invitación:", error);
        }
    };

    const handleAceptarInvitacionClick = (inv) => {
        setInvitacionAAceptar(inv);
        setIsModalAceptarOpen(true);
    };

    const handleAceptarInvitacionSubmit = async (partidoId, titulares, suplentes) => {
        try {
            const token = localStorage.getItem("token");
            await conectarPartido(partidoId);
            await HttpService.aceptarInvitacion(partidoId, titulares, suplentes, token);
            
            setListaInvitacionesRecibidas((lista) =>
                lista.filter((inv) => (inv.partido_id || inv.id) !== partidoId)
            );
            
            navigate(`/partido/${partidoId}`);
        } catch (error) {
            desconectarPartido();
            console.error("Error al aceptar la invitación:", error);
        }
    };

    /*
        useEffect para cargar los datos iniciales
    */
    useEffect(() => {

        // Llamado al endpoint de obtenerClub para mostrarlo en InfoClub
        const cargarDatosIniciales = async () => {
            try {
                const token = localStorage.getItem("token");
                const data = await HttpService.obtenerClub(token)

                if (data && data.clubs && data.clubs.length > 0) {
                    const miClub = data.clubs[0];
                    setClubInfo({
                        id: miClub.club_id,
                        nombre: miClub.nombre,
                        logo: miClub.avatar
                    })

                    // Si cambió el club o simplemente recargamos, limpiamos la cache para forzar a que se traigan los jugadores y comportamientos reales
                    try {
                        const dataJugadores = await HttpService.obtenerJugadores(miClub.club_id, token);
                        setPlayers(Array.isArray(dataJugadores) ? dataJugadores : (dataJugadores.jugadores || []));
                    } catch (e) {
                        console.error("Error al obtener los Jugadores del usuario", e);
                        setPlayers([]);
                    }

                    // Cargamos los comportamientos de la API
                    await fetchComportamientos();
                }

                // Obtenemos la lista de clubes para mostrarlos en la ListaClubes
                const dataListaClubes = await HttpService.obtenerListaClubes(token);
                setListaClubes(dataListaClubes.clubs);
            } catch (e) {
                console.error("Error al cargar datos iniciales", e)
            }
        }
        cargarDatosIniciales()
    }, [])

return (
         <div className="HomeContainer">
            <div className="columnaIzquierdaHome">
                <InfoClub
                    club={clubInfo}
                    comportamientos={behaviors}
                    jugadores={players}
                    // Dropdowns
                    dropdownComportamientos={dropdownComportamientos}
                    handlerDropdownComportamientos={handlerDropdownComportamientos}
                    dropdownJugadores={dropdownJugadores}
                    handlerDropdownJugadores={handlerDropdownJugadores}
                    // Cuando se clickea un comportamiento => se abre el ModalComportamiento
                    onComportamientoClick={handlerComportamientoClick}
                    // Cuando se clickea "+" => se habre el ModalCrearJugador
                    onCrearJugadorClick={() => setIsModalCrearJugadorOpen(true)}
                />

                {/* Interfaz de lista de invitaciones recibidas */}
                <InvitacionesList
                    invitacionesRecibidas={listaInvitacionesRecibidas}
                    invitacionesEnviadas={listaClubesInvitados}
                    onRechazar={handleRechazarInvitacion}
                    onAceptar={handleAceptarInvitacionClick}
                />
            </div>


            <ModalComportamiento
                isOpen={isModalComportamientoOpen}
                onClose={() => setIsModalComportamientoOpen(false)}
                comportamiento={selectedComportamiento}
            />

            <ModalCrearJugador
                isOpen={isModalCrearJugadorOpen}
                onClose={() => setIsModalCrearJugadorOpen(false)}
                onCrearJugador={handlerCrearJugador}
            />

            <ModalInvitarAmistoso
                isOpen={isModalInvitarOpen}
                onClose={() => setIsModalInvitarOpen(false)}
                clubInvitado={clubAInvitar}
                jugadores={players || []}
                comportamientos={behaviors || []}
                onCreateAmistoso={handlerCrearAmistoso}
            />

            <ModalAceptarAmistoso
                isOpen={isModalAceptarOpen}
                onClose={() => setIsModalAceptarOpen(false)}
                invitacion={invitacionAAceptar}
                jugadores={players || []}
                comportamientos={behaviors || []}
                onAceptarAmistoso={handleAceptarInvitacionSubmit}
            />

            <div className="home-center-column">
                <ListaClubes
                    clubes={listaClubes}
                    clubSeleccionadoId={clubInfo?.id}
                    onSelectClub={(clubSeleccionado) => console.log(clubSeleccionado)}
                    cantidadJugadores={players ? players.length : 0}
                    onInviteClick={(club) => {
                        setClubAInvitar(club);
                        setIsModalInvitarOpen(true);
                    }}
                />
            </div>

            {/* En un futuro agregar 2 div, uno para liga y otro para ranking */}
        </div>
    );
}