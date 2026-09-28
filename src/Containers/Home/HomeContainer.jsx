import { useEffect, useState } from "react";
import HttpService from "../../Services/HttpService";
import InfoClub from "./Components/InfoClub";
import "../../Styles/Home/Home.css";

export default function HomeContainer() {

    /*
        useState le avisa a React que hay datos nuevos y que tiene que volver a renderizar.
    */
    const [club, setClub] = useState(null)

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
            <InfoClub club={club} />
            {/* En un futuro agregar 2 div, uno para liga y otro para ranking */}
        </div>
    )
}