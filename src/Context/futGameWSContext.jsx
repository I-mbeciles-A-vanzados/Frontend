import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { createWSService } from '../Services/WSService';
import { useUserContext, useFutGameContext, FutGameWSContext } from "./createContext";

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

const aplicarCambiosEnClub = (prevClub, cambios) => {
    // Si no hay club previo o no hay cambios, retornamos el club tal como está
    if (!prevClub || !cambios?.length) return prevClub;

    let nuevosTitulares = [...prevClub.jugadoresTitulares];
    let nuevosSuplentes = [...prevClub.jugadoresSuplentes];

    cambios.forEach(({ sale, entra }) => {
        const idxTitular = nuevosTitulares.findIndex(
            (j) => String(j.seleccion_partido_id) === String(sale)
        );
        const idxSuplente = nuevosSuplentes.findIndex(
            (j) => String(j.seleccion_partido_id) === String(entra)
        );

        if (idxTitular !== -1 && idxSuplente !== -1) {
            const titularSaliente = nuevosTitulares[idxTitular];
            const suplenteEntrante = nuevosSuplentes[idxSuplente];

            nuevosTitulares[idxTitular] = suplenteEntrante;
            nuevosSuplentes[idxSuplente] = titularSaliente;
        }
    });

    return {
        ...prevClub,
        jugadoresTitulares: nuevosTitulares,
        jugadoresSuplentes: nuevosSuplentes,
    };
};

export const FutGameWSProv = ({ children }) => {
    const location = useLocation();

    const [futGameWSocketService] = useState(() => createWSService());
    const posicionesPartido = useRef({ pelota: null, jugadores: [] });

    const [segundosTranscurridos, setSegundosTranscurridos] = useState(0);
    const [estadoPartido, setEstadoPartido] = useState("ESPERANDO");
    const [cambiosEntretiempo, setCambiosEntretiempo] = useState(null);

    const entretiempoTimeoutRef = useRef(null);

    const { partidoId,
            setClubDer, setClubIzq,
            setGolesPorClub, setDatosFinPartido
    } = useFutGameContext();

    const {token} = useUserContext();

    // La ruta actual es parte de la condición de conexión. Al redirigir desde el lobby
    // cambia junto con partidoId, por eso también debe formar parte de las dependencias
    // del efecto que abre el WebSocket del partido.
    const esRutaPartido = location.pathname.startsWith('/partido') ||
        location.pathname.startsWith('/prueba_comportamiento');

    useEffect(() => {
        let intervalId = null;

        if (estadoPartido === "EN_JUEGO") {
            intervalId = setInterval(() => {
                setSegundosTranscurridos((prev) => prev + 1);
            }, 1000);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [estadoPartido]);

    useEffect(() => {
        if (!partidoId || !esRutaPartido) return;

        const handleInicioPartido = (data) => {
            if (!data.club_derecha || !data.club_izquierda) return;

            setClubDer(guardarDatosClub(data.club_derecha));
            setClubIzq(guardarDatosClub(data.club_izquierda));

            // Si el snapshot viene de un partido en curso (el usuario entró tarde), usamos su estado actual
            setGolesPorClub(data.goles_por_club ?? {});
            actualizarPosiciones(posicionesPartido.current, data);

            setSegundosTranscurridos(Math.floor(data.tiempo_transcurrido ?? 0));
            setEstadoPartido(data.estado === "ENTRETIEMPO" ? "PAUSADO" : "EN_JUEGO");

            // Si entramos durante el entretiempo, mostramos los cambios que ya se hicieron
            if (data.estado === "ENTRETIEMPO" && Array.isArray(data.cambios_entretiempo)) {
                setCambiosEntretiempo({ cambios: data.cambios_entretiempo });
            }
        };

        const handleGol = (data) => {
            const clubIdGol = data.id_club;
            if (clubIdGol == null) return;

            setGolesPorClub((golesActuales) => ({
                ...golesActuales,
                [clubIdGol]: (golesActuales[clubIdGol] || 0) + 1,
            }));
        };

        const handleTick = (data) => {
            actualizarPosiciones(posicionesPartido.current, data);
            // El backend no envía ticks durante el entretiempo, así que un tick significa que el partido volvió a correr
            setEstadoPartido((prev) => (prev == "PAUSADO" ? "EN_JUEGO" : prev));
        };

        const handleEntretiempo = (data) => {
            setClubIzq((prevIzq) => aplicarCambiosEnClub(prevIzq, data.cambios));
            setClubDer((prevDer) => aplicarCambiosEnClub(prevDer, data.cambios));
            // seteamos los cambios para que se puedan mostrar en el modal de entretiempo
            // Si no hay cambios, se setea un array vacío para evitar errores en el modal
            setCambiosEntretiempo({ cambios: data.cambios ?? [] });

            setEstadoPartido("PAUSADO");

            if (entretiempoTimeoutRef.current) {
                clearTimeout(entretiempoTimeoutRef.current);
            }

            entretiempoTimeoutRef.current = setTimeout(() => {
                setEstadoPartido("EN_JUEGO");
            }, 8000);
        };

        const handleFinPartido = (data) => {
            if (entretiempoTimeoutRef.current) {
                clearTimeout(entretiempoTimeoutRef.current);
            }
            setEstadoPartido("FINALIZADO");

            setDatosFinPartido({ ganador: data.ganador,
                                goles_club_der: data.goles_club_derecha,
                                goles_club_izq: data.goles_club_izquierda,
                                resultado: data.resultado
            })

            futGameWSocketService.disconnect()
        };

        futGameWSocketService.on('inicio_partido', handleInicioPartido);
        futGameWSocketService.on('gol', handleGol);
        futGameWSocketService.on('tick', handleTick);
        futGameWSocketService.on('entretiempo', handleEntretiempo);
        futGameWSocketService.on('partido_finalizado', handleFinPartido);

        futGameWSocketService.connect(`ws/partido/${partidoId}?token=${encodeURIComponent(token)}`)

        return () => {
        futGameWSocketService.off('inicio_partido', handleInicioPartido);
        futGameWSocketService.off('gol', handleGol);
        futGameWSocketService.off('tick', handleTick);
        futGameWSocketService.off('entretiempo', handleEntretiempo);
        futGameWSocketService.off('partido_finalizado', handleFinPartido);
        futGameWSocketService.disconnect();
        if (entretiempoTimeoutRef.current) {
            clearTimeout(entretiempoTimeoutRef.current);
        }

        setDatosFinPartido(null);
        setSegundosTranscurridos(0);
        setEstadoPartido("ESPERANDO");
        setCambiosEntretiempo(null);
        };
    }, [partidoId, esRutaPartido, token, futGameWSocketService]);

    const mins = Math.floor(segundosTranscurridos / 60);
    const segs = Math.floor(segundosTranscurridos % 60);
    const tiempoFormateado = `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;

    return (
        <FutGameWSContext.Provider value={{ 
            socket: futGameWSocketService,
            posicionesPartido,
            cambiosEntretiempo,
            timer: {
                segundosTranscurridos,
                tiempoFormateado,
                estadoPartido,
            }
        }}>
            {children}
        </FutGameWSContext.Provider>
    );
};