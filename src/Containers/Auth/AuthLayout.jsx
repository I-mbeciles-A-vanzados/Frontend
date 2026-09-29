import React from 'react';
import Header from './Components/Header.jsx';
import RegisterForm from './Components/RegisterForm.jsx';
import "../../Styles/Authentication/AuthStyles.css";

const AuthLayout = ({ manejarEnviarReg, enviando, mensajeError }) => {
  return (
    <div className="fondo">
      <div className="tarjetas-form">
        <div className="tarjeta-registro">
          <Header />
          {mensajeError && <p className="mensaje-error">{mensajeError}</p>}
          <RegisterForm manejarEnviarReg={manejarEnviarReg} enviando={enviando}/>
        </div>
        <div className="tarjeta-club">
          <ClubForm/>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;