import "./../../../Styles/LeagueLobby/TablaPosiciones.css";

/*
    Componente que renderiza la tabla de puntuación de la liga.
    Recibe la clasificación como una lista de objetos ordenada por posición.
*/
export default function TablaPosiciones({ tabla }) {
    if (!tabla) return null;

    return (
        <div className="tabla-posiciones-container">
            <h2 className="title-list">TABLA DE PUNTUACIÓN</h2>

            {/* Tabla de puntuación */}
            <table className="tabla-posiciones">
                {/* Encabezado de la tabla */}
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Club</th>
                        <th>PJ</th>
                        <th>PG</th>
                        <th>PE</th>
                        <th>PP</th>
                        <th>GF</th>
                        <th>GC</th>
                        <th>DG</th>
                        <th>Pts</th>
                    </tr>
                </thead>

                {/* Filas de la tabla */}
                <tbody>
                    {tabla.map((fila) => (
                        // Renderizamos cada fila de la tabla con los datos del club
                        <tr key={fila.club_id}>
                            <td>{fila.posicion}</td>
                            <td className="tabla-posiciones-club">
                                {fila.avatar && (
                                    <img src={fila.avatar} alt={fila.nombre} className="tabla-posiciones-logo" />
                                )}
                                <span>{fila.nombre}</span>
                            </td>
                            <td>{fila.partidos_jugados}</td>
                            <td>{fila.victorias}</td>
                            <td>{fila.empates}</td>
                            <td>{fila.derrotas}</td>
                            <td>{fila.goles_a_favor}</td>
                            <td>{fila.goles_en_contra}</td>
                            <td>{fila.diferencia_gol}</td>
                            <td>{fila.puntos}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
