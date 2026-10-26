import { useState } from "react";
import "../../../Styles/Home/ModalFriendlyInvite.css";
import PlayersSelect from "./PlayersSelect";

/*
    Componente que muestra un modal para aceptar un amistoso
    Llamado desde HomeContainer
*/

export default function ModalFriendlyAccept({
    isOpen,
    onClose,
    invitacion,
    jugadores,
    comportamientos = [],
    onAceptarAmistoso
}) {

    // Estado para manejar la selección de jugadores y comportamientos
    const [selection, setSelection] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: {},
        isFormValid: false
    });

    if (!isOpen || !invitacion || !jugadores) return null;

    // Función para manejar el envío del formulario
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selection.isFormValid) return;

        const titulares = selection.titularesIds.map(id => ({
            id_jugador: id,
            id_comportamiento: JSON.parse(selection.comportamientosSeleccionados[id])?.comportamiento_id
        }));

        const suplentes = selection.suplentesIds.map(id => ({
            id_jugador: id
        }));

        const partidoId = invitacion.partido_id;
        onAceptarAmistoso(partidoId, titulares, suplentes);
        onClose();
    };

    const nombreRival = invitacion.club_creador_nombre;

    return (
        <div className="div-modalInvitar">
            <div className="div-formInvitar">
                {/* Titulo del modal */}
                <h2 className="modal-titulo">Aceptar amistoso contra {nombreRival}</h2>

                {/* Formulario */}
                <form onSubmit={handleSubmit}>
                    <PlayersSelect
                        jugadores={jugadores}
                        comportamientos={comportamientos}
                        onSelectionChange={setSelection}
                    />

                    {/* Botones para crear o cancelar */}
                    <div className="modal-acciones">
                        <button type="submit" className="btn-crear" disabled={!selection.isFormValid}>
                            Aceptar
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
