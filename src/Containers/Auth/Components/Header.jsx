import "../../../Styles/Authentication/AuthStyles.css";
import "../../../Styles/Authentication/TextStyles.css";

const Header = () => {
  return (
    <div className="tarjeta-encabezado">
      <div className="encabezado-izquierda">
        <h2 className="titulo-principal">REGISTRARSE</h2>
      </div>
      <div className="encabezado-derecha">
        <button
          type="button"
          className="boton-login"
        >
          LOGIN
        </button>
      </div>
    </div>
  );
};

export default Header;