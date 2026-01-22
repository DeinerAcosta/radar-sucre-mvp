import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../db/db';

// Registrar componentes de gráficos de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard() {
  // 1. Obtenemos todos los proyectos (Dexie actualiza esto en vivo)
  const projects = useLiveQuery(() => db.projects.toArray());

  // 2. Configuración de la URL de la API (Local vs Nube)
  // Si existe la variable de entorno (en Vercel), usa esa. Si no, usa localhost.
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // 3. Funciones para descargar archivos usando la URL dinámica
  const handleExportCSV = () => window.open(`${apiUrl}/api/export/csv`, '_blank');
  const handleExportPDF = () => window.open(`${apiUrl}/api/export/pdf`, '_blank');

  if (!projects) return <div className="p-4">Cargando estadísticas...</div>;

  // 4. Procesar datos para gráfica por SECTOR
  const sectorCounts = projects.reduce((acc, curr) => {
    const sector = curr.sector || 'Sin definir';
    acc[sector] = (acc[sector] || 0) + 1;
    return acc;
  }, {});

  const sectorData = {
    labels: Object.keys(sectorCounts),
    datasets: [
      {
        label: '# de Proyectos',
        data: Object.values(sectorCounts),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // 5. Procesar datos para gráfica por FUENTE DE FINANCIACIÓN
  const fundingCounts = projects.reduce((acc, curr) => {
    const funding = curr.funding || 'Sin definir'; 
    acc[funding] = (acc[funding] || 0) + 1;
    return acc;
  }, {});

  const fundingData = {
    labels: Object.keys(fundingCounts),
    datasets: [
      {
        label: 'Proyectos por Fuente',
        data: Object.values(fundingCounts),
        backgroundColor: 'rgba(53, 162, 235, 0.8)',
      },
    ],
  };

  return (
    <div className="space-y-6">
      
      {/* BARRA DE HERRAMIENTAS (Header + Botones) */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Tablero de Control</h2>
        
        <div className="flex gap-2">
          {/* Botón Ver QR (Admin) */}
          <Link 
            to="/admin/qr"
            className="bg-gray-800 hover:bg-gray-900 text-white py-2 px-4 rounded shadow flex items-center gap-2 text-sm transition-colors"
          >
            📱 Ver QR
          </Link>

          {/* Botón Exportar PDF */}
          <button 
            onClick={handleExportPDF}
            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded shadow flex items-center gap-2 text-sm transition-colors"
          >
            📄 PDF
          </button>

          {/* Botón Exportar Excel */}
          <button 
            onClick={handleExportCSV}
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded shadow flex items-center gap-2 text-sm transition-colors"
          >
            📊 Excel
          </button>
        </div>
      </div>
      
      {/* Tarjetas de Resumen (KPIs) */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow border-l-4 border-brand-500">
          <p className="text-gray-500 text-sm">Total Proyectos</p>
          <p className="text-3xl font-bold text-gray-800">{projects.length}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
          <p className="text-gray-500 text-sm">Municipios Activos</p>
          <p className="text-3xl font-bold text-gray-800">{new Set(projects.map(p => p.municipality)).size}</p>
        </div>
      </div>

      {/* Contenedor de Gráficas */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Gráfica Circular: Sectores */}
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-bold mb-4 text-center text-gray-700">Distribución por Sector </h3>
          <div className="h-64 flex justify-center items-center">
            {Object.keys(sectorCounts).length > 0 ? (
              <Pie data={sectorData} />
            ) : (
              <p className="text-gray-400 italic">No hay datos suficientes</p>
            )}
          </div>
        </div>

        {/* Gráfica Barras: Financiación */}
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-bold mb-4 text-center text-gray-700">Fuentes de Financiación </h3>
          <div className="h-64 flex justify-center items-center w-full">
             {Object.keys(fundingCounts).length > 0 ? (
               <Bar options={{ responsive: true, maintainAspectRatio: false }} data={fundingData} />
             ) : (
               <p className="text-gray-400 italic">No hay datos suficientes</p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}