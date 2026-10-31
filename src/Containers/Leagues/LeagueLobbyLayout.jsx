// IMPORT CSSs
import "./../../Styles/LeagueLobby/LeagueLobby.css"
import "./../../Styles/LeagueLobby/ClubCard.css"
import "./../../Styles/LeagueLobby/ClubsLigaList.css"

// IMPORT COMPONENTES
import ClubsLigaList from "./Components/ClubsLigaList";

const LeagueLobbyLayout = ({
                            clubInfo,
                            comportamientos,
                            dropdownAbierto,
                            handlerDropdownComportamientos,
                            ligaClubes
                          }) => {

  return (
    <div className="fondo-lobby-liga">
      <div className="club">
        {/* avatar y logo*/}
          <>
            <img
            className="club-img"
            src={clubInfo.logo}
            />
            <h1 className="club-nombre">{clubInfo.nombre}</h1>
          </>
        {/*abrir comportamientos*/}
        <div className="dropdown-contenedor">
          <button
            className="btn-comportamientos"
            onClick={handlerDropdownComportamientos}
          >
            Comportamientos
          </button>  
          {/*lista de comportamientos abierta*/}
          {dropdownAbierto && (
            <ul className="dropdown-list">
              {comportamientos && (
                //mapeamos y mostramos los comportamientos
                comportamientos.map((item) => (
                  <li
                    key={item.comportamiento_id}
                    className="lista-item"
                  >
                    {item.nombre}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </div>
      <ClubsLigaList
        clubesLiga = {ligaClubes}
      />
    </div>
    );
};

export default LeagueLobbyLayout;