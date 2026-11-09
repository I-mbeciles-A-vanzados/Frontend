import "./../../Styles/LeagueLobby/ClubCard.css";
import "./../../Styles/LeagueLobby/ClubsLigaList.css";
import "./../../Styles/LeagueLobby/LeagueLobby.css";
import "./../../Styles/LeagueLobby/LineupPreview.css";

import ClubsLigaList from "./Components/ClubsLigaList";
import ModalConfirmacion from "./Components/ModalConfirmation.jsx"
import TarjetaClub from "./Components/ClubCard.jsx"
import PrevisualizacionAlineacion from "./Components/LineupPreview.jsx"

const LeagueLobbyLayout = ({
  clubInfo,
  comportamientos,
  dropdownAbierto,
  handlerDropdownComportamientos,
  ligaClubes,
  abandonarLigaClick,
  modalAbandonarAbierto,
  cerrarModalAbandonar,
  confirmarAbandonar,
  esCreador,
  iniciarLigaClick,
  puedeIniciar,
  cancelarLigaClick,
  nombreLiga
}) => {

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

        {/* no muestra el boton al creador */}
        {!esCreador && (
          <button
              type="button"
              className="boton-abandonar-liga"
              onClick={abandonarLigaClick}
          >
            Abandonar
          </button>
        )}

        <ModalConfirmacion
          isOpen={modalAbandonarAbierto}
          onClose={cerrarModalAbandonar}
          onConfirm={confirmarAbandonar}
          titulo="Abandonar Liga"
          mensaje="¿Estás seguro que quieres abandonar la liga?"
          textoBotonConfirmar="Abandonar"
          textoBotonCancelar="Cancelar"
        />
      </div>
      <div className="lado-derecho">
        <h1 className="liga-nombre">{nombreLiga}</h1>
        <ClubsLigaList
          clubesLiga = {ligaClubes}
          isLigaIniciada = {false}
        />
        <div className="botones-creador-lobby">
          {/* Botón para iniciar la liga */}
          {esCreador && (
            <button
              type="button"
              className="boton-iniciar-liga"
              onClick={iniciarLigaClick}
              disabled={!puedeIniciar}
            >
              Iniciar Liga
            </button>
          )}
          {/* Botón para cancelar la liga */}
          {esCreador && (
            <button
              type="button"
              className="boton-cancelar-liga"
              onClick={cancelarLigaClick}
            >
              Cancelar Liga
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeagueLobbyLayout;