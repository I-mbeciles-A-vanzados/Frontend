import { useContext, createContext  } from "react";

export const userContext = createContext(); //Objeto Contexto.

//Hook para acceder al contexto
export const useUserContext = () => {
    const context = useContext(userContext);
    return context;
};