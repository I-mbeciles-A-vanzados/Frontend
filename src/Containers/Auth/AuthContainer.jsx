import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import HttpService from '../../Services/HttpService.js';

const AuthContainer = () => {
  const [enviando, setEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  const navigate = useNavigate();

  const manejarEnviarForm = async (formInfo) => {
    setEnviando(true);
    setMensajeError('');

    try {
      await HttpService.registrarUsuario(
        formInfo.nombre,
        formInfo.contrasena,
        formInfo.email
      );
        console.log("Usuario registrado");

      const resLogin = await HttpService.login(
        formInfo.email,
        formInfo.contrasena
      );
        console.log('Usuario logueado');
      
      const token = resLogin.token || resLogin.access_token;
      if (!token) {
        console.error('Error con el token');
      }

      localStorage.setItem('token', token);

      await HttpService.registrarClub(
        formInfo.nombreClub,
        formInfo.escudoClub,
        token
      );
        console.log('Club registrado ¡FLUJO COMPLETADO!');
      
      navigate('/home');
      console.log('Redireccionando a /home');

    } catch (error) {
        console.error('Error al registrar:', error);
        const mensaje = error.response?.data?.mensaje || 'Error durante el registro.';
        setMensajeError(mensaje);

    } finally {
        setEnviando(false);
    }
  };

  return (
    <AuthLayout
      manejarEnviarForm={manejarEnviarForm}
      enviando={enviando}
      mensajeError={mensajeError}
    />
  );
};

export default AuthContainer;