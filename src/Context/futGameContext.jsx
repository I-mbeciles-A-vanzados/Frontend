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

const toCanvasCoordinate = (value, dimension, sourceRange = 100) => {
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate)) return NaN;
  if (coordinate >= 0 && coordinate <= 1) return coordinate * dimension;
  if (coordinate >= 0 && coordinate <= sourceRange) return (coordinate / sourceRange) * dimension;
  if (coordinate <= 100) return (coordinate / 100) * dimension;
  return coordinate;
};

const updateMatchState = (positions, data) => {
  if (!positions || !data) return;

  const payload = data.datos ?? data.data ?? data;
  const ball = payload.pelota ?? payload.ball;
  const ballX = toCanvasCoordinate(Array.isArray(ball) ? ball[0] : ball?.x, 800);
  const ballY = toCanvasCoordinate(Array.isArray(ball) ? ball[1] : ball?.y, 550, 50);

  if (Number.isFinite(ballX) && Number.isFinite(ballY)) {
    positions.pelota ??= { x: ballX, y: ballY };
    positions.pelota.targetX = ballX;
    positions.pelota.targetY = ballY;
    positions.pelota.x ??= ballX;
    positions.pelota.y ??= ballY;
  }

  const players = payload.Jugadores ?? payload.jugadores ?? payload.players;
  if (!Array.isArray(players)) return;

  players.forEach((incomingPlayer) => {
    const position = incomingPlayer.posicion ?? incomingPlayer.position;
    const targetX = toCanvasCoordinate(
      Array.isArray(position) ? position[0] : position?.x ?? incomingPlayer.x,
      800
    );
    const targetY = toCanvasCoordinate(
      Array.isArray(position) ? position[1] : position?.y ?? incomingPlayer.y,
      550,
      50
    );
    if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) return;
    const playerId = incomingPlayer.id ?? incomingPlayer.id_jugador ?? incomingPlayer.jugador_id;
    const currentPlayerIndex = positions.jugadores.findIndex(
      (player) => String(player.id) === String(playerId)
    );

    if (targetX === 0 && targetY === 0) {
      if (currentPlayerIndex !== -1) positions.jugadores.splice(currentPlayerIndex, 1);
      return;
    }

    const currentPlayer = currentPlayerIndex === -1
      ? undefined
      : positions.jugadores[currentPlayerIndex];

    if (currentPlayer) {
      currentPlayer.targetX = targetX;
      currentPlayer.targetY = targetY;
      currentPlayer.dorsal = incomingPlayer.dorsal ?? currentPlayer.dorsal;
      return;
    }

    positions.jugadores.push({
      id: playerId,
      dorsal: incomingPlayer.dorsal,
      team: incomingPlayer.team ?? incomingPlayer.equipo,
      x: targetX,
      y: targetY,
      targetX,
      targetY,
    });
  });
};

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
  const [golesPorClub, setGolesPorClub] = useState({});
  const matchStateRef = useRef({ pelota: null, jugadores: [] });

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
      setGolesPorClub({});
      updateMatchState(matchStateRef.current, match);
    };
    const handleTick = (data) => updateMatchState(matchStateRef.current, data);
    const handleGol = (data) => {
      const goal = data?.datos ?? data?.data ?? data;
      if (goal?.id_club == null) return;

      const clubKey = String(goal.id_club);
      setGolesPorClub((currentGoals) => ({
        ...currentGoals,
        [clubKey]: (currentGoals[clubKey] || 0) + 1,
      }));
    };

    futGameWSocketService.on('connected', handleConnected);
    futGameWSocketService.on('disconnected', handleDisconnected);
    futGameWSocketService.on('inicio_partido', handleInicioPartido);
    futGameWSocketService.on('tick', handleTick);
    futGameWSocketService.on('gol', handleGol);

    // Conexión dinámica usando el partidoId asignado tras la API
    futGameWSocketService.connect(`ws/partido/${partidoId}`);

    return () => {
      futGameWSocketService.off('connected', handleConnected);
      futGameWSocketService.off('disconnected', handleDisconnected);
      futGameWSocketService.off('inicio_partido', handleInicioPartido);
      futGameWSocketService.off('tick', handleTick);
      futGameWSocketService.off('gol', handleGol);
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
        setGolesPorClub({});
        matchStateRef.current = { pelota: null, jugadores: [] };
        setPartidoId(idPartido);
      }
    });
  }, [futGameWSocketService]);

  const desconectarPartido = useCallback(() => {
    partidoIdRef.current = null;
    setPartidoId(null);
    setClubDer(undefined);
    setClubIzq(undefined);
    setGolesPorClub({});
    matchStateRef.current = { pelota: null, jugadores: [] };
  }, []);

  return (
    <FutGameContext.Provider value={{ 
      isConnected, 
      socket: futGameWSocketService, 
      partidoId,
      clubDer,
      clubIzq,
      golesPorClub,
      matchStateRef,
      conectarPartido, 
      desconectarPartido 
    }}>
      {children}
    </FutGameContext.Provider>
  );
};