import { useState, useCallback } from "react";
import PlayersSelect from "./../../Home/Components/PlayersSelect.jsx";
import HttpService from "../../../Services/HttpService.js";
import { useLigaContext, useUserContext } from "../../../Context/createContext.jsx";

const CambiarAlineacion = ({ isOpen, onClose }) => {
  const { ligaId, alineacion, setAlineacion } = useLigaContext();
  const { clubInfo, comportamientos, token } = useUserContext();

  const [seleccionar, setSeleccionar] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: [],
        isFormValid: false,
    });

  const [mensajeError, setMensajeError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const hangleCambiarSeleccion = useCallback((datos) => {
    setSeleccionar(datos);
  }, []);

  if (!isOpen) return null;

  const jugadoresAlineacion = [
    ...(alineacion?.titulares || []),
    ...(alineacion?.suplentes || [])
  ].map((item) => {
    // Extraemos el id real de la propiedad id_jugador que guardaste al unirte/crear la liga
    const idReal = Number(item.id_jugador ?? item.jugador_id ?? item.id);

    return {
      ...item,
      id: idReal,
      jugador_id: idReal, // Le entregamos la clave exacta que exige PlayersSelect.jsx
      nombre: item.nombre || item.nombre_jugador || `Jugador #${idReal}`,
      dorsal: item.dorsal || "-"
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
      catch (err) {
        const mensaje = err.response?.data?.detail || "Error al guardar la nueva alineación";
        let msg = "Error al guardar la nueva alineación";

        if (typeof mensaje === "string") {
          msg = mensaje;
        } else if (Array.isArray(mensaje) && mensaje.length > 0) {
          msg = mensaje[0]?.msg || JSON.stringify(mensaje);
        } else if (err.message) {
          msg = err.message;
        }

        setMensajeError(String(msg));
      } finally {
        setGuardando(false);
      }
  };

  return (
    <div className="modal-alineacion-overlay">
      <div className="modal-alineacion-contenedor">
        <div className="modal-alineacion-encabezado">
          <h3>Cambiar Alineación</h3>
          <button className="boton-cerrar-modal" onClick={onClose}>&times;</button>
        </div>

        {mensajeError && <p className="error-mensaje">{mensajeError}</p>}

        <PlayersSelect
          key={isOpen ? "modal-open" : "modal-closed"}
          jugadores={jugadoresAlineacion}
          comportamientos={comportamientos}
          onSelectionChange={setSeleccionar}
        />

        <div className="modal-acciones">
          <button className="boton-cancelar" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="boton-confirmar-cambio"
            onClick={handleConfirmar}
            disabled={!seleccionar?.isFormValid}
          >
            Cambiar
          </button>
        </div>
      </div>
    </div>
  );
}

export default CambiarAlineacion;