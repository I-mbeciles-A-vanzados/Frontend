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

const { mockSetToken } = vi.hoisted(() => ({
  mockSetToken: vi.fn((token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }),
}));

vi.mock('../../../Context/createContext', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useUserContext: () => ({
      setToken: mockSetToken,
    }),
  };
});

// Mock de AuthLayout para probar el envío directo del formulario
vi.mock('../../../Containers/Auth/AuthLayout.jsx', () => ({
  default: ({ manejarEnviarForm, mensajeError, enviando }) => (
    <div>
      {mensajeError && <p data-testid="mensaje-error">{mensajeError}</p>}
      {enviando && <p data-testid="indicador-carga">Cargando...</p>}

      <button
        onClick={() =>
          manejarEnviarForm( 
            {
              nombre: 'Juan',
              email: 'juan@test.com',
              contrasena: '123456',
              nombreClub: 'Mi Club',
              escudoClub: 'escudo1.png',
            },
            'registro'
          )
        }
      >
        Simular Registro
      </button>
      <button
        onClick={() =>
          manejarEnviarForm(
            {
              email: 'juan@test.com',
              contrasena: '123456',
            },
            'login'
          )
        }
      >
        Simular Login
      </button>
    </div>
  ),
}));

describe('Authconainer', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('Flujo de Registro', () => {
    it('completa el flujo de registro, login, registro de club y navegación exitosamente', async () => {
      HttpService.registrarUsuario.mockResolvedValue({});
      HttpService.login.mockResolvedValue({ token: 'fake-jwt-token' });
      HttpService.registrarClub.mockResolvedValue({});

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Registro'));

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
            mensaje: 'El correo ya se encuentra registrado',
          },
        },
      };
      HttpService.registrarUsuario.mockRejectedValue(errorRespuesta);

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Registro'));

      await waitFor(() => {
        expect(screen.getByTestId('mensaje-error')).toHaveTextContent(
          'Ocurrió un error inesperado al registrar el usuario.'
        );
      });
    });
  });

  describe('Flujo de Login', () => {
    it('inicia sesión correctamente y navega a /home (usando access_token)', async () => {
      HttpService.login.mockResolvedValue({ access_token: 'fake-access-token' });

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Login'));

      await waitFor(() => {
        expect(HttpService.login).toHaveBeenCalledWith('juan@test.com', '123456');
        expect(mockSetToken).toHaveBeenCalledWith('fake-access-token');
        expect(mockNavigate).toHaveBeenCalledWith('/home');
      });
    });

    it('muestra error de credenciales incorrectas cuando status es 401, 400 o 404', async () => {
      const errorRespuesta = {
        response: { status: 401 },
      };
      HttpService.login.mockRejectedValue(errorRespuesta);

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Login'));

      await waitFor(() => {
        expect(screen.getByTestId('mensaje-error')).toHaveTextContent(
          'El email o la contraseña ingresados son incorrectos.'
        );
      });
    });

    it('muestra el mensaje del backend o mensaje por defecto ante otros errores en login', async () => {
      HttpService.login.mockRejectedValue(new Error('Server Error'));

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Login'));

      await waitFor(() => {
        expect(screen.getByTestId('mensaje-error')).toHaveTextContent(
          'No se pudo conectar con el servidor.'
        );
      });
    });
  });

  describe('Estado de envío (enviando)', () => {
    it('activa y desactiva el estado de envío durante la petición', async () => {
      HttpService.login.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ token: 'abc' }), 100))
      );

      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );

      fireEvent.click(screen.getByText('Simular Login'));

      expect(screen.getByTestId('indicador-carga')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryByTestId('indicador-carga')).not.toBeInTheDocument();
      });
    });
  });

  describe('Cobertura adicional de errores', () => {
    it('muestra error en consola si el token no se recibe en registro', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      HttpService.registrarUsuario.mockResolvedValue({});
      HttpService.login.mockResolvedValue({}); // sin token
      HttpService.registrarClub.mockResolvedValue({});
      
      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );
          
      fireEvent.click(screen.getByText('Simular Registro'));
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Error de autenticación');
      });
      consoleSpy.mockRestore();
    });

    it('arroja error si el token no se recibe en login', async () => {
      HttpService.login.mockResolvedValue({}); // sin token
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );
          
      fireEvent.click(screen.getByText('Simular Login'));
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Error al login:', expect.any(Error));
      });
      consoleSpy.mockRestore();
    });

    it('muestra error de email registrado cuando status es 400 en registro', async () => {
      const errorRespuesta = {
        response: { status: 400, data: { detail: 'El email ya se encuentra registrado.' } },
      };
      HttpService.registrarUsuario.mockRejectedValue(errorRespuesta);
      
      render(
            <UserContextProv>
              <AuthContainer />
            </UserContextProv>
          );
          
      fireEvent.click(screen.getByText('Simular Registro'));
      
      await waitFor(() => {
        expect(screen.getByTestId('mensaje-error')).toHaveTextContent('El email ya se encuentra registrado.');
      });
    });
  });
});