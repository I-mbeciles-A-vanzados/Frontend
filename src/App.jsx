import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './Pages/Home'
import FutGame from "./Containers/FutGame/FutGame";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/home' element={<Home/>}/>
        <Route path="/futgame" element={<FutGame />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
