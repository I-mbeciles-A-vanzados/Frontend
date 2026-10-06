import "../../../Styles/Home/ListaClubes.css"
/*
    Componente que renderiza la lista de clubes disponibles para seleccionar.
    Props:
    - clubes: Array de objetos [{ id, nombre, logo }, ...]
    - clubSeleccionadoId: ID del club actualmente activo/seleccionado (opcional)
    - onSelectClub: Función callback que devuelve el club o id seleccionado
*/
export default function ListaClubes({
  clubes,
  clubSeleccionadoId,
  onSelectClub,
  cantidadJugadores,
  onInviteClick
}) {

  if (!clubes || clubes.length === 0) {
    return <p className="grotesk-font txt-white text-sm">No hay clubes disponibles.</p>;
  }

  return (
    <div className="sett-club-list-container">
      <h2 className="grotesk-font text-sm txt-pgreen title-list">INVITAR AMISTOSO</h2>

      <div className="sett-club-list">
        {clubes.map((club) => {
          const isSelected = clubSeleccionadoId === club.club_id;

          return (
            <div
              key={club.club_id}
              type="button"
              className={`sett-club-card ${isSelected ? "selected" : ""}`}
              onClick={() => onSelectClub && onSelectClub(club)}
            >
              <div className="sett-club-logo-wrapper">
                <img src={club.avatar} alt={club.nombre} className="sett-club-logo" />
              </div>

              <div className="sett-club-details">
                <span className="outfit-font text-md txt-white club-name">
                  {club.nombre}
                </span>
              </div>

              {isSelected && <div className="sett-selected-indicator" />}

              {!isSelected && (
                <div className="sett-club-invite">
                  <button
                    type="button"
                    className="btn-invite"
                    disabled={cantidadJugadores < 6}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onInviteClick) onInviteClick(club);
                    }}
                  >
                    Invitar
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