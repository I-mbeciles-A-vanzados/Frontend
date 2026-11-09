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
  cambioPendiente,
  isClubDerecha,
  isPruebaComp
}) {

  // comportamientosJugadores es un objeto que mapea el ID del jugador a su comportamiento seleccionado
  const [comportamientosJugadores, setComportamientosJugadores] = useState({});
  
  const handlerCambioComportamiento = async (jugador, comportamientoId) => {
    const jugadorId = jugador.id;
    const anterior = comportamientosJugadores[jugadorId];
    try {
      // El backend identifica al jugador por su selección en el partido, no por su id de jugador
      await onCambiarComportamiento?.(jugador.seleccion_partido_id, comportamientoId);
      setComportamientosJugadores((prev) => ({ ...prev, [jugadorId]: comportamientoId }));
    } catch (error) {
      console.error("Error al cambiar el comportamiento del jugador:", error);
      setComportamientosJugadores((prev) => ({ ...prev, [jugadorId]: anterior }));
    }
  };

  return (
    <div className={`panel-club ${isClubDerecha ? 'club-derecho' : 'club-izquierdo'}`}>
      <div className="encabezado-club">
        <div className={`outfit-font text-md ${isClubDerecha ? 'txt-yellow' : 'txt-red'}`}>
          <span>{nombreClub}</span>
        </div>
      </div>

      {/* TITULARES */}
      <div className="grotesk-font text-sm txt-pgreen">TITULARES</div>
      {jugadoresTitulares.map((jugador) => {
        const estaEsperandoSalida = cambioPendiente && (
            jugador.id === cambioPendiente.titularId || 
            jugador.seleccion_partido_id === cambioPendiente.titularId
          );

        return (
          <div key={jugador.id} className={`tarjeta-jugador ${estaEsperandoSalida ? 'esperando-salida' : ''}`}>
            {/* Fila del Jugador */}
            <div className="fila-jugador">
              <div className="info-jugador grotesk-font txt-white text-sm">
                <span className="numero-jugador outfit-font txt-pgreen">{jugador.dorsal}</span>
                <span>{jugador.nombre}</span>
              </div>

              {/* Botón pedir cambio y tag de cambio */}
              {currentClubId === clubId && !isPruebaComp && (
                <div className="acciones-cambio">
                  {estaEsperandoSalida && (
                    <span className="indicador-cambio indicador-salida grotesk-font">🔻</span>
                  )}
                  <button
                    type="button"
                    className="boton-cambio"
                    title={"Pedir cambio"}
                    onClick={() => onPedirCambio?.(jugador)}
                  >
                    ⇄
                  </button>
                </div>
              )}
            </div>

            {/* Selector de comportamientos */}
            {(currentClubId === clubId) && !isPruebaComp && (
              <select 
                className="selector-comportamiento outfit-font txt-white text-sm"
                value={comportamientosJugadores[jugador.id] ?? jugador.id_comportamiento ?? ""}
                onChange={(e) => handlerCambioComportamiento(jugador, Number(e.target.value))}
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
        );
      })}

      {/* SUPLENTES */}
      <div className="grotesk-font text-sm txt-pgreen" style={{ marginTop: 30 }}>SUPLENTES</div>
      {jugadoresSuplentes.map((jugador) => {
        const estaEsperandoEntrada = cambioPendiente && (
          jugador.id === cambioPendiente.suplenteId || 
          jugador.seleccion_partido_id === cambioPendiente.suplenteId
        );

        return (
          <div key={jugador.id} className={`tarjeta-jugador ${estaEsperandoEntrada ? 'esperando-entrada' : ''}`}>
            <div className="fila-jugador">
              <div className="info-jugador grotesk-font txt-white text-sm">
                <span className="numero-jugador outfit-font txt-pgreen">{jugador.dorsal}</span>
                <span>{jugador.nombre}</span>
              </div>
              {estaEsperandoEntrada && (
                <span className="indicador-cambio indicador-entrada grotesk-font">🔺</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}