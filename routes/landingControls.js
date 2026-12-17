import { createTransport } from "nodemailer";
import { EMAIL_PASS, EMAIL_USER, CONTACT_TO, SITE_URL, GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION } from "../config.js";
import cookieSession from "./cookies.js";
import * as datos from "../data/landing.js";

const landingControls = {};

// Fecha de la última actualización del contenido (sitemap)
const LASTMOD = "2026-12-16";

// URL pública del sitio: SITE_URL si está configurada, si no la del pedido
// (con app.set("trust proxy") el protocolo sale bien detrás de nginx).
const siteUrl = (req) => (SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");

const baseLocals = (req, extra) => ({
    ...datos,
    site: siteUrl(req),
    logueado: cookieSession.verifyCookie(req, 1),
    enviado: req.query.contacto || null,
    formTs: Date.now(),
    verificacion: { google: GOOGLE_SITE_VERIFICATION, bing: BING_SITE_VERIFICATION },
    ...extra,
});

landingControls.home = (req, res) => {
    res.render("landing/index", baseLocals(req, { path: "/", sucursal: null }));
};

landingControls.sucursal = (req, res) => {
    const sucursal = datos.getSucursal(req.params.slug);
    if (!sucursal) return landingControls.noEncontrada(req, res);
    res.render("landing/sucursal", baseLocals(req, { path: `/sucursales/${sucursal.slug}`, sucursal }));
};

// Página 404 de la landing (también para rutas inexistentes del sistema)
landingControls.noEncontrada = (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") return res.status(404).type("text/plain").send("No encontrado");
    res.status(404).render("landing/404", baseLocals(req, { path: req.path, sucursal: null, noindex: true }));
};

landingControls.robots = (req, res) => {
    const site = siteUrl(req);
    res.type("text/plain").send(
        [
            "User-agent: *",
            "Allow: /$",
            "Allow: /sucursales/",
            "Allow: /landing/",
            "Allow: /favicon.ico",
            "Allow: /favicon-32.png",
            "Allow: /icon-192.png",
            "Allow: /icon-512.png",
            "Allow: /apple-touch-icon.png",
            "Allow: /site.webmanifest",
            "Disallow: /",
            "",
            `Sitemap: ${site}/sitemap.xml`,
            "",
        ].join("\n")
    );
};

landingControls.sitemap = (req, res) => {
    const site = siteUrl(req);
    const img = (archivo, titulo) => ({ loc: `${site}/landing/img/${archivo}`, titulo });
    const parador = [img("parador-playa.jpg", "Parador de Camiones de La Fortaleza en Huinca Renancó"), img("parador-comedor.jpg", "Comedor del Parador de Camiones")];
    const urls = [
        { loc: `${site}/`, priority: "1.0", imagenes: [img("hero-cosecha-trigo.jpg", "Cosecha de trigo y transporte de granos"), img("perfil-transportista.jpg", "Camión de Transportadora La Fortaleza"), ...parador] },
        ...datos.sucursales.map((s) => ({ loc: `${site}/sucursales/${s.slug}`, priority: "0.8", imagenes: s.slug === "huinca-renanco" ? parador : [] })),
    ];
    res.type("application/xml").send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
            urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <priority>${u.priority}</priority>\n` + u.imagenes.map((i) => `    <image:image><image:loc>${i.loc}</image:loc></image:image>\n`).join("") + `  </url>`).join("\n") +
            `\n</urlset>\n`
    );
};

landingControls.manifest = (req, res) => {
    res.type("application/manifest+json").send(
        JSON.stringify({
            name: datos.empresa.nombre,
            short_name: "La Fortaleza",
            start_url: "/",
            display: "browser",
            background_color: "#ffffff",
            theme_color: "#023e8a",
            icons: [
                { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
                { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
            ],
        })
    );
};

// ---------- Formulario de contacto ----------

const transporter = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

// Límite simple en memoria: 5 envíos cada 10 minutos por IP
const envios = new Map();
const LIMITE = 5;
const VENTANA = 10 * 60 * 1000;
const superaLimite = (ip) => {
    const ahora = Date.now();
    const lista = (envios.get(ip) || []).filter((t) => ahora - t < VENTANA);
    if (lista.length >= LIMITE) {
        envios.set(ip, lista);
        return true;
    }
    lista.push(ahora);
    envios.set(ip, lista);
    if (envios.size > 5000) envios.clear();
    return false;
};

const limpiar = (v, max = 200) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
const escapar = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const PERFILES = { cliente: "Necesito transporte", transportista: "Soy transportista" };

landingControls.contacto = async (req, res) => {
    const quiereJson = (req.get("accept") || "").includes("application/json");
    const volver = (estado, status = 200, mensaje = "") => {
        if (quiereJson) return res.status(status).json({ ok: estado === "ok", estado, mensaje });
        const origen = req.body.origen && /^\/(sucursales\/[a-z-]+)?$/.test(req.body.origen) ? req.body.origen : "/";
        return res.redirect(303, `${origen}?contacto=${estado}#contacto`);
    };

    const b = req.body || {};
    // Honeypot y tiempo mínimo de llenado (bots)
    const ts = Number(b.ts);
    if (b.sitio_web || !ts || Date.now() - ts < 3000) return volver("ok");

    const perfil = PERFILES[b.perfil] ? b.perfil : "cliente";
    const nombre = limpiar(b.nombre, 100);
    const empresa = limpiar(b.empresa, 120);
    const telefono = limpiar(b.telefono, 40);
    const email = limpiar(b.email, 120);
    const sucursal = datos.getSucursal(b.sucursal);
    const detalle = limpiar(b.detalle, 200);
    const mensaje = String(b.mensaje ?? "").trim().slice(0, 2000);

    const emailValido = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (nombre.length < 2 || telefono.replace(/\D/g, "").length < 6 || !emailValido) {
        return volver("error", 400, "Revisá tu nombre, teléfono y correo.");
    }
    if (superaLimite(req.ip)) return volver("limite", 429, "Recibimos varios mensajes seguidos. Probá en unos minutos.");

    const filas = [
        ["Perfil", PERFILES[perfil]],
        ["Nombre", nombre],
        ["Empresa", empresa],
        ["Teléfono / WhatsApp", telefono],
        ["Correo", email],
        ["Sucursal", sucursal ? `${sucursal.ciudad} (${sucursal.provincia})` : "Sin preferencia"],
        [perfil === "transportista" ? "Unidad" : "Carga / ruta", detalle],
    ].filter(([, v]) => v);

    const html =
        `<h2 style="font-family:Arial,sans-serif;color:#023e8a">Nueva consulta desde la web</h2>` +
        `<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">` +
        filas.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#3f4042"><b>${escapar(k)}</b></td><td style="padding:4px 0">${escapar(v)}</td></tr>`).join("") +
        `</table>` +
        (mensaje ? `<p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap;border-left:3px solid #023e8a;padding-left:10px">${escapar(mensaje)}</p>` : "");

    try {
        await transporter.sendMail({
            from: `"Web La Fortaleza" <${EMAIL_USER}>`,
            to: CONTACT_TO,
            replyTo: email || undefined,
            subject: `[Web] ${PERFILES[perfil]}: ${nombre}${sucursal ? " - " + sucursal.ciudad : ""}`,
            html,
            text: filas.map(([k, v]) => `${k}: ${v}`).join("\n") + (mensaje ? `\n\n${mensaje}` : ""),
        });
        return volver("ok");
    } catch (err) {
        console.error("Error enviando formulario de contacto:", err.message);
        return volver("error", 502, "No pudimos enviar tu mensaje. Escribinos por WhatsApp.");
    }
};

export default landingControls;
