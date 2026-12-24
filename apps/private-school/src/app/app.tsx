import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Header, Footer, Topbar } from '@private-school/ui';
import { Button, createTheme, MantineProvider } from '@mantine/core';
import MyApplications from '../pages/MyApplications/MyApplications';
import AvailableApplications from '../pages/AvailableApplications/AvailableApplications';
import EstablishmentAndUpgradation from '../pages/EstablishmentAndUpgradation';
import Recognition from '../pages/Recognition';
import NoObjectionCertificate from '../pages/NoObjectionCertificate';
import ReviewOfRecognition from '../pages/ReviewOfRecognition';
import Login from '../auth/Login/Login';
import Signup from '../auth/Signup/Signup';
import { useAppDispatch } from '../redux/hooks';
import { useEffect } from 'react';
import { logoutUser } from '../redux/auth/authSlice';
import { setUnauthorizedHandler } from '../redux/api';

/* One entry per custom Button variant (Mantine --button-* variables) */
const buttonVariants: Record<string, Record<string, string>> = {
  primary: {
    '--button-bg': 'var(--p-amber)',
    '--button-hover': '#d98a06',
    '--button-color': '#1f2937',
  },
  navy: {
    '--button-bg': 'var(--p-navy-dark)',
    '--button-hover': 'var(--p-navy)',
    '--button-color': 'var(--p-white)',
    '--button-bd': '1px solid rgba(255, 255, 255, 0.2)',
  },
};

export const theme = createTheme({
  components: {
    Button: Button.extend({
      vars: (_theme, props) => ({
        root: buttonVariants[props.variant ?? ''] ?? {},
      }),
      styles: (_theme, props) =>
        props.variant === 'primary' ? { root: { fontWeight: 600 } } : {},
    }),
  },
  fontFamily: 'Inter, sans-serif',
  headings: { fontFamily: 'Inter, sans-serif' },
});

export function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const isPublicPage = pathname === '/' || pathname === '/signup';

  useEffect(() => {
    const handleLogout = async () => {
      await dispatch(logoutUser());
      navigate('/', { replace: true });
    };

    setUnauthorizedHandler(handleLogout);
  }, [dispatch, navigate]);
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
        <Route path="/applications/review" element={<ReviewOfRecognition />} />
      </Routes>
      <Footer />
    </MantineProvider>
  );
}

export default App;
