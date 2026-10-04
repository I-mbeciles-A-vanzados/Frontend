import { useContext, createContext  } from "react";

export const UserContext = createContext(); //Objeto Contexto Proveedor.
//Hook para acceder al contexto
export const useUserContext = () => {
    const context = useContext(UserContext);
    return context;
};

export const ClubSocketContext = createContext();
export const useClubWSocket = () => {
    const context = useContext(ClubSocketContext);
    return context;
};

export const FutGameContext = createContext();
export const useFutGameWSocket = () => {
    const context = useContext(FutGameContext);
    return context;
};