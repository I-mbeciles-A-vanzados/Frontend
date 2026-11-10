import { useEffect, useState } from "react";
import "../../../Styles/Home/PlayersSelect.css";
/*
    Componente que permite seleccionar jugadores titulares y suplentes para un amistoso
    Se llama en ModalInvitarAmistoso
*/
export default function PlayersSelect({
    jugadores,
    comportamientos = [],
    onSelectionChange
}) {
    const [titularesIds, setTitularesIds] = useState([]);
    const [suplentesIds, setSuplentesIds] = useState([]);
    const [comportamientosSeleccionados, setComportamientosSeleccionados] = useState({});
    const [step, setStep] = useState("TITULARES");

    const canSelectSuplentes = titularesIds.length === 3 && titularesIds.every(id => comportamientosSeleccionados[id]);

    // Transicion de titulares -> suplentes si ya se seleccionaron 3 titulares con comportamiento
    useEffect(() => {
        if (step === "TITULARES" && canSelectSuplentes) {
            setStep("SUPLENTES");
        }
    }, [comportamientosSeleccionados, titularesIds, step, canSelectSuplentes]);

    // Validacion del formulario y envio de datos al componente padre
    useEffect(() => {
        const isFormValid = 
            titularesIds.length === 3 &&
            suplentesIds.length === 3 &&
            // Verificamos que todos los titulares tengan comportamiento seleccionado
            titularesIds.every((id) => 
                comportamientosSeleccionados[id] && 
                comportamientosSeleccionados[id]?.comportamiento_id != null
            );

        if (onSelectionChange) {
            onSelectionChange({
                titularesIds,
                suplentesIds,
                comportamientosSeleccionados,
                isFormValid
            });
        }
    }, [titularesIds, suplentesIds, comportamientosSeleccionados, onSelectionChange]);

    // Maneja la seleccion y deseleccion de jugadores titulares y suplentes
    const handleToggle = (jugadorId) => {
        const isTitular = titularesIds.includes(jugadorId);
        const isSuplente = suplentesIds.includes(jugadorId);

        // Si estamos seleccionando titulares, no podemos seleccionar suplentes y viceversa
        if (step === "TITULARES") {
            if (isSuplente) return;

            if (isTitular) {
                setTitularesIds(titularesIds.filter(id => id !== jugadorId));
                const newComportamientos = { ...comportamientosSeleccionados };
                delete newComportamientos[jugadorId];
                setComportamientosSeleccionados(newComportamientos);
            } else if (titularesIds.length < 3) {
                setTitularesIds([...titularesIds, jugadorId]);
            }
        } else {
            /*
                Al hacer click en un jugador titular =>
                    * Se lo elimina de los titulares.
                    * Se borra el comportamiento asignado.
                    * Y se vuelve al paso de titualares para que pueda elegir otro.
            */
            if (isTitular) {
                // Quitamos al jugador de la lista de titulares
                setTitularesIds(titularesIds.filter(id => id !== jugadorId));

                // Le borramos el comportamiento que tenía seleccionado
                const copiaComportamiento = { ...comportamientosSeleccionados };
                delete copiaComportamiento[jugadorId];
                setComportamientosSeleccionados(copiaComportamiento);

                setStep("TITULARES");

                return;
            }

            if (isSuplente) {
                setSuplentesIds(suplentesIds.filter(id => id !== jugadorId));
            } else if (suplentesIds.length < 3) {
                setSuplentesIds([...suplentesIds, jugadorId]);
            }
        }
    };

    return (
        <div className="selector-jugadores-container">
            {/* Indicador de paso actual */}
            <p className="modal-subtitulo">
                {step === "TITULARES"
                    ? "Paso 1: Selecciona 3 jugadores TITULARES."
                    : "Paso 2: Selecciona 3 jugadores SUPLENTES."}
            </p>

            {/* Selector de fase */}
            <div className="fase-selector">
                <button
                    type="button"
                    className={`btn-fase ${step === "TITULARES" ? "active" : ""}`}
                    onClick={() => setStep("TITULARES")}
                >
                    Titulares ({titularesIds.length}/3)
                </button>
                <button
                    type="button"
                    className={`btn-fase ${step === "SUPLENTES" ? "active" : ""}`}
                    onClick={() => setStep("SUPLENTES")}
                    disabled={!canSelectSuplentes}
                >
                    Suplentes ({suplentesIds.length}/3)
                </button>
            </div>

            {/* Lista de jugadores */}
            <div 
                className="jugadores-grid"
                style={{ gridTemplateColumns: `repeat(${jugadores.length >= 12 ? 4 : jugadores.length >= 6 ? 3 : 2}, 1fr)` }}
            >
                {jugadores.map(jugador => {
                    const jId = jugador.jugador_id || jugador.id;
                    const isTitular = titularesIds.includes(jId);
                    const isSuplente = suplentesIds.includes(jId);

                    let isDisabled = false;
                    {/* Desactivamos el jugador si ya está seleccionado en otra categoría o si se ha alcanzado el límite de selección */ }
                    if (step === "TITULARES") {
                        isDisabled = isSuplente || (!isTitular && titularesIds.length >= 3);
                    } else {
                        /* 
                            solo deshabilitar los que no son ni titulares ni suplentes
                            y ya se alcanzó el máximo de suplentes.
                            Los titulares quedan clickeables para poder deseleccionarlos.
                        */
                        isDisabled = !isTitular && !isSuplente && suplentesIds.length >= 3;
                    }

                    let statusClass = "";
                    let statusText = "Libre";
                    if (isTitular) {
                        statusClass = "is-titular";
                        statusText = "Titular";
                    } else if (isSuplente) {
                        statusClass = "is-suplente";
                        statusText = "Suplente";
                    }

                    return (
                        // Renderizamos cada jugador con su estado y comportamiento si es titular
                        <div
                            key={jId}
                            className={`jugador-item ${statusClass} ${isDisabled ? 'is-disabled' : ''}`}
                            onClick={() => !isDisabled && handleToggle(jId)}
                        >
                            <div className="jugador-info">
                                <span className="jugador-dorsal">#{jugador.dorsal}</span>
                                <span className="jugador-nombre">{jugador.nombre_jugador || jugador.nombre}</span>
                            </div>
                            <div className="jugador-status">
                                {statusText}
                            </div>

                            {/* Renderizamos el selector de comportamiento solo si el jugador es titular */}
                            {isTitular && (
                                <div className="jugador-comportamiento" onClick={(e) => e.stopPropagation()}>
                                    <select
                                        value={comportamientosSeleccionados[jId]?.comportamiento_id || ""}
                                        onChange={(e) => {
                                            const comp_id = e.target.value;
                                            const compSelec = comportamientos.find(c => String(c.comportamiento_id) === comp_id);
                                            
                                            setComportamientosSeleccionados({ 
                                                ...comportamientosSeleccionados, 
                                                [jId]: { 
                                                    comportamiento_id: compSelec.comportamiento_id,
                                                    nombre: compSelec.nombre
                                                }
                                            });
                                        }}
                                        className="select-comportamiento"
                                    >
                                        <option key="comportamiento-default" value="" disabled>Comportamiento</option>
                                        {comportamientos.map(c => (
                                            <option key={c.comportamiento_id} value={c.comportamiento_id}>
                                                {c.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
