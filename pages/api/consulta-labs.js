import { google } from "googleapis";

const SHEET_ID = "1SePRape8To0iDwv7hDUfcW5q3lCooc1D4qBn83bjYUs";
const TAB_NAME = "ALERTAS";

async function getSheetClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  return google.sheets({ version: "v4", auth });
}

export default async function handler(req, res) {
  // Permitir CORS para el Artifact
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const cedula = (req.query.cedula || "").trim();
  if (!cedula) return res.status(400).json({ error: "cedula requerida" });

  try {
    const sheets = await getSheetClient();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A1:Z`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) return res.status(200).json({ encontrado: false });

    const headers = rows[0].map((h) => (h || "").trim().toUpperCase());

    const idx = {
      cedula:     headers.indexOf("CEDULA"),
      requeridos: headers.indexOf("CANTIDAD DE LABORATORIOS QUE DEBE ASISTIR"),
      asistidas:  headers.indexOf("CANTIDAD DE SESIONES QUE HA ASISTIDO"),
      restantes:  headers.indexOf("RESTANTES"),
      alerta:     headers.indexOf("ALERTA"),
    };

    const fila = rows.slice(1).find(
      (r) => (r[idx.cedula] || "").trim() === cedula
    );

    if (!fila) return res.status(200).json({ encontrado: false });

    return res.status(200).json({
      encontrado: true,
      requeridos: fila[idx.requeridos] || "—",
      asistidas:  fila[idx.asistidas]  || "0",
      restantes:  fila[idx.restantes]  || "0",
      alerta:     fila[idx.alerta]     || "Sin alerta",
    });
  } catch (err) {
    console.error("[consulta-labs]", err.message);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
}
