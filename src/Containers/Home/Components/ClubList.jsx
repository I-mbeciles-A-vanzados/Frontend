import "../../../Styles/Home/ClubList.css"
/*
    Componente que renderiza la lista de clubes disponibles para seleccionar.
    Muestra el avatar, nombre, estadísticas (Pts, GF, GC, DG) y botón de invitación.
*/
export default function ClubList({
  currentClubId,
  clubes,
  cantidadJugadores,
  onInviteClick
}) {
  if (!clubes || clubes.length === 0) {
    return <p className="grotesk-font txt-white text-sm">No hay clubes disponibles.</p>;
  }

  // Club Propio al inicio del ranking
  const clubPropio = clubes.find((c) => c.club_id === currentClubId);
  const otrosClubes = clubes.filter((c) => c.club_id !== currentClubId);
  const ranking = [clubPropio, ...otrosClubes];

  return (
    <div className="sett-club-list-container">
      <h2 className="title-list">INVITAR AMISTOSO</h2>

      <div className="sett-club-list">
        {ranking.map((club) => {
          return (
            <div
              key={club.club_id}
              className={`${
                clubPropio.club_id == club.club_id 
                  ? 'sett-club-card-propio'
                  : 'sett-club-card'
              }`}
            >
              {/* Información izquierda: Logo + Nombre */}
              <div className="contenedor-logo-nombre">
                <div className="club-logo-wrapper">
                  <img src={club.avatar} alt={club.nombre} className="club-logo" />
                </div>

                <span className="outfit-font text-sm2 txt-white">
                  {club.nombre}
                </span>
              </div>

              {/* Botón y stats */}
              <div className="club-card-btn-y-stats">
                {!(clubPropio.club_id == club.club_id ) && (
                  <div className="sett-club-invite">
                    <button
                      type="button"
                      className="btn-invite outfit-font"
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

                <div className="sett-club-stats">
                  <div className="stat-item">
                    <span className="stat-label">PTS</span>
                    <span className="stat-value txt-yellow">{club.puntos ?? 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">GF</span>
                    <span className="stat-value txt-white">{club.goles_a_favor ?? 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">GC</span>
                    <span className="stat-value txt-white">{club.goles_en_contra ?? 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">DG</span>
                    <span className="stat-value txt-white">{club.diferencia_de_goles}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}