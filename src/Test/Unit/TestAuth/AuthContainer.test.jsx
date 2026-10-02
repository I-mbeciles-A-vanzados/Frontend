import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import AuthContainer from '../../../Containers/Auth/AuthContainer.jsx';
import HttpService from '../../../Services/HttpService.js';
import { UserContextProv } from '../../../Context/userContext.jsx';

// Mock de react-router-dom para simular useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

// Mock de HttpService
vi.mock('../../../Services/HttpService.js', () => ({
  default: {
    registrarUsuario: vi.fn(),
    login: vi.fn(),
    registrarClub: vi.fn(),
  },
}));

// Mock de AuthLayout para probar el envío directo del formulario
vi.mock('../../../Containers/Auth/AuthLayout.jsx', () => ({
  default: ({ manejarEnviarForm, mensajeError }) => (
    <div>
      {mensajeError && <p>{mensajeError}</p>}
      <button
        onClick={() =>
          manejarEnviarForm({
            nombre: 'Juan',
            email: 'juan@test.com',
            contrasena: '123456',
            nombreClub: 'Mi Club',
            escudoClub: 'escudo1.png',
          })
        }
      >
        Simular Enviar
      </button>
    </div>
  ),
}));

describe('Authconainer', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('completa el flujo de registro, login, registro de club y navegación exitosamente', async () => {
    HttpService.registrarUsuario.mockResolvedValue({});
    HttpService.login.mockResolvedValue({ token: 'fake-jwt-token' });
    HttpService.registrarClub.mockResolvedValue({});

    render(
          <UserContextProv>
            <AuthContainer />
          </UserContextProv>
        );

    fireEvent.click(screen.getByText('Simular Enviar'));

    await waitFor(() => {
      expect(HttpService.registrarUsuario).toHaveBeenCalledWith('Juan', '123456', 'juan@test.com');
      expect(HttpService.login).toHaveBeenCalledWith('juan@test.com', '123456');
      expect(localStorage.getItem('token')).toBe('fake-jwt-token');
      expect(HttpService.registrarClub).toHaveBeenCalledWith('Mi Club', 'escudo1.png', 'fake-jwt-token');
      expect(mockNavigate).toHaveBeenCalledWith('/home');
    });
  });

  it('muestra el mensaje de error cuando la API falla', async () => {
    const errorRespuesta = {
      response: {
        data: {
          mensaje: 'El correo ya está registrado',
        },
      },
    };
    HttpService.registrarUsuario.mockRejectedValue(errorRespuesta);

    render(
          <UserContextProv>
            <AuthContainer />
          </UserContextProv>
        );

    fireEvent.click(screen.getByText('Simular Enviar'));

    await waitFor(() => {
      expect(screen.getByText('El correo ya está registrado')).toBeInTheDocument();
    });
  });
});