import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import ProjectList from './features/projects/ProjectList';
import ProjectForm from './features/projects/ProjectForm';
import Dashboard from './features/dashboard/Dashboard';
import Login from './features/auth/Login';
import AdminQR from './features/admin/AdminQR'; // <--- Importamos el Generador de QR

// Componente "Guarda de Seguridad"
// Verifica si existe el token; si no, redirige al Login.
function RequireAuth({ children }) {
  const token = localStorage.getItem('auth_token');
  const location = useLocation();

  if (!token) {
    // Redirige al login, pero recuerda de dónde venía (state.from)
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      {/* =========================================
          RUTAS PÚBLICAS (No requieren login)
      ========================================= */}
      <Route path="/login" element={<Login />} />

      {/* =========================================
          RUTAS PROTEGIDAS (Requieren Token)
      ========================================= */}
      <Route path="/" element={
        <RequireAuth>
          <Layout />
        </RequireAuth>
      }>
        {/* Pantalla Principal: Lista de Proyectos */}
        <Route index element={<ProjectList />} />
        
        {/* Crear Nuevo Proyecto */}
        <Route path="new" element={<ProjectForm />} />
        
        {/* Dashboard Estadístico */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* Generador de QR (Admin) */}
        <Route path="admin/qr" element={<AdminQR />} />
      </Route>

      {/* =========================================
          RUTA 404 (Cualquier otra dirección)
      ========================================= */}
      <Route path="*" element={
        <div className="flex items-center justify-center h-screen bg-gray-100">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800">404</h1>
            <p className="text-gray-600">Página no encontrada</p>
          </div>
        </div>
      } />
    </Routes>
  );
}

export default App;