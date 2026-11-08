const PrevisualizacionJugador = ({jugador}) => {
  console.log("Dentro de players preview", jugador);

  const esTitular = jugador?.comportamiento_id != null;
  const color = esTitular ? "titular" : "suplente";

  const dorsal = jugador?.dorsal;
  const nombre = jugador?.nombre;
  const pacss = jugador?.pacss;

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
      <div><span>Power:</span> {pacss.power}</div>
      <div><span>Agility:</span> {pacss.agility}</div>
      <div><span>Control:</span> {pacss.control}</div>
      <div><span>Speed:</span> {pacss.speed}</div>
      <div><span>Strength:</span> {pacss.strength}</div>
    </div>
  </div>
  );
};

  export default PrevisualizacionJugador;