import { useState } from "react";
import PlayersSelect from "./../../Home/Components/PlayersSelect.jsx";
import HttpService from "../../../Services/HttpService.js";
import { useLigaContext, useUserContext } from "../../../Context/createContext.jsx";

const CambiarAlineacion = ({ isOpen, onClose }) => {
  const { ligaId, alineacion, setAlineacion, partidoEnCurso  } = useLigaContext();
  const { clubInfo, comportamientos, token, jugadores } = useUserContext();

  const [seleccionar, setSeleccionar] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: {},
        isFormValid: false,
  });

  const [mensajeError, setMensajeError] = useState("");
  const [guardando, setGuardando] = useState(false);

  if (!isOpen) return null;

  const clubId = clubInfo.id;
  const formCompleto = seleccionar.isFormValid;

  const jugadoresAlineacionActual = [
    ...(alineacion?.titulares),
    ...(alineacion?.suplentes)
  ];

  const handleConfirmar = async (e) => {
    e.preventDefault();

    if(!formCompleto || guardando) {
      return
    }

    setGuardando(true);
    setMensajeError("");

    const datos = {
      titulares: seleccionar.titularesIds.map((id) => ({
        id_jugador: Number(id),
        id_comportamiento: Number(seleccionar.comportamientosSeleccionados[id]?.comportamiento_id)
      })),
      suplentes: seleccionar.suplentesIds.map((id) => ({
        id_jugador: Number(id),
        id_comportamiento: null
      })),
    };

    try {
      await HttpService.cambiarAlineacion(
        ligaId, 
        clubId,
        datos, 
        token
      );
      
    const nuevosTitulares = seleccionar.titularesIds.map((id) => {
      const jId = Number(id);
      const infoJugador = jugadores?.find((j) => Number(j.jugador_id) === jId);
      console.log("InfoJugador en nuevo titular change lineup:", infoJugador);
      const cId = seleccionar.comportamientosSeleccionados[id]?.comportamiento_id;
      const infoComp = comportamientos?.find((c) => Number(c.comportamiento_id) === cId);

      return {
        jugador_id: jId,
        nombre: infoJugador?.nombre,
        dorsal: infoJugador?.dorsal,
        comportamiento_id: cId,
        comportamiento_nombre: infoComp?.nombre,
        pacss: infoJugador?.pacss
      };
    });
        
    const nuevosSuplentes = seleccionar.suplentesIds.map((id) => {
      const jId = Number(id);
      const infoJugador = jugadores?.find((j) => Number(j.jugador_id) === jId);
      console.log("InfoJugador en nuevo suplente change lineup:", infoJugador);

      return {
        jugador_id: jId,
        nombre: infoJugador?.nombre,
        dorsal: infoJugador?.dorsal,
        comportamiento_id: null,
        comportamiento_nombre: null,
        pacss: infoJugador?.pacss
      };
    });

    setAlineacion({
      titulares: nuevosTitulares,
      suplentes: nuevosSuplentes,
      comportamientosSeleccionados: seleccionar.comportamientosSeleccionados
    });

      onClose();
    }
      catch (error) {
        const detalleError = error.response?.data?.detail || error.message || "Error al intentar cambiar alineación";

        console.error("Detalle de error:", detalleError);
      } finally {
        setGuardando(false);
      }
  };

  const botonDeshabilitado = !seleccionar?.isFormValid || guardando || partidoEnCurso;

  return (
    <div className="modal-alineacion-overlay">
      <div className="modal-alineacion-contenedor">
        <div className="modal-alineacion-encabezado">
          <button className="boton-cerrar-modal" onClick={onClose}>&times;</button>
          <h3 className="modal-titulo">Cambiar Alineación</h3>
        </div>

        {mensajeError && <p className="error-mensaje">{mensajeError}</p>}

        <PlayersSelect
          key={isOpen ? "modal-open" : "modal-closed"}
          jugadores={jugadoresAlineacionActual}
          comportamientos={comportamientos}
          onSelectionChange={setSeleccionar}
        />

        <div className="modal-confirmar-abandonar">
          <button
            className="boton-confirmar-cambio"
            onClick={handleConfirmar}
            disabled={botonDeshabilitado}
          >
            {partidoEnCurso ? "Partido en curso" : "Cambiar"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CambiarAlineacion;