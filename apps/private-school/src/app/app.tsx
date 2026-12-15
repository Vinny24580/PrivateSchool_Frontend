import { Route, Routes, useLocation } from 'react-router-dom';
import { Header, Footer, Topbar } from '@private-school/ui';
import { createTheme, MantineProvider } from '@mantine/core';
import MyApplications from '../pages/MyApplications/MyApplications';
import Login from '../auth/Login/Login';
import Signup from '../auth/Signup/Signup';
import AvailableApplications from '../pages/AvailableApplications/AvailableApplications';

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
      </Routes>
      <Footer />
    </MantineProvider>
  );
}

export default App;
