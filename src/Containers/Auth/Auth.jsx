import React, { useState } from 'react';
import AuthLayout from './AuthLayout.jsx';
import HttpService from '../../Services/HttpService.js'

export const Auth = () => {
  const [enviando, setEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');

  const manejarEnviarReg = async (regInfo) => {
    setEnviando(true);
    setMensajeError('');

    try {
      const respuesta = await HttpService.registrarUsuario(regInfo);
      console.log('Registro exitoso:', respuesta);

    } catch (error) {
      console.error('Error al registrar usuario:', error);

      const mensaje = error.response?.data?.mensaje || 'Error al conectar con el servidor.';
      setMensajeError(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthLayout
      manejarEnviarReg={manejarEnviarReg}
      enviando={enviando}
      mensajeError={mensajeError}
    />
  );
};

export default Auth;