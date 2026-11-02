import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LeagueLobbyLayout from './../../../Containers/Leagues/LeagueLobbyLayout';

describe('LeagueLobbyLayout', () => {
  const clubInfoMock = {
    nombre: 'Real Madrid',
    logo: 'real_madrid_logo.png',
  };

  const comportamientosMock = [
    { comportamiento_id: 1, nombre: 'Ofensivo' },
    { comportamiento_id: 2, nombre: 'Defensivo' },
  ];
  const ligaClubesMock = [
    { id: 10, nombre: 'Club1', avatar: 'club1.png' },
    { id: 11, nombre: 'Club2', avatar: 'club2.png' },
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
    esCreador: false
  };

  // Render con props default y nuevos
  const renderComponent = (nuevosProps = {}) => {
    const props = { ...defaultProps, ...nuevosProps };
    return render(<LeagueLobbyLayout {...props} />);
  };

  it('renderiza la información del club correctamente', () => {
    renderComponent();

    expect(screen.getByText('Real Madrid')).toBeInTheDocument();
    
    const logoImg = screen.getByRole('img', { name: '' });
    expect(logoImg).toHaveAttribute('src', 'real_madrid_logo.png');
  });

  it('llama a handlerDropdownComportamientos al hacer clic en el botón', () => {
    const handlerMock = vi.fn();
    renderComponent({ handlerDropdownComportamientos: handlerMock });

    const boton = screen.getByRole('button', { name: /Comportamientos/i });
    fireEvent.click(boton);

    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  it('no muestra la lista de comportamientos cuando dropdownAbierto es false', () => {
    renderComponent({ dropdownAbierto: false });

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Ofensivo')).not.toBeInTheDocument();
  });

  it('renderiza la lista de comportamientos correctamente cuando dropdownAbierto es true', () => {
    renderComponent({ dropdownAbierto: true });

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('Ofensivo')).toBeInTheDocument();
    expect(screen.getByText('Defensivo')).toBeInTheDocument();
  });

  it('oculta el botón Abandonar si esCreador es true', () => {
      renderComponent({ esCreador: true });

      const botonAbandonar = screen.queryByRole('button', { name: /Abandonar/i });
      expect(botonAbandonar).not.toBeInTheDocument();
  });

  it('llama a abandonarLigaClick al hacer clic en el botón Abandonar', () => {
      const abandonarClickMock = vi.fn();

      renderComponent({ esCreador: false, abandonarLigaClick : abandonarClickMock });

      const botonAbandonar = screen.getByRole('button', { name: /Abandonar/i });
      fireEvent.click(botonAbandonar);

      expect(abandonarClickMock).toHaveBeenCalledTimes(1);
  });

  it('renderiza el ModalConfirmacion cuando modalAbandonarAbierto es true', () => {
    renderComponent({ modalAbandonarAbierto: true });

    expect(
      screen.getByRole('heading', { name: /Abandonar/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/¿Estás seguro que quieres abandonar la liga\?/i)
    ).toBeInTheDocument();
  });

  it('no renderiza los elementos del modal cuando modalAbandonarAbierto es false', () => {
    renderComponent({ modalAbandonarAbierto: false });

    expect(
      screen.queryByRole('heading', { name: /Abandonar/i })
    ).not.toBeInTheDocument();
  });

  it('ejecuta cerrarModalAbandonar y confirmarAbandonar desde el modal', () => {
    const cerrarMock = vi.fn();
    const confirmarMock = vi.fn();

    renderComponent({ 
      modalAbandonarAbierto: true,
      cerrarModalAbandonar : cerrarMock,
      confirmarAbandonar : confirmarMock
    });

    const modalAcciones = screen.getByRole('heading', { name: /Abandonar/i }).parentElement;
    const botonConfirmarModal = modalAcciones.querySelector('.boton-confirmar');
    const botonCancelarModal = modalAcciones.querySelector('.boton-cancelar');

    fireEvent.click(botonConfirmarModal);
    expect(confirmarMock).toHaveBeenCalledTimes(1);

    fireEvent.click(botonCancelarModal);
    expect(cerrarMock).toHaveBeenCalledTimes(1);
  });

  it('renderiza correctamente la lista de clubes participantes con sus nombres y logos', () => {
    renderComponent();

    expect(screen.getByRole('heading', { level: 2, name: /CLUBES PARTICIPANTES/i })).toBeInTheDocument();

    ligaClubesMock.forEach((club) => {
      expect(screen.getByText(club.nombre)).toBeInTheDocument();

      const logoImg = screen.getByAltText(club.nombre);
      expect(logoImg).toBeInTheDocument();
      expect(logoImg).toHaveAttribute('src', club.avatar);
    });
  });
});