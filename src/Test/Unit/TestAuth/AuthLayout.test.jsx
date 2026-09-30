import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthLayout from '../../../Containers/Auth/AuthLayout.jsx';

// Se mockean los componentes hijos para aislar la prueba de AuthLayout
vi.mock('../../../Containers/Auth/Components/Header.jsx', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('../../../Containers/Auth/Components/ClubCard.jsx', () => ({
  default: ({ nombreClub }) => <div data-testid="club-form">{nombreClub}</div>,
}));

vi.mock('../../../Containers/Auth/Components/RegisterForm.jsx', () => ({
  default: ({ enviando }) => <div data-testid="register-form">{enviando ? 'Enviando' : 'Listo'}</div>,
}));

describe('AuthLayout', () => {
  it('renderiza los subcomponentes correctamente y no muestra mensaje de error si no existe', () => {
    render(
      <AuthLayout
        manejarEnviarForm={() => {}}
        enviando={false}
        mensajeError=""
      />
    );

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('club-form')).toBeInTheDocument();
    expect(screen.getByTestId('register-form')).toBeInTheDocument();
    expect(screen.queryByText('Error de credenciales')).not.toBeInTheDocument();
  });

  it('muestra el mensaje de error cuando se le pasa por props', () => {
    render(
      <AuthLayout
        manejarEnviarForm={() => {}}
        enviando={false}
        mensajeError="Error al registrar usuario"
      />
    );

    expect(screen.getByText('Error al registrar usuario')).toBeInTheDocument();
  });
});