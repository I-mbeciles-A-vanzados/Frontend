import { useNavigate } from "react-router-dom";

import { useFutGameContext } from "../../../Context/createContext";
import "./../../../Styles/LeagueLobby/Fixture.css";

/*
    Componente que renderiza el fixture de la liga, agrupado por fecha.
    Recibe el fixture del backend, que incluye nombre y escudo de cada club.
*/
export default function Fixture({ fixture, clubId }) {
    const navigate = useNavigate();
    const { setPartidoId } = useFutGameContext();

    if (!fixture) return null;

    if (fixture.fechas.length === 0) {
        return (
            <div className="fixture-container">
                <h2 className="title-list">FIXTURE</h2>
                <p className="fixture-mensaje">Problemas para generar los partidos</p>
            </div>
        );
    }

    // Función para renderizar un club con su nombre y avatar
    const renderClub = (nombre, avatar) => (
        <div className="fixture-club">
            {avatar && (
                <img src={avatar} alt={nombre} className="fixture-club-logo" />
            )}
            <span className="outfit-font text-sm2 txt-white">
                {nombre}
            </span>
        </div>
    );

    return (
        <div className="fixture-container">
            <h2 className="title-list">FIXTURE</h2>

            {/* Renderiza cada fecha y sus partidos */}
            {fixture.fechas.map((fecha) => (
                <div key={fecha.numero_fecha} className="fixture-fecha">
                    <h3 className="fixture-fecha-titulo">Fecha {fecha.numero_fecha}</h3>

                    {/* Renderiza cada partido de la fecha */}
                    {fecha.partidos.map((partido) => (
                        <div key={partido.partido_id} className="fixture-partido">

                            {/* Renderiza el club creador */}
                            {renderClub(partido.club_creador_nombre, partido.club_creador_avatar)}

                            <div className="fixture-centro">
                                <span className="fixture-estado">
                                    {/* Mostramos el resultado del partido si está finalizado y tiene goles */}
                                    {partido.estado == "FINALIZADO" && partido.goles_club_creador != null
                                        ? `${partido.goles_club_creador} - ${partido.goles_club_invitado}`
                                        : partido.estado}
                                </span>

                                {/* Botón para ver el partido; si el club del usuario juega, dice "Volver al partido" */}
                                {partido.estado == "JUGANDO" && (() => {
                                    const participa = [partido.club_creador_id, partido.club_invitado_id]
                                        .some((id) => String(id) === String(clubId));
                                    return (
                                    <button
                                        type="button"
                                        className="fixture-boton-ver"
                                        onClick={async () => {
                                            // Guardamos el partidoId y ligaId en sessionStorage
                                            sessionStorage.setItem("partidoLiga", JSON.stringify({ partidoId: partido.partido_id, ligaId: fixture.liga_id }));
                                            await setPartidoId(partido.partido_id);
                                            navigate(`/partido/${partido.partido_id}`);
                                        }}
                                    >
                                        {participa ? "Volver al partido" : "Ver partido"}
                                    </button>
                                    );
                                })()}
                            </div>
                            {renderClub(partido.club_invitado_nombre, partido.club_invitado_avatar)}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
