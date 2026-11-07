import { useState } from "react";
import CambiarAlineacion from "./ChangeLineup.jsx"

const TarjetaClub = ({
                  clubInfo,
                  comportamientos,
                  dropdownAbierto,
                  handlerDropdownComportamientos
                  }) => {
  
  const [modalAlineacionAbierto, setModalAlineacionAbierto] = useState(false);
  const handleAbrirModalAlineacion = () => setModalAlineacionAbierto(true);
  const handleCerrarModalAlineacion = () => setModalAlineacionAbierto(false);

  return (
    <div className="club">
      {/* avatar y logo*/}
      <>
        <img
        className="club-img"
        src={clubInfo.logo}
        />
        <h1 className="club-nombre">{clubInfo.nombre}</h1>
      </>
      {/* abrir comportamientos */}
      <div className="dropdown-contenedor">
        <button
          className="boton-en-tarjeta-club"
          onClick={handlerDropdownComportamientos}
        >
          Comportamientos
        </button>  
        {/* lista de comportamientos abierta */}
        {dropdownAbierto && (
          <ul className="dropdown-list">
            {comportamientos && (
              // mapeamos y mostramos los comportamientos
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
      <div className="cambiar-alineacion">
        <button
          type="button"
          className="boton-en-tarjeta-club"
          onClick={handleAbrirModalAlineacion}
        >
          Cambiar Alineación
        </button>  
      </div>

      {/* Modal renderizado pasando el estado y la función para cerrarlo */}
      <CambiarAlineacion
        isOpen={modalAlineacionAbierto}
        onClose={handleCerrarModalAlineacion}
      />
    </div>
  )
}

export default TarjetaClub;