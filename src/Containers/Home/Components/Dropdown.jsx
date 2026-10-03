export default function Dropdown({
    title,
    items,
    isOpen,
    onClickBoton,
    className,
    onItemClick,
    onCrearClick
}) {

    return (
        <div className="dropdown-container">
            <div className="dropdown-header">
                <button
                    className={className}
                    onClick={onClickBoton}
                >
                    {title}
                </button>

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

            {isOpen && (
                <ul className="dropdown-list">
                    {items && items.length > 0 ? (
                        // verificamos si tiene id o jugador_id para usarlo como key, sino usamos index
                        // index no es lo mejor para usarlo como key, pero es una solución temporal si no hay id
                        items.map((item, index) => (
                            <li
                                key={item.id || item.jugador_id || index}
                                className="dropdown-item"
                                onClick={() => onItemClick && onItemClick(item)}
                            >
                                {item.nombre || item.nombre_jugador}
                            </li>
                        ))
                    ) : (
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
