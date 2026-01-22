import Dexie from 'dexie';

export const db = new Dexie('RadarSucreDB');

db.version(1).stores({
  // sync_status: 'pending' | 'synced'
  // created_at para ordenar
  projects: '++id, meeting_id, municipality, sector, sync_status, created_at', 
  
  // Guardamos catálogos localmente para cargar los dropdowns sin internet
  catalogs: 'key', // key = 'sectors' | 'municipalities'
  
  // Guardamos la info de la reunión activa
  session: 'key' // key = 'current_meeting'
});

// Seed inicial de datos (para pruebas inmediatas)
db.on('populate', () => {
  db.catalogs.bulkAdd([
    { 
      key: 'sectors', 
      data: ['Salud', 'Educación', 'Vías', 'TIC', 'Agro', 'Saneamiento Básico'] 
    },
    { 
      key: 'municipalities', 
      data: ['Sincelejo', 'Corozal', 'Sampués', 'Tolú', 'Coveñas', 'San Onofre'] // Lista corta de ejemplo
    }
  ]);
});