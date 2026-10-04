import React from 'react';
import InputField from './InputField.jsx';
import "../../../Styles/Authentication/AuthStyles.css";

const LoginForm = ({ formLogin, setFormLogin, manejarEnviarForm, enviando }) => {

  const [formLogin, setFormLogin] = useState({
    email: '',
    contrasena: ''
  });

  const manejarCambiosInput = (e) => {
    const { name, value } = e.target;
    setFormInfo((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    manejarEnviarForm(formLogin);
  };

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formLogin.email);
  const contrasenaValida = formLogin.contrasena.trim() !== '';
  const esFormularioValido = emailValido && contrasenaValida;

  return (
    <form onSubmit={manejarEnvio} className="formulario">
      <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor={formLogin.email}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <InputField
        etiqueta="CONTRASEÑA"
        tipo="password"
        nombre="contrasena"
        valor={formLogin.contrasena}
        manejarCambiosInput={manejarCambiosInput}
        requerido
      />

      <button 
        type="submit" 
        className="boton-submit" 
        disabled={enviando || !esFormularioValido}
      >
        {enviando ? 'Cargando...' : 'Iniciar Sesión'}
      </button>
    </form>
  );
};

export default LoginForm;