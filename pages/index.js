import { useState } from "react";
import Head from "next/head";

const PASOS = { CEDULA: "cedula", ESTADO: "estado", REPORTE: "reporte", FINAL: "final" };

export default function Home() {
  const [paso, setPaso] = useState(PASOS.CEDULA);
  const [cedula, setCedula] = useState("");
  const [datos, setDatos] = useState(null);
  const [reporte, setReporte] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [finalReportado, setFinalReportado] = useState(false);

  async function buscar() {
    if (!cedula.trim()) return;
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`/api/consulta-labs?cedula=${encodeURIComponent(cedula.trim())}`);
      const data = await res.json();
      if (!res.ok || !data.encontrado) {
        setError("No encontramos esta cédula. Verifica que esté escrita correctamente.");
      } else {
        setDatos(data);
        setPaso(PASOS.ESTADO);
      }
    } catch {
      setError("Error al conectar con el servidor. Intenta de nuevo.");
    }
    setCargando(false);
  }

  async function enviarReporte() {
    if (!reporte.trim()) { setError("Por favor escribe una descripción del error."); return; }
    setCargando(true);
    setError("");
    try {
      const res = await fetch("/api/reportar-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cedula: cedula.trim(), descripcion: reporte }),
      });
      if (res.ok) { setFinalReportado(true); setPaso(PASOS.FINAL); }
      else throw new Error();
    } catch {
      setError("Error al enviar. Intenta de nuevo.");
    }
    setCargando(false);
  }

  function reiniciar() {
    setCedula("");
    setDatos(null);
    setReporte("");
    setError("");
    setFinalReportado(false);
    setPaso(PASOS.CEDULA);
  }

  function badgeInfo(alerta) {
    const a = (alerta || "").toUpperCase();
    if (a.includes("CRITICO") || a.includes("CRÍTICO") || a.includes("PERDIO") || a.includes("PERDIÓ"))
      return { cls: "badge-danger", icon: "✖" };
    if (a.includes("RIESGO") || a.includes("ALERTA"))
      return { cls: "badge-warn", icon: "⚠" };
    return { cls: "badge-ok", icon: "✔" };
  }

  const badge = datos ? badgeInfo(datos.alerta) : null;
  const now = new Date().toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <>
      <Head>
        <title>Consulta de Laboratorios — Kuepa</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Consulta el estado de asistencia a tus laboratorios" />
      </Head>

      <div className="page">
        <div className="card">
          <div className="logo-row">
            <span className="logo-dot" />
            <span className="logo-text">Kuepa Labs</span>
          </div>

          {/* ── PASO 1: Ingresar cédula ── */}
          {paso === PASOS.CEDULA && (
            <div className="step">
              <h1>Consulta tus laboratorios</h1>
              <p className="sub">Ingresa tu número de cédula para ver tu estado actual de asistencia.</p>
              <label className="field-label">Número de cédula</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Ej: 1020304050"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
                autoFocus
              />
              {error && <p className="error">{error}</p>}
              <button className="btn btn-primary" onClick={buscar} disabled={cargando || !cedula.trim()}>
                {cargando ? <span className="spinner" /> : "Consultar"}
              </button>
            </div>
          )}

          {/* ── PASO 2: Estado del estudiante ── */}
          {paso === PASOS.ESTADO && datos && (
            <div className="step">
              <p className="greeting">Hola, bienvenido/a</p>
              <p className="cedula-tag">CC {cedula}</p>
              <span className={`badge ${badge.cls}`}>
                {badge.icon} {datos.alerta}
              </span>
              <div className="stats">
                <div className="stat">
                  <span className="stat-label">Laboratorios requeridos</span>
                  <span className="stat-val">{datos.requeridos}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Sesiones asistidas</span>
                  <span className="stat-val">{datos.asistidas}</span>
                </div>
                <div className="stat full">
                  <span className="stat-label">Sesiones restantes</span>
                  <span className="stat-val">
                    {parseInt(datos.restantes) > 0 ? datos.restantes : "0 — ¡completaste tu cupo!"}
                  </span>
                </div>
              </div>
              <hr className="divider" />
              <p className="question">¿Encontraste un error en tus laboratorios registrados?</p>
              <button className="btn btn-outline" onClick={() => { setError(""); setPaso(PASOS.REPORTE); }}>
                Sí, reportar un error
              </button>
              <button className="btn btn-outline" onClick={() => { setFinalReportado(false); setPaso(PASOS.FINAL); }}>
                No, todo está bien
              </button>
            </div>
          )}

          {/* ── PASO 3: Reportar error ── */}
          {paso === PASOS.REPORTE && (
            <div className="step">
              <h1>Reportar un error</h1>
              <p className="sub">Describe el error en tus laboratorios. Nuestro equipo lo revisará pronto.</p>
              <label className="field-label">Descripción del error</label>
              <textarea
                placeholder="Ej: El laboratorio del martes 5 de junio no fue registrado, sí asistí..."
                value={reporte}
                onChange={(e) => setReporte(e.target.value)}
                rows={4}
              />
              {error && <p className="error">{error}</p>}
              <button className="btn btn-primary" onClick={enviarReporte} disabled={cargando || !reporte.trim()}>
                {cargando ? <span className="spinner" /> : "Enviar reporte"}
              </button>
              <button className="btn btn-outline" onClick={() => { setError(""); setPaso(PASOS.ESTADO); }}>
                Volver
              </button>
            </div>
          )}

          {/* ── PASO 4: Fin ── */}
          {paso === PASOS.FINAL && (
            <div className="step center">
              <div className="check-circle">✔</div>
              {finalReportado ? (
                <>
                  <h1>Reporte enviado</h1>
                  <p className="sub">Tu reporte fue registrado el {now}. Nuestro equipo lo revisará y te notificará cuando sea resuelto.</p>
                </>
              ) : (
                <>
                  <h1>¡Que tengas un excelente día!</h1>
                  <p className="sub">Tu consulta ha finalizado. Puedes volver a consultar cuando necesites.</p>
                </>
              )}
              <button className="btn btn-outline" onClick={reiniciar}>Nueva consulta</button>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { height: 100%; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #f0f4f0;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 1.5rem;
        }
        .page { width: 100%; display: flex; justify-content: center; }
        .card {
          background: #fff;
          border-radius: 16px;
          padding: 2rem;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.07);
        }
        .logo-row { display: flex; align-items: center; gap: 8px; margin-bottom: 1.75rem; }
        .logo-dot { width: 9px; height: 9px; border-radius: 50%; background: #1D9E75; display: inline-block; }
        .logo-text { font-size: 12px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: #888; }
        h1 { font-size: 21px; font-weight: 600; color: #111; margin-bottom: 6px; }
        .sub { font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 1.25rem; }
        .field-label { display: block; font-size: 12px; font-weight: 500; color: #888; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.04em; }
        input[type=text], textarea {
          width: 100%;
          padding: 11px 14px;
          font-size: 15px;
          border: 1.5px solid #e0e0e0;
          border-radius: 10px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
          font-family: inherit;
          color: #111;
          background: #fff;
        }
        input[type=text]:focus, textarea:focus {
          border-color: #1D9E75;
          box-shadow: 0 0 0 3px rgba(29,158,117,0.12);
        }
        textarea { resize: vertical; line-height: 1.6; }
        .error { font-size: 13px; color: #c0392b; margin-top: 8px; }
        .btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 11px 20px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
          border: none;
          font-family: inherit;
          margin-top: 10px;
        }
        .btn-primary { background: #1D9E75; color: #fff; }
        .btn-primary:hover:not(:disabled) { background: #178a65; }
        .btn-primary:disabled { background: #c8e6dc; color: #aaa; cursor: not-allowed; }
        .btn-outline { background: transparent; color: #333; border: 1.5px solid #e0e0e0; }
        .btn-outline:hover { background: #f7f7f7; }
        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .greeting { font-size: 14px; color: #888; margin-bottom: 2px; }
        .cedula-tag { font-size: 13px; color: #aaa; font-family: monospace; margin-bottom: 10px; }
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 1.25rem;
        }
        .badge-ok { background: #e1f5ee; color: #0f6e56; }
        .badge-warn { background: #faeeda; color: #854f0b; }
        .badge-danger { background: #fcebeb; color: #a32d2d; }
        .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 1.25rem; }
        .stat { background: #f7f9f8; border-radius: 10px; padding: 14px; }
        .stat.full { grid-column: 1 / -1; }
        .stat-label { font-size: 12px; color: #888; display: block; margin-bottom: 6px; }
        .stat-val { font-size: 22px; font-weight: 600; color: #111; }
        .divider { border: none; border-top: 1px solid #f0f0f0; margin: 1.25rem 0; }
        .question { font-size: 14px; color: #555; margin-bottom: 4px; }
        .step.center { text-align: center; }
        .check-circle {
          width: 52px; height: 52px;
          border-radius: 50%;
          background: #e1f5ee;
          color: #1D9E75;
          font-size: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
        }
        @media (max-width: 480px) {
          .card { padding: 1.5rem; }
        }
      `}</style>
    </>
  );
}
