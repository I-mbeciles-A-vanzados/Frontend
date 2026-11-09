import axios from "axios";

const api = axios.create({
  /*
      * Todos los endpoint se van a concatentar a esta URL (VITE_API_URL)
      O sea, si baseURL = "http://localhost:x", cuando se llame un endpoint va a quedar "http://localhost:x/ligas"
  */
  baseURL: import.meta.env.VITE_API_URL,
  /* Le indica al servidor que el cuerpo del request viene en formato JSON */
  headers: {
    "Content-Type": "application/json"
  }
})

/*
    ========== AUTENTICACIÓN ==========
*/

// Endpoint para registrar al usuario
const registrarUsuario = async (nombreUsuario, contrasena, email) => {
  console.log("POST /usuario/registrar");
  console.log("Datos enviados:", { nombre_usuario: nombreUsuario, contrasena, email });

  const resUsuario = await api.post("/usuario/registrar", {
    nombre: nombreUsuario,
    contrasena: contrasena,
    email: email,
  });
  return resUsuario.data;
};

// Endpoint para obtener el token
const login = async (email, contrasena) => {
  console.log("POST /usuario/iniciar-sesion");
  const resLogin = await api.post("/usuario/iniciar-sesion", {
    email: email,
    contrasena: contrasena,
  });
  console.log("Respuesta de login:", resLogin);
  return resLogin.data; // Devuelve el token
}

// Endpoint para registrar club
const registrarClub = async (nombreClub, avatar, token) => {
  console.log("POST /club");
  console.log("Datos enviados:", { nombre_club: nombreClub, avatar });

  const resClub = await api.post(
    "/club/",
    {
      nombre_club: nombreClub,
      avatar: avatar,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return resClub.data;
};

/*
    ========== LIGAS ==========
*/

// Endpoint para crear una liga. Recibe el objeto ya armado por ModalLeagueCreate
const crearLiga = async (ligaData, token) => {
  const res = await api.post(
    "/Ligas",
    ligaData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data
}

// Devuelve todas las ligas
const obtenerLigas = async (clubId, token) => {
  const ligas = await api.get(
    `/club/${clubId}/ligas`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return ligas.data;
}

const unirseLiga = async (ligaId, datos, token) => {
  const res = await api.put(
    `/Liga/${ligaId}/unirse`,
    datos,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

const abandonarLiga = async (ligaId, clubId, token) => {
  const res = await api.delete(
    `/ligas/${ligaId}/${clubId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

const obtenerClubesLiga = async (token, ligaId) => {
  const clubesLiga = await api.get(
    `/ligas/${ligaId}/clubes`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return clubesLiga.data;
}

const cambiarAlineacion = async (ligaId, clubId, datosAlineacion, token) => {
  const response = await api.put(
    `/liga/${ligaId}/${clubId}/alineacion`,
    datosAlineacion,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  return response.data;
}
  
const obtenerFixture = async(ligaId, token) => {
  const res = await api.get(
    `/ligas/${ligaId}/fixture`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data;
}

const iniciarLiga = async(ligaId, token) => {
  const res = await api.put(
    `/ligas/${ligaId}/iniciar`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data;
}

const cancelarLiga = async(ligaId, token) => {
  const res = await api.post(
    `/ligas/${ligaId}/cancelar`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data;
}

/*
    ========== CLUB ==========
*/

// Endpoint para obtener el club del usuario
const obtenerClub = async (token) => {
  const res = await api.get(
    "/mis_clubes",
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

/*
    ========== COMPORTAMIENTOS ==========
*/

// Endpoint para obtener los comportamientos del usuario
const obtenerComportamientos = async (token) => {
  const res = await api.get(
    "/usuario/comportamientos",
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

const crearComportamiento = async (nombre, codigo, token) => {
  const res = await api.post(
    "/usuario/comportamientos",
    {
      nombre_comportamiento: nombre,
      codigo_python: codigo,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return res.data;
}

const modificarComportamiento = async (comportamientoId, datos, token) => {
  const res = await api.put(
    `/usuario/comportamientos/${comportamientoId}`,
    datos,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return res.data;
}

const eliminarComportamiento = async (comportamientoId, token) => {
  const res = await api.delete(
    `/usuario/comportamientos/${comportamientoId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return res.data;
}

const probarComportamiento = async (token, comportamientoId) => {
  const res = await api.post(
    `/usuario/comportamientos/${comportamientoId}/prueba`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data.prueba_id; // se pasa un objeto con prueba_id
}

/*
    ========== JUGADORES ==========
*/

// Endpoint para obtener todos los jugadores de tu club
const obtenerJugadores = async (club_id, token) => {
  const res = await api.get(
    `/club/${club_id}/jugadores`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

const crearJugador = async (club_id, jugadorData, token) => {
  // Obtenemos el token del localStorage, si no se pasa como parametro => se busca en el localStorage
  // typeof localStorage !== "undefined" para que los test unitarios funcionen.
  const authToken = token || (typeof localStorage !== "undefined" ? localStorage.getItem("token") : null);
  const config = authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : {};

  const res = await api.post(`/club/${club_id}/jugadores`, jugadorData, config);
  return res.data;
}

/*
    ========== PARTIDO ==========
*/

// Endpoint para crear un partido amistoso
const crearPartidoAmistoso = async (id_creador, id_invitado, titulares, suplentes, token) => {
  const res = await api.post(
    "/amistoso/invitar",
    {
      id_creador,
      id_invitado,
      seleccion: {
        titulares,
        suplentes,
      }
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return res.data;
}

// Endpoint para cambiar el comportamiento de un jugador titular durante el partido
const modificarComportamientoPartido = async (partidoId, jugadorId, idComportamiento, token) => {
  const res = await api.put(
    `/partidos/${partidoId}/cambiar_comportamiento`,
    {
      jugador: jugadorId,
      comportamiento: idComportamiento,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
}

const pedirCambio = async(token, partidoId, titularId, suplenteId) => {
  const res = await api.put(
    `/partidos/${partidoId}/cambio`,
    {
      titular: titularId,
      suplente: suplenteId
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data
}

/*
    ========== LISTA CLUBES / RANKINN ==========
*/

const obtenerListaClubes = async (token) => {
  const res = await api.get(
    `/clubes`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return res.data;
}

const obtenerRanking = async (token) => {
  const ranking = await api.get(
    `/ranking`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return ranking.data;
}

/*
    ========== INVITACIONES ==========
*/

const rechazarInvitacion = async (partidoId, token) => {
  const res = await api.delete(`/amistoso/${partidoId}/rechazar`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return res.data;
};

const aceptarInvitacion = async (partidoId, titulares, suplentes, token) => {
  const res = await api.post(
    `/amistoso/${partidoId}/unirse`,
    {
      titulares,
      suplentes
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
};

// Endpoint para obtener las invitaciones a amistosos pendientes (enviadas y recibidas) de un club
const obtenerAmistososPendientes = async (clubId, token) => {
  const res = await api.get(
    `/amistosos/${clubId}/pendientes`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
  return res.data;
};

/*
    ========== LIGas ==========
*/

const HttpService = {
  registrarUsuario,
  registrarClub,
  login,
  crearLiga,
  obtenerClub,
  obtenerComportamientos,
  crearComportamiento,
  modificarComportamiento,
  eliminarComportamiento,
  probarComportamiento,
  obtenerJugadores,
  crearJugador,
  crearPartidoAmistoso,
  rechazarInvitacion,
  aceptarInvitacion,
  obtenerAmistososPendientes,
  modificarComportamientoPartido,
  pedirCambio,
  obtenerListaClubes,
  obtenerLigas,
  obtenerRanking,
  unirseLiga,
  obtenerClubesLiga,
  abandonarLiga,
  cambiarAlineacion,
  obtenerFixture,
  iniciarLiga,
  cancelarLiga
}

export default HttpService