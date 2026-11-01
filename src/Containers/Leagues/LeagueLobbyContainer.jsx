import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';

import { useUserContext, useLigaContext, useLigaWSContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import LeagueLobbyLayout from "./LeagueLobbyLayout";

const LeagueLobbyContainer = () => {

    // Datos del usuario y del club activo.
    const {
        clubInfo,
        comportamientos,
    } = useUserContext();

    const { ligaId } = useParams();
    const { conectarLiga } = useLigaWSContext();
    const { ligaClubes, setLigaClubes } = useLigaContext();

    useEffect(() => {
        if (ligaId) {
            conectarLiga(ligaId);
        }
    }, [ligaId, conectarLiga]);

    // USEEFFECT DATOS INICIALES
    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const token = localStorage.getItem("token");
                const clubesLiga = await HttpService.obtenerClubesLiga(token, ligaId)

                setLigaClubes(clubesLiga.clubes_liga)

            } catch (e) {
                console.error("Error al cargar datos liga", e)
            }
        }
        cargarDatos()
    }, [])

    const [dropdownAbierto, setDropdownAbierto] = useState(false);

    // Abre o cierra la lista de comportamientos
    const handlerDropdownComportamientos = async () => {
        setDropdownAbierto(!dropdownAbierto)
    }

    return (
        <LeagueLobbyLayout
        clubInfo={clubInfo}
        comportamientos={comportamientos}
        dropdownAbierto={dropdownAbierto}
        handlerDropdownComportamientos={handlerDropdownComportamientos}
        ligaClubes={ligaClubes}
        /> 
    );
}

export default LeagueLobbyContainer;