import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';

import { useUserContext, useLigaContext, useLigaWSContext } from '../../Context/createContext';
import LeagueLobbyLayout from "./LeagueLobbyLayout";

const LeagueLobbyContainer = () => {

  // Datos del usuario y del club activo.
  const {
    clubInfo,
    comportamientos,
  } = useUserContext();

  const { ligaId } = useParams();
  const { conectarLiga } = useLigaWSContext();
  const { ligaClubes } = useLigaContext();

  useEffect(() => {
    if (ligaId) {
      conectarLiga(ligaId);
    }
  }, [ligaId, conectarLiga]);
  const [dropdownAbierto, setDropdownAbierto] = useState(false);

  // Abre o cierra la lista de comportamientos
  const handlerDropdownComportamientos = async () => {
      setDropdownAbierto(!dropdownAbierto)
  }

  return (
    <LeagueLobbyLayout
      clubInfo={clubInfo}
      comportamientos={comportamientos}
      dropdownAbierto={dropdownAbierto}
      handlerDropdownComportamientos={handlerDropdownComportamientos}
      ligaClubes={ligaClubes}
    /> 
  );
}

export default LeagueLobbyContainer;