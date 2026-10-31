import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LeagueLobbyContainer from './../../../Containers/Leagues/LeagueLobbyContainer';
import HttpService from '../../../Services/HttpService';
import { useUserContext, useLigaWSContext, useLigaContext } from '../../../Context/createContext';

vi.mock('react-router-dom', () => ({
  useParams: () => ({ ligaId: '123' }),
}));

vi.mock('../../../Context/createContext', () => ({
  useUserContext: vi.fn(),
  useLigaWSContext: vi.fn(),
  useLigaContext: vi.fn(),
}));

vi.mock('../../../Services/HttpService', () => ({
  default: {
    abandonarLiga: vi.fn(),
  },
}));

vi.mock('./../../../Containers/Leagues/LeagueLobbyLayout', () => ({
  default: ({
    clubInfo,
    dropdownAbierto,
    handlerDropdownComportamientos,
    abandonarLigaClick,
    modalAbandonarAbierto,
    cerrarModalAbandonar,
    confirmarAbandonar,
    esCreador,
  }) => (
    <div>
      <span data-testid="club-name">{clubInfo?.nombre}</span>
      <span data-testid="dropdown-status">
        {dropdownAbierto ? 'Abierto' : 'Cerrado'}
      </span>
      <span data-testid="modal-status">
        {modalAbandonarAbierto ? 'Modal Abierta' : 'Modal Cerrada'}
      </span>
      <span data-testid="es-creador">
        {esCreador ? 'Creador' : 'Miembro'}
      </span>

      <button onClick={handlerDropdownComportamientos}>Toggle Dropdown</button>
      <button onClick={abandonarLigaClick}>Boton Abrir Modal</button>
      <button onClick={cerrarModalAbandonar}>Boton Cerrar Modal</button>
      <button onClick={confirmarAbandonar}>Boton Confirmar Salida</button>
    </div>
  ),
}));

describe('LeagueLobbyContainer', () => {
  const mockConectarLiga = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    useLigaWSContext.mockReturnValue({
      conectarLiga: mockConectarLiga,
    });

    useLigaContext.mockReturnValue({
      esCreador: false,
    });

    useUserContext.mockReturnValue({
      clubInfo: { id: 7, nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [{ comportamiento_id: 1, nombre: 'Posesión' }],
    });

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
      if (key === 'token') return 'mock-token';
      return null;
    });

    vi.spyOn(window, 'close').mockImplementation(() => {});
  });

  it('obtiene los datos del contexto y los pasa al layout con el estado inicial en false', () => {
    render(<LeagueLobbyContainer />);

    expect(screen.getByTestId('club-name')).toHaveTextContent('FC Barcelona');
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');
    expect(screen.getByTestId('modal-status')).toHaveTextContent('Modal Cerrada');
    expect(screen.getByTestId('es-creador')).toHaveTextContent('Miembro');
    expect(mockConectarLiga).toHaveBeenCalledWith('123');
  });

  it('cambia el estado de dropdownAbierto al ejecutar el handler', () => {
    render(<LeagueLobbyContainer />);

    const botonToggle = screen.getByRole('button', { name: /toggle dropdown/i });

    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');

    fireEvent.click(botonToggle);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Abierto');

    fireEvent.click(botonToggle);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');
  });

  it('abre y cierra la modal de abandonar liga mediante sus handlers', () => {
    render(<LeagueLobbyContainer />);

    const botonAbrir = screen.getByRole('button', { name: 'Boton Abrir Modal' });
    const botonCerrar = screen.getByRole('button', { name: 'Boton Cerrar Modal' });

    expect(screen.getByTestId('modal-status')).toHaveTextContent('Modal Cerrada');

    fireEvent.click(botonAbrir);
    expect(screen.getByTestId('modal-status')).toHaveTextContent('Modal Abierta');

    fireEvent.click(botonCerrar);
    expect(screen.getByTestId('modal-status')).toHaveTextContent('Modal Cerrada');
  });

  it('ejecuta abandonarLiga de HttpService y cierra la ventana al confirmar', async () => {
    HttpService.abandonarLiga.mockResolvedValueOnce({ ok: true });

    render(<LeagueLobbyContainer />);

    const botonConfirmar = screen.getByRole('button', { name: 'Boton Confirmar Salida' });
    fireEvent.click(botonConfirmar);

    await waitFor(() => {
      expect(HttpService.abandonarLiga).toHaveBeenCalledWith('123', 7, 'mock-token');
      expect(window.close).toHaveBeenCalledTimes(1);
    });
  });

  it('captura el error al fallar HttpService.abandonarLiga sin cerrar la ventana', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.abandonarLiga.mockRejectedValueOnce({
      response: { data: { detail: 'No puedes abandonar la liga en este estado' } },
    });

    render(<LeagueLobbyContainer />);

    const botonConfirmar = screen.getByRole('button', { name: 'Boton Confirmar Salida' });
    fireEvent.click(botonConfirmar);

    await waitFor(() => {
      expect(HttpService.abandonarLiga).toHaveBeenCalledWith('123', 7, 'mock-token');
      expect(consoleSpy).toHaveBeenCalledWith(
        'Detalle de error:',
        'No puedes abandonar la liga en este estado'
      );
      expect(window.close).not.toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
  });
});