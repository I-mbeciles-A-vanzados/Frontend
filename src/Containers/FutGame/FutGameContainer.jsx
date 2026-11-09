import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFutGameContext, useFutGameWSContext, useUserContext } from '../../Context/createContext';
import HttpService from '../../Services/HttpService';

import FutGameLayout from "./FutGameLayout";

export default function Partido() {
    const { token, clubInfo, comportamientos } = useUserContext();
    const { partidoId,
            clubDer, clubIzq,
            golesPorClub,
            datosFinPartido, setDatosFinPartido
    } = useFutGameContext();

    const { posicionesPartido, timer, cambiosEntretiempo } = useFutGameWSContext();
    const navigate = useNavigate();

    const canvasJugadoresRef = useRef(null);

    // Volver al lobby de la liga si el partido es de liga, o al Home si es un amistoso
    const partidoLiga = JSON.parse(sessionStorage.getItem("partidoLiga") || "null");
    const esPartidoLiga = partidoLiga && String(partidoLiga.partidoId) === String(partidoId);

    // En liga vuelve al lobby de la liga; en amistoso abandona el partido y vuelve al Home
    const handleVolver = () => {
        if (esPartidoLiga) {
            sessionStorage.setItem("ligaId", String(partidoLiga.ligaId));
            sessionStorage.setItem("partidoLigaSalido", String(partidoId));
            navigate("/lobby/liga");
        } else {
            navigate("/home");
        }
    };

    // Al terminar un partido de liga, volvemos directo al lobby sin mostrar el modal de fin de partido
    useEffect(() => {
        if (!datosFinPartido || !esPartidoLiga) return;
        setDatosFinPartido(null);
        sessionStorage.setItem("ligaId", String(partidoLiga.ligaId));
        navigate("/lobby/liga");
    }, [datosFinPartido]);

    const cambiarComportamiento = async (jugadorId, comportamientoId) => {
        const respuesta = await HttpService.modificarComportamientoPartido(partidoId, jugadorId, comportamientoId, token);
        console.log("Comportamiento cambiado:", respuesta);
    };

    const handleConfirmarCambio = async (titularId, suplenteId) => {
        try{
            await HttpService.pedirCambio(token, partidoId, titularId, suplenteId);
            return true;
        }
        catch (e){
            console.error("Error al pedir cambio", e);
            return false;
        }
    }

    useEffect(() => {
        const canvas = canvasJugadoresRef.current;
        const dibujo = canvas?.getContext('2d');
        if (!canvas || !dibujo) return undefined;

        let frameAnimacionId;

        const render = () => {
            const partidoPosiciones = posicionesPartido?.current;
            dibujo.clearRect(0, 0, canvas.width, canvas.height);

            if (partidoPosiciones?.pelota) {
                const pelota = partidoPosiciones.pelota;
                if (Number.isFinite(pelota.targetX) && Number.isFinite(pelota.targetY)) {
                    pelota.x = Number.isFinite(pelota.x) 
                        ? pelota.x + (pelota.targetX - pelota.x) * 0.2 
                        : pelota.targetX;

                    pelota.y = Number.isFinite(pelota.y) 
                        ? pelota.y + (pelota.targetY - pelota.y) * 0.2 
                        : pelota.targetY;
                }

                if (Number.isFinite(pelota.x) && Number.isFinite(pelota.y)) {
                    dibujo.beginPath();
                    dibujo.arc(pelota.x, pelota.y, 7, 0, Math.PI * 2);
                    dibujo.fillStyle = '#FFFFFF';
                    dibujo.fill();
                    dibujo.strokeStyle = '#000000';
                    dibujo.lineWidth = 1.5;
                    dibujo.stroke();
                }
            }

            if (timer?.estadoPartido !== 'PAUSADO' &&
                Array.isArray(partidoPosiciones?.jugadores)) {

                partidoPosiciones.jugadores.forEach((jugador) => {
                    if (Number.isFinite(jugador.targetX) && Number.isFinite(jugador.targetY)) {
                        jugador.x = Number.isFinite(jugador.x)
                            ? jugador.x + (jugador.targetX - jugador.x) * 0.15
                            : jugador.targetX;

                        jugador.y = Number.isFinite(jugador.y)
                            ? jugador.y + (jugador.targetY - jugador.y) * 0.15
                            : jugador.targetY;
                    }
                    if (!Number.isFinite(jugador.x) || !Number.isFinite(jugador.y)) return;

                    const isJugadorClubIzq = clubIzq.jugadoresTitulares.some(
                        (titular) => String(titular.id) === String(jugador.id)
                    );
                    const isJugadorClubDer = clubDer.jugadoresTitulares.some(
                        (titular) => String(titular.id) === String(jugador.id)
                    );
                    // Filtramos a los jugadores que no deban estar en la cancha
                    if (!isJugadorClubIzq && !isJugadorClubDer) return;

                    dibujo.beginPath();
                    dibujo.arc(jugador.x, jugador.y, 12, 0, Math.PI * 2);
                    dibujo.fillStyle = isJugadorClubIzq
                        ? '#ad1f2b'
                        : isJugadorClubDer
                            ? '#788f20'
                            : '#052310';
                    dibujo.fill();
                    dibujo.strokeStyle = isJugadorClubIzq
                        ? '#450b10'
                        : isJugadorClubDer
                            ? '#35400d'
                            : '#052310';
                    dibujo.lineWidth = 2;
                    dibujo.stroke();

                    dibujo.fillStyle = '#FFFFFF';
                    dibujo.font = 'bold 10px sans-serif';
                    dibujo.textAlign = 'center';
                    dibujo.textBaseline = 'middle';
                    dibujo.fillText(jugador.dorsal == null ? '' : String(jugador.dorsal), jugador.x, jugador.y);
                });
            }

            frameAnimacionId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(frameAnimacionId);
    }, [posicionesPartido, clubDer, clubIzq, timer?.estadoPartido]);

    // Determinamos cuál es el club propio y cuál es el rival según la posición del club en la cancha
    const clubPropio = String(clubDer?.id) === String(clubInfo?.id) ? clubDer : clubIzq;
    const clubRival = clubPropio === clubIzq ? clubDer : clubIzq;
    // Determinamos si el club actual es participante del partido
    const esParticipante = clubInfo?.id != null &&
        [clubIzq, clubDer].some((club) => club && String(club.id) === String(clubInfo.id));

    return (
        <FutGameLayout
            currentClubId = {clubInfo?.id}
            clubPropio = {clubPropio}
            clubRival = {clubRival}
            esParticipante = {esParticipante}
            clubDer = {clubDer}
            clubIzq = {clubIzq}
            golesPorClub = {golesPorClub}
            comportamientos = {comportamientos}
            onCambiarComportamiento = {cambiarComportamiento}
            handleConfirmarCambio = {handleConfirmarCambio}
            canvasJugadoresRef={canvasJugadoresRef}
            datosFinPartido = {datosFinPartido}
            onCerrarModalFP = {() => { setDatosFinPartido(null) }}
            timer = {timer}
            cambiosEntretiempo = {cambiosEntretiempo}
            onVolver = {handleVolver}
            volverAlLobby = {esPartidoLiga}
            isPruebaComp = {partidoId < 0}
        />
    );
}