import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { db } from '../../db/db';
import { useNavigate } from 'react-router-dom';

export default function ProjectForm() {
  const navigate = useNavigate();
  const [sectors, setSectores] = useState([]);
  const [municipalities, setMunicipios] = useState([]);

  // Cargar catálogos desde IndexedDB al iniciar
  useEffect(() => {
    const loadCatalogs = async () => {
      const secRecord = await db.catalogs.get('sectors');
      const munRecord = await db.catalogs.get('municipalities');
      if (secRecord) setSectores(secRecord.data);
      if (munRecord) setMunicipios(munRecord.data);
    };
    loadCatalogs();
  }, []);

  const formik = useFormik({
    initialValues: {
      municipality: '',
      sector: '',
      title: '',
      description: '',
      funding: 'SGR', // Valor por defecto para agilizar
    },
    validationSchema: Yup.object({
      municipality: Yup.string().required('Requerido'),
      sector: Yup.string().required('Requerido'),
      title: Yup.string().required('Requerido').min(5, 'Muy corto'),
    }),
    onSubmit: async (values) => {
      try {
        // Guardar en Local (Offline-first)
        await db.projects.add({
          ...values,
          created_at: new Date(),
          sync_status: 'pending', // Importante: Marca para subir luego
          meeting_id: 1 // Hardcodeado por ahora (MVP)
        });
        alert('✅ Proyecto guardado localmente');
        formik.resetForm();
        navigate('/'); // Volver al inicio
      } catch (error) {
        console.error("Error guardando:", error);
        alert('Error al guardar');
      }
    },
  });

  return (
    <div className="bg-white shadow rounded-lg p-6 max-w-lg mx-auto">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Registrar Nuevo Proyecto</h2>
      
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        
        {/* Municipio */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Municipio</label>
          <select {...formik.getFieldProps('municipality')} className="input-field">
            <option value="">Seleccione...</option>
            {municipalities.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          {formik.touched.municipality && formik.errors.municipality ? (
            <div className="text-red-500 text-xs mt-1">{formik.errors.municipality}</div>
          ) : null}
        </div>

        {/* Sector */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Sector</label>
          <select {...formik.getFieldProps('sector')} className="input-field">
            <option value="">Seleccione...</option>
            {sectors.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Título */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Título del Proyecto</label>
          <input 
            type="text" 
            placeholder="Ej: Construcción de placa huella..." 
            {...formik.getFieldProps('title')} 
            className="input-field" 
          />
        </div>

        {/* Fuente Financiación (Radio Buttons para rapidez) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Posible Fuente</label>
          <div className="flex gap-4">
            {['SGR', 'MinTIC', 'Propios'].map((opt) => (
              <label key={opt} className="flex items-center">
                <input 
                  type="radio" 
                  name="funding" 
                  value={opt}
                  onChange={formik.handleChange}
                  checked={formik.values.funding === opt}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">{opt}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary mt-6">
          💾 Guardar Proyecto
        </button>
      </form>
    </div>
  );
}