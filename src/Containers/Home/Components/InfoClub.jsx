import "../../../Styles/Home/InfoClub.css"

/*
    Componente que muestra la información del club.
    Recibe "club" como prop desde HomeContainer.
    Si club es null, muestra "Cargando..." mientras se espera la respuesta de la API.
*/
export default function InfoClub({ club }) {
    return (
        <div className="InfoClub">
            {/* Nombre [x] + Logo [x] + Puntos + Jugadores [x] + Comportamientos[x] */}

            {club ? (
                <>
                    <img src={club.logo} alt={club.nombre} />
                    <h1>{club.nombre}</h1>
                </>
            ) : (
                <p>Cargando...</p>
            )}

            <button className="btn-jugadores">Jugadores</button>
            <button className="btn-comportamientos">Comportamientos</button>
        </div>
    )
}
