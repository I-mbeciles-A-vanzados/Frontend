import React from 'react';
import '../../../Styles/Home/InvitationList.css';

export default function InvitacionesList({ invitaciones, onRechazar }) {
  if (!invitaciones || invitaciones.length === 0) {
    return (
      <div className="contenedor-invitaciones">
        <h3>Invitaciones a Amistosos</h3>
        <p className="sin-invitaciones">No tienes invitaciones pendientes.</p>
      </div>
    );
  }

  return (
    <div className="contenedor-invitaciones">
      <h3>Invitaciones a Amistosos</h3>
      <div className="lista-invitaciones-scroll">
        {invitaciones.map((inv) => (
          <div key={inv.partido_id || inv.id} className="tarjeta-invitacion">
            <div className="info-invitacion">
              <span className="nombre-rival">
                {inv.club_desafiante_nombre || inv.desafiante || 'Rival'}
              </span>
            </div>
            <button
              type="button"
              className="boton-rechazar"
              onClick={() => onRechazar(inv.partido_id || inv.id)}
            >
              Rechazar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}