import "../../../Styles/Home/InfoClub.css"

/*
    Componente que muestra la información del club.
    Recibe "club", "comportamientos", "dropdown" y "handlerDropdown" como props desde HomeContainer.
    Si club es null, muestra "Cargando..." mientras se espera la respuesta de la API.
*/
export default function InfoClub({
    club,
    comportamientos,
    dropdown,
    handlerDropdown,
    onComportamientoClick,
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

            {/* Botones para Listar Jugadores/Comportamientos */}
            <button className="btn-jugadores">Jugadores</button>

            {/* Dropdown de comportamientos */}
            <div className="dropdown-comportamientos">

                {/* <div className="div-crearComportamiento">
                    <button
                        className="btn-crear-comportamiento"
                        title="Crear Comportamiento"
                    >
                        +
                    </button>
                </div> */}

                <button
                    className="btn-comportamientos"
                    onClick={handlerDropdown}
                >
                    Comportamientos
                </button>

                {/* si el dropdown esta abierto muestra la lista o "Vacío" */}
                {dropdown && (

                    <ul className="list-comportamientos">
                        {comportamientos && comportamientos.length > 0 ? (
                            comportamientos.map((c) => (

                                <li
                                    key={c.id}
                                    className="item-comportamiento"
                                    onClick={() => onComportamientoClick(c)}
                                >
                                    {c.nombre}
                                </li>
                            ))
                        ) : (
                            <li className="item-comportamiento item-vacio">
                                Vacío
                            </li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    )
}
