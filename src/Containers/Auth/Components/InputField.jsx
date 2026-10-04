import "../../../Styles/Authentication/AuthStyles.css";

const InputField = ({ etiqueta, tipo, nombre, valor, manejarCambiosInput, ejemplo, requerido = false }) => {
  return (
    <div className="inputs">
      <label htmlFor={nombre} className="etiqueta-input">{etiqueta}</label>
      <input
        type={tipo}
        id={nombre}
        name={nombre}
        className="campo-input"
        value={valor}
        onChange={manejarCambiosInput}
        placeholder={ejemplo}
        required={requerido}
      />
    </div>
  );
};

export default InputField;