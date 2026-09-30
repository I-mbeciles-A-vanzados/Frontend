import { useEffect, useState } from "react";
import HttpService from "../../Services/HttpService";

import InfoClub from "./Components/InfoClub";

import "../../Styles/Home/Home.css";

export default function HomeContainer() {

    /*
        useState le avisa a React que hay datos nuevos y que tiene que volver a renderizar.
    */
    const [club, setClub] = useState(null)
    const [comportamientos, setComportamientos] = useState(null)
    const [dropdown, setDropdown] = useState(false)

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
            { id: 1, nombre: "Presión alta" },
            { id: 2, nombre: "Contraataque rápido" },
            { id: 3, nombre: "Posesión corta" },
            { id: 4, nombre: "Juego directo" },
            { id: 5, nombre: "Defensa en bloque" },
            { id: 6, nombre: "Pressing intenso" },
            { id: 7, nombre: "Salida desde atrás" },
            { id: 8, nombre: "Flancos abiertos" },
            { id: 9, nombre: "Pivote central" },
            { id: 10, nombre: "Repliegue defensivo" },
        ]
        setComportamientos(mockData)
    }
    */

    //Ejemplo Lista Vacia
    /*const fetchComportamientos = async () => {
        const mockData = []
        setComportamientos(mockData)
    }*/

    // Manejador del dropdown
    const handlerDropdown = async () => {
        if (!comportamientos) {
            await fetchComportamientos()
        }
        setDropdown(!dropdown)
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
            />
            {/* En un futuro agregar 2 div, uno para liga y otro para ranking */}
        </div>
    )
}