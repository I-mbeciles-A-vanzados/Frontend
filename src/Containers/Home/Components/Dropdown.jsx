export default function Dropdown({
    title,
    items,
    isOpen,
    onClickBoton,
    className,
    onItemClick
}) {

    return (
        <div className="dropdown-container">
            <button
                className={className}
                onClick={onClickBoton}
            >
                {title}
            </button>

            {isOpen && (
                <ul className="dropdown-list">
                    {items && items.length > 0 ? (
                        items.map((item) => (
                            <li
                                key={item.id}
                                className="dropdown-item"
                                onClick={() => onItemClick && onItemClick(item)}
                            >
                                {item.nombre}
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
