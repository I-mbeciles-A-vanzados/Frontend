{/* CLUB INFO */}
import '../../../Styles/FutGame.css';

export default function ClubInfo({nombreClub, clubId, currentClubId, jugadoresTitulares, jugadoresSuplentes, comportamientos, isClubDerecha}) {
const mockComportamientos = [
  { id: 1, nombre: "Presión Alta y Robe Rápido" },
  { id: 2, nombre: "Contraataque por Bandas" },
  { id: 3, nombre: "Posesión Defensiva (Tikitaka)" },
  { id: 4, nombre: "Bloque Bajo y Salida Larga" },
  { id: 5, nombre: "Sobrecarga Central" }
];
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
        </div>

        {/* Selector de comportamientos para el club correspondiente */}
        {currentClubId === clubId && (
          <select 
            className="sett-comp-select outfit-font txt-white text-sm"
            defaultValue={jugador.comportamientoId || ""}
          >
            <option value="" disabled>Seleccionar comportamiento</option>
            {mockComportamientos.map((comp) => (
              <option key={comp.id} value={comp.id}>
                {comp.nombre || comp.name}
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