import { useEffect, useState } from "react";

import ClubInfo from "./Components/ClubInfo";
import ModalFinPartido from "./Components/FinishedGame";
import ModalChangeHalftime from "./Components/ModalChangeHalftime";
import ModalChangePlayers from "./Components/ModalChangePlayers";
import Pausa from "./Components/Pause.jsx";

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
  canvasRef,
  datosFinPartido,
  onCerrarModalFP,
  timer = {},
  cambiosEntretiempo,
  clubPropio,
  clubRival,
  esParticipante,
  onVolver,
  volverAlLobby,
}) {

  const { tiempoFormateado = "00:00", estadoPartido } = timer;

  if (!clubDer || !clubIzq) {
    return (
      <div className="sett-container body-font" style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>
        <h2>Cargando datos del partido...</h2>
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
        {volverAlLobby && (
          <button
            type="button"
            className="sett-boton-volver"
            onClick={onVolver}
            title="Volver al lobby de la liga"
          >
            ⤺ Volver al lobby
          </button>
        )}
      </header>

      {/* MATCH BANNER */}
      <div className="sett-match">
        <div className="green-lines" style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }} />
        <div className="sett-match-wrapper">
          {/* TIMER */}
          <div className="contenedor-timer">
            <span className="timer">
              {tiempoFormateado}
            </span>
          </div>
          {/* RIGHT CLUB */}
          <div className="sett-team-box sett-team-left">
            <h1 className="outfit-font txt-red text-lg2">{clubIzq.nombre}</h1>
            <div className="sett-team-logo">
              {clubIzq.avatar ? (
                <img src={clubIzq.avatar} alt="logo" style={{ width: '100%', height: '100%', borderRadius: '12px', objectFit: 'cover' }} />
              ) : (
                <span className="symbols" style={{ fontSize: '42px' }}>
                  shield
                </span>
              )}
            </div>
          </div>

          {/* SCORE */}
          <div className="sett-score-box">
              <span className="anton-font text-xxl txt-white">{golesPorClub[String(clubIzq.id)] ?? 0}</span>
              <span className="anton-font text-md txt-green">VS</span>
              <span className="anton-font text-xxl txt-white">{golesPorClub[String(clubDer.id)] ?? 0}</span>
          </div>

          {/* LEFT CLUB */}
          <div className="sett-team-box sett-team-right">
            <div className="sett-team-logo">
              {clubDer.avatar ? (
                <img src={clubDer.avatar} alt="logo" style={{ width: '100%', height: '100%', borderRadius: '12px', objectFit: 'cover' }} />
              ) : (
                <span className="symbols" style={{ fontSize: '42px' }}>
                  military_tech
                </span>
              )}
            </div>
              <h2 className="outfit-font txt-yellow text-lg2">{clubDer.nombre}</h2>
            </div>
        </div>
      </div>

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
        />

        {/* CANCHA */}
        <div className="sett-pitch-wrapper">
          <div className="sett-pitch-bg"></div>
          <div className="green-lines" style={{ position: 'absolute', inset: '16px', opacity: 0.3, pointerEvents: 'none' }}></div>

          {/* MARCAS SVG */}
          <svg className="sett-pitch-svg" viewBox="0 0 800 550" preserveAspectRatio="none" fill="none">
            <rect x="2" y="2" width="796" height="546" rx="8" stroke="#00ff66" strokeWidth="2.5" strokeOpacity="0.65" />
            <line x1="400" y1="2" x2="400" y2="548" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <circle cx="400" cy="275" r="72" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <circle cx="400" cy="275" r="4" fill="#00ff66" />
            <rect x="2" y="135" width="130" height="280" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <rect x="668" y="135" width="130" height="280" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
          </svg>

          <canvas
            ref={canvasRef}
            width={800}
            height={550}
            aria-label="Animación del partido"
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              width: 'calc(100% - 32px)',
              height: 'calc(100% - 32px)',
              zIndex: 2,
              pointerEvents: 'none',
            }}
          />
        </div>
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
        onConfirmarCambio={async (titularSelId, suplenteSelId, titularId, suplenteId) => {
          setCambioPendiente({ titularId, suplenteId });
          const confirmado = await handleConfirmarCambio(titularSelId, suplenteSelId);

          // Si el cambio no se confirma, se limpia el cambio pendiente
          if (!confirmado) setCambioPendiente(null);
        }}
      />

      <ModalChangeHalftime
        cambiosEntretiempo = {cambiosEntretiempo}
        clubPropio = {clubPropio}
        clubRival = {clubRival}
        clubDer = {clubDer}
        esParticipante = {esParticipante}
      />

      <ModalFinPartido
        datosFinPartido = {datosFinPartido}
        onClose = { onCerrarModalFP }
      />
    </div>
  );
}