import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Auth from '../../../Containers/Auth/Auth.jsx';
import HttpService from '../../../Services/HttpService.js';

// Mockear el modulo HttpService
vi.mock('../../../Services/HttpService.js', () => ({
  default: {
    registrarUsuario: vi.fn(),
  },
}));

describe('Auth Container Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe llamar a HttpService.registrarUsuario con éxito al completar el formulario', async () => {
    // Simular respuesta exitosa del backend
    HttpService.registrarUsuario.mockResolvedValueOnce({ mensaje: 'Usuario registrado' });

    render(<Auth />);

    fireEvent.change(screen.getByLabelText(/nombre/i), { target: { name: 'nombre', value: 'jiji' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { name: 'email', value: 'igi@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { name: 'contrasena', value: '123456' } });

    fireEvent.click(screen.getByRole('button', { name: /crear cuenta/i }));

    await waitFor(() => {
      expect(HttpService.registrarUsuario).toHaveBeenCalledWith({
        nombre: 'jiji',
        email: 'igi@example.com',
        contrasena: '123456'
      });
    });
  });

  it('debe mostrar mensaje de error si HttpService.registrarUsuario falla', async () => {
    // Simular fallo de respuesta del backend (400, 500, etc.)
    HttpService.registrarUsuario.mockRejectedValueOnce({
      response: { data: { mensaje: 'El correo ya está registrado' } }
    });

    render(<Auth />);

    fireEvent.change(screen.getByLabelText(/nombre/i), { target: { name: 'nombre', value: 'jiji' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { name: 'email', value: 'igi@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { name: 'contrasena', value: '123456' } });

    fireEvent.click(screen.getByRole('button', { name: /crear cuenta/i }));

    // Verificar que el mensaje de error aparezca en el DOM
    await waitFor(() => {
      expect(screen.getByText('El correo ya está registrado')).toBeInTheDocument();
    });
  });
});