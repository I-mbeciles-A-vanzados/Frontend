import { useEffect, useRef } from 'react';
import { useUserContext } from '../../Context/createContext';
import { useFutGameWSocket } from '../../Context/createContext';

import FutGameLayout from "./Components/FutGameLayout";

export default function Partido() {
    const { clubInfo, behaviors } = useUserContext();
    const { clubDer, clubIzq, golesPorClub, posicionesPartido } = useFutGameWSocket();
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) return undefined;

        let animationFrameId;

        const render = () => {
            const state = posicionesPartido?.current;
            context.clearRect(0, 0, canvas.width, canvas.height);

            if (state?.pelota) {
                const ball = state.pelota;
                if (Number.isFinite(ball.targetX) && Number.isFinite(ball.targetY)) {
                    ball.x = Number.isFinite(ball.x) ? ball.x + (ball.targetX - ball.x) * 0.2 : ball.targetX;
                    ball.y = Number.isFinite(ball.y) ? ball.y + (ball.targetY - ball.y) * 0.2 : ball.targetY;
                }

                if (Number.isFinite(ball.x) && Number.isFinite(ball.y)) {
                    context.beginPath();
                    context.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
                    context.fillStyle = '#FFFFFF';
                    context.fill();
                    context.strokeStyle = '#000000';
                    context.lineWidth = 1.5;
                    context.stroke();
                }
            }

            if (Array.isArray(state?.jugadores)) {
                state.jugadores.forEach((player) => {
                    if (Number.isFinite(player.targetX) && Number.isFinite(player.targetY)) {
                        player.x = Number.isFinite(player.x) ? player.x + (player.targetX - player.x) * 0.15 : player.targetX;
                        player.y = Number.isFinite(player.y) ? player.y + (player.targetY - player.y) * 0.15 : player.targetY;
                    }
                    if (!Number.isFinite(player.x) || !Number.isFinite(player.y)) return;

                    context.beginPath();
                    context.arc(player.x, player.y, 12, 0, Math.PI * 2);
                    context.fillStyle = player.team === 'left'
                        ? '#00A3E0'
                        : player.team === 'right'
                            ? '#E63946'
                            : player.id < 200 ? '#00A3E0' : '#E63946';
                    context.fill();
                    context.strokeStyle = '#FFFFFF';
                    context.lineWidth = 2;
                    context.stroke();

                    context.fillStyle = '#FFFFFF';
                    context.font = 'bold 10px sans-serif';
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText(player.dorsal == null ? '' : String(player.dorsal), player.x, player.y);
                });
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(animationFrameId);
    }, [posicionesPartido]);

    return (
        <FutGameLayout
            canvasRef={canvasRef}
            clubDer = {clubDer}
            clubIzq = {clubIzq}
            golesPorClub = {golesPorClub}
            comportamientos = {behaviors}
            currentClubId = {clubInfo?.id}
        />
    );
}