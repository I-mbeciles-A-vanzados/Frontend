import { render, screen, fireEvent, within, act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FutGameLayout from '../../../Containers/FutGame/FutGameLayout';

const mockClubIzq = {
  id: 1,
  nombre: 'Club Izquierda',
  avatar: 'logo1.png',
  jugadoresTitulares: [{ id: 10, dorsal: 9, nombre: 'Titular Izq', seleccion_partido_id: 100 }],
  jugadoresSuplentes: [{ id: 20, dorsal: 11, nombre: 'Suplente Izq', seleccion_partido_id: 200 }],
};

const mockClubDer = {
  id: 2,
  nombre: 'Club Derecha',
  avatar: 'logo2.png',
  jugadoresTitulares: [{ id: 30, dorsal: 10, nombre: 'Titular Der', seleccion_partido_id: 300 }],
  jugadoresSuplentes: [{ id: 40, dorsal: 12, nombre: 'Suplente Der', seleccion_partido_id: 400 }],
};

vi.mock('../../../Containers/FutGame/Components/Pause.jsx', () => ({
    default: ({ timer }) => (
        <div data-testid="pausa-mock">
            {timer?.estadoPartido === 'PAUSADO' ? 'PAUSA' : 'NO PAUSA'}
        </div>
    ),
}));

const handleConfirmarCambio = vi.fn();

const defaultProps = {
  clubIzq: mockClubIzq,
  clubDer: mockClubDer,
  comportamientos: [],
  onCambiarComportamiento: vi.fn(),
  currentClubId: 1,
  golesPorClub: {},
  canvasRef: { current: null },
  datosFinPartido: null,
  onCerrarModalFP: vi.fn(),
  handleConfirmarCambio
};

describe('1. Timer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1.1 renderiza el valor de inicio "00:00" por defecto', () => {
        render(<FutGameLayout {...defaultProps} />);

    const timerElement = screen.getByText('00:00');
    expect(timerElement).toBeInTheDocument();
    expect(timerElement).toHaveClass('timer');
  });

  it('1.2 renderiza correctamente el tiempo formateado proporcionado en el objeto timer', () => {
    const timerProps = {
      tiempoFormateado: '04:15',
      estadoPartido: 'JUGANDO',
    };

    render(<FutGameLayout {...defaultProps} timer={timerProps} />);

        expect(screen.getByText('04:15')).toBeInTheDocument();
  });

  it('1.3 pasa la prop timer correctamente al componente Pausa', () => {
      const timerProps = {
          tiempoFormateado: '02:30',
          estadoPartido: 'PAUSADO',
      };

      render(<FutGameLayout {...defaultProps} timer={timerProps} />);

      const pausaComponent = screen.getByTestId('pausa-mock');
      expect(pausaComponent).toBeInTheDocument();
      expect(pausaComponent).toHaveTextContent('PAUSA');
  });
});

describe('2. Cambios de jugadores', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('2.1 abre el modal de cambios al clickear ⇄', () => {
    render(<FutGameLayout {...defaultProps} />);

    const botonesCambio = screen.getAllByRole('button', { name: '⇄' });
    fireEvent.click(botonesCambio[0]);

    // Verificamos modal abierto por su título
    expect(screen.getByText('Pedir cambio')).toBeInTheDocument();

    // Limitamos la búsqueda al modal para validar la tarjeta del suplente sin colisión con ClubInfo
    const containerModal = screen.getByText('Pedir cambio').closest('.sub-modal-container');
    expect(within(containerModal).getByText('Suplente Izq')).toBeInTheDocument();
  });

  it('2.2 cierra el modal al clickear ✕', () => {
    render(<FutGameLayout {...defaultProps} />);

    const botonesCambio = screen.getAllByRole('button', { name: '⇄' });
    fireEvent.click(botonesCambio[0]);

    expect(screen.getByText('Pedir cambio')).toBeInTheDocument();

    const botonCerrar = screen.getByRole('button', { name: '✕' });
    fireEvent.click(botonCerrar);

    expect(screen.queryByText('Pedir cambio')).not.toBeInTheDocument();
  });

  it('2.3 completa el flujo de pedir cambio', () => {
    render(<FutGameLayout {...defaultProps} />);

    // Abrir modal
    const botonesCambio = screen.getAllByRole('button', { name: '⇄' });
    fireEvent.click(botonesCambio[0]);

    // Clickear suplente
    const containerModal = screen.getByText('Pedir cambio').closest('.sub-modal-container');
    const tarjetaSuplente = within(containerModal).getByText('Suplente Izq').closest('.sub-card');
    fireEvent.click(tarjetaSuplente);

    // Confirmar cambio
    const botonConfirmar = screen.getByRole('button', { name: 'Confirmar cambio' });
    fireEvent.click(botonConfirmar);

    expect(handleConfirmarCambio).toHaveBeenCalledTimes(1);
    expect(handleConfirmarCambio).toHaveBeenCalledWith(100, 200);

    expect(screen.getByText('🔻')).toBeInTheDocument();
  });

  it('2.4 al realizarse el cambio, se actualiza la lista de jugadores', () => {
    const { rerender } = render(<FutGameLayout {...defaultProps} />);

    const botonesCambio = screen.getAllByRole('button', { name: '⇄' });
    fireEvent.click(botonesCambio[0]);

    const containerModal = screen.getByText('Pedir cambio').closest('.sub-modal-container');
    const tarjetaSuplente = within(containerModal).getByText('Suplente Izq').closest('.sub-card');
    fireEvent.click(tarjetaSuplente);

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cambio' }));

    expect(screen.getByText('🔻')).toBeInTheDocument();

    //Actualizar jugadores
    const clubIzqConCambioProcesado = {
        ...mockClubIzq,
        jugadoresTitulares: [
            { id: 20, dorsal: 11, nombre: 'Suplente Izq', seleccion_partido_id: 200 }
        ],
        jugadoresSuplentes: [
            { id: 10, dorsal: 9, nombre: 'Titular Izq', seleccion_partido_id: 100 }
        ],
    };
    rerender(<FutGameLayout {...defaultProps} clubIzq={clubIzqConCambioProcesado} />);

    expect(screen.queryByText('🔻')).not.toBeInTheDocument();
  });
});

describe('3. Popup de cambios en el entretiempo', () => {
  const propsEntretiempo = {
    ...defaultProps,
    clubPropio: mockClubIzq,
    clubRival: mockClubDer,
    esParticipante: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('3.1 muestra el popup 3 segundos después de recibir los cambios', () => {
    render(
      <FutGameLayout
        {...propsEntretiempo}
        cambiosEntretiempo={{
          cambios: [{
            sale: 100, entra: 200, club_id: 1,
            sale_dorsal: 9, sale_nombre: 'Titular Izq',
            entra_dorsal: 11, entra_nombre: 'Suplente Izq',
          }],
        }}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const propios = screen.getByText('Cambios Propios').closest('section');
    expect(propios).toHaveTextContent('Suplente Izq');
    expect(propios).toHaveTextContent('Titular Izq');
  });

  it('3.2 no muestra el popup si no hay cambios de entretiempo', () => {
    render(<FutGameLayout {...propsEntretiempo} cambiosEntretiempo={null} />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('3.3 oculta el popup a los 8 segundos, al reanudarse la pausa', () => {
    render(
      <FutGameLayout
        {...propsEntretiempo}
        cambiosEntretiempo={{ cambios: [] }}
      />
    );

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
describe('Botón volver del partido', () => {
  it('llama a onVolver al pulsar el botón del encabezado en un partido de liga', () => {
    const onVolver = vi.fn();
    render(<FutGameLayout {...defaultProps} onVolver={onVolver} volverAlLobby={true} />);

    fireEvent.click(screen.getByRole('button', { name: /volver al lobby/i }));

    expect(onVolver).toHaveBeenCalledTimes(1);
  });

  it('muestra "Abandonar amistoso" en un partido amistoso y llama a onVolver', () => {
    const onVolver = vi.fn();
    render(<FutGameLayout {...defaultProps} onVolver={onVolver} volverAlLobby={false} />);

    fireEvent.click(screen.getByRole('button', { name: /abandonar amistoso/i }));

    expect(onVolver).toHaveBeenCalledTimes(1);
  });
});

describe('Cambio rechazado por el backend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('quita la marca de cambio pendiente si la petición falla', async () => {
    handleConfirmarCambio.mockResolvedValueOnce(false);
    render(<FutGameLayout {...defaultProps} />);

    fireEvent.click(screen.getAllByRole('button', { name: '⇄' })[0]);
    const containerModal = screen.getByText('Pedir cambio').closest('.sub-modal-container');
    fireEvent.click(within(containerModal).getByText('Suplente Izq').closest('.sub-card'));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cambio' }));

    await waitFor(() => {
      expect(screen.queryByText('🔻')).not.toBeInTheDocument();
    });
  });
});
