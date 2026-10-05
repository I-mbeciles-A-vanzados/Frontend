import { useState, useEffect } from "react";

export default function SelectorJugadores({
    jugadores,
    comportamientos = [],
    onSelectionChange
}) {
    const [titularesIds, setTitularesIds] = useState([]);
    const [suplentesIds, setSuplentesIds] = useState([]);
    const [comportamientosSeleccionados, setComportamientosSeleccionados] = useState({});
    const [step, setStep] = useState("TITULARES");

    const canSelectSuplentes = titularesIds.length === 3 && titularesIds.every(id => comportamientosSeleccionados[id]);

    useEffect(() => {
        if (step === "TITULARES" && canSelectSuplentes) {
            setStep("SUPLENTES");
        }
    }, [comportamientosSeleccionados, titularesIds, step, canSelectSuplentes]);

    useEffect(() => {
        const isFormValid = titularesIds.length === 3 &&
            suplentesIds.length === 3 &&
            titularesIds.every(id => comportamientosSeleccionados[id]);
            
        if (onSelectionChange) {
            onSelectionChange({
                titularesIds,
                suplentesIds,
                comportamientosSeleccionados,
                isFormValid
            });
        }
    }, [titularesIds, suplentesIds, comportamientosSeleccionados, onSelectionChange]);

    const handleToggle = (jugadorId) => {
        const isTitular = titularesIds.includes(jugadorId);
        const isSuplente = suplentesIds.includes(jugadorId);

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
            if (isTitular) return;

            if (isSuplente) {
                setSuplentesIds(suplentesIds.filter(id => id !== jugadorId));
            } else if (suplentesIds.length < 3) {
                setSuplentesIds([...suplentesIds, jugadorId]);
            }
        }
    };

    return (
        <div className="selector-jugadores-container">
            <p className="modal-subtitulo">
                {step === "TITULARES"
                    ? "Paso 1: Selecciona 3 jugadores TITULARES."
                    : "Paso 2: Selecciona 3 jugadores SUPLENTES."}
            </p>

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

            <div className="jugadores-grid">
                {jugadores.map(jugador => {
                    const jId = jugador.jugador_id || jugador.id;
                    const isTitular = titularesIds.includes(jId);
                    const isSuplente = suplentesIds.includes(jId);

                    let isDisabled = false;
                    if (step === "TITULARES") {
                        isDisabled = isSuplente || (!isTitular && titularesIds.length >= 3);
                    } else {
                        isDisabled = isTitular || (!isSuplente && suplentesIds.length >= 3);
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

                            {isTitular && (
                                <div className="jugador-comportamiento" onClick={(e) => e.stopPropagation()}>
                                    <select
                                        value={comportamientosSeleccionados[jId] || ""}
                                        onChange={(e) => setComportamientosSeleccionados({ ...comportamientosSeleccionados, [jId]: e.target.value })}
                                        className="select-comportamiento"
                                    >
                                        <option value="" disabled>Comportamiento</option>
                                        {comportamientos.map(c => {
                                            const cId = c.comportamiento_id ?? c.id;
                                            return <option key={cId} value={cId}>{c.nombre}</option>;
                                        })}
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
