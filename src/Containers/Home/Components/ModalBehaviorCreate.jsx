import { useState } from "react";

const MAX_LINEAS_CODIGO = 50;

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
    const status = error.response ? error.response.status : null;

    const detalle = error?.response?.data?.detail

    // cubre datos vacíos/fuera de límite y errores de sintaxis del código
    if (status == 400) {
        return detalle
            ? `Error de Validacion: ${detalle}`
            : "Error de Validacion: Datos invalidos";
    }

    // cubre conflictos de nombre
    if (status == 409) {
        return detalle || "El nombre del comportamiento ya existe o te encontrás en un partido";
    }

    return "Ocurrió un error al crear el comportamiento. Intentá de nuevo";
}

export default function ModalBehaviorCreate({
    isOpen = false,
    onClose = () => {},
    onCrearComportamiento = () => {},
    comportamientosExistentes = [],
}) {

    const [nombre, setNombre] = useState("");
    const [codigo, setCodigo] = useState("");
    const [mensajeError, setMensajeError] = useState("");

    const cantidadLineasCodigo = codigo.length  == 0 ? 0 : codigo.split("\n").length;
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

        // some() devuelve true si al menos un elemento cumple la condicion
        const nombreRepetido = (comportamientosExistentes || []).some(
            (c) => (c.nombre || "").toLowerCase() == nombre.toLowerCase()
        )

        if (nombreRepetido) {
            errores.push("Ya existe un comportamiento con ese nombre")
        }

        return errores;
    }

    /*
        ========== Handlers ==========
    */
    // Valida los campos y envía los datos a HomeContainer
    async function handlerCrear(e) {
        e.preventDefault();

        const errores = obtenerErroresForm();

        if (errores.length > 0) {
            setMensajeError(errores[0]);
            return;
        }

        setMensajeError("");

        try {
            await onCrearComportamiento({
                nombre_comportamiento: nombre,
                codigo_python: codigo
            });

            handleCerrar();
        } catch (error) {
            console.error("Error al crear el comportamiento:", error);
            setMensajeError(error.message);
        }
    }

    function handleCerrar() {
        setNombre("");
        setCodigo("");
        setMensajeError("");
        onClose();
    }

    if (!isOpen) return null;

    return (
        <>
        </>
    )
}