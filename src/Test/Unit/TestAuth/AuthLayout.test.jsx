import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AuthLayout from '../../../Containers/Auth/AuthLayout.jsx';

// Mock de Header que permite cambiar el modo de autenticación
vi.mock('../../../Containers/Auth/Components/Header.jsx', () => ({
  default: ({ modoAutentificacion, setModoAutentificacion }) => (
    <div data-testid="header">
      <span>Modo actual: {modoAutentificacion}</span>
      <button onClick={() => setModoAutentificacion('login')}>Ir a Login</button>
      <button onClick={() => setModoAutentificacion('registro')}>Ir a Registro</button>
    </div>
  ),
}));

// Mock de ClubCard
vi.mock('../../../Containers/Auth/Components/ClubCard.jsx', () => ({
  default: ({ nombreClub }) => <div data-testid="club-card">{nombreClub}</div>,
}));

// Mock de RegisterForm
vi.mock('../../../Containers/Auth/Components/RegisterForm.jsx', () => ({
  default: ({ manejarEnviarForm, enviando }) => (
    <div data-testid="register-form">
      <span>{enviando ? 'Enviando Registro' : 'Formulario Registro'}</span>
      <button onClick={() => manejarEnviarForm({ email: 'registro@test.com' })}>
        Enviar Registro
      </button>
    </div>
  ),
}));

// Mock de LoginForm
vi.mock('../../../Containers/Auth/Components/LoginForm.jsx', () => ({
  default: ({ manejarEnviarForm, enviando }) => (
    <div data-testid="login-form">
      <span>{enviando ? 'Enviando Login' : 'Formulario Login'}</span>
      <button onClick={() => manejarEnviarForm({ email: 'login@test.com' })}>
        Enviar Login
      </button>
    </div>
  ),
}));

describe('AuthLayout', () => {
  const mockManejarEnviarForm = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });
  
  it('renderiza por defecto el modo registro (Header, ClubCard y RegisterForm)', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        mensajeError=""
      />
    );

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('club-card')).toBeInTheDocument();
    expect(screen.getByTestId('register-form')).toBeInTheDocument();
    expect(screen.queryByTestId('login-form')).not.toBeInTheDocument();
    expect(screen.queryByText('Error')).not.toBeInTheDocument();
  });

  it('muestra el mensaje de error cuando se recibe por props', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        mensajeError="Ocurrió un error en el servidor"
      />
    );

    expect(screen.getByText('Ocurrió un error en el servidor')).toBeInTheDocument();
  });

  it('cambia al modo login ocultando ClubCard y mostrando LoginForm', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        mensajeError=""
      />
    );

    // Cambiar vista usando el botón mocked del Header
    fireEvent.click(screen.getByText('Ir a Login'));

    expect(screen.getByTestId('login-form')).toBeInTheDocument();
    expect(screen.queryByTestId('register-form')).not.toBeInTheDocument();
    expect(screen.queryByTestId('club-card')).not.toBeInTheDocument();
  });

  it('pasa "registro" como modoAutentificacion a manejarEnviarForm al enviar el registro', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        mensajeError=""
      />
    );

    fireEvent.click(screen.getByText('Enviar Registro'));

    expect(mockManejarEnviarForm).toHaveBeenCalledTimes(1);
    expect(mockManejarEnviarForm).toHaveBeenCalledWith(
      { email: 'registro@test.com' },
      'registro'
    );
  });

  it('pasa "login" como modoAutentificacion a manejarEnviarForm al enviar el login', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        mensajeError=""
      />
    );

    // Cambiar a vista login
    fireEvent.click(screen.getByText('Ir a Login'));
    fireEvent.click(screen.getByText('Enviar Login'));

    expect(mockManejarEnviarForm).toHaveBeenCalledTimes(1);
    expect(mockManejarEnviarForm).toHaveBeenCalledWith(
      { email: 'login@test.com' },
      'login'
    );
  });

  it('no rompe si setMensajeError no está definido al cambiar de modo', () => {
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        // sin setMensajeError
      />
    );

    // Cambiar a vista login
    expect(() => {
      fireEvent.click(screen.getByText('Ir a Login'));
    }).not.toThrow();
  });

  it('no hace nada si el modoAutentificacion es igual al actual', () => {
    const mockSetMensajeError = vi.fn();
    render(
      <AuthLayout
        manejarEnviarForm={mockManejarEnviarForm}
        enviando={false}
        setMensajeError={mockSetMensajeError}
      />
    );

    // Header recibe setModoAutentificacion. Llamamos a setModoAutentificacion('registro') que ya es el actual
    // Como el Header del mock usa un botón "Ir a Registro" si recibe ese text...
    // Pero espera, el mock de Header dice "Ir a Login".
    // Vamos a forzarlo clickeando en "Ir a Registro" (si es que existe en el mock) o llamándolo directamente?
    // En el mock de Header hay un boton:
    // <button onClick={() => setModoAutentificacion('login')}>Ir a Login</button>
    // y <button onClick={() => setModoAutentificacion('registro')}>Ir a Registro</button>
    // Si hago clic en 'Ir a Registro', no debería llamar a setMensajeError.
    fireEvent.click(screen.getByText('Ir a Registro'));

    expect(mockSetMensajeError).not.toHaveBeenCalled();
  });
});