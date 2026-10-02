import { useEffect, useState } from "react";
import HttpService from "../../Services/HttpService";

import InfoClub from "./Components/InfoClub";
import ModalComportamiento from "./Components/ModalComportamiento";

import "../../Styles/Home/Home.css";

export default function HomeContainer() {

    /*
        useState le avisa a React que hay datos nuevos y que tiene que volver a renderizar.
    */
    // Club
    const [club, setClub] = useState(null)

    // Comportamientos
    const [comportamientos, setComportamientos] = useState(null)
    const [dropdown, setDropdown] = useState(false)
    const [selectedComportamiento, setSelectedComportamiento] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)


    const fetchComportamientos = async () => {
        try {
            const dataComportamiento = await HttpService.obtenerComportamientos()
            setComportamientos(dataComportamiento)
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
        setComportamientos(mockData)
    }
    */

    //Ejemplo Lista Vacia
    /*
    const fetchComportamientos = async () => {
        const mockData = []
        setComportamientos(mockData)
    }
    */

    // Manejador del dropdown
    const handlerDropdown = async () => {
        if (!comportamientos) {
            await fetchComportamientos()
        }
        setDropdown(!dropdown)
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
        const fetchClub = async () => {
            try {
                const data = await HttpService.obtenerClub()
                setClub(data)
            } catch (e) {
                console.error("Error al intentar obtener la información del club", e)
            }
        }

        fetchClub()
    }, [])

    return (
        <div className="HomeContainer">
            <InfoClub
                club={club}
                comportamientos={comportamientos}
                dropdown={dropdown}
                handlerDropdown={handlerDropdown}
                onComportamientoClick={handlerComportamientoClick}
            />

            <ModalComportamiento
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                comportamiento={selectedComportamiento}
            />

            {/* En un futuro agregar 2 div, uno para liga y otro para ranking */}
        </div>
    )
}