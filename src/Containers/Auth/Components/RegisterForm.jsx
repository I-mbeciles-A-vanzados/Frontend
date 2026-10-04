import React from 'react';
import InputField from './InputField.jsx';
import "../../../Styles/Authentication/AuthStyles.css";
import escudo1 from '../../../Images/Shields/escudo1.png';
import escudo3 from '../../../Images/Shields/escudo3.png';
import escudo4 from '../../../Images/Shields/escudo4.png';
import escudo5 from '../../../Images/Shields/escudo5.png';
import escudo6 from '../../../Images/Shields/escudo6.png';
import escudo7 from '../../../Images/Shields/escudo7.png';
import escudo8 from '../../../Images/Shields/escudo8.png';

const RegisterForm = ({ formInfo, setFormInfo, manejarEnviarForm, enviando }) => {
  const escudosDisponibles = [
    escudo1,
    escudo3,
    escudo4,
    escudo5,
    escudo6,
    escudo7,
    escudo8
  ];

  const manejarCambiosInput = (e) => {
    const { name, value } = e.target;
    setFormInfo((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const seleccionarEscudo = (escudoUrl) => {
    setFormInfo((prev) => ({
      ...prev,
      escudoClub: escudoUrl
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    manejarEnviarForm(formInfo);
  };

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formInfo.email || '');
  const nombreValido = (formInfo.nombre || '').trim() !== '';
  const contrasenaValida = (formInfo.contrasena || '').trim().length >= 6;
  const nombreClubValido = (formInfo.nombreClub || '').trim() !== '';
  const esFormularioValido = emailValido && nombreValido && contrasenaValida && nombreClubValido;

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <InputField
        etiqueta="USUARIO"
        tipo="text"
        nombre="nombre"
        valor={formInfo.nombre}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor={formInfo.email}
        manejarCambiosInput={manejarCambiosInput}
        ejemplo="ejemplo@correo.com"
        requerido
      />

      <InputField
        etiqueta="CONTRASEÑA"
        tipo="password"
        nombre="contrasena"
        valor={formInfo.contrasena}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="NOMBRE CLUB"
        tipo="text"
        nombre="nombreClub"
        valor={formInfo.nombreClub}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      {/* Selector de Escudos/Logos */}
      <div className="contenedor-selector-escudos">
        <label className="etiqueta-input">SELECCIONAR UN LOGO</label>
        <div className="lista-escudos" style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
          {escudosDisponibles.map((escudo, idx) => (
            <img
              key={idx}
              src={escudo}
              alt={`Escudo ${idx + 1}`}
              className={`opcion-escudo ${formInfo.escudoClub === escudo ? 'escudo-activo' : ''}`}
              onClick={() => seleccionarEscudo(escudo)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                cursor: 'pointer',
                border: formInfo.escudoClub === escudo ? '2px solid #000' : '1px solid #ccc'
              }}
            />
          ))}
        </div>
      </div>

      <button 
        type="submit" 
        className="boton-submit" 
        disabled={enviando || !esFormularioValido}
      >
        {enviando ? 'Cargando...' : 'Crear cuenta'}
      </button>
    </form>
  );
};

export default RegisterForm;