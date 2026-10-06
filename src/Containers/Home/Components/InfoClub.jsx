import "../../../Styles/Home/InfoClub.css"
import Dropdown from "./Dropdown"

/*
    Componente que muestra la información del club.
    Recibe "club", "comportamientos", "jugadores" y los props para los dropdowns desde HomeContainer.
    Si club es null, muestra "Cargando..." mientras se espera la respuesta de la API.
*/
export default function InfoClub({
    club,
    comportamientos,
    jugadores,
    dropdownComportamientos,
    handlerDropdownComportamientos,
    dropdownJugadores,
    handlerDropdownJugadores,
    onComportamientoClick,
    onCrearJugadorClick,
}) {

    return (
        <div className="InfoClub">
            {/* Nombre [x] + Logo [x] + Puntos + Jugadores [x] + Comportamientos[x] */}

            {/*
                Aca se muestra el club con nombre y logo
                Ver cuando este listo el endpoint como mostrar los datos
            */}
            {club ? (
                <>
                    <img src={club.logo} alt={club.nombre} />
                    <h1>{club.nombre}</h1>
                </>
            ) : (
                <p>Cargando...</p>
            )}

            {/* Dropdown de jugadores */}
            <Dropdown
                title="Jugadores"
                items={jugadores}
                isOpen={dropdownJugadores}
                onClickBoton={handlerDropdownJugadores}
                className="btn-jugadores"
                onCrearClick={onCrearJugadorClick}
            />

            {/* Dropdown de comportamientos */}
            <Dropdown
                title="Comportamientos"
                items={comportamientos}
                isOpen={dropdownComportamientos}
                onClickBoton={handlerDropdownComportamientos}
                className="btn-comportamientos"
                onItemClick={onComportamientoClick}
            />
        </div>
    )
}
