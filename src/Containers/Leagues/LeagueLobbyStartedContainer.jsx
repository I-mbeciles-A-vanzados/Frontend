import { useEffect, useState } from "react";

import { useLigaContext, useLigaWSContext, useUserContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import TarjetaClub from "./Components/ClubCard.jsx";
import Fixture from "./Components/Fixture";
import LeagueTable from "./Components/LeagueTable";
import PrevisualizacionAlineacion from "./Components/LineupPreview.jsx";

import "./../../Styles/LeagueLobby/ClubCard.css";
import "./../../Styles/LeagueLobby/LeagueLobby.css";
import "./../../Styles/LeagueLobby/LigaFinalizada.css";
import "./../../Styles/LeagueLobby/LineupPreview.css";

const LeagueLobbyStartedContainer = () => {

  const {
    ligaId,
    tablaPosiciones,
    estadoLiga,
    setEstadoLiga,
    campeon,
    setCampeon,
    setAlineacion,
    cargarAlineacionLiga,
    borrarAlineacionLiga,
  } = useLigaContext();
  const { clubInfo, comportamientos } = useUserContext();
  const { fixtureVersion } = useLigaWSContext();

  const [dropdownAbierto, setDropdownAbierto] = useState(false);
  const [fixture, setFixture] = useState(null);
  const [nombreLiga, setNombreLiga] = useState(null);

  const handlerDropdownComportamientos = async () => {
    setDropdownAbierto(!dropdownAbierto)
  }

  // Cierra la pestaña; si el navegador no la cierra (no fue abierta por script), vuelve al Home
  const handlerVolver = () => {
    setEstadoLiga(null);
    setCampeon(null);
    borrarAlineacionLiga(ligaId, clubInfo?.id);
    window.close();
  };

  // Al reingresar se recupera la alineación guardada de este club en esta liga
  useEffect(() => {
    if (!ligaId || !clubInfo?.id) return;

    const alineacionGuardada = cargarAlineacionLiga(ligaId, clubInfo.id);
    if (alineacionGuardada) {
      setAlineacion(alineacionGuardada);
    }
  }, [ligaId, clubInfo?.id, cargarAlineacionLiga, setAlineacion]);

  useEffect(() => {
    /*
      Función para recargar el fixture de la liga
      Se vuelve a llamar al endpoint cada vez que el contexto recibe un evento de inicio de fecha o fin de partido
      (fixtureVersion cambia), para mantener el fixture actualizado.
    */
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
  }, [ligaId, fixtureVersion]);

  useEffect(() => {
    const cargarNombreLiga = async () => {
      // El listado de ligas se pide por club, sin club no hay nada que consultar
      if (!clubInfo?.id) return;

      try {
        const token = localStorage.getItem("token");
        const ligas = await HttpService.obtenerLigas(clubInfo.id, token);
        const liga = ligas.find((l) => String(l.liga_id) === String(ligaId));

        setNombreLiga(liga?.nombre_liga ?? null);

        // Si la liga terminó mientras el usuario no estaba en el lobby, no recibió el evento: lo reconstruimos
        if (liga?.estado === "FINALIZADA" && liga.campeon_club_id != null) {
          const { clubes_liga } = await HttpService.obtenerClubesLiga(token, ligaId);
          const campeonClub = clubes_liga.find((c) => String(c.id) === String(liga.campeon_club_id));
          if (campeonClub) {
            setCampeon({ club_id: campeonClub.id, nombre: campeonClub.nombre, avatar: campeonClub.avatar });
            setEstadoLiga("FINALIZADA");
          }
        }
      } catch (e) {
        console.error("Error al cargar el nombre de la liga", e);
      }
    };

    cargarNombreLiga();
  }, [ligaId, clubInfo?.id]);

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

      {/* Pop up de liga finalizada */}
      {estadoLiga === "FINALIZADA" && campeon && (
        <div className="liga-finalizada-overlay">
          <div className="liga-finalizada-modal">
            <h2>Liga Finalizada</h2>

            {campeon.avatar && (
              <img src={campeon.avatar} alt={campeon.nombre} className="liga-finalizada-avatar" />
            )}

            <p>Campeón: {campeon.nombre}</p>

            <button type="button" className="liga-finalizada-boton" onClick={handlerVolver}>
              Volver
            </button>
          </div>
        </div>
      )}

      <div className="lado-derecho">
        <h1 className="liga-nombre">{nombreLiga ?? "Liga iniciada"}</h1>

        <div className="contenido-liga-iniciada">
          <LeagueTable
            tabla={tablaPosiciones}
          />

          <Fixture
            fixture={fixture}
            clubId={clubInfo?.id}
          />
        </div>
      </div>
    </div>
  );
};

export default LeagueLobbyStartedContainer;
