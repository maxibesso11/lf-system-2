import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Configuración por variables de entorno. Se leen del archivo .env de la carpeta del proyecto
// (ver .env.example). Las claves NUNCA van escritas en el código: solo en el .env de cada máquina.
const archivoEnv = path.join(path.dirname(fileURLToPath(import.meta.url)), ".env");
if (fs.existsSync(archivoEnv)) {
    if (typeof process.loadEnvFile === "function") process.loadEnvFile(archivoEnv);
    else {
        // Node anterior a 20.12 (por ejemplo si pm2 arrancó con un Node viejo): mismo formato, leído a mano.
        // Igual que loadEnvFile, no pisa variables que ya vengan definidas.
        for (const linea of fs.readFileSync(archivoEnv, "utf8").split(/\r?\n/)) {
            const m = linea.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
            if (!m || m[1] in process.env) continue;
            let valor = m[2].trim();
            const comillas = valor.match(/^(["'`])([\s\S]*)\1$/);
            valor = comillas ? comillas[2] : valor.replace(/\s+#.*$/, "");
            process.env[m[1]] = valor;
        }
    }
}

const env = process.env;
export const PRODUCCION = env.NODE_ENV === "production";

export const PORT = env.PORT || 3000;
export const HOST = env.HOST || "0.0.0.0";
export const DB_HOST = env.DB_HOST || "localhost";
export const DB_USER = env.DB_USER || "root";
export const DB_PASSWORD = env.DB_PASSWORD || "";
export const DB_NAME = env.DB_NAME || "crud";
export const DB_PORT = env.DB_PORT || 3306;
export const EMAIL_USER = env.EMAIL_USER || "maximiliano.lafortaleza@gmail.com";
export const EMAIL_PASS = env.EMAIL_PASS || "";
// Clave con la que se firman las cookies de sesión. Debe ser fija: si cambia, todos tienen que volver a entrar.
// En producción sin COOKIE_SECRET se usa una clave al azar (seguro, pero cierra las sesiones en cada reinicio).
const CLAVE_DESARROLLO = "secret";
const claveInsegura = !env.COOKIE_SECRET || env.COOKIE_SECRET === CLAVE_DESARROLLO;
export const COOKIE_SECRET = !claveInsegura ? env.COOKIE_SECRET : PRODUCCION ? crypto.randomBytes(32).toString("hex") : CLAVE_DESARROLLO;
if (PRODUCCION && claveInsegura) {
    console.warn("Atención: falta COOKIE_SECRET en el .env. Se usa una clave temporal: las sesiones se cierran en cada reinicio.");
} else if (PRODUCCION && COOKIE_SECRET.length < 24) {
    console.warn("Atención: COOKIE_SECRET es muy corta; usá una frase larga al azar.");
}

// Landing pública: destino del formulario de contacto, dominio canónico y verificación de buscadores
export const CONTACT_TO = env.CONTACT_TO || "maximiliano.lafortaleza@gmail.com";
export const SITE_URL = (env.SITE_URL || "https://lafortaleza.site").replace(/\/+$/, "");
export const GOOGLE_SITE_VERIFICATION = env.GOOGLE_SITE_VERIFICATION || "";
export const BING_SITE_VERIFICATION = env.BING_SITE_VERIFICATION || "";

const faltan = [["DB_PASSWORD", DB_PASSWORD], ["EMAIL_PASS", EMAIL_PASS]].filter(([, v]) => !v).map(([k]) => k);
if (faltan.length) console.warn(`Atención: faltan ${faltan.join(" y ")} en el .env (base de datos / formulario de contacto).`);
