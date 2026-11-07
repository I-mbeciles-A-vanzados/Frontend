import { useEffect, useState } from "react";

import { useLigaContext, useLigaWSContext } from '../../Context/createContext';

import HttpService from "../../Services/HttpService";
import Fixture from "./Components/Fixture";
import LeagueTable from "./Components/LeagueTable";

import "./../../Styles/LeagueLobby/ClubCard.css";
import "./../../Styles/LeagueLobby/ClubsLigaList.css";
import "./../../Styles/LeagueLobby/LeagueLobby.css";
import "./../../Styles/LeagueLobby/LigaFinalizada.css";

const LeagueLobbyStartedContainer = () => {

  const {
    ligaId,
    tablaPosiciones,
    setTablaPosiciones,
    estadoLiga,
    campeonNombre,
    setCampeonNombre,
    campeonAvatar,
    setCampeonAvatar,
    setLigaClubes,
    setFechaActual,
    setEstadoLiga,
    setCampeonClubId,
  } = useLigaContext();
  const { socket } = useLigaWSContext();
  const [fixture, setFixture] = useState(null);
  const [nombreLiga, setNombreLiga] = useState(null);

  useEffect(() => {
    /*
      Función para recargar el fixture de la liga
      Llamamos al endpoint cada vez que se recibe un evento de inicio de fecha o fin de partido,
      para mantener el fixture actualizado, se hizo de esta forma para no hacer una busqueda de los
      partidos en el fixture y actualizar solo los que cambiaron.
    */
    const recargarFixture = async () => {
      try {
        const token = localStorage.getItem("token");
        const fixtureLiga = await HttpService.obtenerFixture(ligaId, token);

        setFixture(fixtureLiga);
      } catch (e) {
        console.error("Error al recargar el fixture de la liga", e);
      }
    };

    const handleInicioFecha = (data) => {
      setFechaActual(data.numero_fecha);
      recargarFixture();
    };

    const handleFinPartido = (data) => {
      setTablaPosiciones(data.clasificacion);
      recargarFixture();
    };

    const handleLigaFinalizada = (data) => {
      setEstadoLiga(data.estado);
      setCampeonClubId(data.campeon_club_id);
      setCampeonNombre(data.campeon.nombre);
      setCampeonAvatar(data.campeon.avatar);
      setTablaPosiciones(data.clasificacion);
    };

    socket.on("inicio_fecha", handleInicioFecha);
    socket.on("fin_partido", handleFinPartido);
    socket.on("liga_finalizada", handleLigaFinalizada);

    return () => {
      socket.off("inicio_fecha", handleInicioFecha);
      socket.off("fin_partido", handleFinPartido);
      socket.off("liga_finalizada", handleLigaFinalizada);
    };
  }, [socket, ligaId, setFixture, setTablaPosiciones, setFechaActual, setEstadoLiga, setCampeonClubId, setCampeonNombre, setCampeonAvatar]);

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
        const token = localStorage.getItem("token");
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
      <div className="lado-izquierdo"></div>

      {/* Pop up de liga finalizada */}
      {estadoLiga === "FINALIZADA" && (
        <div className="liga-finalizada-overlay">
          <div className="liga-finalizada-modal">
            <h2>Liga Finalizada</h2>

            {campeonAvatar && (
              <img src={campeonAvatar} alt={campeonNombre} className="liga-finalizada-avatar" />
            )}

            <p>Campeón: {campeonNombre}</p>

            <button type="button" className="liga-finalizada-boton" onClick={() => { window.close() }}>
              Volver
            </button>
          </div>
        </div>
      )}

      <div className="lado-derecho">
        <h1 className="club-nombre">{nombreLiga ?? "Liga iniciada"}</h1>

        <div className="contenido-liga-iniciada">
          <LeagueTable
            tabla={tablaPosiciones}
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
