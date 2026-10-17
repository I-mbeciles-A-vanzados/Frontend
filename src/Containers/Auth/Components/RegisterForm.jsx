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

const RegisterForm = ({ formularioInfo, setFormularioInfo, manejarEnviarForm, enviando }) => {
  // Validación si se ha seleccionado un escudo
  const escudoValido = Boolean(formularioInfo.escudoClub);

  const escudosDisponibles = [
    escudo1,
    escudo3,
    escudo4,
    escudo5,
    escudo6,
    escudo7,
    escudo8
  ];

  const manejarCambiosInput = (evento) => {
    const { name, value } = evento.target;
    setFormularioInfo((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const seleccionarEscudo = (escudoUrl) => {
    setFormularioInfo((prev) => ({
      ...prev,
      escudoClub: escudoUrl
    }));
  };

  const manejarEnvio = (evento) => {
    evento.preventDefault();
    manejarEnviarForm(formularioInfo);
  };

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formularioInfo.email || '');
  const nombreValido = (formularioInfo.nombre || '').trim() !== '';
  const contrasenaValida = (formularioInfo.contrasena || '').trim().length >= 6;
  const nombreClubValido = (formularioInfo.nombreClub || '').trim() !== '';
  const formularioValido = emailValido && nombreValido && contrasenaValida && nombreClubValido && escudoValido;

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <InputField
        etiqueta="USUARIO"
        tipo="text"
        nombre="nombre"
        valor={formularioInfo.nombre}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor={formularioInfo.email}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="CONTRASEÑA"
        tipo="password"
        nombre="contrasena"
        valor={formularioInfo.contrasena}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="NOMBRE CLUB"
        tipo="text"
        nombre="nombreClub"
        valor={formularioInfo.nombreClub}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <div className="contenedor-selector-escudos">
        <label className="etiqueta-input">SELECCIONAR UN LOGO</label>
        <div className="lista-escudos" style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
          {escudosDisponibles.map((escudoUrl, indice) => (
            <img
              key={indice}
              src={escudoUrl}
              alt={`Escudo ${indice + 1}`}
              className={`opcion-escudo ${formularioInfo.escudoClub === escudoUrl ? 'escudo-activo' : ''}`}
              onClick={() => seleccionarEscudo(escudoUrl)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                cursor: 'pointer',
                border: formularioInfo.escudoClub === escudoUrl ? '2px solid #000' : '1px solid #ccc'
              }}
            />
          ))}
        </div>
      </div>

      <button 
        type="submit" 
        className="boton-submit" 
        disabled={enviando || !formularioValido}
      >
        {enviando ? 'Cargando...' : 'Crear cuenta'}
      </button>
    </form>
  );
};

export default RegisterForm;