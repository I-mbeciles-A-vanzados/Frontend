import { useEffect, useState } from "react";

import { useLigaContext, useUserContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import ClubsLigaList from "./Components/ClubsLigaList";
import TarjetaClub from "./Components/ClubCard.jsx";

import "./../../Styles/LeagueLobby/ClubCard.css";
import "./../../Styles/LeagueLobby/ClubsLigaList.css";
import "./../../Styles/LeagueLobby/LeagueLobby.css";

const LeagueLobbyStartedContainer = () => {

  const { ligaId, ligaClubes, setLigaClubes } = useLigaContext();
  const { clubInfo, comportamientos, token } = useUserContext();

  const [dropdownAbierto, setDropdownAbierto] = useState(false);

  const handlerDropdownComportamientos = async () => {
    setDropdownAbierto(!dropdownAbierto)
  }

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const clubesLiga = await HttpService.obtenerClubesLiga(token, ligaId);

        setLigaClubes(clubesLiga.clubes_liga);
      } catch (e) {
        console.error("Error al cargar datos de la liga iniciada", e);
      }
    };

    cargarDatos();
  }, [ligaId]);

  return (
    <div className="fondo-lobby-liga">
      <div className="lado-izquierdo">
        <h1 className="club-nombre">Liga iniciada</h1>
        <TarjetaClub
          clubInfo = {clubInfo}
          comportamientos = {comportamientos}
          dropdownAbierto = {dropdownAbierto}
          handlerDropdownComportamientos = {handlerDropdownComportamientos}
        />
      </div>

      <ClubsLigaList
        clubesLiga={ligaClubes}
      />
    </div>
  );
};

export default LeagueLobbyStartedContainer;
