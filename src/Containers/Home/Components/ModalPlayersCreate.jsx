import { useState } from "react";
import "../../../Styles/Home/ModalPlayersCreate.css";

/*
    Componente que muestra un modal para crear un jugador
    Llamado desde HomeContainer
*/

export default function ModalPlayersCreate({
    isOpen = false,
    onClose = () => { },
    onCrearJugador = () => {}
}) {

    // Estados de los campos del form
    const [nombre, setNombre] = useState("");
    const [dorsal, setDorsal] = useState("");
    const [power, setPower] = useState(60);
    const [agility, setAgility] = useState(60);
    const [control, setControl] = useState(60);
    const [speed, setSpeed] = useState(60);
    const [strength, setStrength] = useState(60);

    // Suma total
    const sumaAtributos = Number(power) + Number(agility) + Number(control) + Number(speed) + Number(strength);
    // Validación de la suma total
    const sumaValida = sumaAtributos === 300;

    // Handler para mandar el form
    function handleCrear(e) {
        // se cancela la recarga de la pag al mandar el form
        e.preventDefault();

        if (!sumaValida) {
            return;
        }

        // datosJugador para pasarle al endpoint
        const datosJugador = {
            nombre_jugador: nombre,
            dorsal: Number(dorsal),
            power: Number(power),
            agility: Number(agility),
            control: Number(control),
            speed: Number(speed),
            strength: Number(strength)
        };

        console.log("Datos enviados al crear jugador:", datosJugador);

        onCrearJugador(datosJugador);

        // Cerramos el modal y reseteamos los valores
        handleCancelar();
    }

    // Resetea todos los valores y cierra el modal
    function handleCancelar() {
        setNombre("");
        setDorsal("");
        setPower(60);
        setAgility(60);
        setControl(60);
        setSpeed(60);
        setStrength(60);
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="div-modalCrearJugador">
            <div className="div-formCrearJugador">

                <h2 className="modal-titulo">Crear Jugador</h2>

                <form onSubmit={handleCrear}>

                    {/* Nombre del Jugador */}
                    <div className="campo-grupo">
                        <label className="campo-label" htmlFor="nombre">Nombre del Jugador</label>
                        <input
                            id="nombre"
                            type="text"
                            className="campo-input"
                            placeholder="Ej: Diego Peralta, Gonzalo Lis"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />
                    </div>

                    {/* Dorsal */}
                    <div className="campo-grupo">
                        <label className="campo-label" htmlFor="dorsal">Número de Camiseta</label>
                        <input
                            id="dorsal"
                            type="number"
                            className="campo-input"
                            placeholder="Ej: 10"
                            min={1}
                            max={99}
                            value={dorsal}
                            onChange={(e) => setDorsal(e.target.value)}
                            required
                        />
                    </div>

                    {/* Atributos */}
                    <div className="atributos-seccion">
                        <div className="atributos-header">
                            <span className="campo-label">PACSS</span>
                            <span className={`suma-badge ${sumaValida ? "suma-ok" : "suma-error"}`}>
                                {sumaAtributos} / 300
                            </span>
                        </div>
                        <p className="atributos-hint">
                            Cada atributo entre 20 y 100. La suma debe ser exactamente 300.
                        </p>

                        {/* Grid para los atributos */}
                        <div className="atributos-grid">
                            {/* Power */}
                            <div className="atributo-item">
                                <div className="atributo-info">
                                    <span className="atributo-nombre">Power</span>
                                    <span className="atributo-desc">Con cuánta fuerza patea</span>
                                </div>
                                <input type="number" className="atributo-numero-input" min={20} max={100} value={power} onChange={(e) => setPower(e.target.value)} />
                            </div>

                            {/* Agility */}
                            <div className="atributo-item">
                                <div className="atributo-info">
                                    <span className="atributo-nombre">Agility</span>
                                    <span className="atributo-desc">Cada cuánto puede volver a patear</span>
                                </div>
                                <input type="number" className="atributo-numero-input" min={20} max={100} value={agility} onChange={(e) => setAgility(e.target.value)} />
                            </div>

                            {/* Control */}
                            <div className="atributo-item">
                                <div className="atributo-info">
                                    <span className="atributo-nombre">Control</span>
                                    <span className="atributo-desc">Desde qué distancia alcanza a tocar la pelota</span>
                                </div>
                                <input type="number" className="atributo-numero-input" min={20} max={100} value={control} onChange={(e) => setControl(e.target.value)} />
                            </div>

                            {/* Speed */}
                            <div className="atributo-item">
                                <div className="atributo-info">
                                    <span className="atributo-nombre">Speed</span>
                                    <span className="atributo-desc">Qué tan rápido corre y acelera</span>
                                </div>
                                <input type="number" className="atributo-numero-input" min={20} max={100} value={speed} onChange={(e) => setSpeed(e.target.value)} />
                            </div>

                            {/* Strength */}
                            <div className="atributo-item">
                                <div className="atributo-info">
                                    <span className="atributo-nombre">Strength</span>
                                    <span className="atributo-desc">Cuánto se impone en los choques</span>
                                </div>
                                <input type="number" className="atributo-numero-input" min={20} max={100} value={strength} onChange={(e) => setStrength(e.target.value)} />
                            </div>

                        </div>
                    </div>

                    {/* Botones para crear o cancelar */}
                    <div className="modal-acciones">
                        <button type="submit" className="btn-crearJugador" disabled={!sumaValida}>
                            Crear
                        </button>
                        <button type="button" className="btn-noCrearJugador" onClick={handleCancelar}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}