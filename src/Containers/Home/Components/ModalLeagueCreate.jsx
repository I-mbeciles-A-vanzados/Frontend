import { useState } from "react";
import "../../../Styles/Home/ModalLeagueCreate.css";
import PlayersSelect from "./PlayersSelect";
import { useLigaContext } from "./../../../Context/createContext"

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
    const { setAlineacion, guardarAlineacionLiga } = useLigaContext();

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
        // Convertimos los valores a números para validarlos correctamente
        const duracion = Number(duracionPartido);
        const minimoClubes = Number(minClubes);
        const maximoClubes = Number(maxClubes);

        /*
            ========= MENSAJES DE ERROR =========
        */
        if (!nombreLiga) {
            errores.push("El nombre de la liga es obligatorio.");
        }

        if (!duracionPartido || duracion < 1 || duracion > 10) {
            errores.push("La duración del partido debe estar entre 1 y 10 minutos.");
        }

        if (!minClubes || minimoClubes < 3 || minimoClubes > 10) {
            errores.push("El mínimo de clubes debe estar entre 3 y 9.");
        }

        if (!maxClubes || maximoClubes <= minimoClubes || maximoClubes > 10) {
            errores.push("El máximo de clubes debe ser mayor al mínimo y no superar 10.");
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
                    id_comportamiento: seleccionJugadores.comportamientosSeleccionados[id]?.comportamiento_id
                })),
                suplentes: seleccionJugadores.suplentesIds.map((id) => ({
                    id_jugador: id,
                })),
            },
        };

        const titulares = seleccionJugadores.titularesIds.map((id) => {
            const jId = Number(id);
            const infoJugador = jugadores?.find((j) => Number(j.id ?? j.jugador_id) === jId);
            const cId = seleccionJugadores.comportamientosSeleccionados[id]?.comportamiento_id;
            const infoComp = comportamientos?.find((c) => Number(c.comportamiento_id ?? c.id) === cId);
            return {
                jugador_id: jId,
                nombre: infoJugador?.nombre_jugador ?? infoJugador?.nombre,
                dorsal: infoJugador?.dorsal,
                comportamiento_id: cId,
                comportamiento_nombre: infoComp?.nombre,
                power: infoJugador?.power,
                agility: infoJugador?.agility,
                control: infoJugador?.control,
                speed: infoJugador?.speed,
                strength: infoJugador?.strength
            };
        });
        const suplentes = seleccionJugadores.suplentesIds.map((id) => {
            const jId = Number(id);
            const infoJugador = jugadores?.find((j) => Number(j.id ?? j.jugador_id) === jId);

            return {
                jugador_id: jId,
                nombre: infoJugador?.nombre_jugador ?? infoJugador?.nombre,
                dorsal: infoJugador?.dorsal,
                comportamiento_id: null,
                comportamiento_nombre: null,
                power: infoJugador?.power,
                agility: infoJugador?.agility,
                control: infoJugador?.control,
                speed: infoJugador?.speed,
                strength: infoJugador?.strength
            };
        });

        const alineacionNueva = {
            titulares: titulares,
            suplentes: suplentes
        };

        setAlineacion(alineacionNueva);

        if (privada) {
            datosLiga.contrasena = contraseña;
        }

        // El id de la liga recién se conoce cuando termina la creación, recién ahí se puede guardar la alineación
        try {
            const ligaCreada = await onCrearLiga(datosLiga);
            if (ligaCreada?.liga_id) {
                guardarAlineacionLiga(ligaCreada.liga_id, clubId, alineacionNueva);
            }
        } catch (error) {
            // Si la creación falla, el popup queda abierto mostrando el error
            setMensajeError(
                error?.response?.data?.detail ||
                error?.message ||
                "Error al crear la liga. Intenta nuevamente."
            );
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

    /*
        Validación individual de cada campo.
        Solo muestra error si el campo tiene valor.
    */
    const esCampoInvalido = (campo, valor) => {
        switch (campo) {
            case 'nombre':
                return valor === '';
            case 'duracion':
                // Usamos el Number para convertir el valor a número y validar correctamente
                const tiempo = Number(valor);
                return valor !== '' && (isNaN(tiempo) || tiempo < 1 || tiempo > 10);
            case 'min':
                const min = Number(valor);
                return valor !== '' && (isNaN(min) || min < 3 || min > 10);
            case 'max':
                const max = Number(valor);
                const minC = Number(minClubes);
                return valor !== '' && (isNaN(max) || max > 10 || (minC && max <= minC));
            case 'contrasena':
                return privada && valor === '';
            default:
                return false;
        }
    };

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
                            maxLength={30}
                            // className con validación de error
                            className={`campo-input ${esCampoInvalido('nombre', nombreLiga) ? 'campo-input-error' : ''}`}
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
                            type="text"
                            // inputMode="numeric" para que solo se pueda ingresar números
                            inputMode="numeric"
                            className={`campo-input ${esCampoInvalido('duracion', duracionPartido) ? 'campo-input-error' : ''}`}
                            placeholder="minimo 1, maximo 10 minutos"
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
                            type="text"
                            inputMode="numeric"
                            className={`campo-input ${esCampoInvalido('min', minClubes) ? 'campo-input-error' : ''}`}
                            placeholder="minimo 3 clubes"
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
                            type="text"
                            inputMode="numeric"
                            className={`campo-input ${esCampoInvalido('max', maxClubes) ? 'campo-input-error' : ''}`}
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
                                    maxLength={30}
                                    className={`campo-input ${esCampoInvalido('contrasena', contraseña) ? 'campo-input-error' : ''}`}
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