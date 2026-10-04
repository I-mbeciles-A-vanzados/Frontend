import { useEffect, useState } from "react";
import HttpService from "../../Services/HttpService";
import { createWSService } from "../../Services/WSService"
import { useUserContext } from '../../Context/createContext';

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";
import InvitacionesList from "./Components/InvitationList";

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
            setPlayers } = useUserContext();

    // DropDown
    const [dropdownComportamientos, setDropdownComportamientos] = useState(false)
    const [dropdownJugadores, setDropdownJugadores] = useState(false)

    // Pop up
    const [selectedComportamiento, setSelectedComportamiento] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    
    // Invitaciones recibidas
    const [invitaciones, setInvitaciones] = useState([]);

    
    //MOCK 
    // const [invitaciones, setInvitaciones] = useState(MOCK_INVITACIONES);

    const fetchComportamientos = async () => {
        try {
            const dataComportamiento = await HttpService.obtenerComportamientos()
            setBehaviors(dataComportamiento)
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

    //Ejemplo Lista Vacia
    /*
    const fetchComportamientos = async () => {
        const mockData = []
        setComportamientos(mockData)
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
            const dataJugadores = await HttpService.obtenerJugadores()
            setPlayers(dataJugadores)
        } catch (e) {
            console.log("Error al intentar obtener los Jugadores del usuario", e)
        }
    }


    // Ejemplo Mock para probar el dropdown de Jugadores
    /*
    const fetchJugadores = async () => {
        const mockDataJugadores = [
            { id: 1, nombre: "Lionel Messi" },
            { id: 2, nombre: "Cuti Romero" },
            { id: 3, nombre: "Pablo Vegetti" },
            { id: 4, nombre: "Ibrahim Hesar" },
            { id: 5, nombre: "Thiago Cardozo" },
            { id: 6, nombre: "Chino Zelarayan" },
        ]
        setJugadores(mockDataJugadores)
    }
    */

    // Manejador del dropdown jugadores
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
        setIsModalOpen(true)
    }

    /*
        Se usa useEffect ya que React primero renderiza las componentes y despues hace el llamado a la API
    */
    useEffect(() => {
        // Llamado al endpoint de obtenerClub
        const fetchClub = async () => {
            try {
                const data = await HttpService.obtenerClub()
                setClubInfo(data)
            } catch (e) {
                console.error("Error al intentar obtener la información del club", e)
            }
        }
        fetchClub()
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
            <InfoClub
                club={clubInfo}
                comportamientos={behaviors}
                jugadores={players}
                dropdownComportamientos={dropdownComportamientos}
                handlerDropdownComportamientos={handlerDropdownComportamientos}
                dropdownJugadores={dropdownJugadores}
                handlerDropdownJugadores={handlerDropdownJugadores}
                onComportamientoClick={handlerComportamientoClick}
            />

            {/* Interfaz de lista de invitaciones recibidas */}
            <InvitacionesList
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
}