{/* CLUB INFO */}
import '../../../Styles/FutGame.css';

export default function ClubInfo({name, titularplayers, supplayers, behaviors, isRightClub}) {
  return (
    <div className={`sett-club-info ${isRightClub ? 'sett-right-club' : 'sett-left-club'}`}>
      <div className="sett-clubinfo-header">
        <div className={`outfit-font text-md ${isRightClub ? 'txt-yellow' : 'txt-red'}`}>
          <span>{name}</span>
        </div>
      </div>
      {/* TITULARES */}
      <div className="grotesk-font text-sm txt-pgreen">TITULARES</div>
      {titularplayers.map((player) => (
        <div className="sett-player-box">
          {/* Fila del Jugador */}
          <div className="sett-player-row">
            <div className="sett-player-info grotestk-font txt-white text-sm">
              <span className="sett-player-num outfit-font txt-pgreen">{player.dorsal}</span>
              <span>{player.nombre}</span>
            </div>
          </div>
          {/* Selector de Comportamiento */}
          <select className="sett-comp-select outfit-font txt-white text-sm">
            {behaviors.map((comp) => (
              <option key={comp.id} value={comp.id}>{comp.name}</option>
            ))}
          </select>
        </div>
      ))}
    {/* SUPLENTES */}
    <div className="grotesk-font text-sm txt-pgreen" style={{marginTop: 30}}>SUPLENTES</div>
      {supplayers.map((player) => (
        <div className="sett-player-box">
          <div className="sett-player-row">
            <div className="sett-player-info grotestk-font txt-white text-sm">
              <span className="sett-player-num outfit-font txt-pgreen">{player.dorsal}</span>
              <span>{player.nombre}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}