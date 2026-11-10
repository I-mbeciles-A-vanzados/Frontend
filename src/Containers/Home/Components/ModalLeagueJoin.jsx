import { useState } from "react";
import PlayersSelect from "./PlayersSelect";

import "../../../Styles/Home/ModalFriendlyInvite.css";
import "../../../Styles/Home/ModalLeagueJoin.css";
import { useLigaContext } from "../../../Context/createContext";

/*
    Modal para unirse a una liga,
*/
export default function ModalLeagueJoin({
    isOpen = false,
    onClose = () => {},
    liga = null,
    clubId = null,
    onUnirse = () => {},
    jugadores = [],
    comportamientos = [],
}) {
    const { setAlineacion, guardarAlineacionLiga } = useLigaContext();

    const [selection, setSelection] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: [],
        isFormValid: false,
    });
    const [contraseña, setContraseña] = useState("");
    const [mensajeError, setMensajeError] = useState("");

    if (!isOpen || !liga) return null;

    const esPrivada = liga.es_privada;

    const formCompleto = selection.isFormValid && (!esPrivada || contraseña.length > 0)

    const handleSubmit = async (e) => {
        e.preventDefault();

        if(!formCompleto) {
            return
        }

        const datos = {
            club_id: clubId,
            seleccion: {
                titulares: selection.titularesIds.map((id) => ({
                    id_jugador: id,
                    id_comportamiento: selection.comportamientosSeleccionados[id]?.comportamiento_id
                })),
                suplentes: selection.suplentesIds.map((id) => ({ id_jugador: id })),
            },
        };

        if (esPrivada) datos.contrasena = contraseña;

        const titulares = selection.titularesIds.map((id) => {
            const jId = Number(id);
            const infoJugador = jugadores?.find((j) => Number(j.id ?? j.jugador_id) === jId);
            const cId = selection.comportamientosSeleccionados[id]?.comportamiento_id;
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
        
        const suplentes = selection.suplentesIds.map((id) => {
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

        try {
            await onUnirse(liga.liga_id, datos)
            guardarAlineacionLiga(liga.liga_id, clubId, alineacionNueva);
            handleCerrar()
        } catch (err) {
            const status = err.response?.status;
            if (status == 403) {
                setMensajeError("Contraseña incorrecta. Intenta nuevamente.");
            } else if (status == 409) {
                setMensajeError("La liga no está disponible para unirse.");
            } else {
                setMensajeError("Ocurrió un error al intentar unirse a la liga. Intenta nuevamente.");
            }
        }
    }

    const handleCerrar = () => {
        setContraseña("");
        setSelection({
            titularesIds: [],
            suplentesIds: [],
            comportamientosSeleccionados: [],
            isFormValid: false,
        });
        onClose();
        setMensajeError("");
    }

    return (
        <div className="div-modalInvitar">
            <div className="div-form">
                <h2>Unirse a {liga.nombre_liga}</h2>

                <form onSubmit={handleSubmit}>
                    <PlayersSelect
                        jugadores={jugadores}
                        comportamientos={comportamientos}
                        onSelectionChange={setSelection}
                    />

                    {esPrivada && (
                        <div className="campo-grupo">
                            <label className="campo-label" htmlFor="contraseña-liga">Contraseña de la Liga</label>
                            <input
                                id="contraseña-liga"
                                type="password"
                                maxLength={30}
                                className="campo-input"
                                placeholder="Ingrese la contraseña"
                                value={contraseña}
                                onChange={(e) => { setContraseña(e.target.value) }}
                            />
                        </div>
                    )}

                    {mensajeError && (
                        <div className="campo-error" role="alert">
                            {mensajeError}
                        </div>
                    )}

                    <div className="div-acciones">
                        <button
                            type="submit"
                            className="btn-crear"
                            disabled={!formCompleto}
                        >
                            Aceptar
                        </button>
                        <button
                            type="button"
                            className="btn-cancelar"
                            onClick={handleCerrar}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}