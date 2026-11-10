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
export const useFutGameContext = () => {
    const context = useContext(FutGameContext);
    return context;
};

export const FutGameWSContext = createContext();
export const useFutGameWSContext = () => {
    const context = useContext(FutGameWSContext);
    return context;
};

export const LigaContext = createContext();
export const useLigaContext = () => {
    return useContext(LigaContext);
};

export const LigaWSContext = createContext();
export const useLigaWSContext = () => {
    return useContext(LigaWSContext);
};