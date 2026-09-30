import "../../../Styles/Home/ModalComportamiento.css";

export default function ModalComportamiento({
    isOpen = false,
    onClose = () => { },
    comportamiento = null
}) {

    // Si el modal no esta abierto entonces no hay nada
    if (!isOpen) return null;

    return (
        <div
            className="div-modal"
            onClick={onClose}
        >
            <div
                className="div-codigo" 
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="btn-cerrar-modal"
                    onClick={onClose}
                >
                    X
                </button>

                <h2>
                    {comportamiento.nombre}
                </h2>

                <div className="codigo-python">
                    <pre><code>{comportamiento.codigo}</code></pre>
                </div>
            </div>
        </div>
    )
}