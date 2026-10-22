/*
    Modal para unirse a una liga,
*/
export default function ModalLeagueJoin({
    isOpen = false,
    onClose = () => {},
    liga = null,
    clubId = null,
    onUnirse = () => {},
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
        <>
        </>
    )
}