import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { UserContextProv } from './Context/userContext';

//PAGES:
import Home from "./Pages/Home";
import Authentication from "./Containers/Auth/AuthContainer.jsx";

function App() {
  return (
    <BrowserRouter>
      <UserContextProv>
        <Routes>
          <Route path="/" element={<Navigate to="/authentication" replace />} />
          <Route path="/authentication" element={<Authentication />} />
          <Route path='/home' element={<Home/>}/>
        </Routes>
      </UserContextProv>
    </BrowserRouter>
  )
}

export default App
