import { useState } from "react";

import "../../../Styles/Home/LeaguesList.css";
/*
    Componente que renderiza la lista de ligas existentes.
*/
const ESTADO_ABIERTA = "ABIERTA";
const ESTADO_INICIADA = "INICIADA";

export default function LeaguesList({ ligas, currentClubId, onUnirseClick, cantidadJugadores }) {
    const [ligasSeleccionadasIds, setLigasSeleccionadasIds] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const ligasFiltradas = (ligas || []).filter((liga) =>
        liga.nombre_liga?.toLowerCase().includes(busqueda.toLowerCase().trim())
    );

    return (
        <div className="sett-liga-list-container">
            <h2 className="grotesk-font text-sm txt-pgreen title-list">UNIRSE A UNA LIGA</h2>

            {/* Buscador */}
            <div className="contenedor-busqueda">
                <input
                    type="text"
                    className="busqueda-liga-input outfit-font text-sm txt-white"
                    placeholder="Buscar liga..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            {/* Lista ligas */}
            <div className="sett-liga-list">
                {ligas.length === 0 ? (
                    <p className="grotesk-font txt-white text-sm"
                        style={{ textAlign: "center", margin: "auto 0"
                    }}>
                        No hay ligas disponibles 😞 ...
                        Pero puedes ser el primero en crearla! 🥳
                    </p>
                ) : ligasFiltradas.length === 0 ? (
                    <p className="grotesk-font txt-white text-sm"
                        style={{ textAlign: "center", margin: "auto 0"
                    }}>
                        No se encontraron ligas con el nombre "{busqueda}".
                    </p>
                ) : (
                    ligasFiltradas.map((liga) => {
                        const isSelected = ligasSeleccionadasIds.includes(liga.liga_id);
                        const isCreador = liga.creador_id === currentClubId;

                        // Liga abierta: se puede unir cualquier club que no sea el creador
                        const puedeUnirse = liga.estado === ESTADO_ABIERTA && liga.creador_id != currentClubId;
                        // Liga iniciada: solo pueden volver a entrar los clubes que ya pertenecen a ella
                        const puedeReingresar = liga.estado === ESTADO_INICIADA && liga.participa;

                        return (
                            <div
                                key={liga.liga_id}
                                className={`sett-liga-card ${isCreador ? "es-creador" : ""}`}
                                data-tooltip={!isSelected ? "Click para ver detalles" : undefined}
                                onClick={() => setLigasSeleccionadasIds((prevIds) => 
                                    prevIds.includes(liga.liga_id)
                                        ? prevIds.filter((prevId) => prevId !== liga.liga_id)
                                        : [...prevIds, liga.liga_id]
                                )}
                            >
                                <div className="liga">
                                    <div className="liga-header">
                                        <div className="liga-titulos">
                                            <span className="outfit-font text-sm2 txt-white nombre-liga">
                                                {liga.nombre_liga}
                                            </span>

                                            {/* Creador */}
                                            {isCreador && (
                                                <span className="badge-creador">
                                                    🜲 Tu Liga
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {isSelected && (
                                        <div className="detalles-liga">
                                            <p><strong>Duración de partidos:</strong> {liga.duracion_partido} min</p>
                                            <p><strong>Equipos:</strong> {liga.min_equipos} mínimo ~ {liga.max_equipos} máximo</p>
                                            <p>
                                                <strong>Tipo:</strong>
                                                <span className={liga.es_privada ? "txt-privada" : "txt-publica"}>
                                                    {liga.es_privada ? "Privada 凸( •̀_•́ )凸" : "Pública ദ്ദി(˵ •̀ ᴗ - ˵ ) ✧ "}
                                                </span>
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Contenedor derecho: Estado + Botón */}
                                <div className="sett-liga-derecha">
                                    {liga.estado && (
                                        <span className={(liga.estado === "ABIERTA") 
                                            ? "liga-estado liga-abierta"
                                            : "liga-estado liga-en-curso"}>
                                            {liga.estado}
                                        </span>
                                    )}

                                    {(puedeUnirse || puedeReingresar) && (
                                        <div className="sett-liga-unirse">
                                            <button
                                                type="button"
                                                className="btn-unirse"
                                                disabled={puedeUnirse && cantidadJugadores < 6}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onUnirseClick(liga);
                                                }}
                                            >
                                                Unirse
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}