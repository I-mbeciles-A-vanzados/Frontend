import { useState } from "react";
import { useUserContext } from '../../Context/createContext';
import LeagueLobbyLayout from "./LeagueLobbyLayout";

const LeagueLobbyContainer = () => {

  // Datos del usuario y del club activo.
  const {
    clubInfo,
    comportamientos,
    jugadores,
  } = useUserContext();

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