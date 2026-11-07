import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react';
import LeagueLobbyStartedContainer from '../../../Containers/Leagues/LeagueLobbyStartedContainer';
import HttpService from '../../../Services/HttpService';
import { useLigaContext, useUserContext } from '../../../Context/createContext';

vi.mock('../../../Context/createContext', () => ({
    useLigaContext: vi.fn(),
    useUserContext: vi.fn(),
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

    useLigaContext.mockReturnValue({
        ligaId: '10',
        ligaClubes: [
            { id: 1, nombre: 'Club Uno', avatar: 'logo1.png' },
            { id: 2, nombre: 'Club Dos', avatar: 'logo2.png' },
        ],
        setLigaClubes: vi.fn(),
    });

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
  });

  it('muestra el título de liga iniciada', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByRole('heading', { name: /liga iniciada/i })).toBeInTheDocument();
  });

  it('muestra el nombre de la liga cuando lo obtiene del listado de ligas', async () => {
    render(<LeagueLobbyStartedContainer />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Liga Test' })).toBeInTheDocument();
    expect(HttpService.obtenerLigas).toHaveBeenCalledWith('token');
  });

  it('muestra el título genérico mientras no tiene el nombre de la liga', () => {
    render(<LeagueLobbyStartedContainer />);

    expect(screen.getByRole('heading', { level: 1, name: 'Liga iniciada' })).toBeInTheDocument();
  });

  it('muestra los clubes de la liga del contexto', () => {
    const { container } = render(<LeagueLobbyStartedContainer />);

    const listaClubesEl = container.querySelector('.clubs-liga-list');
    expect(listaClubesEl).toBeInTheDocument();

    expect(within(listaClubesEl).getByText('Club Uno')).toBeInTheDocument();
    expect(within(listaClubesEl).getByText('Club Dos')).toBeInTheDocument();
  });

  it('carga los clubes de la liga con el token y el ligaId, y los guarda en el contexto', async () => {
      const setLigaClubesMock = vi.fn();
      useLigaContext.mockReturnValue({
          ligaId: '10',
          ligaClubes: [],
          setLigaClubes: setLigaClubesMock,
      });

      HttpService.obtenerClubesLiga.mockResolvedValueOnce({
          clubes_liga: [{ id: 1, nombre: 'Club Uno', avatar: 'logo1.png' }],
      });

      render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(HttpService.obtenerClubesLiga).toHaveBeenCalledWith('mock-token', '10');
      expect(setLigaClubesMock).toHaveBeenCalledWith([
          { id: 1, nombre: 'Club Uno', avatar: 'logo1.png' },
      ]);
    });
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

    it('captura errores en la consola si HttpService.obtenerClubesLiga falla', async () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        HttpService.obtenerClubesLiga.mockRejectedValueOnce(new Error('Network Error'));

        render(<LeagueLobbyStartedContainer />);

        await waitFor(() => {
            expect(consoleErrorSpy).toHaveBeenCalledWith(
                'Error al cargar datos de la liga iniciada',
                expect.any(Error)
            );
        });

        consoleErrorSpy.mockRestore();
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

  it('no se rompe si falla la carga del fixture y deja los clubes visibles', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    HttpService.obtenerFixture.mockRejectedValue(new Error('Error de red'));

    const { container } = render(<LeagueLobbyStartedContainer />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error al cargar el fixture de la liga',
        expect.any(Error)
      );
    });

    const listaClubesEl = container.querySelector('.clubs-liga-list');
    expect(within(listaClubesEl).getByText('Club Uno')).toBeInTheDocument();
    expect(screen.queryByText('Fecha 1')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
