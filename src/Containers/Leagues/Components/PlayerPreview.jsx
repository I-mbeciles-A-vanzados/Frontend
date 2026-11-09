const PrevisualizacionJugador = ({jugador}) => {

  const esTitular = jugador?.comportamiento_id != null;
  const color = esTitular ? "titular" : "suplente";

  const dorsal = jugador?.dorsal;
  const nombre = jugador?.nombre;

  return (
  <div className="jugador-lobby">
    <div className="redondito-y-nombre">
      {/* Redondito con numero de dorsal */}
      <div className={`jugador-redondito jugador-redondito--${color}`}>
        <span className="jugador-dorsal-lobby">{dorsal}</span>
      </div>
      <span className="jugador-nombre-lobby" title={nombre}>
        {nombre}
      </span>
    </div>
    {/* Detalles */}
    <div className="jugador-pacss-lobby">
      <div><span>Power:</span> {jugador.power}</div>
      <div><span>Agility:</span> {jugador.agility}</div>
      <div><span>Control:</span> {jugador.control}</div>
      <div><span>Speed:</span> {jugador.speed}</div>
      <div><span>Strength:</span> {jugador.strength}</div>
    </div>
  </div>
  );
};

  export default PrevisualizacionJugador;