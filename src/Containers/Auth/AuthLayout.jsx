import React from 'react';
import Header from './Components/Header.jsx';
import RegisterForm from './Components/RegisterForm.jsx';
import './../../Styles/AuthStyles.css';

export const AuthLayout = ({ manejarEnviarReg, enviando, error }) => {
  return (
    <div className="fondo">
      <div className="tarjeta-registro">
        <Header />
        {error && <p className="mensaje-error">{error}</p>}
        <RegisterForm manejarEnviarReg={manejarEnviarReg} enviando={enviando}/>
      </div>
    </div>
  );
};

export default AuthLayout;