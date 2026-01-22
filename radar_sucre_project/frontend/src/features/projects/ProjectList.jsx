import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { Link } from 'react-router-dom';

export default function ProjectList() {
  // useLiveQuery hace que la lista se actualice SOLA cuando agregas algo
  const projects = useLiveQuery(() => db.projects.orderBy('created_at').reverse().toArray());

  if (!projects) return <div>Cargando...</div>;

  const pendingCount = projects.filter(p => p.sync_status === 'pending').length;

  return (
    <div className="space-y-4">
      
      {/* Tarjeta de Resumen */}
      <div className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Proyectos Capturados</p>
          <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
        </div>
        <div className="text-right">
          <p className="text-orange-500 text-sm font-medium">Pendientes de subir</p>
          <p className="text-xl font-bold text-orange-600">{pendingCount}</p>
        </div>
      </div>

      {/* Botón Flotante (Acción Principal) */}
      <div className="flex justify-end">
        <Link to="/new" className="bg-brand-600 text-white px-4 py-2 rounded-md shadow hover:bg-brand-700 flex items-center gap-2">
          <span>+</span> Registrar Nuevo
        </Link>
      </div>

      {/* Lista de Tarjetas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-brand-500 relative">
            <div className="absolute top-2 right-2">
               {p.sync_status === 'pending' ? '⏳' : '✅'}
            </div>
            <h3 className="font-bold text-gray-800 truncate">{p.title}</h3>
            <div className="text-sm text-gray-600 mt-1 flex justify-between">
              <span>📍 {p.municipality}</span>
              <span className="bg-gray-100 px-2 rounded-full text-xs py-0.5">{p.sector}</span>
            </div>
            <div className="mt-2 text-xs text-gray-400">
              {p.created_at.toLocaleString()}
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-center text-gray-500 col-span-full py-8">No hay proyectos registrados aún.</p>
        )}
      </div>
    </div>
  );
}