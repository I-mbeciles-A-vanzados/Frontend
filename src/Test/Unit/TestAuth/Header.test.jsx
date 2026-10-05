import { vi, describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Header from '../../../Containers/Auth/Components/Header.jsx';

describe('Header', () => {
  const mockSetModoAuth = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza las pestañas de REGISTRARSE y LOGIN', () => {
    render(<Header modoAuth="registro" setModoAuth={mockSetModoAuth} />);

    expect(screen.getByRole('button', { name: /registrarse/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('asigna la clase "activo" a la pestaña REGISTRARSE cuando modoAuth es "registro"', () => {
    render(<Header modoAuth="registro" setModoAuth={mockSetModoAuth} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    const botonLogin = screen.getByRole('button', { name: /login/i });

    expect(botonRegistro).toHaveClass('activo');
    expect(botonLogin).not.toHaveClass('activo');
  });

  it('asigna la clase "activo" a la pestaña LOGIN cuando modoAuth es "login"', () => {
    render(<Header modoAuth="login" setModoAuth={mockSetModoAuth} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    const botonLogin = screen.getByRole('button', { name: /login/i });

    expect(botonLogin).toHaveClass('activo');
    expect(botonRegistro).not.toHaveClass('activo');
  });

  it('llama a setModoAuth con "login" al hacer clic en la pestaña LOGIN', () => {
    render(<Header modoAuth="registro" setModoAuth={mockSetModoAuth} />);

    const botonLogin = screen.getByRole('button', { name: /login/i });
    fireEvent.click(botonLogin);

    expect(mockSetModoAuth).toHaveBeenCalledTimes(1);
    expect(mockSetModoAuth).toHaveBeenCalledWith('login');
  });

  it('llama a setModoAuth con "registro" al hacer clic en la pestaña REGISTRARSE', () => {
    render(<Header modoAuth="login" setModoAuth={mockSetModoAuth} />);

    const botonRegistro = screen.getByRole('button', { name: /registrarse/i });
    fireEvent.click(botonRegistro);

    expect(mockSetModoAuth).toHaveBeenCalledTimes(1);
    expect(mockSetModoAuth).toHaveBeenCalledWith('registro');
  });
});