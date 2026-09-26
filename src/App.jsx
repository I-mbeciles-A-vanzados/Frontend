import { BrowserRouter, Route, Routes } from "react-router-dom"

function App() {

  /*
    - <BrowserRouter>
        * Envuelve toda la app y habilita el sistema de rutas
        * Usa la API de historial del navegador para cambiar la URL sin recargar la página.
    - <Routes>
        * Mira la URL actual y busca cuál <Route> coincide.
        * Solo renderiza la primera ruta que coincida.
    - <Route>
        * Mapea entre una URL y un componente.
  */
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/home" element={<Home/>}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
