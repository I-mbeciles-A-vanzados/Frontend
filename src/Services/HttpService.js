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

const login = async (email, contrasena) => {
  console.log("POST /usuario/iniciar-sesion");
  const resLogin = await api.post("/usuario/iniciar-sesion", {
    email: email,
    contrasena: contrasena,
  });
  console.log("Respuesta de login:", resLogin);
  return resLogin.data; // Devuelve el token
}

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

// Endpoint para crear una liga
/* Hasta que no sea necesario estara comentado para aumentar el coverage
const crearLiga = async (ligaData) => {
  const res = await api.post("/ligas", ligaData)
  return res.data
}
*/

/*
    ========== CLUB ==========
*/

// Endpoint para obtener el club del usuario
const obtenerClub = async () => {
  const res = await api.get("/mis_clubes")
  return res.data

  // Ejemplo
  /*
  return {
    nombre: "FC Antigravity",
    logo: "https://upload.wikimedia.org/wikipedia/commons/a/a7/Camponotus_flavomarginatus_ant.jpg",
  }
  */
}

/*
    ========== COMPORTAMIENTOS ==========
*/

// Endpoint para obtener los comportamientos del usuario
const obtenerComportamientos = async () => {
  const res = await api.get("/usuario/comportamientos")
  return res.data
}

/*
    ========== JUGADORES ==========
*/

const obtenerJugadores = async (club_id) => {
  const res = await api.get(`/club/${club_id}/jugadores`)
  return res.data
}

// Endpoint para crear comportamientos
/*const crearComportamiento = async (comportamientoData) => {
  const res = await api.post("/usuario/comportamientos", comportamientoData)
  return res.data
}*/

/* 
    * Creamos un objeto para agrupar todas las funciones del servicio, para luego llamarlas mas facilmente.
    Por ejemplo, importamos HttpService y despues lo usamos HttpService.crearLiga(data).
*/

/*
    ========== INVITACIONES ==========
*/
/* // MOCK
const rechazarInvitacion = async (partidoId, token) => {
  console.log(`[MOCK] Rechazando partido ID: ${partidoId} con token:`, token);

  // MOCK TEMPORAL: Simula respuesta exitosa sin llamar al servidor backend
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ mensaje: "Invitación rechazada con éxito (MOCK)" });
    }, 200);
  })
}*/
const rechazarInvitacion = async (partidoId, token) => {
  const res = await api.delete(`/amistoso/${partidoId}/rechazar`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return res.data;
};


const HttpService = {
  registrarUsuario,
  registrarClub,
  login,
  //crearLiga,
  obtenerClub,
  obtenerComportamientos,
  obtenerJugadores,
  //crearComportamiento,
  rechazarInvitacion,
}

export default HttpService