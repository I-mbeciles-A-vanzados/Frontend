import "./../../Styles/LeagueLobby/LeagueLobby.css"

const LeagueLobbyLayout = ({
                            clubInfo,
                            comportamientos,
                            jugadores,
                            dropdownAbierto,
                            handlerDropdownComportamientos,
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
      </div>
    );
};

export default LeagueLobbyLayout;