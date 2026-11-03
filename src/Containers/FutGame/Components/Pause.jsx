import { useState, useEffect } from 'react';

export default function Pausa ({ timer }) {

  const { estadoPartido } = timer; // VER POSIBLE ERROR const, falta de tiempoFormateado = "00:00"
  const [mostrarCartelPausa, setMostrarCartelPausa] = useState(false);

  useEffect(() => {
    if (estadoPartido === "PAUSADO") {
      setMostrarCartelPausa(true);
      const timerPausa = setTimeout(() => {
        setMostrarCartelPausa(false);
      }, 3000);

      return () => clearTimeout(timerPausa);
    } else {
      setMostrarCartelPausa(false);
    }
  }, [estadoPartido]);

  return (
    <div>
      {mostrarCartelPausa && (
        <div className="modal-pausa-fondo-blur">
          <div className="modal-pausa-contenedor">
            <h1 className="modal-pausa-titulo">
              PAUSA
            </h1>
          </div>
        </div>
      )}
    </div>
  );
}