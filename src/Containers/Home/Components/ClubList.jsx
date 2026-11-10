import { useState } from "react"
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

  const [busqueda, setBusqueda] = useState("");
  
  // Agregar posicion a los clubes
  const clubesConPosicion = clubes.map((club, index) => ({
    ...club,
    posicion: index + 1
  }));

  let ranking = [];
  if (busqueda.toLowerCase().trim()) {
    // Con búsqueda activa: muestra los clubes que coincidan
    ranking = clubesConPosicion.filter((club) =>
      club.nombre?.toLowerCase().includes(busqueda.toLowerCase().trim())
    );
  } else {
    // Sin búsqueda: Club Propio al inicio del ranking
    const clubPropio = clubesConPosicion.find((c) => c.club_id === currentClubId);
    const otrosClubes = clubesConPosicion.filter((c) => c.club_id !== currentClubId);
    ranking = [clubPropio, ...otrosClubes];
  }

  return (
    <div className="sett-club-list-container">
      <h2 className="title-list">INVITAR AMISTOSO</h2>

      {/* Buscador */}
      <div className="contenedor-busqueda">
        <input
          type="text"
          className="busqueda-club-input outfit-font text-sm txt-white"
          placeholder="Buscar club..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="sett-club-list">
        {ranking.length === 0 ? (
          <p
            className="grotesk-font txt-white text-sm"
            style={{ textAlign: "center", margin: "auto 0" }}
          >
            No se encontraron clubes con el nombre "{busqueda}".
          </p>
        ) : (
          ranking.map((club) => {
            const esClubPropio = currentClubId === club.club_id;

            let clubPosicionCN;
            switch (club.posicion) {
              case 1:
                clubPosicionCN = 'txt-1';
                break;
              case 2:
                clubPosicionCN = 'txt-2';
                break;
              case 3:
                clubPosicionCN = 'txt-3';
                break;
              default:
                clubPosicionCN = 'txt-pgreen';
                break;
            }

            return (
              <div
                key={club.club_id}
                className={`${
                  esClubPropio 
                    ? 'sett-club-card-propio'
                    : 'sett-club-card'
                }`}
              >
                {/* Información izquierda: posicion + avatar + nombre */}
                <div className="contenedor-logo-nombre-posicion">
                  <span 
                    className={`club-posicion outfit-font text-sm2 ${clubPosicionCN}`}>
                    #{club.posicion}
                  </span>

                  <div className="club-logo-wrapper">
                    <img src={club.avatar} alt={club.nombre} className="club-logo" />
                  </div>

                  <span className="outfit-font text-sm2 txt-white">
                    {club.nombre}
                  </span>
                </div>

                {/* Botón y stats */}
                <div className="club-card-btn-y-stats">
                  {!esClubPropio && (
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
                      <span className="stat-value txt-yellow">{club.puntos}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">GaF</span>
                      <span className="stat-value txt-white">{club.goles_a_favor}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">GeC</span>
                      <span className="stat-value txt-white">{club.goles_en_contra}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">DdG</span>
                      <span className="stat-value txt-white">{club.diferencia_de_goles}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}