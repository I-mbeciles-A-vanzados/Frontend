import { useEffect, useState, useCallback } from "react";

import { createWSService } from '../Services/WSService';
import { useLigaContext, LigaWSContext } from './createContext';

export const LigaWSProv = ({ children }) => {
    const { ligaId, setLigaId } = useLigaContext();
    const [ligaWSocketService] = useState(() => createWSService());

    useEffect(() => {
        if (!ligaId) return;

        // Conectamos el WebSocket
        ligaWSocketService.connect(`ws/ligas/${ligaId}`);

        // Suscripción a eventos si es necesario

        return () => {
            // Limpieza al desmontar o cambiar de liga
            ligaWSocketService.disconnect();
        };
    }, [ligaId, ligaWSocketService]);

    const conectarLiga = useCallback((id) => {
        if (!id) return;
        setLigaId(id);
    }, [setLigaId]);

    return (
        <LigaWSContext.Provider value={{
        conectarLiga,
        socket: ligaWSocketService
        }}>
        {children}
        </LigaWSContext.Provider>
    );
};