import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import HttpService from '../../../Services/HttpService.js';
import { useUserContext } from '../../../Context/createContext';
import '../../../Styles/Home/InvitationList.css';

export default function InvitacionesList({ invitaciones, onRechazar, onAceptarExito }) {
  const { token } = useUserContext();
  const navigate = useNavigate();

  const [cargandoId, setCargandoId] = useState(null);
  const [errorMensaje, setErrorMensaje] = useState('');

  const manejarAceptar = async (partidoId) => {
    setCargandoId(partidoId);
    setErrorMensaje('');
  
    try {
      // 1. Petición PUT al backend
      const respuesta = await HttpService.aceptarInvitacionAmistoso(partidoId, token);

      // 2. Notificamos al componente padre para eliminar la invitación del estado
      if (onAceptarExito) {
        onAceptarExito(partidoId, respuesta);
      }

      // 3. Redirección a la URL del partido
      const urlPartido = respuesta?.url_partido || `/partido/${partidoId}`;
      navigate(urlPartido);

    } catch (error) {
      console.error("Error al aceptar la invitación:", error);
      const msj = error.response?.data?.mensaje || error.mensaje || "No se pudo aceptar la invitación.";
      setErrorMensaje(msj);
    } finally {
      setCargandoId(null);
    }
  };
  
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

      {errorMensaje && <p className="mensaje-error-invitacion">{errorMensaje}</p>}

      <div className="lista-invitaciones-scroll">
        {invitaciones.map((inv) => {
          const partidoId = inv.partido_id || inv.id;
          const estaCargando = cargandoId === partidoId;

          return (
            <div key={partidoId} className="tarjeta-invitacion">
              <div className="info-invitacion">
                <span className="nombre-rival">
                  {inv.club_desafiante_nombre || inv.desafiante || 'Rival'}
                </span>
              </div>

              <div className="acciones-invitacion">
                <button
                  type="button"
                  className="boton-aceptar"
                  onClick={() => manejarAceptar(partidoId)}
                  disabled={estaCargando}
                >
                  {estaCargando ? 'Aceptando...' : 'Aceptar'}
                </button>

                <button
                  type="button"
                  className="boton-rechazar"
                  onClick={() => onRechazar(inv.partido_id || inv.id)}
                  disabled={estaCargando}
                >
                  Rechazar
                </button>
              </div>
            </div>
          );
        })} 
      </div>
    </div>
  );
}