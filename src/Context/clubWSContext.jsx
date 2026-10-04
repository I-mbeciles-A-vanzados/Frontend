import { useEffect, useState, useContext, useCallback } from "react";

import { ClubSocketContext } from "./createContext";
import { createWSService } from '../Services/WSService';
import { useUserContext } from './createContext';

// Maneja handlers que se realizan siempre independientemente de en que URL se encuentre el usuario
// Para manejar acciones en URLS especificas, se debe importar. (Ejemplo para mensajes toast).
export const ClubWSProv = ({ children }) => {
  const { clubInfo, setListaClubes } = useUserContext(); 
  const clubId = clubInfo?.id;

  const [clubWSocketService] = useState(() => createWSService());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!clubId) return;

    // Listeners del estado de conexión de tu servicio
    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);
    const handleListaClubes = (payload) => {
      const nuevoClubRaw = payload?.datos;
      if (nuevoClubRaw) {
        const clubFormateado = {
          id: nuevoClubRaw.id,
          nombre: nuevoClubRaw.nombre_club,
          logo: nuevoClubRaw.avatar
        };

        setListaClubes((prev) => [clubFormateado, ...(prev || [])]);
      }
    };
    // Suscripcion a eventos
    clubWSocketService.on('connected', handleConnected);
    clubWSocketService.on('disconnected', handleDisconnected);
    clubWSocketService.on('nuevo_club', handleListaClubes);

    // Conexion al canal
    clubWSocketService.connect(`ws/${clubId}`);

    // Limpieza al cerrar sesión o desmontar la app
    return () => {
      clubWSocketService.off('connected', handleConnected);
      clubWSocketService.off('disconnected', handleDisconnected);
      clubWSocketService.off('nuevo_club', handleListaClubes);
      clubWSocketService.disconnect();
    };
  }, [clubId, clubWSocketService]);

  return (
    <ClubSocketContext.Provider value={{ isConnected,
                                         socket: clubWSocketService }}>
      {children}
    </ClubSocketContext.Provider>
  );
};

export const useClubSocket = () => useContext(ClubSocketContext);