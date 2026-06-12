# Portal Consulta Laboratorios — Kuepa

Portal web para que los estudiantes consulten su estado de asistencia a laboratorios y reporten errores.

## Despliegue en Vercel (paso a paso)

### 1. Sube este proyecto a GitHub
- Crea un repositorio nuevo en github.com (puede ser privado)
- Sube todos los archivos de este proyecto

### 2. Crea un nuevo proyecto en Vercel
- Entra a vercel.com → New Project
- Importa el repositorio que acabas de crear
- Framework: **Next.js** (lo detecta automáticamente)
- Haz clic en Deploy (va a fallar la primera vez — normal, faltan las variables de entorno)

### 3. Agrega las variables de entorno
En Vercel → tu proyecto → Settings → Environment Variables:

| Variable | Valor |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | El email de tu service account (ej: `mi-cuenta@mi-proyecto.iam.gserviceaccount.com`) |
| `GOOGLE_PRIVATE_KEY` | La clave privada completa del JSON, incluyendo `-----BEGIN RSA PRIVATE KEY-----` |

> **Importante:** Para `GOOGLE_PRIVATE_KEY`, pega el valor tal cual aparece en el JSON del service account. Vercel maneja los saltos de línea correctamente.

### 4. Comparte la hoja de Google Sheets con el service account
- Abre el Google Sheet `1SePRape8To0iDwv7hDUfcW5q3lCooc1D4qBn83bjYUs`
- Clic en "Compartir"
- Agrega el email del service account con permisos de **Editor**

### 5. Redespliega
En Vercel → Deployments → clic en los tres puntos del último deploy → Redeploy

### 6. ¡Listo!
Comparte la URL de tu proyecto Vercel con los estudiantes.  
Ejemplo: `https://portal-consulta-labs.vercel.app`

---

## Estructura de la hoja ALERTAS esperada

| CEDULA | CANTIDAD DE LABORATORIOS QUE DEBE ASISTIR | CANTIDAD DE SESIONES QUE HA ASISTIDO | RESTANTES | ALERTA |
|---|---|---|---|---|
| 1020304050 | 10 | 7 | 3 | EN RIESGO |

El sistema crea automáticamente la columna `REPORTE_ERROR` cuando el primer estudiante envíe un reporte.

---

## Desarrollo local

```bash
npm install
cp .env.example .env.local
# Edita .env.local con tus credenciales reales
npm run dev
```

Abre http://localhost:3000
