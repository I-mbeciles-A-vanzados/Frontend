import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import LeagueLobbyLayout from '../../../Containers/Leagues/LeagueLobbyLayout';
import { useLigaContext } from '../../../Context/createContext';

// Mock del contexto para que PrevisualizacionAlineacion o subcomponentes no fallen
vi.mock('../../../Context/createContext', () => ({
  useLigaContext: vi.fn(() => ({
    alineacion: { titulares: [], suplentes: [] },
  })),
}));

// Mock del componente hijo CambiarAlineacion para aislar la prueba del layout
vi.mock('../../../Containers/Leagues/Components/ChangeLineup', () => ({
    default: () => <div data-testid="cambiar-alineacion-mock" />,
}));

describe('LeagueLobbyLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLigaContext).mockReturnValue({
      alineacion: { titulares: [], suplentes: [] },
    });
  });

  const clubInfoMock = {
    nombre: 'Real Madrid',
    logo: 'real_madrid_logo.png',
  };

  const comportamientosMock = [
    { comportamiento_id: 1, nombre: 'Ofensivo' },
    { comportamiento_id: 2, nombre: 'Defensivo' },
  ];

  const ligaClubesMock = [
    { id: 1, nombre: 'Real Madrid', avatar: 'real_madrid_logo.png' },
    { id: 2, nombre: 'Barcelona', avatar: 'barcelona_logo.png' },
  ];

  // Props default
  const defaultProps = {
    clubInfo: clubInfoMock,
    comportamientos: comportamientosMock,
    ligaClubes: ligaClubesMock,
    dropdownAbierto: false,
    handlerDropdownComportamientos: vi.fn(),
    abandonarLigaClick: vi.fn(),
    modalAbandonarAbierto: false,
    cerrarModalAbandonar: vi.fn(),
    confirmarAbandonar: vi.fn(),
    esCreador: false,
    iniciarLigaClick: vi.fn(),
    puedeIniciar: false,
  };

    it('renderiza la información del club correctamente en la TarjetaClub', () => {
        const { container } = render(<LeagueLobbyLayout {...defaultProps} />);

        const tarjetaClubEl = container.querySelector('.club');
        expect(tarjetaClubEl).toBeInTheDocument();
        expect(within(tarjetaClubEl).getByText('Real Madrid')).toBeInTheDocument();

        const logoImg = within(tarjetaClubEl).getByRole('img');
        expect(logoImg).toHaveAttribute('src', 'real_madrid_logo.png');
    });

  it('llama a handlerDropdownComportamientos al hacer clic en el botón', () => {
    const handlerMock = vi.fn();
    render(
        <LeagueLobbyLayout
            {...defaultProps}
            handlerDropdownComportamientos={handlerMock}
        />
    );

    const boton = screen.getByRole('button', { name: /comportamientos/i });
    fireEvent.click(boton);

    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  it('no muestra la lista de comportamientos cuando dropdownAbierto es false', () => {
    render(<LeagueLobbyLayout {...defaultProps} dropdownAbierto={false} />);

    expect(screen.queryByText('Ofensivo')).not.toBeInTheDocument();
  });

  it('renderiza la lista de comportamientos correctamente cuando dropdownAbierto es true', () => {
    render(<LeagueLobbyLayout {...defaultProps} dropdownAbierto={true} />);

    expect(screen.getByText('Ofensivo')).toBeInTheDocument();
    expect(screen.getByText('Defensivo')).toBeInTheDocument();
  });

  it('muestra el botón Abandonar si esCreador es false', () => {
      render(<LeagueLobbyLayout {...defaultProps} esCreador={false} />);

      const botonAbandonar = screen.getByRole('button', { name: /abandonar/i });
      expect(botonAbandonar).toBeInTheDocument();
  });

  it('oculta el botón Abandonar si esCreador es true', () => {
      render(<LeagueLobbyLayout {...defaultProps} esCreador={true} />);

      const botonAbandonar = screen.queryByRole('button', { name: /abandonar/i });
      expect(botonAbandonar).not.toBeInTheDocument();
  });

  it('llama a abandonarLigaClick al hacer clic en el botón Abandonar', () => {
      const abandonarClickMock = vi.fn();

      render(
          <LeagueLobbyLayout
              {...defaultProps}
              esCreador={false}
              abandonarLigaClick={abandonarClickMock}
          />
      );

      const botonAbandonar = screen.getByRole('button', { name: /abandonar/i });
      fireEvent.click(botonAbandonar);

      expect(abandonarClickMock).toHaveBeenCalledTimes(1);
  });

  it('renderiza el ModalConfirmacion cuando modalAbandonarAbierto es true', () => {
    render(<LeagueLobbyLayout {...defaultProps} modalAbandonarAbierto={true} />);

    expect(screen.getByRole('heading', { name: /abandonar liga/i })).toBeInTheDocument();
    expect(screen.getByText(/¿estás seguro que quieres abandonar la liga\?/i)).toBeInTheDocument();
  });

  it('no renderiza los elementos del modal cuando modalAbandonarAbierto es false', () => {
    render(<LeagueLobbyLayout {...defaultProps} modalAbandonarAbierto={false} />);

    expect(screen.queryByRole('heading', { name: /abandonar liga/i })).not.toBeInTheDocument();
  });

  it('ejecuta cerrarModalAbandonar y confirmarAbandonar desde el modal', () => {
    const cerrarMock = vi.fn();
    const confirmarMock = vi.fn();

    render(
      <LeagueLobbyLayout
        {...defaultProps}
        modalAbandonarAbierto={true}
        cerrarModalAbandonar={cerrarMock}
        confirmarAbandonar={confirmarMock}
      />
    );

    const modalAcciones = screen.getByRole('heading', { name: /abandonar liga/i }).parentElement;
    const botonConfirmarModal = modalAcciones.querySelector('.boton-confirmar');
    const botonCancelarModal = modalAcciones.querySelector('.boton-cancelar');

    fireEvent.click(botonConfirmarModal);
    expect(confirmarMock).toHaveBeenCalledTimes(1);

    fireEvent.click(botonCancelarModal);
    expect(cerrarMock).toHaveBeenCalledTimes(1);
  });

  it('renderiza correctamente la lista de clubes participantes con sus nombres y logos', () => {
    const { container } = render(<LeagueLobbyLayout {...defaultProps} ligaClubes={ligaClubesMock} />);

    expect(screen.getByRole('heading', { level: 2, name: /CLUBES PARTICIPANTES/i })).toBeInTheDocument();

    const listaClubesEl = container.querySelector('.clubs-liga-list');
    expect(listaClubesEl).toBeInTheDocument();

    ligaClubesMock.forEach((club) => {
      expect(within(listaClubesEl).getByText(club.nombre)).toBeInTheDocument();

      const logoImg = within(listaClubesEl).getByAltText(club.nombre);
      expect(logoImg).toHaveAttribute('src', club.avatar);
    });
  });

    it('no muestra el botón Iniciar Liga si esCreador es false', () => {
        render(<LeagueLobbyLayout {...defaultProps} esCreador={false} />);

        const botonIniciar = screen.queryByRole('button', { name: /iniciar liga/i });
        expect(botonIniciar).not.toBeInTheDocument();
    });

    it('muestra el botón Iniciar Liga si esCreador es true y está deshabilitado si puedeIniciar es false', () => {
        render(<LeagueLobbyLayout {...defaultProps} esCreador={true} puedeIniciar={false} />);

        const botonIniciar = screen.getByRole('button', { name: /iniciar liga/i });
        expect(botonIniciar).toBeInTheDocument();
        expect(botonIniciar).toBeDisabled();
    });

    it('habilita el botón Iniciar Liga y llama a iniciarLigaClick al hacer clic cuando puedeIniciar es true', () => {
        const iniciarClickMock = vi.fn();

        render(
            <LeagueLobbyLayout
                {...defaultProps}
                esCreador={true}
                puedeIniciar={true}
                iniciarLigaClick={iniciarClickMock}
            />
        );

        const botonIniciar = screen.getByRole('button', { name: /iniciar liga/i });
        expect(botonIniciar).not.toBeDisabled();

        fireEvent.click(botonIniciar);
        expect(iniciarClickMock).toHaveBeenCalledTimes(1);
    });

    it('no muestra el botón Cancelar Liga si esCreador es false', () => {
      render(<LeagueLobbyLayout {...defaultProps} esCreador={false} />);

      const botonCancelar = screen.queryByRole('button', { name: /cancelar liga/i });
      expect(botonCancelar).not.toBeInTheDocument();
    });

    it('muestra el botón Cancelar Liga si esCreador es true y llama a cancelarLigaClick al hacer clic', () => {
      const cancelarClickMock = vi.fn();

      render(
        <LeagueLobbyLayout
          {...defaultProps}
          esCreador={true}
          cancelarLigaClick={cancelarClickMock}
        />
      );

      const botonCancelar = screen.getByRole('button', { name: /cancelar liga/i });
      expect(botonCancelar).toBeInTheDocument();

      fireEvent.click(botonCancelar);
      expect(cancelarClickMock).toHaveBeenCalledTimes(1);
    });

    it('renderiza las secciones de Titulares y Suplentes en la previsualización', () => {
    render(<LeagueLobbyLayout {...defaultProps} />);

    expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
  });

  it('renderiza la lista de jugadores titulares y suplentes con sus datos desde el contexto', () => {
    vi.mocked(useLigaContext).mockReturnValue({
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
    });

    render(<LeagueLobbyLayout {...defaultProps} />);

    expect(screen.getByText('Lionel Messi')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();

    expect(screen.getByText('Angel Di Maria')).toBeInTheDocument();
    expect(screen.getByText('11')).toBeInTheDocument();
  });

  it('renderiza la previsualización correctamente sin jugadores cuando titulares y suplentes están vacíos', () => {
    vi.mocked(useLigaContext).mockReturnValue({
      alineacion: { titulares: [], suplentes: [] },
    });

    const { container } = render(<LeagueLobbyLayout {...defaultProps} />);

    expect(screen.getByRole('heading', { level: 2, name: /TITULARES:/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /SUPLENTES:/i })).toBeInTheDocument();
    expect(container.querySelector('.jugador-lobby')).not.toBeInTheDocument();
  });
});