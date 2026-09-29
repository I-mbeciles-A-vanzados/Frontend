import React, { useState } from 'react';
import InputField from './InputField.jsx';
import "../../../Styles/Authentication/AuthStyles.css";

const RegisterForm = ({ manejarEnviarReg, enviando }) => {
  const [regInfo, setRegInfo] = useState({
    nombre: '',
    contrasena: '',
    email: ''
  });

  const manejarCambiosInput = (e) => {
    const { name, value } = e.target;
    setRegInfo({
      ...regInfo,
      [name]: value
    });
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    manejarEnviarReg(regInfo);
    console.log('Datos enviados al backend:', regInfo);
  };

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <InputField
        etiqueta="NOMBRE"
        tipo="text"
        nombre="nombre"
        valor={regInfo.nombre}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

        <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor={regInfo.email}
        manejarCambiosInput={manejarCambiosInput}
        ejemplo="ejemplo@correo.com"
        requerido
      />

      <InputField
        etiqueta="CONTRASEÑA"
        tipo="password"
        nombre="contrasena"
        valor={regInfo.contrasena}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <button type="submit" className="boton-submit" disabled={enviando}>
        {enviando ? 'Cargando...' : 'Crear cuenta'}
      </button>
    </form>
  );
};

export default RegisterForm;