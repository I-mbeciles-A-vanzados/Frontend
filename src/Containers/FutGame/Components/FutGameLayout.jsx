import '../../../Styles/FutGame.css';

import ClubInfo from "./ClubInfo";

//MOCK PARA VER EJEMPLO
const usercomps = [
  {name: "nombre", codigo: "jdsjdjd"},
  {name: "nombre", codigo: "jdsjdjd"},
  {name: "nombre", codigo: "jdsjdjd"}
]

const rightclub = {
    name: "CHAU",
    id: "1",
    titularplayers: [
        {
          id: 1,
          dorsal: 1,
          nombre: "Pepe",
        },
        {
          id: 2,
          dorsal: 2,
          nombre: "Juan",
        },
        {
          id: 3,
          dorsal: 3,
          nombre: "Lala",
        }
    ],
    suplentesplayers: [
        {
          id: 4,
          dorsal: 4,
          nombre: "Pepe1",
        },
        {
          id: 5,
          dorsal: 5,
          nombre: "Juan1",
        },
        {
          id: 6,
          dorsal: 6,
          nombre: "Lala1",
        }
    ]
}
const leftclub = {
    name: "HOLA",
    id:2,
    titularplayers: [
        {
          id: 7,
          dorsal: 7,
          nombre: "Pepe2",
        },
        {
          id: 8,
          dorsal: 8,
          nombre: "Juan2",
        },
        {
          id: 9,
          dorsal: 19,
          nombre: "Lala2",
        }
    ],
    suplentesplayers: [
        {
          id: 10,
          dorsal: 10,
          nombre: "Pepe3",
        },
        {
          id: 11,
          dorsal: 11,
          nombre: "Juan3",
        },
        {
          id: 12,
          dorsal: 12,
          nombre: "Lala3",
        }
    ]
}

export default function FutGameLayout() {

  return (
    <div className="sett-container body-font">
      {/* HEADER */}
      <header className="sett-header">
        <a href="#" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <div className="sett-logo-icon">
            <span className="symbols" style={{ fontSize: '24px', fontWeight: 'bold' }}>
              sports_soccer
            </span>
          </div>
          <span className="sett-logo-text">
            FutBOT
          </span>
        </a>
      </header>s

      {/* MATCH BANNER */}
      <div className="sett-match">
        <div className="green-lines" style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }} />
        <div className="sett-match-wrapper">
          {/* RIGHT CLUB */}
          <div className="sett-team-box sett-team-left">
            <h1 className="outfit-font txt-red text-lg2">{leftclub.name}</h1>
            <div className="sett-team-logo">
              <span className="symbols" style={{ fontSize: '42px' }}>
                shield
              </span>
            </div>
          </div>

          {/* SCORE */}
          <div className="sett-score-box">
            <span className="anton-font text-xxl txt-white"></span>
            <span class="anton-font text-md txt-green">VS</span>
            <span className="anton-font text-xxl txt-white"></span>
          </div>

          {/* LEFT CLUB */}
          <div className="sett-team-box sett-team-right">
            <div className="sett-team-logo">
              <span className="symbols" style={{ fontSize: '42px' }}>
                military_tech
              </span>
            </div>
              <h2 className="outfit-font txt-yellow text-lg2">{rightclub.name}</h2>
            </div>
        </div>
      </div>

      {/* MAIN GRID */}
      <main className="sett-main-grid">
        {/* LEFT CLUB INFO */}
        <ClubInfo
          clubName = {leftclub.name}
          behaviors = {usercomps}
          titularPlayers = {leftclub.titularplayers}
          supPlayers = {leftclub.suplentesplayers}
          isRightClub = {false}
        />

        {/* CANCHA */}
        <div className="sett-pitch-wrapper">
          <div className="sett-pitch-bg"></div>
          <div className="green-lines" style={{ position: 'absolute', inset: '16px', opacity: 0.3, pointerEvents: 'none' }}></div>

          {/* MARCAS SVG */}
          <svg className="sett-pitch-svg" viewBox="0 0 800 550" preserveAspectRatio="none" fill="none">
            <rect x="2" y="2" width="796" height="546" rx="8" stroke="#00ff66" strokeWidth="2.5" strokeOpacity="0.65" />
            <line x1="400" y1="2" x2="400" y2="548" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <circle cx="400" cy="275" r="72" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <circle cx="400" cy="275" r="4" fill="#00ff66" />
            <rect x="2" y="135" width="130" height="280" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
            <rect x="668" y="135" width="130" height="280" stroke="#00ff66" strokeWidth="2" strokeOpacity="0.65" />
          </svg>
        </div>
        <ClubInfo
          clubName = {rightclub.name}
          clubId = {rightclub.id}
          behaviors = {usercomps}
          titularPlayers = {rightclub.titularplayers}
          supPlayers = {rightclub.suplentesplayers}
          isRightClub = {true}
        />
      </main>
      {/* FOOTER */}
      <footer className="sett-footer">
      </footer>
    </div>
  );
}