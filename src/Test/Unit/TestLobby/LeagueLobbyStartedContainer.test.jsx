import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import LeagueLobbyStartedContainer from '../../../Containers/Leagues/LeagueLobbyStartedContainer';
import HttpService from '../../../Services/HttpService';
import { useLigaContext, useLigaWSContext, useUserContext } from '../../../Context/createContext';

const mockSetLigaClubes = vi.fn();
const mockSetTablaPosiciones = vi.fn();
const mockSetFechaActual = vi.fn();
const mockSetEstadoLiga = vi.fn();
const mockSetCampeon = vi.fn();
const mockSetAlineacion = vi.fn();
const mockCargarAlineacion = vi.fn();
const mockBorrarAlineacion = vi.fn();
const { mockNavigate, mockWSState, mockLigaState } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockWSState: { fixtureVersion: 0 },
  mockLigaState: { estadoLiga: null, campeon: null },
}));

vi.mock('../../../Context/createContext', () => ({
    useLigaContext: vi.fn(),
    useLigaWSContext: vi.fn(),
    useUserContext: vi.fn(),
    useFutGameContext: vi.fn(() => ({ setPartidoId: vi.fn() })),
}));

vi.mock('react-router-dom', async (importOriginal) => ({
    ...(await importOriginal()),
    useNavigate: () => mockNavigate,
}));

vi.mock('../../../Services/HttpService', () => ({
  default: {
    obtenerClubesLiga: vi.fn(),
    obtenerFixture: vi.fn(),
    obtenerLigas: vi.fn(),
  },
}));

// Mock del componente TarjetaClub para validar que recibe las props correctas
const mockTarjetaClubProps = vi.fn();
vi.mock('../../../Containers/Leagues/Components/ClubCard.jsx', () => ({
    default: (props) => {
        mockTarjetaClubProps(props);
        return (
            <div data-testid="tarjeta-club-mock">
                <span>{props.clubInfo?.nombre}</span>
                <button type="button" onClick={props.handlerDropdownComportamientos}>
                    Toggle Dropdown
                </button>
            </div>
        );
    },
}));

const fixtureConPartidos = {
  liga_id: 10,
  fechas: [
    {
      numero_fecha: 1,
      partidos: [
        { partido_id: 10, club_creador_id: 1, club_invitado_id: 2, estado: 'PENDIENTE' },
      ],
    },
  ],
};

describe('LeagueLobbyStartedContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useLigaContext.mockImplementation(() => ({
        ligaId: '10',
        ligaClubes: [
            { id: 1, nombre: 'Club Uno', avatar: 'logo1.png' },
            { id: 2, nombre: 'Club Dos', avatar: 'logo2.png' },
        ],
        setLigaClubes: mockSetLigaClubes,
        tablaPosiciones: [
            { posicion: 1, club_id: 1, nombre: 'Club Uno', avatar: 'logo1.png', partidos_jugados: 0, victorias: 0, empates: 0, derrotas: 0, goles_a_favor: 0, goles_en_contra: 0, diferencia_gol: 0, puntos: 0 },
        ],
        setTablaPosiciones: mockSetTablaPosiciones,
        setFechaActual: mockSetFechaActual,
        setEstadoLiga: mockSetEstadoLiga,
        setCampeon: mockSetCampeon,
        setAlineacion: mockSetAlineacion,
        cargarAlineacionLiga: mockCargarAlineacion,
        borrarAlineacionLiga: mockBorrarAlineacion,
        alineacion: { titulares: [], suplentes: [] },
        ...mockLigaState,
    }));

    useLigaWSContext.mockImplementation(() => ({
        fixtureVersion: mockWSState.fixtureVersion,
    }));

    useUserContext.mockReturnValue({
        clubInfo: { id: 1, nombre: 'Club Uno', logo: 'logo1.png' },
        comportamientos: [{ comportamiento_id: 1, nombre: 'Ofensivo' }],
        token: 'mock-token',
    });

    HttpService.obtenerClubesLiga.mockResolvedValue({
      clubes_liga: [
          { id: 1, nombre: 'Club Uno', avatar: 'logo1.png' },
          { id: 2, nombre: 'Club Dos', avatar: 'logo2.png' },
      ],
    });
    HttpService.obtenerFixture.mockResolvedValue(fixtureConPartidos);
    HttpService.obtenerLigas.mockResolvedValue([
      { liga_id: 10, nombre_liga: 'Liga Test' },
      { liga_id: 999, nombre_liga: 'Otra liga' },
    ]);
    localStorage.setItem('token', 'token');
    mockCargarAlineacion.mockReturnValue(null);
    mockWSState.fixtureVersion = 0;
  });

  it('muestra el título de liga iniciada', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByRole('heading', { level: 1, name: /liga iniciada/i })).toBeInTheDocument();
  });

  it('muestra el nombre de la liga cuando lo obtiene del listado de ligas', async () => {
    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Liga Test' })).toBeInTheDocument();
    expect(HttpService.obtenerLigas).toHaveBeenCalledWith(1, 'token');
  });

  it('muestra el popup de liga finalizada al entrar con el campeón real de la liga', async () => {
    HttpService.obtenerLigas.mockResolvedValue([
      { liga_id: 10, nombre_liga: 'Liga Test', estado: 'FINALIZADA', campeon_club_id: 2 },
    ]);
    HttpService.obtenerClubesLiga.mockResolvedValue({
      clubes_liga: [
        { id: 1, nombre: 'Club Uno', avatar: 'logo1.png' },
        { id: 2, nombre: 'Club Dos', avatar: 'logo2.png' },
      ],
    });
    mockLigaState.estadoLiga = null;
    mockLigaState.campeon = null;

    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => expect(mockSetEstadoLiga).toHaveBeenCalledWith('FINALIZADA'));
    expect(mockSetCampeon).toHaveBeenCalledWith({ club_id: 2, nombre: 'Club Dos', avatar: 'logo2.png' });
  });

  it('no muestra campeón si el club campeón no está en la lista de clubes', async () => {
    HttpService.obtenerLigas.mockResolvedValue([
      { liga_id: 10, nombre_liga: 'Liga Test', estado: 'FINALIZADA', campeon_club_id: 999 },
    ]);
    HttpService.obtenerClubesLiga.mockResolvedValue({
      clubes_liga: [{ id: 1, nombre: 'Club Uno', avatar: 'logo1.png' }],
    });
    mockLigaState.estadoLiga = null;
    mockLigaState.campeon = null;

    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => expect(HttpService.obtenerClubesLiga).toHaveBeenCalled());
    expect(mockSetCampeon).not.toHaveBeenCalled();
    expect(mockSetEstadoLiga).not.toHaveBeenCalledWith('FINALIZADA');
  });

  it('no se rompe si la liga está FINALIZADA pero todavía no hay campeón cargado', () => {
    mockLigaState.estadoLiga = 'FINALIZADA';
    mockLigaState.campeon = null;

    expect(() => render(<LeagueLobbyStartedContainer />)).not.toThrow();
    expect(screen.queryByText('Liga Finalizada')).not.toBeInTheDocument();
  });

  it('no marca la liga como finalizada si todavía está iniciada', async () => {
    HttpService.obtenerLigas.mockResolvedValue([
      { liga_id: 10, nombre_liga: 'Liga Test', estado: 'INICIADA' },
    ]);

    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Liga Test' })).toBeInTheDocument();
    expect(mockSetEstadoLiga).not.toHaveBeenCalledWith('FINALIZADA');
  });

    it('renderiza TarjetaClub pasándole clubInfo, comportamientos y estado del dropdown', () => {
        render(<LeagueLobbyStartedContainer />);

        expect(screen.getByTestId('tarjeta-club-mock')).toBeInTheDocument();
        expect(mockTarjetaClubProps).toHaveBeenCalledWith(
            expect.objectContaining({
                clubInfo: { id: 1, nombre: 'Club Uno', logo: 'logo1.png' },
                comportamientos: [{ comportamiento_id: 1, nombre: 'Ofensivo' }],
                dropdownAbierto: false,
                handlerDropdownComportamientos: expect.any(Function),
            })
        );
    });

    it('alterna el estado de dropdownAbierto al ejecutar handlerDropdownComportamientos', () => {
        render(<LeagueLobbyStartedContainer />);

        const toggleBtn = screen.getByRole('button', { name: /toggle dropdown/i });

        // Inicialmente está en false
        expect(mockTarjetaClubProps).toHaveBeenLastCalledWith(
            expect.objectContaining({ dropdownAbierto: false })
        );

        // Hace clic para abrir
        fireEvent.click(toggleBtn);
        expect(mockTarjetaClubProps).toHaveBeenLastCalledWith(
            expect.objectContaining({ dropdownAbierto: true })
        );

        // Hace clic para cerrar
        fireEvent.click(toggleBtn);
        expect(mockTarjetaClubProps).toHaveBeenLastCalledWith(
            expect.objectContaining({ dropdownAbierto: false })
        );
    });

  it('no muestra la lista de clubes participantes', () => {
    const { container } = render(<LeagueLobbyStartedContainer />);

    expect(container.querySelector('.clubs-liga-list')).not.toBeInTheDocument();
    expect(screen.queryByText('CLUBES PARTICIPANTES')).not.toBeInTheDocument();
  });

  it('pide el fixture una sola vez con el ligaId y el token al montarse', async () => {
    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(HttpService.obtenerFixture).toHaveBeenCalledWith('10', 'token');
    });
    expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(1);
  });

  it('muestra el fixture cuando llega desde el backend', async () => {
    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByText('Fecha 1')).toBeInTheDocument();
    expect(screen.getByText('PENDIENTE')).toBeInTheDocument();
  });

  it('muestra el mensaje de problemas si el fixture llega vacío y no vuelve a pedirlo', async () => {
    HttpService.obtenerFixture.mockResolvedValue({ liga_id: 10, fechas: [] });

    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByText('Problemas para generar los partidos')).toBeInTheDocument();
    expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(1);
  });

  it('no se rompe si falla la carga del fixture', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.obtenerFixture.mockRejectedValue(new Error('Error de red'));

    render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error al cargar el fixture de la liga',
        expect.any(Error)
      );
    });

    expect(screen.queryByText('Fecha 1')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  describe('liga finalizada', () => {
    beforeEach(() => {
      window.close = vi.fn();
    });

    afterEach(() => {
      mockLigaState.estadoLiga = null;
      mockLigaState.campeon = null;
    });

    it('no muestra el pop up mientras la liga está iniciada', () => {
      mockLigaState.estadoLiga = 'INICIADA';

      render(<LeagueLobbyStartedContainer />);

      expect(screen.queryByText('Liga Finalizada')).not.toBeInTheDocument();
    });

    it('muestra el pop up con el nombre y el avatar del campeón', () => {
      mockLigaState.estadoLiga = 'FINALIZADA';
      mockLigaState.campeon = { club_id: 2, nombre: 'River Plate', avatar: 'river.png' };

      const { container } = render(<LeagueLobbyStartedContainer />);

      expect(screen.getByText('Liga Finalizada')).toBeInTheDocument();
      expect(screen.getByText('Campeón: River Plate')).toBeInTheDocument();
      expect(container.querySelector('.liga-finalizada-avatar')).toHaveAttribute('src', 'river.png');
    });

    it('el botón Volver cierra la pestaña y limpia el estado de liga finalizada', () => {
      mockLigaState.estadoLiga = 'FINALIZADA';
      mockLigaState.campeon = { club_id: 2, nombre: 'River Plate', avatar: 'river.png' };

      render(<LeagueLobbyStartedContainer />);
      screen.getByRole('button', { name: 'Volver' }).click();

      expect(window.close).toHaveBeenCalledTimes(1);
      expect(mockSetEstadoLiga).toHaveBeenCalledWith(null);
      expect(mockSetCampeon).toHaveBeenCalledWith(null);
      expect(mockBorrarAlineacion).toHaveBeenCalledWith('10', 1);
    });

  });

  describe('actualización del fixture desde el contexto WebSocket', () => {
    it('vuelve a pedir el fixture cuando cambia fixtureVersion', async () => {
      const { rerender } = render(<LeagueLobbyStartedContainer />);
      await screen.findByText('PENDIENTE');

      HttpService.obtenerFixture.mockResolvedValue({
        liga_id: 123,
        fechas: [{ numero_fecha: 1, partidos: [{ ...fixtureConPartidos.fechas[0].partidos[0], estado: 'JUGANDO' }] }],
      });

      mockWSState.fixtureVersion = 1;
      rerender(<LeagueLobbyStartedContainer />);

      expect(await screen.findByText('JUGANDO')).toBeInTheDocument();
      expect(HttpService.obtenerFixture).toHaveBeenCalledTimes(2);
    });
  });

  // Pruebas de integración de visualización de alineación de jugadores
  describe('Visualización de la alineación de jugadores', () => {
    it('recupera la alineación guardada de este club en esta liga al montarse', () => {
      const alineacionGuardada = {
        titulares: [{ jugador_id: 1, nombre: 'Messi', dorsal: 10, comportamiento_id: 101 }],
        suplentes: [{ jugador_id: 2, nombre: 'Dibu', dorsal: 23, comportamiento_id: null }],
      };
      mockCargarAlineacion.mockReturnValue(alineacionGuardada);

      render(<LeagueLobbyStartedContainer />);

      expect(mockCargarAlineacion).toHaveBeenCalledWith('10', 1);
      expect(mockSetAlineacion).toHaveBeenCalledWith(alineacionGuardada);
    });

    it('no pisa la alineación del contexto si no hay una guardada', () => {
      mockCargarAlineacion.mockReturnValue(null);

      render(<LeagueLobbyStartedContainer />);

      expect(mockCargarAlineacion).toHaveBeenCalledWith('10', 1);
      expect(mockSetAlineacion).not.toHaveBeenCalled();
    });

    it('renderiza las secciones de Titulares y Suplentes en la previsualización', () => {
      render(<LeagueLobbyStartedContainer />);

      expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
    });

    it('renderiza los jugadores titulares y suplentes cuando existen en el contexto', () => {
      useLigaContext.mockReturnValue({
        ligaId: '10',
        ligaClubes: [],
        setLigaClubes: mockSetLigaClubes,
        tablaPosiciones: [],
        setTablaPosiciones: mockSetTablaPosiciones,
        setFechaActual: mockSetFechaActual,
        setEstadoLiga: mockSetEstadoLiga,
        setAlineacion: mockSetAlineacion,
        cargarAlineacionLiga: mockCargarAlineacion,
        borrarAlineacionLiga: mockBorrarAlineacion,
        alineacion: {
          titulares: [
            {
              jugador_id: 1,
              nombre: 'Lionel Messi',
              dorsal: 10,
              comportamiento_id: 101,
              pacss: { power: 90, agility: 95, control: 99, speed: 88, strength: 82 },
            },
          ],
          suplentes: [
            {
              jugador_id: 2,
              nombre: 'Angel Di Maria',
              dorsal: 11,
              comportamiento_id: null,
              pacss: { power: 80, agility: 90, control: 92, speed: 85, strength: 70 },
            },
          ],
        },
        ...mockLigaState,
      });

      render(<LeagueLobbyStartedContainer />);

      expect(screen.getByText('Lionel Messi')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();

      expect(screen.getByText('Angel Di Maria')).toBeInTheDocument();
      expect(screen.getByText('11')).toBeInTheDocument();
    });

    it('renderiza la previsualización vacía cuando titulares y suplentes no contienen elementos', () => {
      useLigaContext.mockReturnValue({
        ligaId: '10',
        ligaClubes: [],
        setLigaClubes: mockSetLigaClubes,
        tablaPosiciones: [],
        setTablaPosiciones: mockSetTablaPosiciones,
        setFechaActual: mockSetFechaActual,
        setEstadoLiga: mockSetEstadoLiga,
        setAlineacion: mockSetAlineacion,
        cargarAlineacionLiga: mockCargarAlineacion,
        borrarAlineacionLiga: mockBorrarAlineacion,
        alineacion: { titulares: [], suplentes: [] },
        ...mockLigaState,
      });

      render(<LeagueLobbyStartedContainer />);

      expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
    });
  });
});