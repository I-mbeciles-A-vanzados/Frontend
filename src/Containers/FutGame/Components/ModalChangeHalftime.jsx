import { useEffect, useState } from "react";

// La pausa dura 8 s y el popup aparece 5 s antes de que termine, por 5 s.
const RETRASO_POPUP_MS = 3000;
const DURACION_POPUP_MS = 5000;

// Filtra los cambios de un club específico
const cambiosDeClub = (club, cambios) =>
  cambios.filter((cambio) => String(cambio.club_id) == String(club.id));

export default function ModalCambiosEntretiempo({
  cambiosEntretiempo,
  clubPropio,
  clubRival,
  clubDer,
  esParticipante,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Si no hay cambios de entretiempo, no hacemos nada
    if (!cambiosEntretiempo) return undefined;

    setVisible(false);

    // Mostramos el modal después de un retraso
    const inicio = setTimeout(() => setVisible(true), RETRASO_POPUP_MS);
    // Ocultamos el modal después de la duración del popup
    const fin = setTimeout(
      () => setVisible(false),
      RETRASO_POPUP_MS + DURACION_POPUP_MS
    );

    return () => {
      clearTimeout(inicio);
      clearTimeout(fin);
    };
  }, [cambiosEntretiempo]);

  // Si no es visible o no hay cambios de entretiempo, no renderizamos nada
  if (!visible || !cambiosEntretiempo || !clubPropio || !clubRival) return null;

  // Renderiza un panel de cambios para un club específico
  const renderPanel = (titulo, club) => {
    const cambios = cambiosDeClub(club, cambiosEntretiempo.cambios);
    // Si no hay cambios para este club, no renderizamos el panel
    const claseBadge = club == clubDer ? "club-yellow" : "club-red";

    return (
      <section className="cambios-panel">
        <h2 className="outfit-font text-lg txt-white">{titulo}</h2>

        {/* Si no hay cambios para este club, mostramos un mensaje */}
        {cambios.length === 0 && (
          <p className="grotesk-font txt-muted cambios-sin-cambios">Sin Cambios</p>
        )}

        {/* Renderizamos los cambios para este club */}
        {cambios.map((cambio, indice) => (
          <div key={indice} className="cambio-fila">
            <div className="cambio-jugador">

              {/* Muestra el dorsal del jugador que entra */}
              <span className="grotesk-font txt-muted text-xs">Entra</span>
              <div className={`sub-player-badge ${claseBadge}`}>
                {cambio.entra_dorsal ?? "-"}
              </div>
              <span className="sub-card-name outfit-font txt-white">
                {cambio.entra_nombre}
              </span>
            </div>

            <div className="cambio-jugador">
              {/* Muestra el dorsal del jugador que sale */}
              <span className="grotesk-font txt-muted text-xs">Sale</span>
              <div className={`sub-player-badge ${claseBadge}`}>
                {cambio.sale_dorsal ?? "-"}
              </div>
              <span className="sub-card-name outfit-font txt-white">
                {cambio.sale_nombre}
              </span>
            </div>
          </div>
        ))}
      </section>
    );
  };

  return (
    <div className="sub-modal-overlay" role="dialog" aria-modal="true" aria-label="Cambios de jugadores">
      <div className="cambios-entretiempo-container">
        {esParticipante
          ? renderPanel("Cambios Propios", clubPropio)
          : renderPanel(`Cambios de ${clubPropio.nombre}`, clubPropio)}
        {esParticipante
          ? renderPanel("Cambios del Rival", clubRival)
          : renderPanel(`Cambios de ${clubRival.nombre}`, clubRival)}
      </div>
    </div>
  );
}
