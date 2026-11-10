import { useState } from "react";
import "../../../Styles/Home/ModalBehaviorCreate.css";

import Prism from "prismjs";
import "prismjs/components/prism-python";
import "prismjs/themes/prism-dark.css";
import SimpleEditor from "react-simple-code-editor";

const Editor = SimpleEditor.default || SimpleEditor;

const MAX_LINEAS_CODIGO = 100;
const FIRMA_INICIAL = "def comportamiento():\n    ";

const PRIMITIVAS = [
    { nombre: "obtener_posicion_pelota()", descripcion: "Devuelve la posición (x, y) de la pelota." },
    { nombre: "obtener_posicion_companeros()", descripcion: "Devuelve las posiciones (x, y) de los compañeros." },
    { nombre: "obtener_mi_posicion()", descripcion: "Devuelve la posición (x, y) del jugador." },
    { nombre: "obtener_posicion_contrincantes()", descripcion: "Devuelve las posiciones (x, y) de los contrincantes." },
    { nombre: "puedo_patear_pelota()", descripcion: "Devuelve True si la pelota está al alcance para patear." },
    { nombre: "obtener_posicion_arco_propio()", descripcion: "Devuelve la posición (x, y) del arco propio." },
    { nombre: "obtener_posicion_arco_contrincante()", descripcion: "Devuelve la posición (x, y) del arco rival." },
    { nombre: "obtener_posicion_mediocampo()", descripcion: "Devuelve la posición (x, y) del mediocampo." },
    { nombre: "moverse_hacia(direccion, speed)", descripcion: "Mueve al jugador. direccion: adelante, atrás, arriba, abajo. speed: 0 a 100." },
    { nombre: "patear_pelota(fuerza, direccion)", descripcion: "Patea la pelota si está al alcance. fuerza: 0 a 100. direccion: adelante, atrás, arriba, abajo." },
    { nombre: "abs(x), min(...), max(...)", descripcion: "Funciones matemáticas básicas también disponibles." },
];

function obtenerMensajeError(error) {
    /*
        status es el código de error HTTP (400, 409, etc.)
        Usamos el ?. porque error.response puede ser undefined si el error no proviene de la API
        o sea si proviene del homeContainer (nombreRepetido)
    */
    const status = error.response?.status;

    if (!status) {
        return error.message || "Ocurrió un error al crear el comportamiento. Intentá de nuevo";
    }

    /*
        detail es el mensaje de error que devuelve la API
    */
    const detalle = error.response?.data?.detail;

    // cubre datos vacíos/fuera de límite y errores de sintaxis del código
    if (status == 400) {
        /*
            El backend devuelve `detail` como lista de errores (ValidadorComportamiento)
            Array.isArray(detalle) devuelve true si detalle es un array, false si es un string
        */
        if (Array.isArray(detalle)) {
            const mensajes = detalle.length > 0
                ? detalle.join("; ")
                : "Datos invalidos";
            return `Error de Validacion: ${mensajes}`;
        }

        return detalle
            ? `Error de Validacion: ${detalle}`
            : "Error de Validacion: Datos invalidos";
    }

    // cubre conflictos de nombre
    if (status == 403) {
        return detalle || "No tenés permiso para realizar esta acción";
    }

    if (status == 409) {
        return detalle || "El nombre del comportamiento ya existe o te encontrás en un partido";
    }

    return "Ocurrió un error al guardar el comportamiento. Intentá de nuevo";
}

// Valores con los que arranca el formulario: vacíos para crear, los del comportamiento para editar
function obtenerValoresIniciales(comportamiento) {
    return {
        // si comportamiento es null (crear), usamos valores vacíos, si no (editar) usamos los del comportamiento
        nombre: comportamiento?.nombre ?? "",
        codigo: comportamiento?.codigo ?? FIRMA_INICIAL,
    };
}

// Se monta solo mientras el modal está abierto, así cada apertura arranca con sus datos
function FormularioComportamiento({
    onClose = () => {},
    onCrearComportamiento = () => {},
    comportamiento = null,
    onModificarComportamiento = () => {},
}) {

    // Si comportamiento es null, estamos creando uno nuevo, si no, estamos editando uno existente
    const esEdicion = comportamiento !== null;

    const [nombre, setNombre] = useState(() => obtenerValoresIniciales(comportamiento).nombre);
    const [codigo, setCodigo] = useState(() => obtenerValoresIniciales(comportamiento).codigo);
    const [mensajeError, setMensajeError] = useState("");

    const cantidadLineasCodigo = codigo.length == 0 ? 0 : codigo.split("\n").length;
    const cantidadLineasValidas = cantidadLineasCodigo <= MAX_LINEAS_CODIGO;

    // Función para obtener los errores del formulario
    const obtenerErroresForm = () => {
        const errores =[]

        if (!nombre || !codigo) {
            errores.push("El nombre y el código son obligatorios")
        }

        if (!cantidadLineasValidas) {
            errores.push(`El código no puede superar las ${MAX_LINEAS_CODIGO} líneas`)
        }

        return errores;
    }

    /*
        ========== Handlers ==========
    */
    // Vuelve el formulario a los valores iniciales (descarta los cambios)
    function restaurarValoresIniciales() {
        const valores = obtenerValoresIniciales(comportamiento);
        setNombre(valores.nombre);
        setCodigo(valores.codigo);
    }

    // En edición, un error descarta los cambios y muestra el mensaje
    function mostrarErrorGuardado(mensaje) {
        if (esEdicion) restaurarValoresIniciales();
        setMensajeError(mensaje);
    }

    // Valida los campos y envía los datos a HomeContainer
    async function handlerGuardar(e) {
        e.preventDefault();

        const errores = obtenerErroresForm();

        if (errores.length > 0) {
            mostrarErrorGuardado(errores[0]);
            return;
        }

        setMensajeError("");

        try {
            if (esEdicion) {
                await onModificarComportamiento({
                    comportamiento_id: comportamiento.comportamiento_id,
                    nombre_comportamiento: nombre,
                    codigo_python: codigo
                });
            } else {
                await onCrearComportamiento({
                    nombre_comportamiento: nombre,
                    codigo_python: codigo
                });
            }

            handleCerrar();
        } catch (error) {
            console.error("Error al guardar el comportamiento:", error);
            mostrarErrorGuardado(obtenerMensajeError(error));
        }
    }

    function handleCerrar() {
        restaurarValoresIniciales();
        setMensajeError("");
        onClose();
    }

    const handleChangeCodigo = (nuevoCodigo) => {
        // Al editar no forzamos la firma: el código existente puede empezar con un docstring
        if (!esEdicion && !nuevoCodigo.startsWith("def comportamiento():")) {
            setCodigo(FIRMA_INICIAL);
        } else {
            setCodigo(nuevoCodigo);
        }
        setMensajeError("");
    };

    return (
        <div className="div-modalCrearComportamiento">
            <div className="div-formCrearComportamiento">

                <button
                    type="button"
                    className="btn-cerrarComportamiento"
                    onClick={handleCerrar}
                    aria-label="Cerrar"
                >
                    X
                </button>

                <h2 className="modal-titulo">
                    {esEdicion ? "Editar Comportamiento" : "Crear Comportamiento"}
                </h2>

                {/* novalidate evita la validación automática del navegador */}
                <form onSubmit={handlerGuardar} noValidate>

                    {/* Nombre del Comportamiento */}
                    <div className="campo-grupo">
                        <label className="campo-label" htmlFor="nombre-comportamiento">
                            Nombre del Comportamiento
                        </label>

                        <input
                            id="nombre-comportamiento"
                            type="text"
                            className="campo-input"
                            maxLength={50}
                            placeholder="Nombre del comportamiento"
                            value={nombre}
                            onChange={(e) => {
                                setNombre(e.target.value);
                                setMensajeError("");
                            }}
                        />
                    </div>

                    {/* Código Python con contador de líneas */}
                    <div className="campo-grupo">
                        <div className="codigo-header">
                            <label className="campo-label" htmlFor="codigo-python">
                                Código Python
                            </label>

                            <span className={`contador-lineas ${!cantidadLineasValidas ? "contador-error" : ""}`}>
                                {cantidadLineasCodigo} / {MAX_LINEAS_CODIGO} líneas
                            </span>
                        </div>

                        <p className="codigo-hint">
                            El código debe definir una función llamada <code>comportamiento</code>.
                        </p>

                        <div className={`codigo-textarea ${!cantidadLineasValidas ? "campo-input-error" : ""}`}>
                            <Editor
                                textareaId="codigo-python"
                                value={codigo}
                                onValueChange={handleChangeCodigo}
                                highlight={(code) => Prism.highlight(code, Prism.languages.python, "python")}
                                padding={12}
                                tabSize={4}
                                insertSpaces={true}
                                style={{
                                    fontFamily: '"Fira Code", "Fira Mono", monospace',
                                    fontSize: 14,
                                    minHeight: "200px",
                                    backgroundColor: "#1e291e",
                                    borderRadius: "8px",
                                }}
                            />
                        </div>
                    </div>

                    {/* Primitivas disponibles */}
                    <div className="primitivas-seccion">
                        <span className="campo-label">Primitivas disponibles</span>
                        <ul className="primitivas-lista">
                            {PRIMITIVAS.map((primitiva) => (
                                <li key={primitiva.nombre} className="primitiva-item">
                                    <code className="primitiva-nombre">{primitiva.nombre}</code>
                                    <span className="primitiva-desc">{primitiva.descripcion}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Mensaje de error */}
                    {mensajeError && (
                        <div className="campo-error" role="alert">
                            {mensajeError}
                        </div>
                    )}

                    {/* Botón Guardar en la esquina inferior derecha */}
                    <div className="modal-acciones">
                        <button
                            type="submit"
                            className="btn-guardarComportamiento"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function ModalBehaviorCreate({
    isOpen = false,
    ...props
}) {
    if (!isOpen) return null;

    return <FormularioComportamiento {...props} />;
}