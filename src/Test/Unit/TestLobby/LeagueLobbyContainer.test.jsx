import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LeagueLobbyContainer from './../../../Containers/Leagues/LeagueLobbyContainer';
import HttpService from '../../../Services/HttpService';

const mockConectarLiga = vi.fn();
const mockBorrarAlineacion = vi.fn();

// Se declara con vi.hoisted para que esté disponible dentro de los vi.mock
const { mockContextState } = vi.hoisted(() => ({
  mockContextState: { esCreador: false },
}));

vi.mock('react-router-dom', () => ({
  useParams: () => ({ ligaIdParams: '123' }),
}));

vi.mock('../../../Context/createContext', () => ({
  useUserContext: () => ({
      token: 'token',
      clubInfo: { id: 7, nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [{ comportamiento_id: 1, nombre: 'Posesión' }],
  }),
  useLigaWSContext: () => ({
    conectarLiga: mockConectarLiga,
  }),
  useLigaContext: () => ({
    ligaId: '123',
    ligaClubes: [
        { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
        { id: 2, nombre: 'River Plate', avatar: 'river.png' }
    ],
    setLigaClubes: vi.fn(),
    borrarAlineacionLiga: mockBorrarAlineacion,
    esCreador: mockContextState.esCreador,
    alineacion: { titulares: [], suplentes: [] },
  }),
}));

vi.mock('../../../Services/HttpService', () => ({
  default: {
    obtenerClubesLiga: vi.fn().mockResolvedValue({ clubes_liga: [] }),
    obtenerLigas: vi.fn().mockResolvedValue([]),
    abandonarLiga: vi.fn(),
    cancelarLiga: vi.fn(),
  },
}));

// Mock del Layout
vi.mock('./../../../Containers/Leagues/LeagueLobbyLayout', async () => {
  const actual = await vi.importActual('./../../../Containers/Leagues/LeagueLobbyLayout');
  return {
    ...actual,
    default: (props) => {
      const LayoutReal = actual.default;
      return <LayoutReal {...props} />;
    },
  };
});

describe('LeagueLobbyContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockContextState.esCreador = false;

    HttpService.obtenerClubesLiga.mockResolvedValue({ clubes_liga: [] });
    HttpService.obtenerLigas.mockResolvedValue([]);
    vi.spyOn(window, 'close').mockImplementation(() => {});
    vi.spyOn(localStorage, 'getItem').mockImplementation((key) => {
      if (key === 'token') return 'token';
      return null;
    });
  });

  it('obtiene los datos del contexto y los pasa al layout con el estado inicial del dropdown en false', () => {
    render(<LeagueLobbyContainer />);

    expect(screen.getByRole('heading', { level: 1, name: 'FC Barcelona' })).toBeInTheDocument();
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();
    expect(mockConectarLiga).toHaveBeenCalledWith('123');
  });

  it('cambia el estado de dropdownAbierto al ejecutar el handler', () => {
    render(<LeagueLobbyContainer />);

    const boton = screen.getByRole('button', { name: /comportamientos/i });

    // Estado inicial
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();

    // Primer clic -> abre
    fireEvent.click(boton);
    expect(screen.getByText('Posesión')).toBeInTheDocument();

    // Segundo clic -> cierra
    fireEvent.click(boton);
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();
  });

  it('abre y cierra la modal de abandonar liga mediante sus handlers', () => {
    render(<LeagueLobbyContainer />);

    const botonAbandonar = screen.getByRole('button', { name: 'Abandonar' });

    fireEvent.click(botonAbandonar);
    expect(
      screen.getByText('¿Estás seguro que quieres abandonar la liga?')
    ).toBeInTheDocument();

    const botonCancelar = screen.getByRole('button', { name: 'Cancelar' });

    fireEvent.click(botonCancelar);
    expect(
      screen.queryByText('¿Estás seguro que quieres abandonar la liga?')
    ).not.toBeInTheDocument();
  });

  it('ejecuta abandonarLiga de HttpService al confirmar', async () => {
    HttpService.abandonarLiga.mockResolvedValueOnce({ ok: true });

    render(<LeagueLobbyContainer />);

    const btnAbrirModal = screen.getByRole('button', { name: 'Abandonar' });
    fireEvent.click(btnAbrirModal);

    const botonesAbandonar = screen.getAllByRole('button', { name: 'Abandonar' });
    const botonConfirmar = botonesAbandonar[1];
    fireEvent.click(botonConfirmar);

    await waitFor(() => {
      expect(HttpService.abandonarLiga).toHaveBeenCalledWith('123', 7, 'token');
      expect(mockBorrarAlineacion).toHaveBeenCalledWith('123', 7);
      expect(window.close).toHaveBeenCalledTimes(1);
    });
  });

  it('captura el error al fallar HttpService.abandonarLiga sin cerrar la ventana', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.abandonarLiga.mockRejectedValueOnce({
      response: { data: { detail: 'No puedes abandonar la liga en este estado' } },
    });

    render(<LeagueLobbyContainer />);

    const botonAbrir = screen.getByRole('button', { name: 'Abandonar' });
    fireEvent.click(botonAbrir);

    const botonesAbandonar = screen.getAllByRole('button', { name: 'Abandonar' });
    const btnConfirmarModal = botonesAbandonar[1];
    fireEvent.click(btnConfirmarModal);

    await waitFor(() => {
      expect(HttpService.abandonarLiga).toHaveBeenCalledWith('123', 7, 'token');
      expect(consoleSpy).toHaveBeenCalledWith(
        'Detalle de error:',
        'No puedes abandonar la liga en este estado'
      );
      expect(window.close).not.toHaveBeenCalled();
      expect(mockBorrarAlineacion).not.toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
  });

  /*
   ========== TESTS DE CANCELAR LIGA (CREADOR) ==========
  */
  describe('Acciones de Creador (Cancelar Liga)', () => {
    beforeEach(() => {
      mockContextState.esCreador = true;
    });

    it('ejecuta HttpService.cancelarLiga correctamente al presionar Cancelar Liga', async () => {
      HttpService.cancelarLiga.mockResolvedValueOnce({ mensaje: 'liga_cancelada' });

      render(<LeagueLobbyContainer />);

      const botonCancelarLiga = screen.getByRole('button', { name: /cancelar liga/i });
      fireEvent.click(botonCancelarLiga);

      await waitFor(() => {
        expect(HttpService.cancelarLiga).toHaveBeenCalledWith('123', 'token');
      });
    });

    it('captura el error y muestra el mensaje del servidor si HttpService.cancelarLiga falla', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      HttpService.cancelarLiga.mockRejectedValueOnce({
        response: { data: { detail: 'Solo el creador puede cancelar la liga' } },
      });

      render(<LeagueLobbyContainer />);

      const botonCancelarLiga = screen.getByRole('button', { name: /cancelar liga/i });
      fireEvent.click(botonCancelarLiga);

      await waitFor(() => {
        expect(HttpService.cancelarLiga).toHaveBeenCalledWith('123', 'token');
        expect(consoleSpy).toHaveBeenCalledWith(
          'Detalle de error:',
          'Solo el creador puede cancelar la liga'
        );
      });

      consoleSpy.mockRestore();
    });

    it('captura el error con mensaje por defecto si la respuesta de error no tiene detail', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      HttpService.cancelarLiga.mockRejectedValueOnce(new Error('Network Error'));

      render(<LeagueLobbyContainer />);

      const botonCancelarLiga = screen.getByRole('button', { name: /cancelar liga/i });
      fireEvent.click(botonCancelarLiga);

      await waitFor(() => {
        expect(HttpService.cancelarLiga).toHaveBeenCalledWith('123', 'token');
        expect(consoleSpy).toHaveBeenCalledWith(
          'Detalle de error:',
          'Error al intentar cancelar la liga:'
        );
      });

      consoleSpy.mockRestore();
    });
  });
});