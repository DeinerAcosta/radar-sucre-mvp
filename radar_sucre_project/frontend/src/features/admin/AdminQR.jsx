import QRCode from "react-qr-code";
import { Link } from "react-router-dom";

export default function AdminQR() {
  // En producción, esta URL sería tu dominio real (ej. https://radar-sucre.com)
  // Para pruebas locales, usa tu IP local (ej. http://192.168.1.5:5173/login)
  const meetingCode = "SUCRE2026";
  const accessUrl = `${window.location.origin}/login?code=${meetingCode}`;

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] bg-white p-8 rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-brand-900 mb-2">Acceso a Reunión</h1>
      <p className="text-gray-500 mb-8">Escanee para registrar proyectos</p>

      <div className="p-4 border-4 border-brand-500 rounded-xl bg-white">
        <QRCode 
          value={accessUrl} 
          size={256} 
          style={{ height: "auto", maxWidth: "100%", width: "100%" }}
          viewBox={`0 0 256 256`}
        />
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-400">O ingrese manualmente el código:</p>
        <p className="text-4xl font-mono font-bold text-brand-600 mt-2 tracking-widest">
          {meetingCode}
        </p>
      </div>

      <Link to="/dashboard" className="mt-8 text-brand-600 hover:underline">
        ← Volver al Dashboard
      </Link>
    </div>
  );
}