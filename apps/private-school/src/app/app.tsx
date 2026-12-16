import { Route, Routes, useLocation } from 'react-router-dom';
import { Header, Footer, Topbar } from '@private-school/ui';
import { createTheme, MantineProvider } from '@mantine/core';
import MyApplications from '../pages/MyApplications/MyApplications';
import AvailableApplications from '../pages/AvailableApplications/AvailableApplications';
import EstablishmentAndUpgradation from '../pages/EstablishmentAndUpgradation';
import Recognition from '../pages/Recognition';
import NoObjectionCertificate from '../pages/NoObjectionCertificate';
import ReviewOfRecognition from '../pages/ReviewOfRecognition';
import Login from '../auth/Login/Login';
import Signup from '../auth/Signup/Signup';

const theme = createTheme({
  fontFamily: 'Inter, sans-serif',
  headings: { fontFamily: 'Inter, sans-serif' },
});

export function App() {
  const { pathname } = useLocation();
  const isPublicPage = pathname === '/' || pathname === '/signup';

  return (
    <MantineProvider theme={theme}>
      <Topbar />
      <Header showProfile={!isPublicPage} />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/applications" element={<MyApplications />} />
        <Route path="/applications/new" element={<AvailableApplications />} />
        <Route
          path="/applications/form-1"
          element={<EstablishmentAndUpgradation />}
        />
        <Route path="/applications/form-2" element={<Recognition />} />
        <Route path="/applications/noc" element={<NoObjectionCertificate />} />
        <Route
          path="/applications/review"
          element={<ReviewOfRecognition />}
        />
      </Routes>
      <Footer />
    </MantineProvider>
  );
}

export default App;