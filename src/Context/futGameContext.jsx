import { useEffect, useState, useContext, createContext } from "react";
import { createWSService } from '../Services/WSService';

export const FutGameContext = createContext(null);

export const FutGameProvider = ({ children }) => {
  const [futGameWSocketService] = useState(() => createWSService());
  const [isConnected, setIsConnected] = useState(false);
  const [partidoId, setPartidoId] = useState(null);

  useEffect(() => {
    // Si no hay partidoId activo, no conectamos a nada
    if (!partidoId) return;

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);

    futGameWSocketService.on('connected', handleConnected);
    futGameWSocketService.on('disconnected', handleDisconnected);

    // Conexión dinámica usando el partidoId asignado tras la API
    futGameWSocketService.connect(`ws/partido/${partidoId}`);

    return () => {
      futGameWSocketService.off('connected', handleConnected);
      futGameWSocketService.off('disconnected', handleDisconnected);
      futGameWSocketService.disconnect();
    };
  }, [partidoId, futGameWSocketService]);

  // Función para iniciar la conexión con el nuevo partidoId
  const conectarPartido = (PartidoId) => {
    setPartidoId(PartidoId);
  };

  const desconectarPartido = () => {
    setPartidoId(null);
  };

  return (
    <FutGameContext.Provider value={{ 
      isConnected, 
      socket: futGameWSocketService, 
      partidoId, 
      conectarPartido, 
      desconectarPartido 
    }}>
      {children}
    </FutGameContext.Provider>
  );
};

export const useClubSocket = () => useContext(FutGameContext);