/*
    Componente Dropdown que se utiliza para mostrar listas de jugadores y comportamientos.
    Llamado desde InfoClub
*/
export default function Dropdown({
    titulo,
    items,
    isOpen,
    onClickBoton,
    className,
    onItemClick,
    onCrearClick,
    onModificarItemClick,
    onVerComportamientoClick,
    isComportamientos
}) {
    return (
        <div className="dropdown-container">
            <div className="dropdown-header">
                {/* Título del dropdown */}
                <button
                    className={className}
                    onClick={onClickBoton}
                >
                    {titulo}
                </button>

                {/* Botón para crear un nuevo elemento que se muestra con un " + " */}
                {onCrearClick && (
                    <button
                        className="btn-mas"
                        onClick={(e) => {
                            e.stopPropagation();
                            onCrearClick();
                        }}
                    >
                        +
                    </button>
                )}
            </div>

            {/* Lista de elementos del dropdown */}
            {isOpen && (
                <ul className="dropdown-list">
                    {items && items.length > 0 ? (
                        // Si hay elementos, entonces lo mapeamos y mostramos cada uno
                        items.map((item) => (
                            <li
                                // dependiendo de si es un jugador o un comportamiento, usamos el id correspondiente
                                key={item.jugador_id ?? item.comportamiento_id}
                                className="dropdown-item"
                                onClick={() => onItemClick && onItemClick(item)}
                            >
                                <span className="dropdown-item-nombre" title={item.nombre || item.nombre_jugador}>
                                    {item.nombre || item.nombre_jugador}
                                </span>

                                {/* Botón para modificar un comportamiento (los por defecto no se editan) */}
                                {onModificarItemClick && !item.es_default && (
                                    <button
                                        className="btn-editar-item"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onModificarItemClick(item);
                                        }}
                                    >
                                        _🖍
                                    </button>
                                )}

                                {/* Botón para modificar un comportamiento (los por defecto no se editan) */}
                                {!item.es_default && isComportamientos && (
                                    <button
                                        className="btn-ver-comp"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onVerComportamientoClick(item);
                                        }}
                                    >
                                        👁️‍🗨️
                                    </button>
                                )}
                            </li>
                        ))
                    ) : (
                        // Si no hay elementos, mostramos un mensaje de "Vacío"
                        <li
                            className="dropdown-item dropdown-item-vacio"
                        >
                            Vacío
                        </li>
                    )}
                </ul>
            )}
        </div>
    )
}
