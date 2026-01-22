import { useEffect } from 'react';
import { db } from '../db/db';
import axios from 'axios';

export function useSync() {
  
  // 1. Definimos la URL de la API dinámicamente
  // Si existe la variable de entorno (Producción), usa esa. Si no, usa localhost.
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const syncProjects = async () => {
    // Si no hay internet, no intentamos nada
    if (!navigator.onLine) return; 

    // 2. Buscar proyectos pendientes en IndexedDB
    const pendingProjects = await db.projects
      .where('sync_status')
      .equals('pending')
      .toArray();

    if (pendingProjects.length === 0) return;

    console.log(`📡 Intentando sincronizar ${pendingProjects.length} proyectos con: ${apiUrl}`);

    // 3. Intentar enviarlos al Backend
    try {
      const response = await axios.post(`${apiUrl}/api/sync`, {
        projects: pendingProjects
      });

      if (response.data.success) {
        // 4. Si el servidor dice OK, actualizamos localmente a 'synced'
        await db.transaction('rw', db.projects, async () => {
          for (const proj of pendingProjects) {
            await db.projects.update(proj.id, { sync_status: 'synced' });
          }
        });
        
        console.log("✅ Sincronización exitosa");
        
        // Opcional: Mostrar alerta solo si es manual o muy importante
        // alert("Sincronización completada: Tus datos están en la nube.");
      }
    } catch (error) {
      console.error("❌ Error al sincronizar con el servidor:", error);
    }
  };

  useEffect(() => {
    // Intentar sincronizar apenas carga la app
    syncProjects();

    // Intentar sincronizar cuando el navegador detecta que volvió el internet
    window.addEventListener('online', syncProjects);
    
    return () => window.removeEventListener('online', syncProjects);
  }, []);
  
  return { syncProjects };
}