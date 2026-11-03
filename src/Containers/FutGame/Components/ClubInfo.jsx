import { useState } from "react";

export default function ClubInfo({
  nombreClub,
  clubId,
  currentClubId,
  jugadoresTitulares = [],
  jugadoresSuplentes = [],
  comportamientos = [],
  onCambiarComportamiento,
  onPedirCambio,
  isClubDerecha
}) {

  // comportamientosJugadores es un objeto que mapea el ID del jugador a su comportamiento seleccionado
  const [comportamientosJugadores, setComportamientosJugadores] = useState({});

  const handlerCambioComportamiento = async (jugadorId, comportamientoId) => {
    const anterior = comportamientosJugadores[jugadorId];
    try {
      await onCambiarComportamiento?.(jugadorId, comportamientoId);
      setComportamientosJugadores((prev) => ({ ...prev, [jugadorId]: comportamientoId }));
    } catch (error) {
      console.error("Error al cambiar el comportamiento del jugador:", error);
      setComportamientosJugadores((prev) => ({ ...prev, [jugadorId]: anterior }));
    }
  };

  return (
    <div className={`sett-club-info ${isClubDerecha ? 'sett-right-club' : 'sett-left-club'}`}>
      <div className="sett-clubinfo-header">
        <div className={`outfit-font text-md ${isClubDerecha ? 'txt-yellow' : 'txt-red'}`}>
          <span>{nombreClub}</span>
        </div>
      </div>
    {/* TITULARES */}
    <div className="grotesk-font text-sm txt-pgreen">TITULARES</div>
    {jugadoresTitulares.map((jugador) => (
      <div key={jugador.id} className="sett-player-box">
        {/* Fila del Jugador */}
        <div className="sett-player-row">
          <div className="sett-player-info grotesk-font txt-white text-sm">
            <span className="sett-player-num outfit-font txt-pgreen">{jugador.dorsal}</span>
            <span>{jugador.nombre}</span>
          </div>
            {/* Botón pedir cambio con icono de texto */}
            {currentClubId === clubId && (
              <button
                type="button"
                className="sett-sub-btn"
                title="Pedir cambio"
                onClick={() => onPedirCambio?.(jugador)}
              >
                ⇄
              </button>
            )}
        </div>

        {/* Selector de comportamientos para el club correspondiente */}
        {currentClubId === clubId && (
          <select 
            className="sett-comp-select outfit-font txt-white text-sm"
            /*
              El valor seleccionado es el comportamiento del jugador,
              si no hay ninguno seleccionado, se muestra el comportamiento por defecto del jugador

              ?? "" es el operador de fusión nula, que devuelve el valor de la izquierda si no es null o undefined,
              de lo contrario devuelve el valor de la derecha.

              Se agrego jugador.id_comportamiento ?? "" para que si el jugador no tiene un comportamiento asignado,
              el select muestre un valor vacío.
            */
            value={comportamientosJugadores[jugador.id] ?? jugador.id_comportamiento ?? ""}
            onChange={(e) => handlerCambioComportamiento(jugador.id, Number(e.target.value))}
          >
            <option value="" disabled>Seleccionar comportamiento</option>
            {comportamientos.map((comp) => (
              <option key={comp.comportamiento_id} value={comp.comportamiento_id}>
                {comp.nombre}
              </option>
            ))}
          </select>
        )}
      </div>
    ))}
    {/* SUPLENTES */}
    <div className="grotesk-font text-sm txt-pgreen" style={{ marginTop: 30 }}>SUPLENTES</div>
      {jugadoresSuplentes.map((jugador) => (
        <div key={jugador.id} className="sett-player-box">
          <div className="sett-player-row">
            <div className="sett-player-info grotesk-font txt-white text-sm">
              <span className="sett-player-num outfit-font txt-pgreen">{jugador.dorsal}</span>
              <span>{jugador.nombre}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}