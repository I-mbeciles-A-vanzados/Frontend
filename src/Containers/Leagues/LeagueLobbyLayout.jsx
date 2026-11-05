// IMPORT CSSs
import "./../../Styles/LeagueLobby/LeagueLobby.css"
import "./../../Styles/LeagueLobby/ClubCard.css"
import "./../../Styles/LeagueLobby/ClubsLigaList.css"

// IMPORT COMPONENTES
import ClubsLigaList from "./Components/ClubsLigaList";
import ModalConfirmacion from "./Components/ModalConfirmation.jsx"
import TarjetaClub from "./Components/ClubCard.jsx"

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
      <ClubsLigaList
        clubesLiga = {ligaClubes}
      />
    </div>
    );
};

export default LeagueLobbyLayout;