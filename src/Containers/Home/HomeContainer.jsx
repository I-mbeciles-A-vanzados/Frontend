import { useEffect, useState } from "react";
import HttpService from "../../Services/HttpService";
import { createWSService } from "../../Services/WSService"
import { useUserContext } from '../../Context/createContext';

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";
import InvitacionesList from "./Components/InvitacionesList";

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
            setPlayers } = useUserContext();

    // DropDown
    const [dropdownComportamientos, setDropdownComportamientos] = useState(false)
    const [dropdownJugadores, setDropdownJugadores] = useState(false)

    // Pop up
    const [selectedComportamiento, setSelectedComportamiento] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchComportamientos = async () => {
        try {
            const dataComportamiento = await HttpService.obtenerComportamientos()
            setBehaviors(dataComportamiento)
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
            // Se filtra únicamente las invitaciones en estado 'EN ESPERA'
            const estadoInvitacion = data.estado || 'EN ESPERA';
            if (estadoInvitacion === 'EN ESPERA') {
                setInvitaciones((prev) => {
                    const idNuevo = data.partido_id || data.id;
                    const yaExiste = prev.some((inv) => (inv.partido_id || inv.id) === idNuevo);
                    if (yaExiste) return prev;
                    return [...prev, data];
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
            setInvitaciones((prev) =>
                prev.filter((inv) => (inv.partido_id || inv.id) !== partidoId)
            );
        } catch (error) {
            console.error("Error al rechazar la invitación:", error);
        }
    };
    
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