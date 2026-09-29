import React, { useState } from 'react';
import InputField from './InputField.jsx';
import "../../../Styles/Authentication/AuthStyles.css";

const RegisterForm = ({ manejarEnviarReg, enviando }) => {
  const [formInfo, setFormInfo] = useState({
    nombre: '',
    contrasena: '',
    email: '',
    nombreClub: '',
    escudoClub: ''
  });

  const manejarCambiosInput = (e) => {
    const { name, value } = e.target;
    setFormInfo({
      ...formInfo,
      [name]: value
    });
  };

  const seleccionarEscudo = (escudoUrl) => {
    setFormInfo((prev) => ({
      ...prev,
      escudoClub: escudoUrl
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    manejarEnviarReg(formInfo);
    console.log('Datos enviados al backend:', formInfo);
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