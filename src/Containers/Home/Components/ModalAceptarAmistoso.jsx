import { useState } from "react";
import "../../../Styles/Home/ModalInvitarAmistoso.css";
import SelectorJugadores from "./SelectorJugadores";

export default function ModalAceptarAmistoso({
    isOpen,
    onClose,
    invitacion,
    jugadores,
    comportamientos = [],
    onAceptarAmistoso
}) {
    const [selection, setSelection] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: {},
        isFormValid: false
    });

    if (!isOpen || !invitacion || !jugadores) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selection.isFormValid) return;

        const titulares = selection.titularesIds.map(id => ({
            id_jugador: id,
            id_comportamiento: Number(selection.comportamientosSeleccionados[id])
        }));

        const suplentes = selection.suplentesIds.map(id => ({
            id_jugador: id
        }));

        const partidoId = invitacion.partido_id || invitacion.id;
        onAceptarAmistoso(partidoId, titulares, suplentes);
        onClose();
    };

    const nombreRival = invitacion.club_creador_nombre || invitacion.desafiante || "el rival";

    return (
        <div className="div-modalInvitar">
            <div className="div-formInvitar">
                {/* Titulo del modal */}
                <h2 className="modal-titulo">Aceptar amistoso contra {nombreRival}</h2>

                {/* Formulario */}
                <form onSubmit={handleSubmit}>
                    <SelectorJugadores 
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
