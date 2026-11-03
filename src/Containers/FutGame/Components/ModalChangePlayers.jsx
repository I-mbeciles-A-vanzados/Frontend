import { useState } from "react";

export default function ModalPedirCambio({
  isClubDer,
  isOpen,
  onClose,
  jugadorTitular,
  jugadoresSuplentes = [],
  onConfirmarCambio,
}) {
  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null);

  if (!isOpen) return null;

  const clubColorClass = isClubDer ? 'club-yellow' : 'club-red';

  return (
    <div className="sub-modal-overlay" >
      <div className="sub-modal-container">
        {/* Encabezado */}
        <div className="sub-modal-header">
          <h2 className="outfit-font text-lg txt-white sub-modal-title">
            Pedir cambio
          </h2>
          <button 
                type="button"
                className="sub-modal-close" 
                onClick={() => {
                setJugadorSeleccionado(null);
                onClose();
            }}
          >
            ✕
          </button>
        </div>

        {/* Jugador que sale */}
        {jugadorTitular && (
          <div className="sub-modal-sale-container">
            <span className="grotesk-font text-xs txt-muted">
                Seleccionar cambio para:
            </span>
            <div className="sub-modal-sale-player">
              <div className={`sub-player-badge ${clubColorClass}`}>
                {jugadorTitular.dorsal}
              </div>
              <span className="sub-card-name outfit-font txt-white">
                {jugadorTitular.nombre}
              </span>
            </div>
          </div>
        )}

        {/* Cartas de suplentes */}
        <div className="sub-cards-row">
          {jugadoresSuplentes.map((suplente) => {
            const esSeleccionado = jugadorSeleccionado?.id === suplente.id;

            return (
              <div
                key={suplente.id}
                className={`sub-card ${esSeleccionado ? "sub-card-selected" : ""}`}
                onClick={() => setJugadorSeleccionado(suplente)}
              >
                {/* Círculo con el dorsal y color del club */}
                <div className={`sub-player-badge ${clubColorClass}`}>
                  {suplente.dorsal}
                </div>

                {/* Nombre del jugador debajo */}
                <span className="sub-card-name outfit-font txt-white">
                  {suplente.nombre}
                </span>
              </div>
            );
          })}
        </div>

        {/* Botón de Confirmación */}
        <div className="sub-modal-footer">
          <button
            type="button"
            className="sub-modal-confirm-btn outfit-font"
            disabled={!jugadorSeleccionado}
            onClick={() => {
                onConfirmarCambio(
                  jugadorTitular?.seleccion_partido_id,
                  jugadorSeleccionado?.seleccion_partido_id,
                  jugadorTitular?.id,
                  jugadorSeleccionado?.id
                );
                setJugadorSeleccionado(null);
                onClose();
            }}
          >
            Confirmar cambio
          </button>
        </div>
      </div>
    </div>
  );
}