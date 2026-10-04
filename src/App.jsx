import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { UserContextProv } from './Context/userContext';
import { ClubWSProv } from './Context/clubWSContext';
import { FutGameProvider } from './Context/futGameContext';

//PAGES:
import Home from "./Pages/Home";
import Authentication from "./Containers/Auth/AuthContainer.jsx";
import FutGame from "./Containers/FutGame/FutGame";

function App() {
  return (
    <BrowserRouter>
      <UserContextProv>
        <ClubWSProv>
          <FutGameProvider>
            <Routes>
              <Route path="/" element={<Navigate to="/authentication" replace />} />
              <Route path="/authentication" element={<Authentication />} />
              <Route path='/home' element={<Home/>}/>
              <Route path="/futgame" element={<FutGame />}/>
            </Routes>
          </FutGameProvider>
        </ClubWSProv>
      </UserContextProv>
    </BrowserRouter>
  )
}

export default App
