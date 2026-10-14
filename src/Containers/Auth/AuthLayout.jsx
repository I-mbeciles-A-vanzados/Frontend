import React, { useState } from 'react';
import Header from './Components/Header.jsx';
import RegisterForm from './Components/RegisterForm.jsx';
import LoginForm from './Components/LoginForm.jsx';
import ClubCard from './Components/ClubCard.jsx';
import "../../Styles/Authentication/AuthStyles.css";
import escudoDefault from '../../Images/Shields/escudo1.png';

const AuthLayout = ({ manejarEnviarForm, enviando, mensajeError, setMensajeError }) => {
  
  const [modoAutentificacion, setModoAutentificacion] = useState('registro');
  const cambiarModoAutentificacion = (nuevoModo) => {
    if (nuevoModo !== modoAutentificacion){
      setModoAutentificacion(nuevoModo);
      if (setMensajeError) {
        setMensajeError('');
      }
    }
  };

  const [formularioInfo, setFormularioInfo] = useState({
    nombre: '',
    email: '',
    contrasena: '',
    nombreClub: '',
    escudoClub: escudoDefault
  });

  const manejarEnviar = (datosFormulario) => {
    manejarEnviarForm(datosFormulario, modoAutentificacion);
  };

  return (
    <div className="fondo">
      <div className="tarjetas-form">
        
        {modoAutentificacion === 'registro' && (
          /* Tarjeta de la IZQUIERDA (previsualizacion de cub) */
          <div className="tarjeta-club">
            <ClubCard 
              nombreClub={formularioInfo.nombreClub} 
              escudoSeleccionado={formularioInfo.escudoClub} 
            />
          </div>
        )}

          {/* Tarjeta de la DERECHA (formulario de registro) */}
          <div className="tarjeta-registro">
            <Header modoAutentificacion={modoAutentificacion} setModoAutentificacion={cambiarModoAutentificacion} />

            {mensajeError && <p className="mensaje-error">{mensajeError}</p>}

          {modoAutentificacion === 'registro' ? (
            <RegisterForm 
              formularioInfo={formularioInfo}
              setFormularioInfo={setFormularioInfo}
              manejarEnviarForm={manejarEnviar} 
              enviando={enviando}
            />
          ) : (
            <LoginForm 
              manejarEnviarForm={manejarEnviar} 
              enviando={enviando}
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default AuthLayout;