import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AuthLayout from '../../../Containers/Auth/AuthLayout.jsx';

describe('AuthLayout Component', () => {
  it('debe mostrar el mensaje de error cuando se pasa como prop', () => {
    render(
      <AuthLayout
        manejarEnviarReg={() => {}}
        enviando={false}
        mensajeError="Error al conectar con el servidor."
      />
    );

    expect(screen.getByText('Error al conectar con el servidor.')).toBeInTheDocument();
  });
});