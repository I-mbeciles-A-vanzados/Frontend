import React, { useState } from 'react';
import Header from './Components/Header.jsx';
import RegisterForm from './Components/RegisterForm.jsx';
import LoginForm from './Components/LoginForm.jsx';
import ClubCard from './Components/ClubCard.jsx';
import "../../Styles/Authentication/AuthStyles.css";
import escudoDefault from '../../Images/Shields/escudo1.png';

const AuthLayout = ({ manejarEnviarForm, enviando, mensajeError }) => {
  
  const [modoAuth, setModoAuth] = useState('registro');

  const [formInfo, setFormInfo] = useState({
    nombre: '',
    email: '',
    contrasena: '',
    nombreClub: '',
    escudoClub: escudoDefault
  });

  const handleSubmit = (datosFormulario) => {
    manejarEnviarForm(datosFormulario, modoAuth);
  };

  return (
    <div className="fondo">
      <div className="tarjetas-form">
        
        {modoAuth === 'registro' && (
          /* Tarjeta de la IZQUIERDA (previsualizacion de cub) */
          <div className="tarjeta-club">
            <ClubCard 
              nombreClub={formInfo.nombreClub} 
              escudoSeleccionado={formInfo.escudoClub} 
            />
          </div>
        )}

          {/* Tarjeta de la DERECHA (formulario de registro) */}
          <div className="tarjeta-registro">
            <Header modoAuth={modoAuth} setModoAuth={setModoAuth} />

            {mensajeError && <p className="mensaje-error">{mensajeError}</p>}

          {modoAuth === 'registro' ? (
            <RegisterForm 
              formInfo={formInfo}
              setFormInfo={setFormInfo}
              manejarEnviarForm={manejarEnviarForm} 
              enviando={enviando}
            />
          ) : (
            <LoginForm 
              manejarEnviarForm={handleSubmit} 
              enviando={enviando}
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default AuthLayout;