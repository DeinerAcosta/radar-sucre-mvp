import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // VALIDACIÓN SIMPLIFICADA (MVP)
    // En producción, esto validaría contra el Backend
    // Código Maestro: SUCRE2026
    if (code.toUpperCase() === 'SUCRE2026') {
      localStorage.setItem('auth_token', 'valid-token-123');
      localStorage.setItem('user_role', 'admin'); // o 'facilitator'
      navigate('/'); // Redirigir al inicio
    } else {
      setError('Código de reunión inválido. Intente nuevamente.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Encabezado Visual */}
        <div className="bg-brand-900 p-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Radar Sucre</h1>
          <p className="text-brand-100">Proyectos Tecnológicos</p>
        </div>

        {/* Formulario */}
        <div className="p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">
            Ingreso a Reunión
          </h2>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código de Acceso
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ej: SUCRE2026"
                className="input-field w-full text-center uppercase tracking-widest font-bold text-lg"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg shadow transition duration-200"
            >
              ENTRAR AL SISTEMA
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-gray-400">
            Versión 1.0 (MVP) - Offline First
          </div>
        </div>
      </div>
    </div>
  );
}