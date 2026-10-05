import { useEffect, useState } from "react";

import { ClubSocketContext } from "./createContext";
import { createWSService } from '../Services/WSService';
import { useUserContext } from './createContext';

// Maneja handlers que se realizan siempre independientemente de en que URL se encuentre el usuario
// Para manejar acciones en URLS especificas, se debe importar. (Ejemplo para mensajes toast).
export const ClubWSProv = ({ children }) => {
  const { clubInfo, setListaClubes, setListaClubesInvitados } = useUserContext();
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
          club_id: nuevoClubRaw.id,
          nombre: nuevoClubRaw.nombre_club,
          avatar: nuevoClubRaw.avatar
        };

        setListaClubes((prev) => [clubFormateado, ...(prev || [])]);
      }
    };

    const handleRechazado = (payload) => {
      const payloadId = payload.amistoso_id;

      // Filtramos la lista de clubes invitados para remover el que fue rechazado
      if (setListaClubesInvitados) {
        setListaClubesInvitados(prev => {
          if (!payloadId) {
            console.warn("Evento 'rechazado' recibido pero no se pudo determinar el amistoso_id", payload);
            return prev;
          }
          return (prev || []).filter(inv => {
            const invId = inv.amistoso_id;
            return String(invId) !== String(payloadId);
          });
        });
      }
    };

    // Suscripcion a eventos
    clubWSocketService.on('connected', handleConnected);
    clubWSocketService.on('disconnected', handleDisconnected);
    clubWSocketService.on('nuevo_club', handleListaClubes);
    clubWSocketService.on('amistoso_rechazado', handleRechazado);

    // Conexion al canal
    clubWSocketService.connect(`ws/${clubId}`);

    // Limpieza al cerrar sesión o desmontar la app
    return () => {
      clubWSocketService.off('connected', handleConnected);
      clubWSocketService.off('disconnected', handleDisconnected);
      clubWSocketService.off('nuevo_club', handleListaClubes);
      clubWSocketService.off('amistoso_rechazado', handleRechazado);
      clubWSocketService.disconnect();
    };
  }, [clubId, clubWSocketService, setListaClubes, setListaClubesInvitados]);

  return (
    <ClubSocketContext.Provider value={{
      isConnected,
      socket: clubWSocketService
    }}>
      {children}
    </ClubSocketContext.Provider>
  );
};