import { describe, expect, vi, test, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginForm from '../../../Containers/Auth/Components/LoginForm.jsx';

describe('LoginForm Component', () => {
  const mockManejarEnviarForm = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renderiza los campos de entrada y el botón de submit', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={false} 
      />
    );

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  test('el botón de submit inicia deshabilitado cuando los campos están vacíos', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={false} 
      />
    );

    const botonSubmit = screen.getByRole('button', { name: /iniciar sesión/i });
    expect(botonSubmit).toBeDisabled();
  });

  test('mantiene el botón deshabilitado si el email es inválido', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={false} 
      />
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const botonSubmit = screen.getByRole('button', { name: /iniciar sesión/i });

    fireEvent.change(emailInput, { target: { name: 'email', value: 'email-invalido' } });
    fireEvent.change(passwordInput, { target: { name: 'contrasena', value: '123456' } });

    expect(botonSubmit).toBeDisabled();
  });

  test('habilita el botón cuando el email y la contraseña son válidos', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={false} 
      />
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const botonSubmit = screen.getByRole('button', { name: /iniciar sesión/i });

    fireEvent.change(emailInput, { target: { name: 'email', value: 'usuario@ejemplo.com' } });
    fireEvent.change(passwordInput, { target: { name: 'contrasena', value: 'miPassword123' } });

    expect(botonSubmit).not.toBeDisabled();
  });

  test('llama a manejarEnviarForm con los datos del formulario al hacer submit', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={false} 
      />
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const botonSubmit = screen.getByRole('button', { name: /iniciar sesión/i });

    fireEvent.change(emailInput, { target: { name: 'email', value: 'usuario@ejemplo.com' } });
    fireEvent.change(passwordInput, { target: { name: 'contrasena', value: 'miPassword123' } });

    fireEvent.click(botonSubmit);

    expect(mockManejarEnviarForm).toHaveBeenCalledTimes(1);
    expect(mockManejarEnviarForm).toHaveBeenCalledWith({
      email: 'usuario@ejemplo.com',
      contrasena: 'miPassword123'
    });
  });

  test('muestra el texto "Cargando..." y deshabilita el botón cuando enviando es true', () => {
    render(
      <LoginForm 
        manejarEnviarForm={mockManejarEnviarForm} 
        enviando={true} 
      />
    );

    const botonSubmit = screen.getByRole('button', { name: /cargando\.\.\./i });
    expect(botonSubmit).toBeInTheDocument();
    expect(botonSubmit).toBeDisabled();
  });
});