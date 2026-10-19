import { useState } from "react";
import "../../../Styles/Home/ModalLeagueCreate.css";
import PlayersSelect from "./PlayersSelect";

/*
    Componente que muestra un modal con un formulario para crear una liga
    Llamado desde HomeContainer
*/
export default function ModalLeagueCreate({
    isOpen = false,
    onClose = () => {},
    onCrearLiga = () => {},
    jugadores = [],
    comportamientos = [],
    clubId = null,
}) {
    const [nombreLiga, setNombreLiga] = useState("");
    const [duracionPartido, setDuracionPartido] = useState("");
    const [minClubes, setMinClubes] = useState("");
    const [maxClubes, setMaxClubes] = useState("");
    const [privada, setPrivada] = useState(false);
    const [contraseña, setContraseña] = useState("");

    const [mensajeError, setMensajeError] = useState("");

    const [seleccionJugadores, setSeleccionJugadores] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: {},
        isFormValid: false,
    });

    if (!isOpen) {
        return null;
    }

    /*
        ========== VALIDACIONES ==========
    */
    const obtenerErroresFormulario = () => {
        const errores = [];
        const duracion = duracionPartido;
        const minimoClubes = minClubes;
        const maximoClubes = maxClubes;

        /*
            ========= MENSAJES DE ERROR =========
        */
        if (!nombreLiga) {
            errores.push("El nombre de la liga es obligatorio.");
        }

        if (!duracionPartido || duracion < 1 || duracion > 30) {
            errores.push("La duración del partido debe estar entre 1 y 30 minutos.");
        }

        if (!minClubes || minimoClubes < 3 || minimoClubes > 10) {
            errores.push("El mínimo de clubes debe estar entre 3 y 9.");
        }

        if (!maxClubes || maximoClubes <= minimoClubes || maximoClubes > 11) {
            errores.push("El máximo de clubes debe ser mayor al mínimo y no superar 11.");
        }

        if (privada && !contraseña) {
            errores.push("La contraseña es obligatoria para una liga privada.");
        }

        if (!seleccionJugadores.isFormValid) {
            errores.push("Debes seleccionar 3 titulares y 3 suplentes con su comportamiento.");
        }

        return errores;
    };

    /*
        ========== HANDLERS ==========
    */

    async function handleCrearLiga(e) {
        e.preventDefault();

        const errores = obtenerErroresFormulario();

        if (errores.length > 0) {
            setMensajeError(`Completa los campos obligatorios: ${errores[0]}`);
            return;
        }

        setMensajeError("");

        const datosLiga = {
            nombre_liga: nombreLiga,
            duracion_partido: duracionPartido,
            min_equipos: minClubes,
            max_equipos: maxClubes,
            privada,
            club_id: clubId,
            seleccion: {
                titulares: seleccionJugadores.titularesIds.map((id) => ({
                    id_jugador: id,
                    id_comportamiento: seleccionJugadores.comportamientosSeleccionados[id],
                })),
                suplentes: seleccionJugadores.suplentesIds.map((id) => ({
                    id_jugador: id,
                })),
            },
        };

        if (privada) {
            datosLiga.contrasena = contraseña;
        }

        try {
            await onCrearLiga(datosLiga);
            handleCerrar();
        } catch (err) {
            console.error("Error al crear la liga:", err);
            setMensajeError("Ocurrió un error al crear la liga, inténtalo de nuevo.");
        }
    }

    function handleCerrar() {
        setNombreLiga("");
        setDuracionPartido("");
        setMinClubes("");
        setMaxClubes("");
        setPrivada(false);
        setContraseña("");
        setMensajeError("");
        setSeleccionJugadores({
            titularesIds: [],
            suplentesIds: [],
            comportamientosSeleccionados: {},
            isFormValid: false,
        });
        onClose();
    }

    return (
        <div className="div-modalCrearLiga">
            <div className="div-formCrearLiga">
                <h2 className="modal-titulo">Creación de Liga</h2>

                {/* Formulario para crear una liga */}
                <form onSubmit={handleCrearLiga} noValidate>

                    {/* Nombre de la liga */}
                    <div className="campo-grupo">
                        <label className="campo-label">Nombre de la liga</label>
                        <input
                            id="nombre-liga"
                            type="text"
                            className="campo-input"
                            value={nombreLiga}
                            onChange={(e) => {
                                setNombreLiga(e.target.value);
                                setMensajeError("");
                            }}
                        />
                    </div>

                    {/* Duración del partido */}
                    <div className="campo-grupo">
                        <label className="campo-label">Duración (en minutos) del Partido</label>
                        <input
                            id="duracion-partido"
                            type="number"
                            className="campo-input"
                            placeholder="minimo 1, maximo 30"
                            min={1}
                            max={30}
                            value={duracionPartido}
                            onChange={(e) => {
                                setDuracionPartido(e.target.value);
                                setMensajeError("");
                            }}
                        />
                    </div>

                    {/* Cantidad minima de clubes */}
                    <div className="campo-grupo">
                        <label className="campo-label">Mínimo de Clubes</label>
                        <input
                            id="min-clubes"
                            type="number"
                            className="campo-input"
                            placeholder="minimo 3 clubes"
                            min={3}
                            value={minClubes}
                            onChange={(e) => {
                                setMinClubes(e.target.value);
                                setMensajeError("");
                            }}
                        />
                    </div>

                    {/* Cantidad maxima de clubes */}
                    <div className="campo-grupo">
                        <label className="campo-label">Máximo de Clubes</label>
                        <input
                            id="max-clubes"
                            type="number"
                            className="campo-input"
                            min={4}
                            placeholder="maximo 10 clubes"
                            value={maxClubes}
                            onChange={(e) => {
                                setMaxClubes(e.target.value);
                                setMensajeError("");
                            }}
                        />
                    </div>

                    {/* Privada (toggle) y Contraseña */}
                    <div className={`campo-grupo ${privada ? 'campo-grupo-privada' : ''}`}>
                        <div className="privada-row">
                            <label className="campo-label">Privada</label>
                            <input
                                id="privada"
                                type="checkbox"
                                className="campo-toggle"
                                checked={privada}
                                onChange={(e) => {
                                    setPrivada(e.target.checked);
                                    setMensajeError("");
                                }}
                            />
                        </div>
                        {privada && (
                            <div className="contrasena-field">
                                <label className="campo-label">Contraseña</label>
                                <input
                                    id="contrasena"
                                    type="password"
                                    className="campo-input"
                                    placeholder="Contraseña de la liga"
                                    value={contraseña}
                                    onChange={(e) => {
                                        setContraseña(e.target.value);
                                        setMensajeError("");
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Selección de jugadores */}
                    <PlayersSelect
                        jugadores={jugadores}
                        comportamientos={comportamientos}
                        onSelectionChange={setSeleccionJugadores}
                    />

                    {mensajeError && (
                        <div className="campo-error" role="alert">
                            {mensajeError}
                        </div>
                    )}

                    {/* Botones para crear/cancelar */}
                    <div className="modal-acciones">
                        <button
                            type="submit"
                            className="btn-crearLiga"
                        >
                                Crear Liga
                        </button>

                        <button
                            type="button"
                            className="btn-noCrearLiga"
                            onClick={handleCerrar}
                        >
                                Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}