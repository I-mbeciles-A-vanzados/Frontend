import { useState } from "react";
import "../../../Styles/Home/ModalBehaviors.css";

/*
    Componente que muestra un modal con el código de un comportamiento
    Llamado desde HomeContainer
*/
export default function ModalBehaviors({
    isOpen = false,
    onClose = () => { },
    comportamiento = null,
    onEliminar = async () => { }
}) {

    const [errorEliminar, setErrorEliminar] = useState("");

    // Si el modal no esta abierto entonces no se renderiza nada
    if (!isOpen) return null;

    // Si falla la eliminación el modal queda abierto y se muestra el error
    const handlerEliminar = async () => {
        setErrorEliminar("");
        try {
            await onEliminar(comportamiento);
        } catch (error) {
            setErrorEliminar(error?.response?.data?.error || "No se pudo eliminar el comportamiento");
        }
    }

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

                {/* Los comportamientos predeterminados no se pueden eliminar */}
                {!comportamiento.es_default && (
                    <button
                        className="btn-eliminar-comportamiento"
                        onClick={handlerEliminar}
                    >
                        Eliminar
                    </button>
                )}

                {errorEliminar && (
                    <p className="error-eliminar-comportamiento">{errorEliminar}</p>
                )}
            </div>
        </div>
    )
}