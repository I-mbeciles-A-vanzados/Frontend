import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RegisterForm from '../../../Containers/Auth/Components/RegisterForm.jsx';

describe('RegisterForm', () => {
  const mockFormInfo = {
    nombre: 'Carlos',
    email: 'carlos@test.com',
    contrasena: '123456',
    nombreClub: 'Mi Club',
    escudoClub: 'escudo1.png'
  };

  it('renderiza los campos con la información provista', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfo}
        setFormInfo={() => {}}
        manejarEnviarForm={() => {}}
        enviando={false}
      />
    );

    expect(screen.getByLabelText('USUARIO')).toHaveValue('Carlos');
    expect(screen.getByLabelText('EMAIL')).toHaveValue('carlos@test.com');
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeInTheDocument();
  });

  it('deshabilita el botón y muestra "Cargando..." cuando enviando es true', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfo}
        setFormInfo={() => {}}
        manejarEnviarForm={() => {}}
        enviando={true}
      />
    );

    const boton = screen.getByRole('button', { name: 'Cargando...' });
    expect(boton).toBeDisabled();
  });

  it('llama a manejarEnviarForm al enviar el formulario', () => {
    const manejarEnviarFormMock = vi.fn();
    render(
      <RegisterForm
        formInfo={mockFormInfo}
        setFormInfo={() => {}}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    fireEvent.submit(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(manejarEnviarFormMock).toHaveBeenCalledTimes(1);
    expect(manejarEnviarFormMock).toHaveBeenCalledWith(mockFormInfo);
  });

  it('actualiza el escudo en setFormInfo al hacer click en una opción', () => {
    const setFormInfoMock = vi.fn();
    render(
      <RegisterForm
        formInfo={mockFormInfo}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={() => {}}
        enviando={false}
      />
    );

    const escudos = screen.getAllByAltText(/Escudo/i);
    fireEvent.click(escudos[1]); // Hace clic en la segunda opción

    expect(setFormInfoMock).toHaveBeenCalledTimes(1);
  });
});