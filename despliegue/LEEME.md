# Despliegue de La Fortaleza (sistema + landing) en lafortaleza.site

Esto publica **solo el sistema de logística con la landing nueva**. No instala ni modifica el chatbot.

## Antes de empezar (una sola vez)

1. **DNS**: en el panel donde compraste `lafortaleza.site`, creá dos registros **A** que apunten a la IP del VPS:
   `lafortaleza.site` y `www.lafortaleza.site`. Puede tardar unas horas en propagarse.
2. **Revisar el servidor** (no cambia nada, muestra cómo corre hoy el sistema, nginx, DNS y si puede mandar correos):
   ```powershell
   .\despliegue\desplegar.cmd -Servidor usuario@IP-DEL-VPS -Revisar
   ```
   Fijate en la línea **Carpeta:**: si el sistema ya corre en otra carpeta que `/opt/la-fortaleza`, usá `-Carpeta` con esa ruta en los pasos siguientes.

## Primera instalación

```powershell
.\despliegue\desplegar.cmd -Servidor usuario@IP-DEL-VPS -Dominio lafortaleza.site [-Carpeta /ruta/actual]
```

- La primera vez crea el archivo **`.env`** en el servidor y se detiene **sin tocar nada**. Completalo:
  `sudo nano /opt/la-fortaleza/.env` → `DB_PASSWORD`, `DB_NAME`, `EMAIL_PASS` (ver `.env.example`).
  O más fácil: agregá **`-Claves`** al comando y se copian solas las claves de la base y del correo
  (`DB_*` y `EMAIL_*`) del `.env` de esta PC al del servidor, sin mostrarse en pantalla.
- Volvé a correr el mismo comando: guarda un respaldo, copia los archivos, instala dependencias, reinicia el sistema
  y crea el sitio de nginx para `lafortaleza.site` (y `www` → sin `www`).
- Activá el HTTPS en el servidor:
  ```bash
  sudo certbot --nginx -d lafortaleza.site -d www.lafortaleza.site --redirect
  ```

## Actualizaciones

```powershell
.\despliegue\desplegar.cmd -Servidor usuario@IP-DEL-VPS [-Carpeta /ruta/actual]
```

Nunca pisa el `.env` del servidor; si hay variables nuevas en `.env.example` las agrega con su valor por defecto.

## Sesiones de los operadores (importante el día del primer despliegue)

Las cookies de sesión ahora van **firmadas** con `COOKIE_SECRET`: nadie puede fabricarlas ni cambiarlas a mano.

- **El primer despliegue con este cambio cierra las sesiones abiertas una sola vez**: las cookies viejas no
  tienen firma, así que cada operador vuelve a la pantalla de ingreso y entra de nuevo con su usuario.
  No se pierde ningún dato. Conviene desplegar fuera del horario de trabajo (las sesiones duran 8 horas)
  y avisar al equipo.
- `COOKIE_SECRET` tiene que quedar **fija** en el `.env` del servidor (el instalador la genera la primera vez).
  Si se cambia, todos tienen que volver a entrar: sirve también para cerrar todas las sesiones a propósito.
- Los despliegues siguientes no cierran sesiones.

## Volver atrás

Cada despliegue guarda la versión anterior en `/var/backups/la-fortaleza/` (los últimos 5):

```bash
sudo tar -xzf /var/backups/la-fortaleza/AAAAMMDD-HHMMSS.tgz -C /opt/la-fortaleza
sudo systemctl restart la-fortaleza      # o: pm2 restart <nombre>, según cómo corra
```

## Después de publicar: SEO

1. **Google Search Console** (https://search.google.com/search-console): agregar propiedad de tipo *Dominio*
   `lafortaleza.site` y verificarla con el registro TXT que te da Google en el DNS.
   (Alternativa: propiedad *Prefijo de URL* y pegar el código en `GOOGLE_SITE_VERIFICATION` del `.env`.)
   Después, en **Sitemaps**, enviar `https://lafortaleza.site/sitemap.xml`.
2. **Bing Webmaster Tools**: importar el sitio desde Search Console (o usar `BING_SITE_VERIFICATION`).
3. **Perfil de Empresa de Google** (Google Maps) para cada sucursal: es lo que más pesa en las búsquedas locales
   ("transporte de granos Huinca Renancó"). Poner como sitio web la página de cada sucursal,
   por ejemplo `https://lafortaleza.site/sucursales/huinca-renanco`.
4. Probar:
   - Resultados enriquecidos: https://search.google.com/test/rich-results?url=https://lafortaleza.site
   - Velocidad: https://pagespeed.web.dev/?url=https://lafortaleza.site
   - Vista previa al compartir (WhatsApp/Facebook): https://developers.facebook.com/tools/debug/

## Qué quedó configurado para el SEO

- Dirección única `https://lafortaleza.site` (canónicas, `www` y `http` redirigen con 301).
- `robots.txt` y `sitemap.xml` (con imágenes) con el dominio real; el sistema interno queda fuera de Google
  (`X-Robots-Tag: noindex` en todas sus páginas, incluido `/login`).
- Página 404 real para direcciones inexistentes (antes redirigía todo a la portada).
- Datos estructurados: Organization, WebSite, 4 LocalBusiness (una por sucursal), FAQPage y BreadcrumbList.
- Open Graph / Twitter para compartir, `favicon.ico` e íconos aptos para Google, compresión gzip y caché de 30 días
  para imágenes, CSS y JS.

## Para tener en cuenta

- El formulario de contacto manda correos por Gmail (puerto 465). `-Revisar` muestra si el VPS lo permite.
- Cada vez que se cambien cifras o textos en `data/landing.js`, actualizar `LASTMOD` en `routes/landingControls.js`
  y volver a desplegar.
- Si se cambia el CSS o el JS de la landing, subir el número `?v=` en `views/landing/_head.ejs` y `_footer.ejs`
  (el navegador los guarda 30 días).
