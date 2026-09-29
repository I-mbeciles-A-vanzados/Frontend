import axios from "axios"

const api = axios.create({
  /*
      * Todos los endpoint se van a concatentar a esta URL (VITE_API_URL)
      O sea, si baseURL = "http://localhost:x", cuando se llame un endpoint va a quedar "http://localhost:x/ligas"
  */
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  /* Le indica al servidor que el cuerpo del request viene en formato JSON */
  headers: {
    "Content-Type": "application/json"
  }
})

/*
    ========== AUTENTICACIÓN ==========
*/

const registrarUsuario = async (usuarioData) => {
  const res = await api.post("/usuario/registrar", usuarioData);
  return res.data;
};

/*
    ========== LIGAS ==========
*/

const crearLiga = async (ligaData) => {
  const res = await api.post("/ligas", ligaData)
  return res.data
}

/*
    ========== CLUB ==========
*/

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
    * Creamos un objeto para agrupar todas las funciones del servicio, para luego llamarlas mas facilmente.
    Por ejemplo, importamos HttpService y despues lo usamos HttpService.crearLiga(data).
*/

const HttpService = {
  registrarUsuario,
  crearLiga,
  obtenerClub
}

export default HttpService