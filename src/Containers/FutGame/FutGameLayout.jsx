import { useEffect, useState } from "react";

import Cancha from "./Components/Cancha";
import MatchBanner from "./Components/MatchBanner";
import ClubInfo from "./Components/ClubInfo";
import Pausa from "./Components/Pause.jsx";
import ModalFinPartido from "./Components/FinishedGame";
import ModalChangePlayers from "./Components/ModalChangePlayers";
import ModalChangeHalftime from "./Components/ModalChangeHalftime";

import '../../Styles/FutGame/ClubInfo.css';
import '../../Styles/FutGame/FinishedGame.css';
import '../../Styles/FutGame/FutGame.css';
import '../../Styles/FutGame/Header.css';
import '../../Styles/FutGame/ModalChangePlayers.css';
import '../../Styles/FutGame/ModalChangesHalftime.css';
import '../../Styles/FutGame/Pause.css';

export default function FutGameLayout({
  currentClubId,
  clubDer, clubIzq,
  golesPorClub = {},
  comportamientos,
  onCambiarComportamiento,
  handleConfirmarCambio,
  canvasJugadoresRef,
  datosFinPartido,
  onCerrarModalFP,
  timer = {},
  cambiosEntretiempo,
  clubPropio,
  clubRival,
  isPruebaComp
}) {

  const { tiempoFormateado = "00:00", estadoPartido } = timer;

  if (!clubDer || !clubIzq) {
    return (
      <div className="grotesk-font text-md" style={{ padding: '5rem', textAlign: 'center', color: '#b6e0a9' }}>
        <h2>Error al cargar los datos, vuelva a intentarlo por favor.</h2>
      </div>
    );
  }

  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null); // {id, seleccion_partido_id, dorsal, nombre}
  const [isOpenModalChangePlayers, setIsOpenModalChangePlayers] = useState(null);

  const [cambioPendiente, setCambioPendiente] = useState(null); // {titularId, suplenteId}

  useEffect(() => {
    setCambioPendiente(null);
  }, [clubIzq, clubDer]);

  const suplentesDelClub = clubIzq.jugadoresTitulares?.some(j => j.id === jugadorSeleccionado?.id)
    ? clubIzq.jugadoresSuplentes
    : clubDer.jugadoresSuplentes;

  return (
    <div className="sett-container body-font">
      {/* POPUP DE PAUSA (3 SEGUNDOS) */}
      <Pausa
        timer = {timer}
      />
      {/* HEADER */}
      <header className="sett-header">
        <a href="#" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <div className="sett-logo-icon">
            <span className="symbols" style={{ fontSize: '24px', fontWeight: 'bold' }}>
              sports_soccer
            </span>
          </div>
          <span className="sett-logo-text">
            FutBOT
          </span>
        </a>
      </header>

      {/* MATCH BANNER */}
        <MatchBanner
          clubDer = {clubDer}
          clubIzq = {clubIzq}
          golesPorClub = {golesPorClub}
          tiempoFormateado = {tiempoFormateado}
        />

      {/* MAIN GRID */}
      <main className="sett-main-grid">
        {/* IZQ CLUB INFO */}
        <ClubInfo
          nombreClub = {clubIzq.nombre}
          clubId = {clubIzq.id}
          currentClubId = {currentClubId}
          comportamientos = {comportamientos}
          jugadoresTitulares = {clubIzq.jugadoresTitulares}
          jugadoresSuplentes = {clubIzq.jugadoresSuplentes}
          onCambiarComportamiento = {onCambiarComportamiento}
          onPedirCambio = {(jugador) => {
                  setJugadorSeleccionado(jugador);
                  setIsOpenModalChangePlayers(true);
                }}
          cambioPendiente={cambioPendiente}
          isClubDerecha = {false}
          isPruebaComp = {isPruebaComp}
        />

        {/* CANCHA */}
        <Cancha
          canvasJugadoresRef = {canvasJugadoresRef}
        />
        {/* DER CLUB INFO */}
        <ClubInfo
          nombreClub = {clubDer.nombre}
          clubId = {clubDer.id}
          currentClubId = {currentClubId}
          comportamientos = {comportamientos}
          jugadoresTitulares = {clubDer.jugadoresTitulares}
          jugadoresSuplentes = {clubDer.jugadoresSuplentes}
          onCambiarComportamiento = {onCambiarComportamiento}
          onPedirCambio = {(jugador) => {
                            setJugadorSeleccionado(jugador);
                            setIsOpenModalChangePlayers(true);
                          }}
          cambioPendiente={cambioPendiente}
          isClubDerecha = {true}
        />
      </main>
      {/* FOOTER */}
      <footer className="sett-footer">
      </footer>

      <ModalChangePlayers
        isClubDer = {clubDer.jugadoresTitulares?.some(j => j.id === jugadorSeleccionado?.id)}
        isOpen = {isOpenModalChangePlayers}
        onClose = {() => { setIsOpenModalChangePlayers(false) }}
        jugadorTitular = {jugadorSeleccionado}
        jugadoresSuplentes = {suplentesDelClub}
        onConfirmarCambio={(titularSelId, suplenteSelId, titularId, suplenteId) => {
          setCambioPendiente({ titularId, suplenteId });
          handleConfirmarCambio(titularSelId, suplenteSelId);
        }}
      />

      <ModalChangeHalftime
        cambiosEntretiempo = {cambiosEntretiempo}
        clubPropio = {clubPropio}
        clubRival = {clubRival}
        clubDer = {clubDer}
      />

      <ModalFinPartido
        datosFinPartido = {datosFinPartido}
        onClose = { onCerrarModalFP }
      />
    </div>
  );
}