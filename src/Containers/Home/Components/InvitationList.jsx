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

            {/* Lista de invitaciones enviadas */}
            <div className="lista-invitaciones-scroll">
                {/* Recorremos la lista de invitaciones */}
                {invitaciones.map((inv, index) => (
                    <div
                        key={inv.partido_id}
                        className="tarjeta-invitacion"
                    >
                        <div className="info-invitacion">
                            {/* Logo del club invitado */}
                            {inv.avatar && (
                                <img
                                    src={inv.avatar}
                                    alt={inv.nombre || 'Logo'}
                                    className="logo-invitacion"
                                />
                            )}
                            {/* Nombre del club invitado */}
                            <span className="nombre-rival">
                                {inv.nombre}
                            </span>
                        </div>

                        {/* Estado de la invitación */}
                        <span className="estado-invitacion">
                            Invitación en espera
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}