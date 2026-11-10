import { BrowserRouter, Route, Routes, Navigate, Outlet, useParams } from 'react-router-dom';
import { UserContextProv } from './Context/userContext';
import { ClubWSProv } from './Context/clubWSContext';
import { LigaContextProv } from './Context/ligaContext';
import { LigaWSProv } from './Context/ligaWSContext';
import { FutGameContextProv } from './Context/futGameContext';
import { FutGameWSProv } from './Context/futGameWSContext';

// PAGES:
import Home from "./Pages/Home";
import Authentication from "./Pages/Auth";
import FutGame from "./Pages/FutGame";
import LeagueLobby from "./Pages/LeagueLobby";
import LeagueLobbyStarted from "./Pages/LeagueLobbyStarted";
import BehavioursGuide from "./Pages/BehavioursGuide";
import { useLigaContext, useUserContext } from './Context/createContext';

const RequireToken = () => {
  const { token } = useUserContext();

  if (!token) {
    return <Navigate to="/authentication" replace />;
  }

  return (
    <LigaContextProv>
      <FutGameContextProv>
        <ClubWSProv>
          <LigaWSProv>
            <FutGameWSProv>
              <Outlet />
            </FutGameWSProv>
          </LigaWSProv>
        </ClubWSProv>
      </FutGameContextProv>
    </LigaContextProv>
  );
};

const RequireLiga = () => {
  const { ligaId } = useLigaContext();
  const { ligaIdParams } = useParams();

  if (!(ligaIdParams === ligaId)) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <UserContextProv>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<Navigate to="/authentication" replace />} />
          <Route path="/authentication" element={<Authentication />} />

          {/* Rutas Protegidas por Token */}
          <Route element={<RequireToken />}>
            <Route path="/home" element={<Home />} />
            <Route path="/guia_comportamiento" element={<BehavioursGuide />} />
            <Route path="/partido/:partidoId" element={<FutGame />} />
            <Route path="/prueba_comportamiento" element={<FutGame />} />
            <Route path="/lobby/liga" element={<LeagueLobbyStarted />} />

            {/* Exige tener ligaId */}
            <Route element={<RequireLiga />}>
              <Route path="/liga/:ligaIdParams" element={<LeagueLobby />} />
            </Route>
          </Route>

          {/* Cualquier otra URL */}
          <Route path="*" element={<Navigate to="/authentication" replace />} />
        </Routes>
      </UserContextProv>
    </BrowserRouter>
  );
}

export default App;