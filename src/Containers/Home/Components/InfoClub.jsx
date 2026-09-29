import "../../../Styles/Home/InfoClub.css"

/*
    Componente que muestra la información del club.
    Recibe "club", "comportamientos", "dropdown" y "handlerDropdown" como props desde HomeContainer.
    Si club es null, muestra "Cargando..." mientras se espera la respuesta de la API.
*/
export default function InfoClub({ club, comportamientos, dropdown, handlerDropdown }) {

    return (
        <div className="InfoClub">
            {/* Nombre [x] + Logo [x] + Puntos + Jugadores [x] + Comportamientos[x] */}

            {/* Aca se muestra el club con nombre y logo */}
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
                <button
                    className="btn-comportamientos"
                    onClick={handlerDropdown}
                >
                    Comportamientos
                </button>

                {/* si el dropdown esta abierto y hay comportamientos */}
                {dropdown && comportamientos && (
                    <ul className="list-comportamientos">
                        {comportamientos.map((c) => (
                            <li key={c.id} className="item-comportamiento">
                                {c.nombre}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
