import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { useLigaContext, useLigaWSContext, useUserContext } from '../../Context/createContext';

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

  const {
    esCreador,
    minEquipos,
    minEquiposLigaId,
  } = useLigaContext();

  const { ligaIdParams } = useParams();
  const { conectarLiga } = useLigaWSContext();
  const { ligaClubes, setLigaClubes, ligaId, borrarAlineacionLiga } = useLigaContext();

  const [nombreLiga, setNombreLiga] = useState("");

  useEffect(() => {
    if (ligaIdParams) {
      conectarLiga(ligaIdParams);
    }
  }, [ligaIdParams, conectarLiga]);

  const minEquiposValido =
    minEquipos != null && String(minEquiposLigaId) == String(ligaIdParams);

  const puedeIniciar = minEquiposValido && ligaClubes.length >= minEquipos;

  // useEffect para cargar los datos de la liga al montar el componente
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const token = localStorage.getItem("token");
        const clubesLiga = await HttpService.obtenerClubesLiga(token, ligaIdParams)

        setLigaClubes(clubesLiga.clubes_liga)
      } catch (e) {
        console.error("Error al cargar datos liga", e)
      }
    }

    cargarDatos()
  }, [])

  useEffect(() => {
    const cargarNombreLiga = async () => {
      // El listado de ligas se pide por club, sin club no hay nada que consultar
      if (!clubInfo?.id) return;

      try {
        const token = localStorage.getItem("token");
        const ligas = await HttpService.obtenerLigas(clubInfo.id, token);
        const liga = ligas.find((l) => String(l.liga_id) === String(ligaId));

        setNombreLiga(liga?.nombre_liga ?? null);
      } catch (e) {
        console.error("Error al cargar el nombre de la liga", e);
      }
    };

    cargarNombreLiga();
  }, [ligaId, clubInfo?.id]);

  console.log("nombre de la liga en lobby:", nombreLiga);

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

      await HttpService.abandonarLiga(ligaIdParams, clubId, token);
      borrarAlineacionLiga(ligaIdParams, clubId);

      setModalAbandonarAbierto(false);
      window.close();
    } catch (error) {
      const mensajeServidor =
        error.response?.data?.detail ||
        "Error al intentar abandonar la liga";

      console.error("Detalle de error:", mensajeServidor);
    }
  };

  // Función para iniciar la liga
  const handleIniciarLiga = async () => {
    try{
      await HttpService.iniciarLiga(ligaIdParams, token)
    } catch (error) {
      console.error("Error al intentar iniciar la liga:", error);
    }
  }

  const handleCancelarLiga = async () => {
    try{
      const res = await HttpService.cancelarLiga(ligaId, token)

    } catch (error) {
      const mensajeError = error.response?.data?.detail || "Error al intentar cancelar la liga:"
      console.error("Detalle de error:", mensajeError);
    }
  }

  return (
    <LeagueLobbyLayout
      nombreLiga={nombreLiga}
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
      iniciarLigaClick={handleIniciarLiga}
      puedeIniciar={puedeIniciar}
      cancelarLigaClick={handleCancelarLiga}
    />
  );
}

export default LeagueLobbyContainer;