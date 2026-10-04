import { useEffect, useState, useContext, createContext } from "react";

import { FutGameContext } from "./createContext";
import { createWSService } from '../Services/WSService';

// Mocks locales con estructura completa de clubs, jugadores y comportamientos
const mockClubIzquierda = {
  id: 10,
  nombre: "Club Atlético Belgrano",
  escudo: "/src/Images/Shields/escudo1.png",
  jugadoresTitulares: [
    { id: 101, nombre: "L. Passet", dorsal: 1, comportamientoId: 1 },
    { id: 102, nombre: "G. Pereyra", dorsal: 4, comportamientoId: 2 },
    { id: 103, nombre: "C. Lema", dorsal: 2, comportamientoId: 1 },
    { id: 104, nombre: "L. Lollo", dorsal: 6, comportamientoId: 1 },
    { id: 105, nombre: "F. Guiñazú", dorsal: 5, comportamientoId: 3 }
  ],
  jugadoresSuplentes: [
    { id: 106, nombre: "M. Rigamonti", dorsal: 12, comportamientoId: 1 },
    { id: 107, nombre: "J. Brunetta", dorsal: 10, comportamientoId: 2 }
  ],
  comportamientos: [
    { id: 1, nombre: "Presión Alta" },
    { id: 2, nombre: "Contraataque Rápido" },
    { id: 3, nombre: "Posesión Defensiva" }
  ]
};

const mockClubDerecha = {
  id: 20,
  nombre: "Club Talleres",
  escudo: "/src/Images/Shields/escudo2.png",
  jugadoresTitulares: [
    { id: 201, nombre: "G. Herrera", dorsal: 22, comportamientoId: 1 },
    { id: 202, nombre: "N. Tenaglia", dorsal: 14, comportamientoId: 2 },
    { id: 203, nombre: "J. Komar", dorsal: 6, comportamientoId: 1 },
    { id: 204, nombre: "P. Hincapié", dorsal: 3, comportamientoId: 3 },
    { id: 205, nombre: "A. Cubas", dorsal: 8, comportamientoId: 2 }
  ],
  jugadoresSuplentes: [
    { id: 206, nombre: "M. Caranta", dorsal: 1, comportamientoId: 1 },
    { id: 207, nombre: "D. Valoyes", dorsal: 7, comportamientoId: 2 }
  ],
  comportamientos: [
    { id: 1, nombre: "Presión Alta" },
    { id: 2, nombre: "Transición Ofensiva" },
    { id: 3, nombre: "Bloque Bajo" }
  ]
};

export const FutGameProvider = ({ children }) => {
  const [futGameWSocketService] = useState(() => createWSService());
  const [isConnected, setIsConnected] = useState(false);
  const [partidoId, setPartidoId] = useState(null);
  const [clubDer, setClubDer] = useState(mockClubDerecha);
  const [clubIzq, setClubIzq] = useState(mockClubIzquierda);

  useEffect(() => {
    // Si no hay partidoId activo, no conectamos a nada
    if (!partidoId) return;

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);
    const handleInicioPartido = (data) => {
      const newClubDer = data?.club_derecha;
      const newClubIzq = data?.club_izquierda;
      if (newClubDer) {
        setClubDer(newClubDer);
      }
      if (newClubIzq) {
        setClubIzq(newClubIzq);
      }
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
      clubDer,
      clubIzq,
      conectarPartido, 
      desconectarPartido 
    }}>
      {children}
    </FutGameContext.Provider>
  );
};