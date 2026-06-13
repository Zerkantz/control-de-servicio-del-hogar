// Configura la navegacion principal de la SPA.
import { Navigate, Route, Routes } from 'react-router-dom';
import Breadcrumb from './components/Breadcrumb.jsx';
import Navbar from './components/Navbar.jsx';
import { useAuth } from './context/AuthContext.jsx';
import EditarPago from './pages/EditarPago.jsx';
import Inicio from './pages/Inicio.jsx';
import ListaPagos from './pages/ListaPagos.jsx';
import Login from './pages/Login.jsx';
import RegistrarPago from './pages/RegistrarPago.jsx';
import Hogares from './pages/Hogares.jsx';
import Reportes from './pages/Reportes.jsx';
import Servicios from './pages/Servicios.jsx';

function App() {
  const { loading, user } = useAuth();

  if (loading) {
    return <div className="app-loading">Preparando tu hogar digital...</div>;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <>
      <Navbar />
      <main className="app-shell">
        <Breadcrumb />
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/hogares" element={<Hogares />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/pagos" element={<ListaPagos />} />
          <Route path="/pagos/registrar" element={<RegistrarPago />} />
          <Route path="/pagos/editar/:id" element={<EditarPago />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
