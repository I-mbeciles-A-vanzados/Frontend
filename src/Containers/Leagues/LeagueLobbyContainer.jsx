import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';

import { useUserContext, useLigaContext, useLigaWSContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import LeagueLobbyLayout from "./LeagueLobbyLayout";

import "./../../Styles/LeagueLobby/ClubCard.css"
import "./../../Styles/LeagueLobby/ClubsLigaList.css"
import "./../../Styles/LeagueLobby/LeagueLobby.css"

const LeagueLobbyContainer = () => {

    // Datos del usuario y del club activo.
    const {
        token,
        clubInfo,
        comportamientos,
    } = useUserContext();

  const { esCreador } = useLigaContext();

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
  const [modalAbandonarAbierto, setModalAbandonarAbierto] = useState(false);
  const handleAbrirModal = () => setModalAbandonarAbierto(true);
  const handleCerrarModal = () => setModalAbandonarAbierto(false);

    // Abre o cierra la lista de comportamientos
    const handlerDropdownComportamientos = async () => {
        setDropdownAbierto(!dropdownAbierto)
    }

  const handleConfirmarAbandonar = async () => {

    try {
      const clubId = clubInfo?.id

      await HttpService.abandonarLiga(ligaId, clubId, token);

      setModalAbandonarAbierto(false);
      window.close();

    } catch (error) {
        const mensajeServidor =
          error.response?.data?.detail ||
          "Error al intentar abandonar la liga";

        console.error("Detalle de error:", mensajeServidor);
      }
  };

    return (
        <LeagueLobbyLayout
        clubInfo={clubInfo}
        comportamientos={comportamientos}
        dropdownAbierto={dropdownAbierto}
        handlerDropdownComportamientos={handlerDropdownComportamientos}
        ligaClubes={ligaClubes}
        abandonarLigaClick={handleAbrirModal}
        modalAbandonarAbierto={modalAbandonarAbierto}
        cerrarModalAbandonar={handleCerrarModal}
        confirmarAbandonar={handleConfirmarAbandonar}
        esCreador={esCreador}
      /> 
    );
}

export default LeagueLobbyContainer;