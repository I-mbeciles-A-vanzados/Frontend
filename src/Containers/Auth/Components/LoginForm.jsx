import React, { useState } from 'react';
import InputField from './InputField.jsx';
import "../../../Styles/Authentication/AuthStyles.css";

const LoginForm = ({ manejarEnviarForm, enviando }) => {

  const [formularioLogin, setFormularioLogin] = useState({
    email: '',
    contrasena: ''
  });

  const manejarCambiosInput = (evento) => {
    const { etiqueta, valor } = evento.target;
    setFormularioLogin((prev) => ({
      ...prev,
      [etiqueta]: valor
    }));
  };

  const manejarEnvio = (evento) => {
    evento.preventDefault();
    manejarEnviarForm(formularioLogin);
  };

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formularioLogin.email);
  const contrasenaValida = formularioLogin.contrasena.trim() !== '';
  const formularioValido = emailValido && contrasenaValida;

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor={formularioLogin.email}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="CONTRASEÑA"
        tipo="password"
        nombre="contrasena"
        valor={formularioLogin.contrasena}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <button 
        type="submit" 
        className="boton-submit" 
        disabled={enviando || !formularioValido}
      >
        {enviando ? 'Cargando...' : 'Iniciar Sesión'}
      </button>
    </form>
  );
};

export default LoginForm;