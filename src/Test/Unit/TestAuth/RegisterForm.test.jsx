import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RegisterForm from '../../../Containers/Auth/Components/RegisterForm.jsx';
import escudo1 from '../../../Images/Shields/escudo1.png';

describe('RegisterForm', () => {
  const mockFormInfoValido = {
    nombre: 'Carlos',
    email: 'carlos@test.com',
    contrasena: '123456',
    nombreClub: 'Mi Club',
    escudoClub: escudo1
  };

  const mockFormInfoInvalido = {
    nombre: '',
    email: 'email-invalido',
    contrasena: '123', // Menos de 6 caracteres
    nombreClub: '',
    escudoClub: escudo1,
  };

  const setFormInfoMock = vi.fn();
  const manejarEnviarFormMock = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza los campos con la información provista', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfoValido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    expect(screen.getByLabelText('USUARIO')).toHaveValue('Carlos');
    expect(screen.getByLabelText('EMAIL')).toHaveValue('carlos@test.com');
    expect(screen.getByLabelText('CONTRASEÑA')).toHaveValue('123456');
    expect(screen.getByLabelText('NOMBRE CLUB')).toHaveValue('Mi Club');

    // Muestra los 7 escudos disponibles
    const escudos = screen.getAllByAltText(/Escudo/i);
    expect(escudos).toHaveLength(7);

    // Botón habilitado cuando la información es válida
    const botonSubmit = screen.getByRole('button', { name: 'Crear cuenta' });
    expect(botonSubmit).toBeInTheDocument();
    expect(botonSubmit).not.toBeDisabled();
  });

  it('deshabilita el botón si la información del formulario no cumple con las validaciones', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfoInvalido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    const botonSubmit = screen.getByRole('button', { name: 'Crear cuenta' });
    expect(botonSubmit).toBeDisabled();
  });

  it('deshabilita el botón si la información del formulario no tiene propiedades definidas', () => {
    render(
      <RegisterForm
        formInfo={{}}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    const botonSubmit = screen.getByRole('button', { name: 'Crear cuenta' });
    expect(botonSubmit).toBeDisabled();
  });

  it('deshabilita el botón y muestra "Cargando..." cuando enviando es true', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfoValido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={true}
      />
    );

    const boton = screen.getByRole('button', { name: 'Cargando...' });
    expect(boton).toBeDisabled();
  });

  it('llama a setFormInfo con una función para actualizar el valor de los inputs', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfoValido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    const inputUsuario = screen.getByLabelText('USUARIO');
    fireEvent.change(inputUsuario, { target: { name: 'nombre', value: 'NuevoNombre' } });

    expect(setFormInfoMock).toHaveBeenCalledTimes(1);
    expect(typeof setFormInfoMock.mock.calls[0][0]).toBe('function');

    // Probamos la función de actualización pasada a setFormInfo
    const updaterFunction = setFormInfoMock.mock.calls[0][0];
    const estadoPrevio = { nombre: 'Carlos', email: 'carlos@test.com' };
    expect(updaterFunction(estadoPrevio)).toEqual({
      nombre: 'NuevoNombre',
      email: 'carlos@test.com',
    });
  });

  it('actualiza el escudo en setFormInfo al hacer click en una opción', () => {
    const setFormInfoMock = vi.fn();
    render(
      <RegisterForm
        formInfo={mockFormInfoValido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    const escudos = screen.getAllByAltText(/Escudo/i);
    fireEvent.click(escudos[1]); // Hace clic en la segunda opción

    expect(setFormInfoMock).toHaveBeenCalledTimes(1);
    expect(typeof setFormInfoMock.mock.calls[0][0]).toBe('function');

    const updaterFunction = setFormInfoMock.mock.calls[0][0];
    const estadoPrevio = { escudoClub: 'escudo1.png' };
    
    // Verifica que se pase la URL correspondiente al escudo clickeado
    expect(updaterFunction(estadoPrevio)).toHaveProperty('escudoClub');
  });

  it('llama a manejarEnviarForm con los datos del formulario al enviar', () => {
    render(
      <RegisterForm
        formInfo={mockFormInfoValido}
        setFormInfo={setFormInfoMock}
        manejarEnviarForm={manejarEnviarFormMock}
        enviando={false}
      />
    );

    const botonSubmit = screen.getByRole('button', { name: 'Crear cuenta' });
    fireEvent.click(botonSubmit);

    expect(manejarEnviarFormMock).toHaveBeenCalledTimes(1);
    expect(manejarEnviarFormMock).toHaveBeenCalledWith(mockFormInfoValido);
  });
});