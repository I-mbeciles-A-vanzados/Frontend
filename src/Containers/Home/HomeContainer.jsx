import { useEffect, useState } from "react";
import { createWSService } from "../../Services/WSService"
import { useUserContext } from '../../Context/createContext';
import HttpService from "../../Services/HttpService";

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";
import InvitacionesList from "./Components/InvitationList";
import ModalCrearJugador from "./Components/ModalCrearJugador";
import ModalInvitarAmistoso from "./Components/ModalInvitarAmistoso";
import ListaClubes from "./Components/ListaClubes";

import "../../Styles/Home/Home.css";

/*
// MOCK DE LA INTERFAZ DE INVITACIONES
const MOCK_INVITACIONES = [
  { partido_id: 101, club_desafiante_nombre: "Club Deportivo Los Rayos", estado: "en_espera" },
  { partido_id: 102, club_desafiante_nombre: "Atlético San Martín", estado: "en_espera" },
  { partido_id: 103, club_desafiante_nombre: "Real Cordillera", estado: "en_espera" },
  { partido_id: 104, club_desafiante_nombre: "Deportivo Belgrano FC", estado: "en_espera" },
  { partido_id: 105, club_desafiante_nombre: "Juventud Unida", estado: "en_espera" },
];
*/
export default function HomeContainer() {

    /*
        useState le avisa a React que hay datos nuevos y que tiene que volver a renderizar.
    */
    // UserContext
    const { token,
            clubInfo,
            setClubInfo,
            behaviors,
            setBehaviors,
            players,
            setPlayers,
            listaClubes,
            setListaClubes 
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

    
    // Invitaciones recibidas
    const [invitaciones, setInvitaciones] = useState([]);

    //MOCK 
    // const [invitaciones, setInvitaciones] = useState(MOCK_INVITACIONES);

    const fetchComportamientos = async () => {
        try {
            const token = localStorage.getItem("token");
            const dataComportamiento = await HttpService.obtenerComportamientos(token)
            setBehaviors(Array.isArray(dataComportamiento) ? dataComportamiento : (dataComportamiento.comportamientos || []))
        } catch (e) {
            console.log("Error al intentar obtener los Comportamientos del usuario", e)
        }
    }

/*    // MOCK
    const handleRechazarInvitacion = async (partidoId) => {
        try {
            await HttpService.rechazarInvitacion(partidoId, token);
            
            setInvitaciones((lista) =>
                lista.filter((inv) => (inv.partido_id || inv.id) !== partidoId)
            );
        } catch (error) {
            console.error("Error al rechazar la invitación:", error);
        }
    };

    // MOCK
    const simularLlegadaInvitacionWS = () => {
        const nuevaInvitacionMock = {
            partido_id: Date.now(),
            club_desafiante_nombre: `Desafiante #${Math.floor(Math.random() * 100)}`,
            estado: 'en_espera'
        };

        setInvitaciones((lista) => [...lista, nuevaInvitacionMock]);
    }; */
     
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

    useEffect(() => {
        if (!clubInfo || !clubInfo.id) return;

        const wsService = createWSService();
        wsService.connect(`ws/${clubInfo.id}`);

        const handleNuevaInvitacion = (data) => {
            // Se filtra únicamente las invitaciones en estado 'en_espera'
            const estadoInvitacion = data.estado || 'en_espera';
            if (estadoInvitacion === 'en_espera') {
                setInvitaciones((lista) => {
                    const idNuevo = data.partido_id || data.id;
                    const yaExiste = lista.some((inv) => (inv.partido_id || inv.id) === idNuevo);
                    if (yaExiste) return lista;
                    return [...lista, data];
                });
            }
        };

        wsService.on('invitacion', handleNuevaInvitacion);

        return () => {
            wsService.off('invitacion', handleNuevaInvitacion);
            wsService.disconnect();
        };
    }, [clubInfo?.id]);

    const handleRechazarInvitacion = async (partidoId) => {
        try {
            await HttpService.rechazarInvitacion(partidoId, token);
            // Criterio de aceptación: eliminar amistoso rechazado de la lista
            setInvitaciones((lista) =>
                lista.filter((inv) => (inv.partido_id || inv.id) !== partidoId)
            );
        } catch (error) {
            console.error("Error al rechazar la invitación:", error);
        }
    };
    
   /* PARA MOCK return (
        <div className="HomeContainer">
            <InfoClub
                club={clubInfo}
                comportamientos={behaviors}
                jugadores={players}
                dropdownComportamientos={dropdownComportamientos}
                handlerDropdownComportamientos={handlerDropdownComportamientos}
                dropdownJugadores={dropdownJugadores}
                handlerDropdownJugadores={handlerDropdownJugadores}
                onComportamientoClick={handlerComportamientoClick}
            />*/

            /* Botón temporal de prueba para simular un mensaje WS en vivo */
          /*  <button 
                type="button" 
                onClick={simularLlegadaInvitacionWS} 
                style={{ margin: '10px 0', padding: '8px 12px', cursor: 'pointer' }}
            >
                Simular Invitación por WS
            </button> */

            /* Interfaz de Invitaciones */
            /*<InvitacionesList
                invitaciones={invitaciones}
                onRechazar={handleRechazarInvitacion}
            />

            <ModalComportamiento
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                comportamiento={selectedComportamiento}
            />
        </div>
    );
} */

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
                    invitaciones={invitaciones}
                    onRechazar={handleRechazarInvitacion}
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
            <div className="coumnaCentroHome">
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