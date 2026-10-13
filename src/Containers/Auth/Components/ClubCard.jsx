import React from 'react';
import "../../../Styles/Authentication/AuthStyles.css";

const ClubCard = ({ nombreClub, escudoSeleccionado }) => {
  return (
    <div>
      <div className="tarjeta-club-encabezado">
        <h2>CLUB</h2>
      </div>
      <div className="tarjeta-escuderia">
        <div className="tarjeta-escuderia-glow"></div>

        <div className="tarjeta-escuderia-escudo-dinamico">
          <div className="tarjeta-escuderia-estrellas">
            <span className="estrella-sm">★</span>
            <span className="estrella-lg">★</span>
            <span className="estrella-sm">★</span>
          </div>

          <div className="tarjeta-escuderia-escudo">
            {escudoSeleccionado ? (
              <img
                src={escudoSeleccionado}
                alt="Escudo del club"
                className="tarjeta-escuderia-escudo-logo"
              />
            ): (
              <span className="tarjeta-escuderia-escudo-placeholder">Seleeciona un escudo</span>
            )}
          </div>

          <div className="tarjeta-escuderia-nombre">
            <div className="tarjeta-escuderia-nombre-preview">
              {nombreClub && nombreClub.trim() !== '' ? nombreClub : 'CLUB'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClubCard;