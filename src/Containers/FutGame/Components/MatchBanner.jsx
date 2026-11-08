export default function MatchBanner({
  clubDer, clubIzq,
  golesPorClub = {},
  tiempoFormateado
}) {
  return(
    <div className="sett-match">
      <div className="green-lines" style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }} />
      <div className="sett-match-wrapper">
        {/* TIMER */}
        <div className="contenedor-timer">
          <span className="timer">
            {tiempoFormateado}
          </span>
        </div>
        {/* IZQ CLUB */}
        <div className="sett-team-box sett-team-left">
          <h1 className="outfit-font txt-red text-lg2">{clubIzq.nombre}</h1>
          <div className="sett-team-logo">
              <img className="logo" src={clubIzq.avatar} alt="logo"/>
          </div>
        </div>

        {/* SCORE */}
        <div className="sett-score-box">
            <span className="anton-font text-xxl txt-white">{golesPorClub[String(clubIzq.id)] ?? 0}</span>
            <span className="anton-font text-md txt-green">VS</span>
            <span className="anton-font text-xxl txt-white">{golesPorClub[String(clubDer.id)] ?? 0}</span>
        </div>

        {/* DER CLUB */}
        <div className="sett-team-box sett-team-right">
          <div className="sett-team-logo">
            {clubDer.avatar ? (
              <img className="logo" src={clubDer.avatar} alt="logo" />
            ) : (
              <span 
                className="outfit-font txt-yellow2 text-xl logo"
                style={{ border: '2px solid var(--fluor-green)' }}
              >
                E.R
              </span>
            )}
          </div>
            <h2 className="outfit-font txt-yellow text-lg2">{clubDer.nombre}</h2>
        </div>
      </div>
    </div>
  );
}