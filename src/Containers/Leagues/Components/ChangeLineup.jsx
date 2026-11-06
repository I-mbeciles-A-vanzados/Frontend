import { useState, useCallback } from "react";
import PlayersSelect from "./../../Home/Components/PlayersSelect.jsx";
import HttpService from "../../../Services/HttpService.js";
import { useLigaContext, useUserContext } from "../../../Context/createContext.jsx";

const CambiarAlineacion = ({ isOpen, onClose }) => {
  const { ligaId, alineacion, setAlineacion, partidoEnCurso  } = useLigaContext();
  const { clubInfo, comportamientos, token, jugadores } = useUserContext();

  const [seleccionar, setSeleccionar] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: [],
        isFormValid: false,
    });

  const [mensajeError, setMensajeError] = useState("");
  const [guardando, setGuardando] = useState(false);

  if (!isOpen) return null;

  const jugadoresAlineacion = [
    ...(alineacion?.titulares),
    ...(alineacion?.suplentes)
  ].map((item) => {
    const jId = Number(item.id_jugador);

    const infoJugador = jugadores?.find((j) => Number(j.id) === jId);
    const jNombre = infoJugador?.nombre_jugador;
    const jDorsal = infoJugador?.dorsal;

    return {
      ...item,
      ...infoJugador,
      jugador_id: jId,
      nombre: jNombre,
      dorsal: jDorsal
    };
  });

  const clubId = clubInfo.id;
  const formCompleto = seleccionar.isFormValid;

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
      
    const nuevosTitulares = jugadoresAlineacion.filter((j) =>
      seleccionar.titularesIds.includes(j.jugador_id)
    );
    const nuevosSuplentes = jugadoresAlineacion.filter((j) =>
      seleccionar.suplentesIds.includes(j.jugador_id)
    );

    setAlineacion({
      ...alineacion,
      titulares: nuevosTitulares,
      suplentes: nuevosSuplentes,
      comportamientosSeleccionados: seleccionar.comportamientosSeleccionados
    });

      onClose();
    }
      catch (error) {
        const mensajeServidor =
          error.response?.data?.detail ||
          "Error al intentar cambiar alineación";

        console.error("Detalle de error:", mensajeServidor);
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
          jugadores={jugadoresAlineacion}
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