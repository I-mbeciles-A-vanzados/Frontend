const PrevisualizacionJugador = ({jugador}) => {

  const esTitular = jugador?.comportamiento_id != null;
  const color = esTitular ? "titular" : "suplente";

  const dorsal = jugador?.dorsal;
  const nombre = jugador?.nombre;

  return (
  <div className="jugador-lobby">
    {/* Redondito con numero de dorsal */}
    <div className={`jugador-redondito jugador-redondito--${color}`}>
      <span className="jugador-dorsal-lobby">{dorsal}</span>
    </div>
    {/* Nombre */}
    <span className="jugador-nombre-lobby" title={nombre}>
      {nombre}
    </span>
  </div>
  );
};

  export default PrevisualizacionJugador;