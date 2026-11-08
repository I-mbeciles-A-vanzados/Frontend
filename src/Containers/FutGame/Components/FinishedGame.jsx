import { useNavigate } from "react-router-dom";
import { useFutGameContext } from "../../../Context/createContext";

export default function ModalFinPartido({ datosFinPartido, onClose }) {
  if (!datosFinPartido) {
    return null;
  }

  return <ContenidoFinPartido datosFinPartido={datosFinPartido} onClose={onClose} />;
}

// Componente que muestra el modal con la información del partido finalizado
function ContenidoFinPartido({ datosFinPartido, onClose }) {
  const navigate = useNavigate();
  const { partidoId } = useFutGameContext();

  // Verificamos si el partido es parte de una liga y si el club actual es participante
  const partidoLiga = JSON.parse(sessionStorage.getItem("partidoLiga") || "null");
  const esPartidoLiga = partidoLiga && String(partidoLiga.partidoId) === String(partidoId);

  // Función para manejar el botón de volver al lobby de la liga o al Home
  const handleVolver = () => {
    onClose();
    if (esPartidoLiga) {
      sessionStorage.setItem("ligaId", String(partidoLiga.ligaId));
      navigate("/lobby/liga");
    } else {
      navigate("/home");
    }
  };

  const { resultado, goles_club_izq, goles_club_der, ganador } = datosFinPartido;

  // Determina el mensaje y color principal según el resultado
  const obtenerInfoResultado = () => {
    switch (resultado) {
      case "empate":
        return { titulo: "¡EMPATE!", clase: "resultado-empate" };
      case "victoria":
        return { titulo: "GANADOR:", clase: "resultado-victoria" };
      default:
        return { titulo: "", clase: "" };
    }
  };

const infoResultado = obtenerInfoResultado();

  return (
    <div className="modal-overlay">
      <div className="modal-fin-partido-container">
        {/* Encabezado con estado del partido */}
        <h2 className={`grotesk-font title-modal ${infoResultado.clase}`}>
          {infoResultado.titulo}
        </h2>

        {/* Ganador con Coronita */}
        {ganador && (
          <div className="ganador-section">
            <span className="text-md">
              👑
            </span>
            <span className="outfit-font nombre-ganador">{ganador}</span>
          </div>
        )}

        {/* Marcador del Partido */}
        <div className="marcador-container">
          <div className="equipo-score">
            <span className="outfit-font score-num">{goles_club_izq}</span>
          </div>

          <span className="outfit-font separador-score">-</span>

          <div className="equipo-score">
            <span className="outfit-font score-num">{goles_club_der}</span>
          </div>
        </div>

        {/* Botón para volver al lobby de la liga o al Home */}
        <div className="modal-actions">
          <button
            type="button"
            className="btn-volver-home"
            onClick={handleVolver}
            title={esPartidoLiga ? "Volver al lobby de la liga" : "Volver al inicio"}
          >
            <span className="outfit-font btn-text">
              {esPartidoLiga ? " ⤺ Volver al lobby de la liga" : " ⤺ Volver a Home"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}