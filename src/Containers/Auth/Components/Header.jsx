import React from 'react';
import "../../../Styles/Authentication/AuthStyles.css";
import "../../../Styles/Authentication/TextStyles.css";

const Header = ({ modoAuth, setModoAuth }) => {
  return (
    <div className="tarjeta-encabezado">
      <button
        type="button"
        className={`boton-pestana ${modoAuth === 'registro' ? 'activo': ''}`}
        onClick={() => setModoAuth('registro')}
      >
        REGISTRARSE
      </button>

      <button
        type="button"
        className={`boton-pestana ${modoAuth === 'login' ? 'activo': ''}`}
        onClick={() => setModoAuth('login')}
      >
        LOGIN
      </button>
    </div>
  );
};

export default Header;