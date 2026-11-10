/*
    Componente que renderiza la lista de clubes en una liga, pasados por parametro como una lista de objetos
*/
export default function ClubsLigaList({ clubesLiga, isLigaIniciada }) {
    if (!clubesLiga) return null;

    return (
        <div className={`${isLigaIniciada ? 'clubs-liga-iniciada-list-container' : 'clubs-liga-list-container'}`}>
            <h2 className="title-clubs-list">CLUBES PARTICIPANTES</h2>

            <div className="clubs-liga-list">
                {clubesLiga.map((club) => {

                return (
                    <div
                        key={club.id}
                        type="button"
                        className = "clubs-liga-card"
                    >
                        <div className="clubs-liga-logo-wrapper">
                            <img src={club.avatar} alt={club.nombre} className="clubs-liga-logo" />
                        </div>

                        <span className="outfit-font text-sm2 txt-white">
                            {club.nombre}
                        </span>
                    </div>
                );
                })}
            </div>
        </div>
    );
}