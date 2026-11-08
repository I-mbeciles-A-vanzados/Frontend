export default function Cancha({
  canvasJugadoresRef
}) {
  return(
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

      <canvas
        ref={canvasJugadoresRef}
        width={800}
        height={550}
        aria-label="Animación del partido"
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          width: 'calc(100% - 32px)',
          height: 'calc(100% - 32px)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}