import { useEffect, useState } from "react";

import { useLigaContext, useUserContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import ClubsLigaList from "./Components/ClubsLigaList";
import TarjetaClub from "./Components/ClubCard.jsx";
import Fixture from "./Components/Fixture";
import PrevisualizacionAlineacion from "./Components/LineupPreview.jsx"

import "./../../Styles/LeagueLobby/ClubCard.css";
import "./../../Styles/LeagueLobby/ClubsLigaList.css";
import "./../../Styles/LeagueLobby/LeagueLobby.css";
import "./../../Styles/LeagueLobby/LineupPreview.css";

const LeagueLobbyStartedContainer = () => {

  const { ligaId, ligaClubes, setLigaClubes } = useLigaContext();
  const { clubInfo, comportamientos, token } = useUserContext();

  const [dropdownAbierto, setDropdownAbierto] = useState(false);
  const [fixture, setFixture] = useState(null);
  const [nombreLiga, setNombreLiga] = useState(null);
  
  const handlerDropdownComportamientos = async () => {
    setDropdownAbierto(!dropdownAbierto)
  }

  useEffect(() => {
    const cargarNombreLiga = async () => {
      try {
        const token = localStorage.getItem("token");
        const ligas = await HttpService.obtenerLigas(token);
        const liga = ligas.find((l) => String(l.liga_id) === String(ligaId));

        setNombreLiga(liga?.nombre_liga ?? null);
      } catch (e) {
        console.error("Error al cargar el nombre de la liga", e);
      }
    };

    cargarNombreLiga();
  }, [ligaId]);

  useEffect(() => {
    const cargarFixture = async () => {
      try {
        const token = localStorage.getItem("token");
        const fixtureLiga = await HttpService.obtenerFixture(ligaId, token);

        setFixture(fixtureLiga);
      } catch (e) {
        console.error("Error al cargar el fixture de la liga", e);
      }
    };

    cargarFixture();
  }, [ligaId]);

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
        <TarjetaClub
          clubInfo = {clubInfo}
          comportamientos = {comportamientos}
          dropdownAbierto = {dropdownAbierto}
          handlerDropdownComportamientos = {handlerDropdownComportamientos}
        />

        <PrevisualizacionAlineacion/>

      </div>
      <div className="lado-derecho">
        <h1 className="liga-nombre">{nombreLiga ?? "Liga iniciada"}</h1>

        <div className="contenido-liga-iniciada">
          <ClubsLigaList
            clubesLiga={ligaClubes}
            isLigaIniciada = {true}
          />

          <Fixture
            fixture={fixture}
          />
        </div>
      </div>
    </div>
  );
};

export default LeagueLobbyStartedContainer;
