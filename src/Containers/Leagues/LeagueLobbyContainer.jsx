import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useLigaWSContext, useUserContext, useLigaContext } from '../../Context/createContext';
import LeagueLobbyLayout from "./LeagueLobbyLayout";
import HttpService from "../../Services/HttpService";

const LeagueLobbyContainer = () => {

  // Datos del usuario y del club activo.
  const {
    clubInfo,
    comportamientos,
  } = useUserContext();

  const { esCreador } = useLigaContext();

  const { ligaId } = useParams();
  const { conectarLiga } = useLigaWSContext();

  useEffect(() => {
    if (ligaId) {
      conectarLiga(ligaId);
    }
  }, [ligaId, conectarLiga]);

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
      const token = localStorage.getItem("token");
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
      abandonarLigaClick={handleAbrirModal}
      modalAbandonarAbierto={modalAbandonarAbierto}
      cerrarModalAbandonar={handleCerrarModal}
      confirmarAbandonar={handleConfirmarAbandonar}
      esCreador={esCreador}
    /> 
  );
}

export default LeagueLobbyContainer;