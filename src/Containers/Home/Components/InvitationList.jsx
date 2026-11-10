import '../../../Styles/Home/InvitationList.css';

export default function ListaInvitaciones({ 
  invitacionesRecibidas = [], 
  invitacionesEnviadas = [], 
  alRechazar,
  alAceptar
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
                  const partidoId = inv.amistoso_id ?? inv.partido_id;
                  const nombreRival = inv.club_creador?.nombre ?? inv.club_creador_nombre;
                  const avatarRival = inv.club_creador?.avatar ?? inv.club_creador_avatar;
                  return (
                    <div key={partidoId} className="tarjeta-invitacion">
                      <div className="info-invitacion">
                        {avatarRival && (
                          <img
                            src={avatarRival}
                            alt={nombreRival}
                            className="logo-invitacion"
                          />
                        )}
                        <span className="nombre-rival">
                          {nombreRival}
                        </span>
                      </div>
                      <div className="acciones-invitacion">
                        <button
                          type="button"
                          className="boton-aceptar"
                          onClick={() => alAceptar && alAceptar(inv)}
                        >
                          Aceptar
                        </button>
                        <button
                          type="button"
                          className="boton-rechazar"
                          onClick={() => alRechazar && alRechazar(partidoId)}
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
            {invitacionesEnviadas.map((inv) => {
              const partidoId = inv.amistoso_id ?? inv.partido_id;
              const nombreRival = inv.club_invitado?.nombre ?? inv.nombre;
              const avatarRival = inv.club_invitado?.avatar ?? inv.avatar;
              return (
                <div key={partidoId} className="tarjeta-invitacion">
                  <div className="info-invitacion">
                    {avatarRival && (
                      <img
                        src={avatarRival}
                        alt={nombreRival || 'Logo'}
                        className="logo-invitacion"
                      />
                    )}
                    <span className="nombre-rival">
                      {nombreRival || 'Club'}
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