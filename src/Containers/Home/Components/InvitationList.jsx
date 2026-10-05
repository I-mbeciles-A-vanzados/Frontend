import React from 'react';
import '../../../Styles/Home/InvitationList.css';

export default function InvitacionesList({ invitaciones, onRechazar }) {
    if (!invitaciones || invitaciones.length === 0) {
        return (
            <div className="contenedor-invitaciones">
                <h3>Invitaciones a Amistosos Enviadas</h3>
                <p className="sin-invitaciones">No tienes invitaciones pendientes.</p>
            </div>
        );
    }

    return (
        <div className="contenedor-invitaciones">

            <h3>Invitaciones a Amistosos Enviadas</h3>

            <div className="lista-invitaciones-scroll">
                {invitaciones.map((inv, index) => (
                    <div key={inv.club_id || inv.partido_id || inv.id || index} className="tarjeta-invitacion">
                        <div className="info-invitacion">
                            {(inv.avatar || inv.logo) && (
                                <img
                                    src={inv.avatar || inv.logo}
                                    alt={inv.nombre || inv.club_desafiante_nombre || 'Logo'}
                                    className="logo-invitacion"
                                />
                            )}
                            <span className="nombre-rival">
                                {inv.nombre || inv.club_desafiante_nombre || inv.desafiante || 'Rival'}
                            </span>
                        </div>

                        <span className="estado-invitacion">Invitación en espera</span>
                    </div>
                ))}
            </div>
        </div>
    );
}