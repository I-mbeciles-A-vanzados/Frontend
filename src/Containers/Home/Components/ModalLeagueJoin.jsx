import { useState } from "react";
import PlayersSelect from "./PlayersSelect";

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
                    id_comportamiento: selection.comportaminetosSeleccionados[id],
                })),
                suplentes: selection.suplentesIds.map((id) => ({ id_jugador: id })),
            },
        };

        if (esPrivada) datos.contrasena = contraseña;

        try {
            await onUnirse(liga.liga_id, datos)
            handleCerrar()
        } catch (err) {
            console.error("Error al unirse a la liga:", err);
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