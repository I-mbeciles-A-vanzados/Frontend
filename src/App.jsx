import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { UserContextProv } from './Context/userContext';
import { ClubWSProv } from './Context/clubWSContext';
import { FutGameProvider } from './Context/futGameContext';

//PAGES:
import Home from "./Pages/Home";
import Authentication from "./Pages/Auth";
import FutGame from "./Pages/FutGame";
import LeagueLobby from "./Pages/LeagueLobby";

function App() {
  return (
    <BrowserRouter>
      <UserContextProv>
        <FutGameProvider>
          <ClubWSProv>
            <Routes>
              <Route path="/" element={<Navigate to="/authentication" replace />} />
              <Route path="/authentication" element={<Authentication />} />
              <Route path='/home' element={<Home/>}/>
              <Route path="/partido/:partidoId" element={<FutGame />}/>
              <Route path = "/liga/:ligaId" element={<LeagueLobby />}/>
            </Routes>
          </ClubWSProv>
        </FutGameProvider>
      </UserContextProv>
    </BrowserRouter>
  )
}

export default App
