import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InputField from '../../../Containers/Auth/Components/InputField.jsx';

describe('InputField', () => {
  it('renderiza la etiqueta y el input correctamente', () => {
    render(
      <InputField
        etiqueta="USUARIO"
        tipo="text"
        nombre="nombre"
        valor="Juan"
        manejarCambiosInput={() => {}}
        ejemplo="Ingresa tu nombre"
        />
    );

    expect(screen.getByLabelText('USUARIO')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ingresa tu nombre')).toHaveValue('Juan');
  });

  it('ejecuta manejarCambiosInput al escribir en el input', () => {
    const manejarCambiosInputMock = vi.fn();
    render(
      <InputField
        etiqueta="EMAIL"
        tipo="email"
        nombre="email"
        valor=""
        manejarCambiosInput={manejarCambiosInputMock}
      />
    );

    const input = screen.getByLabelText('EMAIL');
    fireEvent.change(input, { target: { value: 'test@correo.com' } });

    expect(manejarCambiosInputMock).toHaveBeenCalledTimes(1);
  });
});