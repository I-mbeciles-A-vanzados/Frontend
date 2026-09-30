import React, { useState } from 'react';
import Header from './Components/Header.jsx';
import RegisterForm from './Components/RegisterForm.jsx';
import ClubCard from './Components/ClubCard.jsx';
import "../../Styles/Authentication/AuthStyles.css";
import escudoDefault from '../../Images/Shields/escudo1.png';

const AuthLayout = ({ manejarEnviarForm, enviando, mensajeError }) => {
  
  const [formInfo, setFormInfo] = useState({
    nombre: '',
    email: '',
    contrasena: '',
    nombreClub: '',
    escudoClub: escudoDefault
  });

  return (
    <div className="fondo">
      <div className="tarjetas-form" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        
        {/* Tarjeta de la IZQUIERDA (Previsualización del Club) */}
        <div className="tarjeta-club">
          <ClubCard 
            nombreClub={formInfo.nombreClub} 
            escudoSeleccionado={formInfo.escudoClub} 
          />
        </div>

        {/* Tarjeta de la DERECHA (Formulario de Registro) */}
        <div className="tarjeta-registro">
          <Header />
          {mensajeError && <p className="mensaje-error">{mensajeError}</p>}
          <RegisterForm 
            formInfo={formInfo}
            setFormInfo={setFormInfo}
            manejarEnviarForm={manejarEnviarForm} 
            enviando={enviando}
          />
        </div>

      </div>
    </div>
  );
};

export default AuthLayout;