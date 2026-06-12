import { google } from "googleapis";

const SHEET_ID = "1SePRape8To0iDwv7hDUfcW5q3lCooc1D4qBn83bjYUs";
const TAB_NAME = "ALERTAS";

function colLetter(n) {
  let s = "";
  n++;
  while (n > 0) {
    n--;
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26);
  }
  return s;
}

async function getSheetClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { cedula, descripcion } = req.body || {};
  if (!cedula || !descripcion) {
    return res.status(400).json({ error: "cedula y descripcion son requeridas" });
  }

  try {
    const sheets = await getSheetClient();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A1:Z`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) return res.status(404).json({ error: "Hoja vacía" });

    const headers = rows[0].map((h) => (h || "").trim().toUpperCase());
    const idxCedula = headers.indexOf("CEDULA");

    const filaIndex = rows.slice(1).findIndex(
      (r) => (r[idxCedula] || "").trim() === cedula.trim()
    );
    if (filaIndex === -1) return res.status(404).json({ error: "Cédula no encontrada" });

    const sheetRow = filaIndex + 2;

    // Crear columna REPORTE_ERROR si no existe
    let idxReporte = headers.indexOf("REPORTE_ERROR");
    if (idxReporte === -1) {
      idxReporte = headers.length;
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_NAME}!${colLetter(idxReporte)}1`,
        valueInputOption: "RAW",
        requestBody: { values: [["REPORTE_ERROR"]] },
      });
    }

    const col = colLetter(idxReporte);
    const now = new Date().toLocaleString("es-CO", { timeZone: "America/Bogota" });

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!${col}${sheetRow}`,
      valueInputOption: "RAW",
      requestBody: { values: [[`[${now}] ${descripcion}`]] },
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[reportar-error]", err.message);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
}
