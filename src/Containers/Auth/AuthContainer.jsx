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
  const navigate = useNavigate();

  const manejarEnviarForm = async (formInfo, modoAuth = 'registro') => {
    setEnviando(true);
    setMensajeError('');

    try {
      if (modoAuth === 'registro') {
        // REGISTRO
        
      await HttpService.registrarUsuario(
        formInfo.nombre,
        formInfo.contrasena,
        formInfo.email
      );

      const resLogin = await HttpService.login(
        formInfo.email,
        formInfo.contrasena
      );
      
      const token = resLogin.token || resLogin.access_token;
      if (!token) {
        console.error('Error de autenticación');
      }

      setToken(token);

      await HttpService.registrarClub(
        formInfo.nombreClub,
        formInfo.escudoClub,
        token
      );
      
      navigate('/home');
    } else {
        // LOGIN
        const resLogin = await HttpService.login(
          formInfo.email,
          formInfo.contrasena
        );

        const token = resLogin.token || resLogin.access_token;
        if (!token) {
          throw new Error('Token no recibido');
        }

        setToken(token);
      }

      // Redirección exitosa en ambos casos
      navigate('/home');

    } catch (error) {
      console.error(`Error al ${modoAuth}:`, error);

      const status = error.response?.status;
      const backendMessage = error.response?.data?.detail || error.response?.data?.mensaje;

      if (modoAuth === 'login') {
        if (status === 401 || status === 400 || status === 404) {
          setMensajeError("El email o la contraseña ingresados son incorrectos.");
        } else {
          setMensajeError(backendMessage || "No se pudo conectar con el servidor.");
        }
      } else {
        if (status === 400 || status === 409) {
          setMensajeError(backendMessage || "El email ya se encuentra registrado.");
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