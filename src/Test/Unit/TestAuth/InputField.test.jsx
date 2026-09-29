import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InputField from '../../../Containers/Auth/Components/InputField.jsx';

describe('InputField Component', () => {
  it('debe renderizar la etiqueta y pasar el valor al input', () => {
    render(
      <InputField
        etiqueta="NOMBRE"
        tipo="text"
        nombre="nombre"
        valor="Juan"
        manejarCambiosInput={() => {}}
      />
    );

    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('Juan');
  });

  it('debe llamar a manejarCambiosInput cuando el usuario escribe', () => {
    const manejarCambiosInputMock = vi.fn();

    render(
      <InputField
        etiqueta="NOMBRE"
        tipo="text"
        nombre="nombre"
        valor=""
        manejarCambiosInput={manejarCambiosInputMock}
      />
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { name: 'nombre', value: 'Carlos' } });

    expect(manejarCambiosInputMock).toHaveBeenCalledTimes(1);
  });
});