import "../../../Styles/Home/LeaguesList.css"
/*
    Componente que renderiza la lista de ligas existentes.
*/
export default function LeaguesList({
  ligas,
  ligaSeleccionadaId,
  onUnirseClick
}) {

  if (!ligas || ligas.length === 0) {
    return <p className="grotesk-font txt-white text-sm">No hay ligas disponibles.</p>;
  }

  return (
    <div className="sett-liga-list-container">
      <h2 className="grotesk-font text-sm txt-pgreen title-list">UNIRSE A UNA LIGA</h2>

      <div className="sett-liga-list">
        {ligas.map((liga) => {
          const isSelected = ligaSeleccionadaId === liga.liga_id;

          return (
            <div
              key={liga.liga_id}
              className={`sett-liga-card ${isSelected ? "selected" : ""}`}
            >

              <div className="ligas">
                <span className="outfit-font txt-white">
                  {liga.nombre}
                </span>
              </div>

              {isSelected && <div className="sett-selected-indicator" />}

              {!isSelected && (
                <div className="sett-liga-invite">
                  <button
                    type="button"
                    className="btn-invite"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onUnirseClick) onInviteClick(liga);
                    }}
                  >
                    Unirse
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}