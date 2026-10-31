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

  const defaultProps = {
    clubInfo: clubInfoMock,
    comportamientos: comportamientosMock,
    dropdownAbierto: false,
    handlerDropdownComportamientos: vi.fn(),
    abandonarLigaClick: vi.fn(),
    modalAbandonarAbierto: false,
    cerrarModalAbandonar: vi.fn(),
    confirmarAbandonar: vi.fn(),
    esCreador: false,
  };

  it('renderiza la información del club correctamente', () => {
    render(<LeagueLobbyLayout {...defaultProps} />);

    expect(screen.getByText('Real Madrid')).toBeInTheDocument();
    
    const logoImg = screen.getByRole('img');
    expect(logoImg).toBeInTheDocument();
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

    const boton = screen.getByRole('button', { name: /Comportamientos/i });
    fireEvent.click(boton);

    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  it('no muestra la lista de comportamientos cuando dropdownAbierto es false', () => {
    render(<LeagueLobbyLayout {...defaultProps} dropdownAbierto={false} />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Ofensivo')).not.toBeInTheDocument();
  });

  it('renderiza la lista de comportamientos correctamente cuando dropdownAbierto es true', () => {
    render(<LeagueLobbyLayout {...defaultProps} dropdownAbierto={true} />);

    expect(screen.getByText('Ofensivo')).toBeInTheDocument();
    expect(screen.getByText('Defensivo')).toBeInTheDocument();
  });

  it('oculta el botón Abandonar si esCreador es true', () => {
      render(<LeagueLobbyLayout {...defaultProps} esCreador={true} />);

      const botonAbandonar = screen.queryByRole('button', { name: /Abandonar/i });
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

      const botonAbandonar = screen.getByRole('button', { name: /Abandonar/i });
      fireEvent.click(botonAbandonar);

      expect(abandonarClickMock).toHaveBeenCalledTimes(1);
  });

  it('renderiza el ModalConfirmacion cuando modalAbandonarAbierto es true', () => {
    render(
      <LeagueLobbyLayout {...defaultProps} modalAbandonarAbierto={true} />
    );

    expect(
      screen.getByRole('heading', { name: /Abandonar/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/¿Estás seguro que quieres abandonar la liga\?/i)
    ).toBeInTheDocument();
  });

  it('no renderiza los elementos del modal cuando modalAbandonarAbierto es false', () => {
    render(
      <LeagueLobbyLayout {...defaultProps} modalAbandonarAbierto={false} />
    );

    expect(
      screen.queryByRole('heading', { name: /Abandonar/i })
    ).not.toBeInTheDocument();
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

    const modalAcciones = screen.getByRole('heading', { name: /Abandonar/i }).parentElement;
    const botonConfirmarModal = modalAcciones.querySelector('.boton-confirmar');
    const botonCancelarModal = modalAcciones.querySelector('.boton-cancelar');

    fireEvent.click(botonConfirmarModal);
    expect(confirmarMock).toHaveBeenCalledTimes(1);

    fireEvent.click(botonCancelarModal);
    expect(cerrarMock).toHaveBeenCalledTimes(1);
  });
});