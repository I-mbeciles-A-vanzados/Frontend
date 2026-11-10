import "../../../Styles/Home/InfoClub.css"
import Dropdown from "./Dropdown"

/*
    Componente que muestra la información del club
    Llamado desde HomeContainer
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
    onModificarComportamientoClick,
    onVerComportamientoClick,
    onCrearComportamientoClick
}) {

    return (
        <div className="InfoClub">
            {/* Aca se muestra el club con nombre y logo */}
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
                titulo="Jugadores"
                items={jugadores}
                isOpen={dropdownJugadores}
                onClickBoton={handlerDropdownJugadores}
                className="btn-jugadores"
                onCrearClick={onCrearJugadorClick}
                isComportamientos={false}
            />

            {/* Dropdown de comportamientos */}
            <Dropdown
                titulo="Comportamientos"
                items={comportamientos}
                isOpen={dropdownComportamientos}
                onClickBoton={handlerDropdownComportamientos}
                className="btn-comportamientos"
                onItemClick={onComportamientoClick}
                onModificarItemClick={onModificarComportamientoClick}
                onVerComportamientoClick={onVerComportamientoClick}
                onCrearClick={onCrearComportamientoClick}
                isComportamientos={true}
            />
        </div>
    )
}
