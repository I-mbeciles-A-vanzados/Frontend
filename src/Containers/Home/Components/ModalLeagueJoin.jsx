import { useState } from "react";
import PlayersSelect from "./PlayersSelect";

import "../../../Styles/Home/ModalFriendlyInvite.css";
import "../../../Styles/Home/ModalLeagueJoin.css";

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
                    id_comportamiento: JSON.parse(selection.comportamientosSeleccionados[id])?.comportamiento_id
                })),
                suplentes: selection.suplentesIds.map((id) => ({ id_jugador: id })),
            },
        };

        if (esPrivada) datos.contrasena = contraseña;

        /*
            Abrimos la pestaña de forma síncrona (antes del await) para que el
            navegador no la bloquee como popup, mismo patrón que ModalLeagueCreate.
        */
        const pestanaLobbyLiga = window.open('about:blank', '_blank');

        try {
            await onUnirse(liga.liga_id, datos)
            // Al unirse con éxito, navegamos la pestaña abierta al lobby de la liga
            pestanaLobbyLiga.location.href = `/liga/${liga.liga_id}`;
            handleCerrar()
        } catch (err) {
            // Si falla la solicitud, cerramos la pestaña abierta y mostramos el error
            pestanaLobbyLiga.close();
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