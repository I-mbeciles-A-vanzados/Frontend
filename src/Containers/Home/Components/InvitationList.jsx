import React from 'react';
import '../../../Styles/Home/InvitationList.css';

export default function InvitacionesList({ 
  invitacionesRecibidas = [], 
  invitacionesEnviadas = [], 
  onRechazar,
  onAceptar
}) {
  // Mantenemos retrocompatibilidad si pasas `invitaciones` como las recibidas
  const recibidas = invitacionesRecibidas;

  return (
    <div className="invitaciones">
      {/* INVITACIONES RECIBIDAS */}
      <div className="contenedor-invitaciones">
        <h3>Invitaciones a Amistosos Recibidas</h3>
        {!recibidas || recibidas.length === 0 ? (
          <p className="sin-invitaciones">No tienes invitaciones pendientes.</p>
        ) : (
          <div className="lista-invitaciones-scroll">
            {recibidas.map((inv) => {
              const partidoId = inv.partido_id || inv.id;
              return (
                <div key={partidoId} className="tarjeta-invitacion">
                  <div className="info-invitacion">
                    {(inv.avatar || inv.club_creador_avatar) && (
                      <img
                        src={inv.avatar || inv.club_creador_avatar}
                        alt={inv.club_desafiante_nombre || inv.club_creador_nombre || 'Logo'}
                        className="logo-invitacion"
                      />
                    )}
                    <span className="nombre-rival">
                      {inv.club_desafiante_nombre || inv.desafiante || inv.club_creador_nombre || 'Rival'}
                    </span>
                  </div>
                  <div className="acciones-invitacion">
                    <button
                      type="button"
                      className="boton-aceptar"
                      onClick={() => onAceptar && onAceptar(inv)}
                    >
                      Aceptar
                    </button>
                    <button
                      type="button"
                      className="boton-rechazar"
                      onClick={() => onRechazar && onRechazar(partidoId)}
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* INVITACIONES ENVIADAS */}
      <div className="contenedor-invitaciones">
        <h3>Invitaciones a Amistosos Enviadas</h3>
        {!invitacionesEnviadas || invitacionesEnviadas.length === 0 ? (
          <p className="sin-invitaciones">No has enviado invitaciones.</p>
        ) : (
          <div className="lista-invitaciones-scroll">
            {invitacionesEnviadas.map((inv, index) => {
              const partidoId = inv.partido_id || inv.id || index;
              return (
                <div key={partidoId} className="tarjeta-invitacion">
                  <div className="info-invitacion">
                    {inv.avatar && (
                      <img
                        src={inv.avatar}
                        alt={inv.nombre || 'Logo'}
                        className="logo-invitacion"
                      />
                    )}
                    <span className="nombre-rival">
                      {inv.nombre || inv.club_desafiado_nombre || 'Club'}
                    </span>
                  </div>
                  <span className="estado-invitacion">
                    Invitación en espera
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}