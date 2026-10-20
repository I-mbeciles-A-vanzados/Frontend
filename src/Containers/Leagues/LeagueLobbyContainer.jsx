import { useState } from "react";
import { useUserContext } from '../../Context/createContext';
import LeagueLobbyLayout from "./LeagueLobbyLayout";

// ==========================================
// MOCK
// ==========================================
const MOCK_CLUB = {
  id: 1,
  nombre: "Deportivo Córdoba FC",
  logo: "https://via.placeholder.com/150/093314/00FF66?text=DCFC"
};

const MOCK_JUGADORES = [
  { jugador_id: 1, nombre: "Juan Pérez", posicion: "Delantero" },
  { jugador_id: 2, nombre: "Mateo Rossi", posicion: "Centrocampista" },
  { jugador_id: 3, nombre: "Lucas Gómez", posicion: "Defensa Central" },
  { jugador_id: 4, nombre: "Santiago López", posicion: "Lateral Izquierdo" },
  { jugador_id: 5, nombre: "Enzo Fernández", posicion: "Volante" },
  { jugador_id: 6, nombre: "Agustín Martínez", posicion: "Portero" }
];

const MOCK_COMPORTAMIENTOS = [
  { comportamiento_id: 1, nombre: "Asistencia perfecta a entrenamientos" },
  { comportamiento_id: 2, nombre: "Llegada tardía a la práctica (-1pt)" },
  { comportamiento_id: 3, nombre: "Tarjeta amarilla por reclamo" },
  { comportamiento_id: 4, nombre: "Excelente trabajo en equipo" },
  { comportamiento_id: 5, nombre: "Falta injustificada a partido (-2pts)" }
];

const LeagueLobbyContainer = () => {

  // Datos del usuario y del club activo.
  /*const {
    clubInfo,
    comportamientos,
    jugadores,
  } = useUserContext();*/

  const clubInfo = MOCK_CLUB;
  const jugadores = MOCK_JUGADORES;
  const comportamientos = MOCK_COMPORTAMIENTOS;

  const [dropdownAbierto, setDropdownAbierto] = useState(false);

  // Abre o cierra la lista de comportamientos
  const handlerDropdownComportamientos = async () => {
      setDropdownAbierto(!dropdownAbierto)
  }

  return (
    <LeagueLobbyLayout
      clubInfo={clubInfo}
      comportamientos={comportamientos}
      jugadores={jugadores}
      dropdownAbierto={dropdownAbierto}
      handlerDropdownComportamientos={handlerDropdownComportamientos}
    /> 
  );
}

export default LeagueLobbyContainer;