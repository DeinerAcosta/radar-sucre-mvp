import { Link, Outlet, useNavigate } from 'react-router-dom'; // 1. Agregamos useNavigate
import { useState, useEffect } from 'react';
import { useSync } from '../hooks/useSync';

export default function Layout() {
  useSync(); // Sincronización automática
  const navigate = useNavigate(); // 2. Hook para poder redirigir al usuario
  
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  // 3. Función para Cerrar Sesión
  const handleLogout = () => {
    // Borramos las credenciales guardadas
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    
    // Redirigimos a la pantalla de Login
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar Superior */}
      <nav className="bg-brand-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Logo / Título */}
            <div className="flex items-center gap-4">
              <Link to="/" className="font-bold text-xl tracking-tight hover:text-gray-200">
                Radar Sucre
              </Link>
              
              {/* Enlaces Desktop (se ocultan en móvil) */}
              <div className="hidden md:flex space-x-4 ml-8">
                <Link to="/" className="text-sm font-medium hover:text-brand-100">Proyectos</Link>
                <Link to="/dashboard" className="text-sm font-medium hover:text-brand-100">Dashboard</Link>
              </div>
            </div>

            {/* Zona Derecha: Logout + Estado */}
            <div className="flex items-center gap-4">
               {/* Botón Salir (Nuevo) */}
               <button 
                 onClick={handleLogout}
                 className="text-sm text-brand-100 hover:text-white underline font-medium focus:outline-none"
               >
                 Salir
               </button>

               {/* Indicador de Estado */}
               <div className={`px-3 py-1 rounded-full text-xs font-bold transition-colors duration-300 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}>
                 {isOnline ? 'ONLINE' : 'OFFLINE'}
               </div>
            </div>

          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 px-4 mb-16">
        <Outlet />
      </main>

      {/* Bottom Nav para Móviles (Visible solo en pantallas pequeñas) */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t flex justify-around p-3 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
        <Link to="/" className="text-brand-600 font-medium text-sm flex flex-col items-center">
          <span>🏠 Inicio</span>
        </Link>
        <Link to="/new" className="text-brand-600 font-medium text-sm flex flex-col items-center">
          <span>➕ Nuevo</span>
        </Link>
        <Link to="/dashboard" className="text-brand-600 font-medium text-sm flex flex-col items-center">
          <span>📊 Dash</span>
        </Link>
      </div>
    </div>
  );
}