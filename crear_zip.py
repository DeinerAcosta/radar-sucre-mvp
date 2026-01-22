import zipfile
import os
import io

def create_project_zip():
    zip_filename = "radar_sucre_project.zip"
    
    # Definimos la estructura y el contenido de los archivos
    files = {
        # ================= DOCUMENTACIÓN =================
        "docs/LEEME.md": """# Radar de Proyectos Tecnológicos - Sucre
Proyecto PWA Offline-First.

## Cómo iniciar
1. Descomprimir este ZIP.
2. Backend:
   cd backend
   npm install
   npm start
3. Frontend:
   cd frontend
   npm install
   npm run dev
""",

        # ================= BACKEND =================
        "backend/package.json": """{
  "name": "radar-sucre-backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "pg": "^8.11.3",
    "sequelize": "^6.32.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}""",
        "backend/src/server.js": """const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'online', system: 'Radar Sucre API' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});""",
        "backend/src/config/.gitkeep": "",
        "backend/src/controllers/.gitkeep": "",
        "backend/src/models/.gitkeep": "",
        "backend/src/routes/.gitkeep": "",
        "backend/src/services/.gitkeep": "",

        # ================= FRONTEND =================
        "frontend/package.json": """{
  "name": "radar-sucre-pwa",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "dexie": "^3.2.4",
    "axios": "^1.4.0",
    "react-router-dom": "^6.14.2"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.3",
    "vite": "^4.4.5",
    "tailwindcss": "^3.3.3",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.27"
  }
}""",
        "frontend/vite.config.js": """import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true
  }
})""",
        "frontend/index.html": """<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Radar Sucre PWA</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>""",
        "frontend/public/manifest.json": """{
  "name": "Radar Proyectos Sucre",
  "short_name": "RadarSucre",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#004aad",
  "icons": []
}""",
        "frontend/public/sw.js": """// Service Worker básico
self.addEventListener('install', (event) => {
  console.log('[SW] Service Worker instalado');
  self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  // Estrategia Cache-First iría aquí
});""",
        "frontend/src/main.jsx": """import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)""",
        "frontend/src/App.jsx": """import { useEffect, useState } from 'react'
import { db } from './db/db'

function App() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    window.addEventListener('online', () => setOnline(true));
    window.addEventListener('offline', () => setOnline(false));
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Radar Sucre PWA</h1>
      <div style={{ 
        padding: '10px', 
        backgroundColor: online ? '#d4edda' : '#f8d7da',
        color: online ? '#155724' : '#721c24',
        borderRadius: '5px'
      }}>
        Estado: <strong>{online ? 'ONLINE' : 'OFFLINE'}</strong>
      </div>
      <p>Listo para registrar proyectos.</p>
    </div>
  )
}

export default App
""",
        "frontend/src/index.css": """body { margin: 0; font-family: system-ui, sans-serif; }""",
        "frontend/src/db/db.js": """import Dexie from 'dexie';

export const db = new Dexie('RadarSucreDB');

db.version(1).stores({
  projects: '++id, status, sync_status', 
  catalogs: 'name' 
});
""",
        "frontend/src/api/.gitkeep": "",
        "frontend/src/components/.gitkeep": "",
        "frontend/src/features/.gitkeep": "",
        "frontend/src/hooks/.gitkeep": "",
    }

    print(f"📦 Generando archivo {zip_filename}...")
    
    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file_path, content in files.items():
            # Crear información del archivo para el zip
            info = zipfile.ZipInfo(file_path)
            info.external_attr = 0o644 << 16  # Permisos de archivo estándar
            
            # Escribir contenido
            zipf.writestr(info, content)
            print(f"  -> Añadido: {file_path}")

    print(f"\n✅ ¡ÉXITO! Archivo '{zip_filename}' creado correctamente.")
    print("Ahora puedes enviarlo, descomprimirlo o moverlo donde quieras.")

if __name__ == "__main__":
    create_project_zip()