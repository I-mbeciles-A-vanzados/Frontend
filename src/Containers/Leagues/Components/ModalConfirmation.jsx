import "./../../../Styles/LeagueLobby/LeagueLobby.css"

const ModalConfirmacion = ({
                            isOpen,
                            onClose,
                            onConfirm,
                            titulo,
                            mensaje,
                            textoBotonConfirmar,
                            textoBotonCancelar,
                          }) => {

  if (!isOpen) return null;

  return (
    <div className="modal-abandonar">
      <div className="modal-contenido">
        <h2 className="modal-titulo">{titulo}</h2>
        <p style={{ color: "#A3B8A8", margin: "16px 0 24px 0", fontSize: "0.95rem" }}>
          {mensaje}
        </p>

        <div className="modal-acciones">
          <button
            type="button"
            className="boton-confirmar"
            onClick={onConfirm}
          >
            {textoBotonConfirmar}
          </button>

          <button
            type="button"
            className="boton-cancelar"
            onClick={onClose}
          >
            {textoBotonCancelar}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmacion;