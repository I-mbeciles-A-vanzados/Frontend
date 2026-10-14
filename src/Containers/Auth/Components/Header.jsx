import React from 'react';
import "../../../Styles/Authentication/AuthStyles.css";
import "../../../Styles/Authentication/TextStyles.css";

const Header = ({ modoAutentificacion, setModoAutentificacion }) => {
  return (
    <div className="tarjeta-encabezado">
      <button
        type="button"
        className={`boton-pestana ${modoAutentificacion === 'registro' ? 'activo': ''}`}
        onClick={() => setModoAutentificacion('registro')}
      >
        REGISTRARSE
      </button>

      <button
        type="button"
        className={`boton-pestana ${modoAutentificacion === 'login' ? 'activo': ''}`}
        onClick={() => setModoAutentificacion('login')}
      >
        LOGIN
      </button>
    </div>
  );
};

export default Header;