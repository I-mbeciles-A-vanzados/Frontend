// Imports React
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Imports Services/Contexts
import { useFutGameContext, useLigaContext, useUserContext } from '../../Context/createContext';
import HttpService from "../../Services/HttpService";

// Imports Components
import InfoClub from "./Components/InfoClub";

import ClubList from "./Components/ClubList";
import ListaInvitaciones from "./Components/InvitationList";
import LeaguesList from "./Components/LeaguesList";

import ModalBehaviorCreate from "./Components/ModalBehaviorCreate";
import ModalBehaviors from "./Components/ModalBehaviors";
import ModalFriendlyAccept from "./Components/ModalFriendlyAccept";
import ModalFriendlyInvite from "./Components/ModalFriendlyInvite";
import ModalLeagueCreate from "./Components/ModalLeagueCreate";
import ModalLeagueJoin from "./Components/ModalLeagueJoin";
import ModalPlayersCreate from "./Components/ModalPlayersCreate";

// Imports Styles
import "../../Styles/Home/Home.css";

export default function HomeContainer() {

    // Datos globales del usuario y del club activo.
    const { token,
        clubInfo, setClubInfo,
        comportamientos, setComportamientos,
        jugadores, setJugadores,
        listaClubes, setListaClubes,
        listaClubesInvitados, setListaClubesInvitados,
        listaInvitacionesRecibidas, setListaInvitacionesRecibidas,
        listaLigas, setListaLigas
    } = useUserContext();

    // Conexión WebSocket del partido
    const { setPartidoId } = useFutGameContext();

    // Datos globales de la liga
    const { setLigaClubes,
            setLigaId,
            setEsCreador,
            setMinEquipos,
            setMinEquiposLigaId,
            setTablaPosiciones,
            setEstadoLiga,
            setCampeon
    } = useLigaContext();

    // Estados para abrir o cerrar los dropdowns
    const [dropdownComportamientos, setDropdownComportamientos] = useState(false);
    const [dropdownJugadores, setDropdownJugadores] = useState(false);

    // Estados de los modales y de los elementos seleccionados
    const [selectedComportamiento, setSelectedComportamiento] = useState(null);
    const [isModalComportamientoOpen, setIsModalComportamientoOpen] = useState(false);
    const [isModalCrearJugadorOpen, setIsModalCrearJugadorOpen] = useState(false);
    const [isModalCrearLigaOpen, setIsModalCrearLigaOpen] = useState(false);
    const [isModalInvitarOpen, setIsModalInvitarOpen] = useState(false);
    const [isModalAceptarOpen, setIsModalAceptarOpen] = useState(false);
    const [clubAInvitar, setClubAInvitar] = useState(null);
    const [invitacionAAceptar, setInvitacionAAceptar] = useState(null);
    const [isModalCrearComportamientoOpen, setIsModalCrearComportamientoOpen] = useState(false);
    const [comportamientoAEditar, setComportamientoAEditar] = useState(null);
    const [isModalUnirseLigaOpen, setIsModalUnirseLigaOpen] = useState(false);
    const [ligaAUnirse, setLigaAUnirse] = useState(null);

    const navigate = useNavigate();

    // Verifica si el usuario tiene al menos 6 para poder crear una liga
    const puedeCrearLiga = (jugadores?.length ?? 0) >= 6;

    /*
        ========== Fetch de datos ==========
    */

    // Traemos los comportamientos del club desde la API
    const fetchComportamientos = async () => {
        try {
            const token = localStorage.getItem("token");
            const dataComportamiento = await HttpService.obtenerComportamientos(token)
            setComportamientos(dataComportamiento.comportamientos || []);
        } catch (e) {
            console.log("Error al intentar obtener los Comportamientos del usuario", e)
        }
    }

    // Traemos los jugadores del club desde la API
    const fetchJugadores = async () => {
        try {
            const token = localStorage.getItem("token");
            await HttpService.obtenerJugadores(clubInfo.id, token)
            
            const jugadoresDesempaquetados = listaOriginal.map((j) => {
                const { pacss, ...restoJugador } = j;

                return {
                    ...restoJugador,
                    ...pacss
                };
            });

        setJugadores(jugadoresDesempaquetados);
        } catch (e) {
            console.log("Error al intentar obtener los Jugadores del usuario", e)
        }
    }

    // Traemos las invitaciones a amistosos pendientes (enviadas y recibidas) del club desde la API
    const fetchAmistososPendientes = async (clubId) => {
        try {
            const token = localStorage.getItem("token");
            const dataPendientes = await HttpService.obtenerAmistososPendientes(clubId, token);
            setListaInvitacionesRecibidas(dataPendientes?.recibidas);
            setListaClubesInvitados(dataPendientes?.enviadas);
        } catch (e) {
            console.error("Error al obtener los amistosos pendientes", e);
            setListaInvitacionesRecibidas([]);
            setListaClubesInvitados([]);
        }
    }

    /*
        ========== Handlers ==========
    */

    // Abre o cierra la lista de comportamientos
    const handlerDropdownComportamientos = async () => {
        await HttpService.obtenerRanking(token);
        if (!comportamientos || comportamientos.length === 0) {
            await fetchComportamientos()
        }
        setDropdownComportamientos(!dropdownComportamientos)
        // Cerramos la lsita de jugadores para no mostrar ambos a la vez
        setDropdownJugadores(false)
    }

    // Creamos un jugador y lo agregamos a la lista de Jugadores
    const handlerCrearJugador = async (datosJugador) => {
        try {
            const nuevoJugador = await HttpService.crearJugador(clubInfo.id, datosJugador)
            setJugadores((prevJugadores) => [...(prevJugadores || []), nuevoJugador])

            return nuevoJugador
        } catch (e) {
            console.log("Error al intentar crear un nuevo jugador", e)
        }
    }

    // Crea una liga desde el contenedor y deja el modal solo como formulario
    const handlerCrearLiga = async (datosLiga) => {
        try {
            const token = localStorage.getItem("token");
            const ligaCreada = await HttpService.crearLiga(datosLiga, token);
            const idLiga = ligaCreada?.liga_id;

            if (idLiga) {
                sessionStorage.setItem("esCreador", "true");
                sessionStorage.setItem("ligaId", String(idLiga));
                sessionStorage.setItem("minEquipos", String(datosLiga.min_equipos));
                sessionStorage.setItem("minEquiposLigaId", String(idLiga));

                setEsCreador(true);
                setLigaId(idLiga);
                setMinEquipos(datosLiga.min_equipos);
                setMinEquiposLigaId(String(idLiga));
                setIsModalCrearLigaOpen(false);
                // Nueva pestaña de liga
                window.open(`/liga/${idLiga}`, '_blank');

                return ligaCreada;
            } else {
                console.error("La liga se creó pero no se obtuvo su ID.");
            }
        } catch (e) {
            console.error("Error al intentar crear una liga", e);
        }
    }

    // Abre o cierra el listado de jugadores
    const handlerDropdownJugadores = async () => {
        if (!jugadores || jugadores.length === 0) {
            await fetchJugadores()
        }
        setDropdownJugadores(!dropdownJugadores)
        // Cerramos la lista de comportamientos
        setDropdownComportamientos(false)
    }

    // Abre el modal con el comportamiento seleccionado
    const handlerComportamientoClick = (comportamiento) => {
        setSelectedComportamiento(comportamiento)
        setIsModalComportamientoOpen(true)
    }

    // Abre el modal de creación sin comportamiento a editar
    const handlerCrearComportamientoClick = () => {
        setComportamientoAEditar(null)
        setIsModalCrearComportamientoOpen(true)
    }

    // Abre el mismo modal del formulario, cargado con el comportamiento a editar
    const handlerModificarComportamientoClick = (comportamiento) => {
        setComportamientoAEditar(comportamiento)
        setIsModalCrearComportamientoOpen(true)
    }

    // Envia la invitación de amistoso y la guarda en la lista de enviados
    const handlerCrearAmistoso = async (idInvitado, titulares, suplentes) => {
        try {
            const token = localStorage.getItem("token");
            const response = await HttpService.crearPartidoAmistoso(clubInfo.id, idInvitado, titulares, suplentes, token);

            setListaClubesInvitados(prev => {
                const exists = prev.find(c => (c.club_invitado?.club_id ?? c.club_id) === clubAInvitar.club_id);
                if (exists) return prev;
                // Guardamos el clubAInvitar sumándole el partido_id
                return [...prev, { ...clubAInvitar, partido_id: response.amistoso_id }];
            });
        } catch (error) {
            console.error("Error al crear amistoso:", error);
        }
    }

    // Rechaza una invitación recibida y la quita de la lista
    const handleRechazarInvitacion = async (partidoId) => {
        try {
            await HttpService.rechazarInvitacion(partidoId, token);
            setListaInvitacionesRecibidas((lista) =>
                lista.filter((inv) => (inv.amistoso_id ?? inv.partido_id) !== partidoId)
            );
        } catch (error) {
            console.error("Error al rechazar la invitación:", error);
        }
    };

    // Abre el modal de aceptación con la invitación seleccionada
    const handleAceptarInvitacionClick = (inv) => {
        setInvitacionAAceptar(inv);
        setIsModalAceptarOpen(true);
    };

    // Acepta la invitación, conecta el partido y redirige a la vista del partido
    const handleAceptarInvitacionSubmit = async (partidoId, titulares, suplentes) => {
        try {
            const token = localStorage.getItem("token");
            await setPartidoId(partidoId);
            await HttpService.aceptarInvitacion(partidoId, titulares, suplentes, token);

            setListaInvitacionesRecibidas((lista) =>
                lista.filter((inv) => (inv.amistoso_id ?? inv.partido_id ?? inv.id) !== partidoId)
            );

            navigate(`/partido/${partidoId}`);
        } catch (error) {
            setPartidoId(null);
            console.error("Error al aceptar la invitación:", error);
        }
    };

    // Función para crear un comportamiento y agregarlo a la lista de comportamientos
    const handlerCrearComportamiento = async (datosComportamiento) => {
        // some() devuelve true si al menos un elemento cumple la condicion
        const nombreRepetido = (comportamientos).some(
            (c) => (c.nombre).toLowerCase() == datosComportamiento.nombre_comportamiento.toLowerCase()
        )

        // Error es lanzado para que el modal lo capture y muestre el mensaje de error
        if (nombreRepetido) {
            /*
                Error es una clase, new Error("...") crea un objeto de tipo Error
            */
            throw new Error("Ya existe un comportamiento con ese nombre");
        }

        const token = localStorage.getItem("token")
        const comportamiento = await HttpService.crearComportamiento(
            datosComportamiento.nombre_comportamiento,
            datosComportamiento.codigo_python,
            token
        )

        const nuevoComportamiento = {
            comportamiento_id: comportamiento.comportamiento_id,
            nombre: comportamiento.nombre_comportamiento,
            codigo: comportamiento.codigo_python
        };

        setComportamientos((prev) => [...(prev || []), nuevoComportamiento]);
        return nuevoComportamiento;
    }

    // Función para modificar un comportamiento y actualizarlo en la lista de comportamientos
    const handlerModificarComportamiento = async (datosComportamiento) => {
        const { comportamiento_id, nombre_comportamiento, codigo_python } = datosComportamiento;

        const nombreRepetido = (comportamientos || []).some(
            (c) => c.comportamiento_id !== comportamiento_id &&
                c.nombre.toLowerCase() == nombre_comportamiento.toLowerCase()
        )

        if (nombreRepetido) {
            throw new Error("Ya existe un comportamiento con ese nombre");
        }

        const token = localStorage.getItem("token")
        const comportamientoModificado = await HttpService.modificarComportamiento(
            comportamiento_id,
            { nombre: nombre_comportamiento, codigo: codigo_python },
            token
        )

        setComportamientos((prev) => (prev || []).map((c) =>
            c.comportamiento_id === comportamiento_id
                ? { ...c, nombre: comportamientoModificado.nombre, codigo: comportamientoModificado.codigo }
                : c
        ));

        return comportamientoModificado;
    }

    // Elimina un comportamiento propio y lo quita de la lista. Si falla, el error llega al modal.
    const handlerEliminarComportamiento = async (comportamiento) => {
        const token = localStorage.getItem("token")
        await HttpService.eliminarComportamiento(comportamiento.comportamiento_id, token)

        setComportamientos((prev) => (prev || []).filter(
            (c) => c.comportamiento_id !== comportamiento.comportamiento_id
        ));
        setIsModalComportamientoOpen(false);
        setSelectedComportamiento(null);
    }

    // Función para visualizar un comportamiento
    const handlerProbarComportamiento = async (comportamiento) => {
        try{
            const verCompID = await HttpService.probarComportamiento(token, comportamiento.comportamiento_id);
            if(verCompID){
                sessionStorage.setItem("partidoId", verCompID);

                window.open(`/prueba_comportamiento`, '_blank');
            }
        } catch (error) {
            setPartidoId(null);
            console.error("Error al ver prueba de comportamiento:", error);
        }
    }

    /*
        Un club que ya participa en una liga iniciada vuelve a su lobby sin pasar por el modal ni por unirseLiga.
        La tabla de posiciones y los partidos en curso los reenvía el backend al conectar los WebSockets.
    */
    const handleReingresarLiga = (liga) => {
        // Se guarda antes de abrir la pestaña para que la nueva la herede
        sessionStorage.setItem("esCreador", String(liga.creador_id == clubInfo?.id));
        sessionStorage.setItem("ligaId", String(liga.liga_id));
        sessionStorage.setItem("minEquipos", String(liga.min_equipos));
        sessionStorage.setItem("minEquiposLigaId", String(liga.liga_id));
        // Se descarta el estado que pudo quedar de otra liga
        sessionStorage.removeItem("tablaPosiciones");
        sessionStorage.removeItem("estadoLiga");
        sessionStorage.removeItem("campeon");

        setEsCreador(liga.creador_id == clubInfo?.id);
        setLigaId(liga.liga_id);
        setMinEquipos(liga.min_equipos);
        setMinEquiposLigaId(String(liga.liga_id));
        setTablaPosiciones([]);
        setEstadoLiga(null);
        setCampeon(null);

        // Nueva pestaña del lobby de la liga iniciada
        window.open('/lobby/liga', '_blank');
    }

    // Reingresa al lobby si el club ya participa en la liga iniciada, si no abre el modal para unirse
    const handleUnirseLigaClick = (liga) => {
        if (liga.estado === "INICIADA" && liga.participa) {
            handleReingresarLiga(liga);
            return;
        }

        setLigaAUnirse(liga);
        setIsModalUnirseLigaOpen(true);
    }

    /*
        Se encarga de enviar la solicitud de unirse a la liga.
        La redireccion al lobby la va a hacer ModalLeagueJoin abriendo una pestaña nueva.
    */
    const handleUnirseLiga = async (ligaId, datos) => {
        const token = localStorage.getItem("token");
        await HttpService.unirseLiga(ligaId, datos, token);

        // Se guarda antes de abrir la pestaña para que la nueva la herede
        sessionStorage.setItem("esCreador", "false");
        sessionStorage.setItem("ligaId", String(ligaId));
        sessionStorage.setItem("minEquipos", String(ligaAUnirse?.min_equipos));
        sessionStorage.setItem("minEquiposLigaId", String(ligaId));

        setEsCreador(false);
        setLigaId(ligaId);
        setMinEquipos(ligaAUnirse?.min_equipos ?? null);
        setMinEquiposLigaId(String(ligaId));
        setLigaClubes([{ 
            id: clubInfo.id,
            nombre: clubInfo.nombre,
            avatar: clubInfo.logo
        }]);
        setLigaAUnirse(null);
        setIsModalUnirseLigaOpen(false);

        // Nueva pestaña de liga
        window.open(`/liga/${ligaId}`, '_blank');
    }

    /*
        Carga inicial de datos
    */
    useEffect(() => {

        // Obtiene el club del usuario y todos los datos necesarios para renderizar
        const cargarDatosIniciales = async () => {
            try {
                const data = await HttpService.obtenerClub(token)
                let miClubId = null;

                // Si el usuario tiene un club, lo guardamos en el contexto y traemos sus jugadores y amistosos pendientes
                if (data && data.clubs && data.clubs.length > 0) {
                    const miClub = data.clubs[0];
                    miClubId = miClub.club_id;
                    setClubInfo({
                        id: miClub.club_id,
                        nombre: miClub.nombre,
                        logo: miClub.avatar
                    })

                    try {
                        const dataJugadores = await HttpService.obtenerJugadores(miClub.club_id, token);
                        setJugadores(Array.isArray(dataJugadores) ? dataJugadores : (dataJugadores.jugadores || []));
                    } catch (e) {
                        console.error("Error al obtener los Jugadores del usuario", e);
                        setJugadores([]);
                    }

                    // Se obtienen los amistosos pendientes (recibidos y enviados) del club
                    await fetchAmistososPendientes(miClub.club_id);
                    await fetchComportamientos();
                }

                // Obtiene el ranking.
                const ranking = await HttpService.obtenerRanking(token);
                setListaClubes(ranking.clubs);

                // El listado de ligas depende del club, ya que indica en cuáles participa
                if (miClubId != null) {
                    const dataListaLigas = await HttpService.obtenerLigas(miClubId, token);
                    setListaLigas(dataListaLigas);
                }
            } catch (e) {
                console.error("Error al cargar datos iniciales", e)
            }
        }

        // Cargamos los datos iniciales al montar el componente
        cargarDatosIniciales()
    }, [])

    const handleAbrirGuia = () => {
        window.open("/guia_comportamiento", "_blank", "noopener,noreferrer");
    };

    return (
        <div className="HomeContainer">
            <div className="columnaIzquierdaHome">
                {/* Panel con la información del club, con las listas de comportamientos y jugadores */}
                <InfoClub
                    club={clubInfo}
                    comportamientos={comportamientos}
                    jugadores={jugadores}
                    // Dropdowns
                    dropdownComportamientos={dropdownComportamientos}
                    handlerDropdownComportamientos={handlerDropdownComportamientos}
                    dropdownJugadores={dropdownJugadores}
                    handlerDropdownJugadores={handlerDropdownJugadores}
                    // Handlers para abrir los modales
                    onComportamientoClick={handlerComportamientoClick}
                    onCrearJugadorClick={() => setIsModalCrearJugadorOpen(true)}
                    onModificarComportamientoClick={handlerModificarComportamientoClick}
                    onVerComportamientoClick={handlerProbarComportamiento}
                    onCrearComportamientoClick={handlerCrearComportamientoClick}
                />

                {/* Lista de invitaciones recibidas y enviadas. */}
                <ListaInvitaciones
                    invitacionesRecibidas={listaInvitacionesRecibidas}
                    invitacionesEnviadas={listaClubesInvitados}
                    alRechazar={handleRechazarInvitacion}
                    alAceptar={handleAceptarInvitacionClick}
                />

                {/* Botón para crear una liga (habilitado con 6 o más jugadores) */}
                <button
                    type="button"
                    className="boton-crear-liga"
                    onClick={() => setIsModalCrearLigaOpen(true)}
                    disabled={!puedeCrearLiga}
                    aria-haspopup="dialog"
                    aria-expanded={isModalCrearLigaOpen}
                >
                    Crear Liga
                </button>

                <button type="button" className="btn-guia" onClick={handleAbrirGuia}>
                    <span>📖</span>
                    <span>VER GUÍA DE COMPORTAMIENTO</span>
                </button>
            </div>

            {/* Lista de clubes / Ranking */}
            <div className="columnaCentroHome">
                <ClubList
                    currentClubId={clubInfo?.id}
                    clubes={listaClubes}
                    cantidadJugadores={jugadores ? jugadores.length : 0}
                    onInviteClick={(club) => {
                        setClubAInvitar(club);
                        setIsModalInvitarOpen(true);
                    }}
                />
            </div>

            <div className="columnaDerechaHome">
                <LeaguesList
                    ligas={listaLigas}
                    currentClubId={clubInfo?.id}
                    onUnirseClick={handleUnirseLigaClick}
                    cantidadJugadores={jugadores ? jugadores.length : 0}
                />
            </div>

            {/* Modal para mostrar el detalle de un comportamiento */}
            <ModalBehaviors
                isOpen={isModalComportamientoOpen}
                onClose={() => setIsModalComportamientoOpen(false)}
                comportamiento={selectedComportamiento}
                onEliminar={handlerEliminarComportamiento}
            />

            {/* Modal con un formulario para crear un nuevo comportamiento */}
            <ModalBehaviorCreate
                isOpen={isModalCrearComportamientoOpen}
                onClose={() => setIsModalCrearComportamientoOpen(false)}
                onCrearComportamiento={handlerCrearComportamiento}
                comportamiento={comportamientoAEditar}
                onModificarComportamiento={handlerModificarComportamiento}
            />

            {/* Modal con un formulario para crear un nuevo jugador */}
            <ModalPlayersCreate
                isOpen={isModalCrearJugadorOpen}
                onClose={() => setIsModalCrearJugadorOpen(false)}
                onCrearJugador={handlerCrearJugador}
            />

            {/* Modal para invitar a un amistoso */}
            <ModalFriendlyInvite
                isOpen={isModalInvitarOpen}
                onClose={() => setIsModalInvitarOpen(false)}
                clubInvitado={clubAInvitar}
                jugadores={jugadores || []}
                comportamientos={comportamientos || []}
                onCreateAmistoso={handlerCrearAmistoso}
            />

            {/* Modal para aceptar una invitación de amistoso */}
            <ModalFriendlyAccept
                isOpen={isModalAceptarOpen}
                onClose={() => setIsModalAceptarOpen(false)}
                invitacion={invitacionAAceptar}
                jugadores={jugadores || []}
                comportamientos={comportamientos || []}
                onAceptarAmistoso={handleAceptarInvitacionSubmit}
            />

            {/* Modal para crear una nueva liga */}
            <ModalLeagueCreate
                isOpen={isModalCrearLigaOpen}
                onClose={() => setIsModalCrearLigaOpen(false)}
                onCrearLiga={handlerCrearLiga}
                jugadores={jugadores}
                comportamientos={comportamientos}
                /*
                    usamos '?.' ya que clubInfo puede ser null durante el renderizado o en los tests. 
                    Esto evita un 'TypeError' al leer 'id' de null.
                */
                clubId={clubInfo?.id}
            />

            <ModalLeagueJoin
                isOpen={isModalUnirseLigaOpen}
                onClose={() => { setIsModalUnirseLigaOpen(false); setLigaAUnirse(null); }}
                liga={ligaAUnirse}
                clubId={clubInfo?.id}
                onUnirse={handleUnirseLiga}
                jugadores={jugadores}
                comportamientos={comportamientos}
            />
        </div>
    );
}