import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { UserContextProv } from './Context/userContext';
import { ClubWSProv } from './Context/clubWSContext';
import { LigaContextProv } from './Context/ligaContext';
import { LigaWSProv } from './Context/ligaWSContext';
import { FutGameContextProv } from './Context/futGameContext';
import { FutGameWSProv } from './Context/futGameWSContext';

//PAGES:
import Home from "./Pages/Home";
import Authentication from "./Pages/Auth";
import FutGame from "./Pages/FutGame";
import LeagueLobby from "./Pages/LeagueLobby";
import LeagueLobbyStarted from "./Pages/LeagueLobbyStarted";
import BehavioursGuide from "./Pages/BehavioursGuide";

function App() {
  return (
    <BrowserRouter>
      <UserContextProv>
        <Routes>
          <Route path="/" element={<Navigate to="/authentication" replace />} />
          <Route path="/authentication" element={<Authentication />} />
          <Route path="/guia_comportamiento" element={<BehavioursGuide />} />

          {/* Ruta /home */}
          <Route
            path="/home"
            element={
              <LigaContextProv>
                <FutGameContextProv>
                  <FutGameWSProv>
                    <ClubWSProv>
                      <Home />
                    </ClubWSProv>
                  </FutGameWSProv>
                </FutGameContextProv>
              </LigaContextProv>
            }
          />

          {/* Ruta /partido */}
          <Route
            path="/partido/:partidoId"
            element={
              <FutGameContextProv>
                <FutGameWSProv>
                  <ClubWSProv>
                    <FutGame />
                  </ClubWSProv>
                </FutGameWSProv>
              </FutGameContextProv>
            }
          />
          {/* Ruta prueba comportamiento */}
          <Route
            path="/prueba_comportamiento"
            element={
              <FutGameContextProv>
                <FutGameWSProv>
                  <ClubWSProv>
                    <FutGame />
                  </ClubWSProv>
                </FutGameWSProv>
              </FutGameContextProv>
            }
          />

          {/* Ruta /lobby/liga (lobby de la liga iniciada, se abre en otra pestaña) */}
          <Route
            path="/lobby/liga"
            element={
              <FutGameContextProv>
                <ClubWSProv>
                  <LigaContextProv>
                    <LigaWSProv>
                      <LeagueLobbyStarted />
                    </LigaWSProv>
                  </LigaContextProv>
                </ClubWSProv>
              </FutGameContextProv>
            }
          />

          {/* Ruta /liga */}
          <Route
            path="/liga/:ligaId"
            element={
              <LigaContextProv>
                <LigaWSProv>
                  <LeagueLobby />
                </LigaWSProv>
              </LigaContextProv>
            }
          />
        </Routes>
      </UserContextProv>
    </BrowserRouter>
  );
}

export default App
