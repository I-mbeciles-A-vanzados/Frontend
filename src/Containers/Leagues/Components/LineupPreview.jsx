import { useLigaContext } from "../../../Context/createContext.jsx";
import PrevisualizacionJugador from "./PlayerPreview.jsx"

const PrevisualizacionAlineacion = () => {
  const { alineacion } = useLigaContext();

  // Al reingresar al lobby puede no haber alineación guardada (el valor por defecto es [])
  const titulares = alineacion?.titulares ?? [];
  const suplentes = alineacion?.suplentes ?? [];

  return (
    <div className="alineacion-lobby-contenedor">
      {/* Titulares */}
      <div className="jugadores-lobby-contenedor">
        <h2 className="jugadores-lobby-titulo">TITULARES:</h2>
        <div className="jugadores-lobby-grid">
          {titulares.map((jugador) => {
            const jugadorId = jugador.jugador_id;
            return <PrevisualizacionJugador key={jugadorId} jugador={jugador}/>
          })}
        </div>
      </div>

      {/* Suplentes */}
      <div className="jugadores-lobby-contenedor">
        <h2 className="jugadores-lobby-titulo">SUPLENTES:</h2>
        <div className="jugadores-lobby-grid">
          {suplentes.map((jugador) => {
            const jugadorId = jugador.jugador_id;
            return <PrevisualizacionJugador key={jugadorId} jugador={jugador}/>
          })}
        </div>
      </div>
    </div>
  );
}

export default PrevisualizacionAlineacion;