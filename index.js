import express from "express";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2";
import myConnection from "express-myconnection";
import router from "./routes/routes.js";
import cookieParser from "cookie-parser";
import landingControls from "./routes/landingControls.js";
import cookieSession from "./routes/cookies.js";

import { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER, PORT, HOST, COOKIE_SECRET, PRODUCCION, SITE_URL } from "./config.js";

const app = express();
app.disable("x-powered-by");

// Detrás de nginx en el mismo servidor: req.protocol, req.secure y req.ip reales
// (URLs canónicas, cookies seguras y límite del formulario de contacto)
app.set("trust proxy", "loopback");

// Registro de pedidos: en producción formato estándar y sin los archivos estáticos
app.use(morgan(PRODUCCION ? "combined" : "dev", {
    skip: (req) => PRODUCCION && /^\/(landing\/|favicon|icon-|apple-touch-icon)/.test(req.path),
}));

// Encabezados de seguridad + páginas internas fuera de los buscadores
const PUBLICAS = /^\/($|productores$|transportistas$|nosotros$|sucursales$|preguntas-frecuentes$|sucursales\/|transporte-de-granos\/|landing\/|robots\.txt$|sitemap\.xml$|site\.webmanifest$|favicon|icon-|apple-touch-icon|contacto$)/;
// www.lafortaleza.site -> lafortaleza.site (una sola dirección para Google)
const DOMINIO = new URL(SITE_URL).hostname;
app.use((req, res, next) => {
    if (req.hostname === `www.${DOMINIO}`) return res.redirect(301, SITE_URL + req.originalUrl);
    next();
});
app.use((req, res, next) => {
    res.set({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    });
    if (req.secure) res.set("Strict-Transport-Security", "max-age=31536000");
    if (!PUBLICAS.test(req.path)) res.set("X-Robots-Tag", "noindex, nofollow");
    next();
});

app.use(cookieParser(COOKIE_SECRET));
app.use(cookieSession.soloFirmadas);
app.use(myConnection(mysql, {
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    port: DB_PORT,
    database: DB_NAME,
}));
app.use(express.urlencoded({ extended: false }));

//settings
// Carpeta del proyecto (no la carpeta desde donde se lanzó: pm2 puede arrancarlo desde otra)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("port", PORT);

//static (landing pública: imágenes, css, js, íconos)
app.use(express.static(path.join(__dirname, "public"), { maxAge: PRODUCCION ? "30d" : 0, index: false }));

//routes
app.use("/", router);

// Página no encontrada (404 real, no una redirección: los buscadores la tratan como corresponde)
app.use(landingControls.noEncontrada);

// Error inesperado: no mostrar detalles internos al público
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).type("text/plain").send("Error inesperado. Probá de nuevo en unos minutos.");
});

app.listen(app.get("port"), HOST, () => {
    console.log(`La Fortaleza escuchando en ${HOST}:${PORT} (${PRODUCCION ? "producción" : "desarrollo"})`);
});
