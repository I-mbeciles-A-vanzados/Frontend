import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import HttpService from '../../Services/HttpService.js';
import { useUserContext } from '../../Context/createContext';


const AuthContainer = () => {
  /* CONTEXT */
  const { setToken } = useUserContext();

  const [enviando, setEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  const redireccionar = useNavigate();

  const manejarEnviarForm = async (formularioInfo, modoAutentificacion = 'registro') => {
    setEnviando(true);
    setMensajeError('');

    try {
      if (modoAutentificacion === 'registro') {
        // REGISTRO
        
      await HttpService.registrarUsuario(
        formularioInfo.nombre,
        formularioInfo.contrasena,
        formularioInfo.email
      );

      const resLogin = await HttpService.login(
        formularioInfo.email,
        formularioInfo.contrasena
      );
      
      const token = resLogin.token || resLogin.access_token;
      if (!token) {
        console.error('Error de autenticación');
      }

      setToken(token);

      await HttpService.registrarClub(
        formularioInfo.nombreClub,
        formularioInfo.escudoClub,
        token
      );
      
      redireccionar('/home');
    } else {
        // LOGIN
        const resLogin = await HttpService.login(
          formularioInfo.email,
          formularioInfo.contrasena
        );

        const token = resLogin.token || resLogin.access_token;
        if (!token) {
          throw new Error('Token no recibido');
        }

        setToken(token);
      }

      redireccionar('/home');

    } catch (error) {
      console.error(`Error al ${modoAutentificacion}:`, error);

      const status = error.response?.status;

      if (modoAutentificacion === 'login') {
        if (status === 401 || status === 400 || status === 404) {
          setMensajeError("El email o la contraseña ingresados son incorrectos.");
        } else {
          setMensajeError("No se pudo conectar con el servidor.");
        }
      } else {
        if (status === 400 || status === 409) {
          setMensajeError("El email ya se encuentra registrado.");
        } else {
          setMensajeError("Ocurrió un error inesperado al registrar el usuario.");
        }
      }
      } finally {
        setEnviando(false);
        }
  };

  return (
    <AuthLayout
      manejarEnviarForm={manejarEnviarForm}
      enviando={enviando}
      mensajeError={mensajeError}
      setMensajeError={setMensajeError}
    />
  );
};

export default AuthContainer;