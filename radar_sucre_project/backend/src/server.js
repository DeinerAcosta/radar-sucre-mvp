const express = require('express');
const cors = require('cors');
const PDFDocument = require('pdfkit'); // Librería para generar PDFs
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json()); // Necesario para recibir el cuerpo de los POST (JSON)

// ==========================================
// BASE DE DATOS EN MEMORIA (MVP)
// ==========================================
// Nota: En producción, esto se conecta a PostgreSQL.
// Los datos aquí se pierden si reinicias el servidor.
let serverDB = []; 

// ==========================================
// RUTAS DE LA API
// ==========================================

// 1. Verificación de estado (Health check)
app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    system: 'Radar Sucre API',
    total_projects: serverDB.length 
  });
});

// 2. Endpoint de Sincronización (Recibe datos Offline)
app.post('/api/sync', (req, res) => {
  const { projects } = req.body;
  
  if (!projects || !Array.isArray(projects)) {
    return res.status(400).json({ success: false, message: 'Datos inválidos, se espera un array' });
  }

  console.log(`📥 Recibiendo lote de ${projects.length} proyectos...`);

  let addedCount = 0;

  projects.forEach(p => {
    // Agregamos al historial del servidor
    serverDB.push({
      ...p,
      synced_at: new Date() // Fecha de llegada al servidor
    });
    addedCount++;
    console.log(`   -> Guardado: "${p.title}" (${p.municipality})`);
  });

  res.json({ 
    success: true, 
    message: 'Sincronización completada con éxito',
    received_count: addedCount 
  });
});

// 3. Obtener todos los proyectos (Para el Dashboard)
app.get('/api/projects', (req, res) => {
  res.json(serverDB);
});

// 4. Exportar a Excel/CSV (Requerimiento Pág 6)
app.get('/api/export/csv', (req, res) => {
  try {
    const fields = ['municipality', 'sector', 'title', 'status', 'funding', 'created_at', 'synced_at'];
    
    // Cabecera con punto y coma para Excel en español
    let csvContent = fields.join(';') + '\n';

    const rows = serverDB.map(proj => {
      return fields.map(field => {
        let val = proj[field] || '';
        
        if ((field === 'created_at' || field === 'synced_at') && val) {
          val = new Date(val).toLocaleString('es-CO');
        }
        
        // Limpiar saltos de línea y encomillar
        val = String(val).replace(/(\r\n|\n|\r)/gm, " ");
        return `"${val}"`; 
      }).join(';');
    });

    csvContent += rows.join('\n');

    res.header('Content-Type', 'text/csv; charset=utf-8');
    res.attachment(`radar_sucre_proyectos_${Date.now()}.csv`);
    return res.send(csvContent);

  } catch (error) {
    console.error("Error exportando CSV:", error);
    res.status(500).send("Error generando el reporte CSV");
  }
});

// 5. Exportar a PDF Resumen (Requerimiento Pág 7)
app.get('/api/export/pdf', (req, res) => {
  try {
    const doc = new PDFDocument({ margin: 50 });

    // Configurar headers para descarga directa
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=radar_sucre_resumen_${Date.now()}.pdf`);

    doc.pipe(res); // Enviar flujo de datos al cliente

    // --- DISEÑO DEL DOCUMENTO ---
    
    // Título Principal
    doc.fillColor('#1e3a8a') // Azul Institucional
       .fontSize(20)
       .text('Radar de Proyectos Tecnológicos - Sucre', { align: 'center' });
    
    doc.moveDown(0.5);
    doc.fillColor('black')
       .fontSize(10)
       .text(`Fecha de Corte: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    
    doc.moveDown();
    doc.moveTo(50, 130).lineTo(550, 130).stroke(); // Línea divisoria
    doc.moveDown(2);

    // Resumen Estadístico
    const total = serverDB.length;
    const municipios = new Set(serverDB.map(p => p.municipality)).size;
    
    doc.fontSize(14).text('Resumen Ejecutivo', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12).text(`• Total de Proyectos Registrados: ${total}`);
    doc.text(`• Municipios con Participación: ${municipios}`);
    
    doc.moveDown(2);

    // Listado Detallado
    doc.fontSize(14).text('Detalle de Registros Recientes', { underline: true });
    doc.moveDown();

    if (serverDB.length === 0) {
      doc.fontSize(12).text('No hay proyectos registrados en el sistema.', { align: 'center' });
    } else {
      serverDB.forEach((p, i) => {
        // Evitar que un registro se corte entre páginas
        if (doc.y > 700) doc.addPage();

        doc.rect(doc.x, doc.y, 500, 45).fill('#f3f4f6').stroke(); // Caja de fondo gris claro
        doc.fillColor('black');
        
        doc.fontSize(11).font('Helvetica-Bold').text(`${i + 1}. ${p.title}`, doc.x + 10, doc.y - 40);
        
        doc.fontSize(9).font('Helvetica').text(
          `Municipio: ${p.municipality}  |  Sector: ${p.sector}  |  Estado: ${p.status || 'N/A'}`,
          doc.x + 10, 
          doc.y + 5
        );
        
        doc.text(`Fuente Financiación: ${p.funding}`, doc.x + 10, doc.y + 15);
        
        doc.moveDown(2.5); // Espacio para el siguiente bloque
      });
    }

    // Pie de página
    doc.fontSize(8).text(
      'Documento generado automáticamente por Radar Sucre PWA',
      50, 
      doc.page.height - 50, 
      { align: 'center', width: 500 }
    );

    doc.end(); // Finalizar documento

  } catch (error) {
    console.error("Error exportando PDF:", error);
    if (!res.headersSent) {
      res.status(500).send("Error generando el PDF");
    }
  }
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================
app.listen(PORT, () => {
  console.log(`🚀 Servidor Backend listo en http://localhost:${PORT}`);
  console.log(`   - CSV: http://localhost:${PORT}/api/export/csv`);
  console.log(`   - PDF: http://localhost:${PORT}/api/export/pdf`);
});