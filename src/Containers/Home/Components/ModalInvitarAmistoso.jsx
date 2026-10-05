import { useState, useEffect } from "react";
import "../../../Styles/Home/ModalInvitarAmistoso.css";

export default function ModalInvitarAmistoso({
    isOpen,
    onClose,
    clubInvitado,
    jugadores,
    comportamientos = [],
    onCreateAmistoso
}) {
    const [titularesIds, setTitularesIds] = useState([]);
    const [suplentesIds, setSuplentesIds] = useState([]);
    const [comportamientosSeleccionados, setComportamientosSeleccionados] = useState({});
    // Este estado nos sirve para saber si el usuario esta eligiendo titulares o suplentes
    const [step, setStep] = useState("TITULARES");

    useEffect(() => {
        if (isOpen) {
            setTitularesIds([]);
            setSuplentesIds([]);
            setComportamientosSeleccionados({});
            setStep("TITULARES");
        }
    }, [isOpen]);

    const canSelectSuplentes = titularesIds.length === 3 && titularesIds.every(id => comportamientosSeleccionados[id]);

    useEffect(() => {
        if (step === "TITULARES" && canSelectSuplentes) {
            setStep("SUPLENTES");
        }
    }, [comportamientosSeleccionados, titularesIds, step, canSelectSuplentes]);

    if (!isOpen || !clubInvitado || !jugadores) return null;

    // Handler para la selección de jugadores
    const handleToggle = (jugadorId) => {
        const isTitular = titularesIds.includes(jugadorId);
        const isSuplente = suplentesIds.includes(jugadorId);

        // si se esta eligiendo los titulares
        if (step === "TITULARES") {
            // No se puede elegir un jugador que ya fue elegido como suplente
            if (isSuplente) return;

            // si un jugador ya fue elegido como titular, entonces se deselecciona
            if (isTitular) {
                setTitularesIds(titularesIds.filter(id => id !== jugadorId));
                const newComportamientos = { ...comportamientosSeleccionados };
                delete newComportamientos[jugadorId];
                setComportamientosSeleccionados(newComportamientos);
            } else if (titularesIds.length < 3) {
                const newTitulares = [...titularesIds, jugadorId];
                setTitularesIds(newTitulares);
            }
            // Si se esta eligiendo los suplentes
        } else {
            if (isTitular) return;

            if (isSuplente) {
                setSuplentesIds(suplentesIds.filter(id => id !== jugadorId));
            } else if (suplentesIds.length < 3) {
                setSuplentesIds([...suplentesIds, jugadorId]);
            }
        }
    };

    const isFormValid = titularesIds.length === 3 &&
        suplentesIds.length === 3 &&
        titularesIds.every(id => comportamientosSeleccionados[id]);

    // Handler para enviar el formulario
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isFormValid) return;

        const titularesData = titularesIds.map(id => ({
            id_jugador: id,
            id_comportamiento: Number(comportamientosSeleccionados[id])
        }));

        const suplentesData = suplentesIds.map(id => ({
            id_jugador: id
        }));

        const invId = clubInvitado.club_id;
        onCreateAmistoso(invId, titularesData, suplentesData);
        onClose();
    };

    return (
        <div className="div-modalInvitar">
            <div className="div-formInvitar">
                {/* Titulo del modal */}
                <h2 className="modal-titulo">Invitar a {clubInvitado.nombre}</h2>
                <p className="modal-subtitulo">
                    {step === "TITULARES"
                        ? "Paso 1: Selecciona 3 jugadores TITULARES."
                        : "Paso 2: Selecciona 3 jugadores SUPLENTES."}
                </p>

                {/* Selector de fases, TITULARES - SUPLENTES */}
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

                {/* Formulario */}
                <form onSubmit={handleSubmit}>
                    <div className="jugadores-grid">
                        {/* Lista de jugadores */}
                        {jugadores.map(jugador => {
                            const jId = jugador.jugador_id || jugador.id;
                            const isTitular = titularesIds.includes(jId);
                            const isSuplente = suplentesIds.includes(jId);

                            // Un jugador no puede ser seleccionado en la fase actual si ya fue seleccionado en la otra,
                            // o si la fase actual ya alcanzo el maximo
                            let isDisabled = false;
                            if (step === "TITULARES") {
                                isDisabled = isSuplente || (!isTitular && titularesIds.length >= 3);
                            } else {
                                isDisabled = isTitular || (!isSuplente && suplentesIds.length >= 3);
                            }

                            // Clase y texto que indican el estado del jugador
                            let statusClass = "";
                            let statusText = "Libre";
                            if (isTitular) {
                                statusClass = "is-titular";
                                statusText = "Titular";
                            } else if (isSuplente) {
                                statusClass = "is-suplente";
                                statusText = "Suplente";
                            }

                            // Muestra el jugador, si es titular o suplente se cambia el estilo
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

                                    {/* Muestra los comportamientos de los jugadores */}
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

                    {/* Botones para crear o cancelar */}
                    <div className="modal-acciones">
                        <button type="submit" className="btn-crear" disabled={!isFormValid}>
                            Crear
                        </button>
                        <button type="button" className="btn-cancelar" onClick={onClose}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
