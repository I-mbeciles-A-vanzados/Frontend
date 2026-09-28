import { BrowserRouter, Route, Routes } from "react-router-dom"

import FutGame from "./Containers/FutGame/FutGame.jsx";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/futgame" element={<FutGame />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
