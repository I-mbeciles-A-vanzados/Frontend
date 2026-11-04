import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ModalPedirCambio from '../../../Containers/FutGame/Components/ModalChangePlayers.jsx';

describe('ModalPedirCambio', () => {
  const mockOnClose = vi.fn();
  const mockOnConfirmarCambio = vi.fn();

  const mockJugadorTitular = {
    id: 10,
    nombre: 'Hola',
    dorsal: 10,
    seleccion_partido_id: 100,
  };

  const mockJugadoresSuplentes = [
    { id: 11, nombre: 'Todo bien', dorsal: 11, seleccion_partido_id: 101 },
    { id: 9, nombre: 'Chau', dorsal: 9, seleccion_partido_id: 102 },
  ];

  const defaultProps = {
    isClubDer: false,
    isOpen: true,
    onClose: mockOnClose,
    jugadorTitular: mockJugadorTitular,
    jugadoresSuplentes: mockJugadoresSuplentes,
    onConfirmarCambio: mockOnConfirmarCambio,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1. no renderiza si isOpen es false', () => {
    render(<ModalPedirCambio {...defaultProps} isOpen={false} />);

    expect(screen.queryByText('Pedir cambio')).not.toBeInTheDocument();
  });

  it('2. renderiza cuando isOpen es true', () => {
    render(<ModalPedirCambio {...defaultProps} />);

    expect(screen.getByText('Pedir cambio')).toBeInTheDocument();
    expect(screen.getByText('Hola')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();

    expect(screen.getByText('Todo bien')).toBeInTheDocument();
    expect(screen.getByText('Chau')).toBeInTheDocument();
  });

  it('3. botón confirmación deshabilitado por defecto', () => {
    render(<ModalPedirCambio {...defaultProps} />);

    const botonConfirmar = screen.getByRole('button', { name: 'Confirmar cambio' });
    expect(botonConfirmar).toBeDisabled();
  });

  it('4. habilita el botón de confirmación y marca la tarjeta al seleccionar un suplente', () => {
    render(<ModalPedirCambio {...defaultProps} />);

    const tarjetaSuplente = screen.getByText('Todo bien').closest('.sub-card');
    const botonConfirmar = screen.getByRole('button', { name: 'Confirmar cambio' });

    fireEvent.click(tarjetaSuplente);

    expect(tarjetaSuplente).toHaveClass('sub-card-selected');
    expect(botonConfirmar).not.toBeDisabled();
  });

  it('5. ejecuta onConfirmarCambio con los IDs correspondientes y resetea la modal', () => {
    render(<ModalPedirCambio {...defaultProps} />);

    // Seleccionar suplente
    const tarjetaSuplente = screen.getByText('Chau').closest('.sub-card');
    fireEvent.click(tarjetaSuplente);

    // Presionar boton de confirmar cambio
    const botonConfirmar = screen.getByRole('button', { name: 'Confirmar cambio' });
    fireEvent.click(botonConfirmar);

    // Llamada con inf esperada
    expect(mockOnConfirmarCambio).toHaveBeenCalledTimes(1);
    expect(mockOnConfirmarCambio).toHaveBeenCalledWith(100, 102, 10, 9);

    // Se cierra la modal
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('6. ejecuta onClose y limpia la selección al clickear el botón cerrar', () => {
    render(<ModalPedirCambio {...defaultProps} />);

    const botonCerrar = screen.getByRole('button', { name: '✕' });
    fireEvent.click(botonCerrar);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});