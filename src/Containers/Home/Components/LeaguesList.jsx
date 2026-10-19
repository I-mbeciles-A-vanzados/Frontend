import { useState } from "react";
import { useUserContext } from '../../../Context/createContext';

import "../../../Styles/Home/LeaguesList.css"
/*
    Componente que renderiza la lista de ligas existentes.
*/
export default function LeaguesList({ ligas, onUnirseClick }) {
    ligas = [
        {
        liga_id: 1,
        nombre: "Liga Champions Nocturna",
        nombre_liga: "Liga Champions Nocturna",
        duracion_partido: 90,
        min_equipos: 8,
        max_equipos: 16,
        es_privada: false,
        contrasena: null,
        creador_club_id: 1
        },
        {
        liga_id: 2,
        nombre: "Torneo Privado PRO",
        nombre_liga: "Torneo Privado PRO",
        duracion_partido: 60,
        min_equipos: 4,
        max_equipos: 8,
        es_privada: true,
        contrasena: "clave123",
        creador_club_id: 204
        },
        {
        liga_id: 3,
        nombre: "Copa Amistosa de Fin de Semana",
        nombre_liga: "Copa Amistosa de Fin de Semana",
        duracion_partido: 45,
        min_equipos: 6,
        max_equipos: 12,
        es_privada: false,
        contrasena: null,
        creador_club_id: 305
        },
        {
        liga_id: 4,
        nombre: "Liga Élite 5v5",
        nombre_liga: "Liga Élite 5v5",
        duracion_partido: 40,
        min_equipos: 10,
        max_equipos: 20,
        es_privada: true,
        contrasena: "elite2026",
        creador_club_id: 112
        }
    ];

    const [ligasSeleccionadasIds, setLigasSeleccionadasIds] = useState([]);

    const { clubInfo } = useUserContext();

    return (
        <div className="sett-liga-list-container">
            <h2 className="grotesk-font text-sm txt-pgreen title-list">UNIRSE A UNA LIGA</h2>
                <div className="sett-liga-list">
                    {ligas.length === 0 ? (
                        <p className="grotesk-font txt-white text-sm"
                        style={{ textAlign: "center", margin: "auto 0" }}>
                            No hay ligas disponibles 😞 ...
                            Pero puedes ser el primero en crearla! 🥳
                        </p>
                    ) : (
                    ligas.map((liga) => {
                        const isSelected = ligasSeleccionadasIds.includes(liga.liga_id);

                        return (
                            <div
                                key={liga.liga_id}
                                className={`sett-liga-card`}
                                onClick={() => setLigasSeleccionadasIds((prevIds) => 
                                    prevIds.includes(liga.liga_id)
                                        ? prevIds.filter((prevId) => prevId !== liga.liga_id)
                                        : [...prevIds, liga.liga_id]
                                )}
                            >

                                <div className="liga">
                                    <span className="outfit-font txt-white">
                                        {liga.nombre}
                                    </span>
                                    {isSelected && (
                                        <div className="detalles-liga">
                                            <p><strong>Duración de partidos:</strong> {liga.duracion_partido} min</p>
                                            <p><strong>Equipos:</strong> {liga.min_equipos} minimo ~ {liga.max_equipos} máximo</p>
                                            <p><strong>Tipo:</strong> {liga.es_privada ? "Privada 凸( •̀_•́ )凸" : "Pública ദ്ദി(˵ •̀ ᴗ - ˵ ) ✧ "}</p>
                                        </div>
                                    )}
                                </div>

                                {!(liga.creador_club_id == clubInfo.id) && (
                                    <div className="sett-liga-unirse">
                                        <button
                                            type="button"
                                            className="btn-unirse"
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
                        );
                    })
                )}
            </div>
        </div>
    );
}