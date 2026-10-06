import { useCallback, useEffect, useRef, useState } from "react";

import { FutGameContext, useUserContext } from "./createContext";
import { createWSService } from '../Services/WSService';

const normalizarClub = (club) => ({
  ...club,
  id: club.id ?? club.club_id,
  nombre: club.nombre ?? club.nombre_club,
  avatar: club.avatar,
  jugadoresTitulares: club.jugadoresTitulares ?? club.jugadores_titulares ?? club.titulares ?? [],
  jugadoresSuplentes: club.jugadoresSuplentes ?? club.jugadores_suplentes ?? club.suplentes ?? [],
});

export const FutGameProvider = ({ children }) => {
  const { listaClubes } = useUserContext();
  const listaClubesRef = useRef(listaClubes);
  
  useEffect(() => {
    listaClubesRef.current = listaClubes;
  }, [listaClubes]);
  const [futGameWSocketService] = useState(() => createWSService());
  const [isConnected, setIsConnected] = useState(false);
  const [partidoId, setPartidoId] = useState(null);
  const partidoIdRef = useRef(null);
  const [clubDer, setClubDer] = useState();
  const [clubIzq, setClubIzq] = useState();

  useEffect(() => {
    // Si no hay partidoId activo, no conectamos a nada
    if (!partidoId) return;

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);
    const handleInicioPartido = (data) => {
      const match = data?.datos ?? data?.data ?? data?.partido ?? data;
      const rightClub = match?.club_derecha ?? match?.clubDerecha ?? match?.clubes?.derecha;
      const leftClub = match?.club_izquierda ?? match?.clubIzquierda ?? match?.clubes?.izquierda;

      if (!rightClub || !leftClub) return;

      const rightId = rightClub.club_id || rightClub.id;
      const leftId = leftClub.club_id || leftClub.id;

      const rightExtra = listaClubesRef.current?.find(c => String(c.club_id || c.id) === String(rightId)) || {};
      const leftExtra = listaClubesRef.current?.find(c => String(c.club_id || c.id) === String(leftId)) || {};

      setClubDer(normalizarClub({ ...rightClub, nombre: rightExtra.nombre || rightClub.nombre, avatar: rightExtra.avatar || rightClub.avatar }));
      setClubIzq(normalizarClub({ ...leftClub, nombre: leftExtra.nombre || leftClub.nombre, avatar: leftExtra.avatar || leftClub.avatar }));
    };

    futGameWSocketService.on('connected', handleConnected);
    futGameWSocketService.on('disconnected', handleDisconnected);
    futGameWSocketService.on('inicio_partido', handleInicioPartido);

    // Conexión dinámica usando el partidoId asignado tras la API
    futGameWSocketService.connect(`ws/partido/${partidoId}`);

    return () => {
      futGameWSocketService.off('connected', handleConnected);
      futGameWSocketService.off('disconnected', handleDisconnected);
      futGameWSocketService.off('inicio_partido', handleInicioPartido);
      futGameWSocketService.disconnect();
    };
  }, [partidoId, futGameWSocketService]);

  // Función para iniciar la conexión con el nuevo partidoId
  const conectarPartido = useCallback((idPartido) => {
    if (!idPartido) return Promise.reject(new Error('Falta el id del partido'));
    if (String(partidoIdRef.current) === String(idPartido) && futGameWSocketService.isConnected) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const cleanup = () => {
        futGameWSocketService.off('connected', handleConnected);
        futGameWSocketService.off('disconnected', handleDisconnected);
        futGameWSocketService.off('error', handleError);
      };
      const handleConnected = () => {
        cleanup();
        resolve();
      };
      const handleDisconnected = () => {
        cleanup();
        reject(new Error('Se desconectó el WebSocket del partido antes de conectar'));
      };
      const handleError = (error) => {
        cleanup();
        reject(error instanceof Error ? error : new Error('No se pudo conectar al partido'));
      };

      futGameWSocketService.on('connected', handleConnected);
      futGameWSocketService.on('disconnected', handleDisconnected);
      futGameWSocketService.on('error', handleError);
      setIsConnected(false);

      if (String(partidoIdRef.current) !== String(idPartido)) {
        partidoIdRef.current = idPartido;
        setClubDer(undefined);
        setClubIzq(undefined);
        setPartidoId(idPartido);
      }
    });
  }, [futGameWSocketService]);

  const desconectarPartido = useCallback(() => {
    partidoIdRef.current = null;
    setPartidoId(null);
    setClubDer(undefined);
    setClubIzq(undefined);
  }, []);

  return (
    <FutGameContext.Provider value={{ 
      isConnected, 
      socket: futGameWSocketService, 
      partidoId,
      clubDer,
      clubIzq,
      conectarPartido, 
      desconectarPartido 
    }}>
      {children}
    </FutGameContext.Provider>
  );
};