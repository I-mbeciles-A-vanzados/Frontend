import { useEffect, useState } from "react";
import { useUserContext } from '../../Context/createContext';
import HttpService from "../../Services/HttpService";

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";
import ModalCrearJugador from "./Components/ModalCrearJugador";
import ModalInvitarAmistoso from "./Components/ModalInvitarAmistoso";
import ListaClubes from "./Components/ListaClubes";
import InvitacionesList from "./Components/InvitationList";

import "../../Styles/Home/Home.css";

export default function HomeContainer() {

    /*
        useState le avisa a React que hay datos nuevos y que tiene que volver a renderizar.
    */
    // UserContext
    const { clubInfo,
        setClubInfo,
        behaviors,
        setBehaviors,
        players,
        setPlayers,
        listaClubes,
        setListaClubes,
        listaClubesInvitados,
        setListaClubesInvitados
    } = useUserContext();

    // DropDown
    const [dropdownComportamientos, setDropdownComportamientos] = useState(false)
    const [dropdownJugadores, setDropdownJugadores] = useState(false)

    // Pop up
    const [selectedComportamiento, setSelectedComportamiento] = useState(null)
    const [isModalComportamientoOpen, setIsModalComportamientoOpen] = useState(false)
    const [isModalCrearJugadorOpen, setIsModalCrearJugadorOpen] = useState(false)
    const [isModalInvitarOpen, setIsModalInvitarOpen] = useState(false)
    const [clubAInvitar, setClubAInvitar] = useState(null)


    const fetchComportamientos = async () => {
        try {
            const token = localStorage.getItem("token");
            const dataComportamiento = await HttpService.obtenerComportamientos(token)
            setBehaviors(Array.isArray(dataComportamiento) ? dataComportamiento : (dataComportamiento.comportamientos || []))
        } catch (e) {
            console.log("Error al intentar obtener los Comportamientos del usuario", e)
        }
    }

    // Ejemplo para probar el dropdown
    /*
    const fetchComportamientos = async () => {
        const mockData = [
            { id: 1, nombre: "Presión alta", codigo: "def presion_alta():\n    print('Ejecutando presión alta')\n    jugadores.avanzar()\n    presionar(balon)" },
            { id: 2, nombre: "Contraataque rápido", codigo: "def contraataque_rapido():\n    print('Iniciando contraataque')\n    balon.pasar_largo(delantero)\n    delantero.correr()" },
            { id: 3, nombre: "Posesión corta", codigo: "def posesion_corta():\n    while True:\n        jugador.pasar_corto(compañero_cercano)" },
            { id: 4, nombre: "Juego directo", codigo: "def juego_directo():\n    defensa.despejar_arriba()" },
            { id: 5, nombre: "Defensa en bloque", codigo: "def defensa_en_bloque():\n    equipo.replegar(zona_defensiva)\n    mantener_lineas_juntas()" },
            { id: 6, nombre: "Pressing intenso", codigo: "def pressing_intenso():\n    if balon.equipo_rival:\n        equipo.presionar_balon()" },
            { id: 7, nombre: "Salida desde atrás", codigo: "def salida_desde_atras():\n    arquero.pasar(defensor_libre)\n    defensor_libre.conducir()" },
            { id: 8, nombre: "Flancos abiertos", codigo: "def flancos_abiertos():\n    extremos.pegarse_a_banda()\n    balon.cambio_de_frente()" },
            { id: 9, nombre: "Pivote central", codigo: "def pivote_central():\n    mediocentro.recibir_espaldas()\n    mediocentro.descargar()" },
            { id: 10, nombre: "Repliegue defensivo", codigo: "def repliegue_defensivo():\n    equipo.volver_rapido(area_propia)" },
        ]
        setBehaviors(mockData)
    }
    */

    // Manejador del dropdown comportamientos
    const handlerDropdownComportamientos = async () => {
        if (!behaviors || behaviors.length === 0) {
            await fetchComportamientos()
        }
        setDropdownComportamientos(!dropdownComportamientos)
        setDropdownJugadores(false) // Cerramos el otro dropdown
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

    // Handler Modal
    const handlerComportamientoClick = (comportamiento) => {
        setSelectedComportamiento(comportamiento)
        setIsModalComportamientoOpen(true)
    }

    // Handler para crear amistoso
    const handlerCrearAmistoso = async (idInvitado, titulares, suplentes) => {
        try {
            const token = localStorage.getItem("token");
            await HttpService.crearPartidoAmistoso(clubInfo.id, idInvitado, titulares, suplentes, token);

            setListaClubesInvitados(prev => {
                const exists = prev.find(c => c.club_id === clubAInvitar.club_id);
                if (exists) return prev;
                return [...prev, clubAInvitar];
            });

        } catch (error) {
            console.error("Error al crear amistoso:", error);
        }
    }

    /*
        Se usa useEffect ya que React primero renderiza las componentes y despues hace el llamado a la API
    */
    useEffect(() => {
        // Llamado al endpoint de obtenerClub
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
            <div className="home-left-column">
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

                <InvitacionesList
                    invitaciones={listaClubesInvitados}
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
    )
}