import { vi, describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Header from '../../../Containers/Auth/Components/Header.jsx';

describe('Header', () => {
  const mockSetModoAutentificacion = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza las pestañas de REGISTRARSE y LOGIN', () => {
    render(<Header modoAuth="registro" setModoAutentificacion={mockSetModoAutentificacion} />);

    expect(screen.getByRole('button', { name: /registrarse/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('asigna la clase "activo" a la pestaña REGISTRARSE cuando modoAutentificacion es "registro"', () => {
    render(<Header modoAutentificacion="registro" setModoAutentificacion={mockSetModoAutentificacion} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    const botonLogin = screen.getByRole('button', { name: /login/i });

    expect(botonRegistro).toHaveClass('activo');
    expect(botonLogin).not.toHaveClass('activo');
  });

  it('asigna la clase "activo" a la pestaña LOGIN cuando modoAutentificacion es "login"', () => {
    render(<Header modoAutentificacion="login" setModoAutentificacion={mockSetModoAutentificacion} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    const botonLogin = screen.getByRole('button', { name: /login/i });

    expect(botonLogin).toHaveClass('activo');
    expect(botonRegistro).not.toHaveClass('activo');
  });

  it('llama a setModoAutentificacion con "login" al hacer clic en la pestaña LOGIN', () => {
    render(<Header modoAuth="registro" setModoAutentificacion={mockSetModoAutentificacion} />);

    const botonLogin = screen.getByRole('button', { name: /login/i });
    fireEvent.click(botonLogin);

    expect(mockSetModoAutentificacion).toHaveBeenCalledTimes(1);
    expect(mockSetModoAutentificacion).toHaveBeenCalledWith('login');
  });

  it('llama a setModoAutentificacion con "registro" al hacer clic en la pestaña REGISTRARSE', () => {
    render(<Header modoAuth="login" setModoAutentificacion={mockSetModoAutentificacion} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    fireEvent.click(botonRegistro);

    expect(mockSetModoAutentificacion).toHaveBeenCalledTimes(1);
    expect(mockSetModoAutentificacion).toHaveBeenCalledWith('registro');
  });
});