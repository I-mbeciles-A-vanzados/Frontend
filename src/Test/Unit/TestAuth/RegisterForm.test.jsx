import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RegisterForm from '../../../Containers/Auth/Components/RegisterForm.jsx';

describe('RegisterForm Component', () => {
  it('debe actualizar los campos y enviar la información al hacer submit', () => {
    const manejarEnviarRegMock = vi.fn();

    render(<RegisterForm manejarEnviarReg={manejarEnviarRegMock} enviando={false} />);

    // Seleccionar campos
    const inputNombre = screen.getByLabelText(/nombre/i);
    const inputEmail = screen.getByLabelText(/email/i);
    const inputPassword = screen.getByLabelText(/contraseña/i);
    const botonSubmit = screen.getByRole('button', { name: /crear cuenta/i });

    // Simular tipeo
    fireEvent.change(inputNombre, { target: { name: 'nombre', value: 'jiji' } });
    fireEvent.change(inputEmail, { target: { name: 'email', value: 'igi@example.com' } });
    fireEvent.change(inputPassword, { target: { name: 'contrasena', value: 'uwuuuuuuuu' } });

    // Enviar formulario
    fireEvent.click(botonSubmit);

    expect(manejarEnviarRegMock).toHaveBeenCalledWith({
      nombre: 'jiji',
      email: 'igi@example.com',
      contrasena: 'uwuuuuuuuu'
    });
  });

  it('debe deshabilitar el botón y mostrar "Cargando..." cuando enviando es true', () => {
    render(<RegisterForm manejarEnviarReg={() => {}} enviando={true} />);

    const boton = screen.getByRole('button');
    expect(boton).toBeDisabled();
    expect(boton).toHaveTextContent('Cargando...');
  });
});