import axios from "axios"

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
  //return {
  //nombre: "FC Antigravity",
  //logo: "https://upload.wikimedia.org/wikipedia/commons/a/a7/Camponotus_flavomarginatus_ant.jpg",
  //}
}

/*
    ========== COMPORTAMIENTOS ==========
*/

// Endpoint para obtener los comportamientos del usuario
const obtenerComportamientos = async () => {
  const res = await api.get("/usuario/comportamientos")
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

const HttpService = {
  //crearLiga,
  obtenerClub,
  obtenerComportamientos,
  //crearComportamiento,
}

export default HttpService