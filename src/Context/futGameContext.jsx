import { useCallback, useEffect, useRef, useState } from "react";

import { FutGameContext } from "./createContext";
import { createWSService } from '../Services/WSService';

const guardarDatosClub = (club) => ({
  id: club.club_id,
  nombre: club.nombre ?? "Default",
  avatar: club.avatar,
  jugadoresTitulares: club.titulares ?? [],
  jugadoresSuplentes: club.suplentes ?? [],
});

// Escala X (0 a 100) y Y (0 a 50 -> 25 es la línea central)
const scalarX = (x) => (x / 100) * 800;
const scalarY = (y) => (y / 50) * 550;

const actualizarPosiciones = (posActuales, posNuevas) => {
  // NP = Nueva Posicion
  const pelotaNP = posNuevas.pelota;
  const jugadoresNP = posNuevas.Jugadores;

  // Pelota
  if (pelotaNP) {
    const targetX = scalarX(pelotaNP[0]);
    const targetY = scalarY(pelotaNP[1]);

    posActuales.pelota ??= { x: targetX, y: targetY };
    posActuales.pelota.targetX = targetX;
    posActuales.pelota.targetY = targetY;
  }

  // Jugadores
  if (!Array.isArray(jugadoresNP)) return;

  jugadoresNP.forEach((jugador) => {
    const targetX = scalarX(jugador.posicion[0]);
    const targetY = scalarY(jugador.posicion[1]);
    const jugadorIdx = posActuales.jugadores.findIndex((i) => String(i.id) === String(jugador.id));

    if (jugadorIdx !== -1) {
      const jugadorExistente = posActuales.jugadores[jugadorIdx];
      jugadorExistente.targetX = targetX;
      jugadorExistente.targetY = targetY;
    } else {
      // Caso primer tick
      posActuales.jugadores.push({
        id: jugador.id,
        dorsal: jugador.dorsal,
        x: targetX,
        y: targetY,
        targetX,
        targetY,
      });
    }
  });
};


export const FutGameProvider = ({ children }) => {
  const [futGameWSocketService] = useState(() => createWSService());
  const [isConnected, setIsConnected] = useState(false);
  const [partidoId, setPartidoId] = useState(null);
  const partidoIdRef = useRef(null);

  const [clubDer, setClubDer] = useState();
  const [clubIzq, setClubIzq] = useState();
  const [golesPorClub, setGolesPorClub] = useState({});
  const posicionesPartido = useRef({ pelota: null, jugadores: [] });
  const [datosFinPartido, setDatosFinPartido] = useState(null);

  useEffect(() => {
    if (!partidoId) return;

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);

    const handleInicioPartido = (data) => {
      const nuevoClubDer = data.club_derecha;
      const nuevoClubIzq = data.club_izquierda;

      if (!nuevoClubDer || !nuevoClubIzq) return;

      setClubDer(guardarDatosClub(nuevoClubDer));
      setClubIzq(guardarDatosClub(nuevoClubIzq));
      setGolesPorClub({});
      actualizarPosiciones(posicionesPartido.current, data);
    };

    const handleTick = (data) => actualizarPosiciones(posicionesPartido.current, data);

    const handleGol = (data) => {
      const clubIdGol = data.id_club;
      if (clubIdGol == null) return;

      setGolesPorClub((golesActuales) => ({
        ...golesActuales,
        [clubIdGol]: (golesActuales[clubIdGol] || 0) + 1,
      }));
    };

    const handleFinPartido = (data) => {
      setDatosFinPartido({ ganador: data.ganador,
                          goles_club_der: data.goles_club_derecha,
                          goles_club_izq: data.goles_club_izquierda,
                          resultado: data.resultado
       })
    };

    futGameWSocketService.on('connected', handleConnected);
    futGameWSocketService.on('disconnected', handleDisconnected);
    futGameWSocketService.on('inicio_partido', handleInicioPartido);
    futGameWSocketService.on('tick', handleTick);
    futGameWSocketService.on('gol', handleGol);
    futGameWSocketService.on('partido_finalizado', handleFinPartido);

    return () => {
      futGameWSocketService.off('connected', handleConnected);
      futGameWSocketService.off('disconnected', handleDisconnected);
      futGameWSocketService.off('inicio_partido', handleInicioPartido);
      futGameWSocketService.off('tick', handleTick);
      futGameWSocketService.off('gol', handleGol);
      futGameWSocketService.off('partido_finalizado', handleFinPartido);
      futGameWSocketService.disconnect();
    };
  }, [partidoId, futGameWSocketService]);

  const conectarPartido = useCallback((idPartido) => {
    // Verificacion si no tenemos partidoId, o si ya existe una conexion.
    if (!idPartido) return Promise.reject(new Error('Falta el id del partido'));
    if (String(partidoIdRef.current) === String(idPartido) && futGameWSocketService.isConnected) {
      return Promise.resolve();
    }

    partidoIdRef.current = idPartido;
    // Antes de conectar el ws, limpiamos.
    setClubDer(undefined);
    setClubIzq(undefined);
    setGolesPorClub({});
    posicionesPartido.current = { pelota: null, jugadores: [] };
    // Seteamos partidoId
    setPartidoId(idPartido);

    // Conectamos ws
    return futGameWSocketService.connect(`ws/partido/${idPartido}`);
  }, []);

  const desconectarPartido = useCallback(() => {
    partidoIdRef.current = null;
    setPartidoId(null);
    setClubDer(undefined);
    setClubIzq(undefined);
    setGolesPorClub({});
    posicionesPartido.current = { pelota: null, jugadores: [] };
    futGameWSocketService.disconnect();
  }, []);

  return (
    <FutGameContext.Provider value={{ 
      isConnected, 
      socket: futGameWSocketService, 
      partidoId,
      clubDer,
      clubIzq,
      golesPorClub,
      posicionesPartido,
      datosFinPartido, setDatosFinPartido,
      conectarPartido, 
      desconectarPartido 
    }}>
      {children}
    </FutGameContext.Provider>
  );
};