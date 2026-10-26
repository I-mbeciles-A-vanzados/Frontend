import { useState } from "react";
import "../../../Styles/Home/ModalFriendlyInvite.css";
import PlayersSelect from "./PlayersSelect";

/*
    Componente que muestra un modal para invitar a un club a un amistoso
    Se llama en HomeContainer
*/
export default function ModalFriendlyInvite({
    isOpen,
    onClose,
    clubInvitado,
    jugadores,
    comportamientos = [],
    onCreateAmistoso
}) {
    const [selection, setSelection] = useState({
        titularesIds: [],
        suplentesIds: [],
        comportamientosSeleccionados: {},
        isFormValid: false
    });

    if (!isOpen || !clubInvitado || !jugadores) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selection.isFormValid) return;

        const titularesData = selection.titularesIds.map(id => ({
            id_jugador: id,
            id_comportamiento: JSON.parse(selection.comportamientosSeleccionados[id])?.comportamiento_id
        }));

        const suplentesData = selection.suplentesIds.map(id => ({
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
