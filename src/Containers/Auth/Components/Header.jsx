import React from 'react';
import "../../../Styles/Authentication/AuthStyles.css";
import "../../../Styles/Authentication/TextStyles.css";

const Header = ({ modoAuth, setModoAuth }) => {
  return (
    <div className="tarjeta-encabezado">
      <button
        type="button"
        className={`boton-pestana ${modoAuth === 'registro' ? 'titulo-principal' : 'boton-login'}`}
        onClick={() => setModoAuth('registro')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        REGISTRARSE
      </button>
      <button
        type="button"
        className={`boton-pestana ${modoAuth === 'login' ? 'titulo-principal' : 'boton-login'}`}
        onClick={() => setModoAuth('login')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        LOGIN
      </button>
    </div>
  );
};

export default Header;