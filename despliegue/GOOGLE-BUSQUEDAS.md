# Aparecer en Google: pasos y datos listos para copiar

El sitio ya está preparado: títulos, descripciones, datos estructurados, sitemap con 21 páginas y
una página por provincia. Lo que falta se hace con la cuenta de Google de la empresa
(conviene usar `maximiliano.lafortaleza@gmail.com` para tener todo en un mismo lugar).

---

## 1. Google Search Console (que Google lea el sitio)

1. Entrar a https://search.google.com/search-console y elegir **Agregar propiedad → Dominio**.
2. Escribir `lafortaleza.site` (sin https ni www). Google muestra un registro **TXT** que empieza con
   `google-site-verification=...`.
3. El dominio usa los DNS de Hostinger (`dns-parking.com`). En hPanel: **Dominios → lafortaleza.site →
   DNS / Nameservers → Agregar registro**:
   - Tipo: `TXT`
   - Nombre: `@`
   - Valor: el texto completo que dio Google
   - TTL: el que venga por defecto
4. Volver a Search Console y tocar **Verificar**. Si falla, esperar 15–60 minutos y reintentar.
5. En **Sitemaps**, enviar `sitemap.xml` (queda `https://lafortaleza.site/sitemap.xml`).
6. En **Inspección de URLs**, pegar estas direcciones una por una y tocar **Solicitar indexación**
   (Google limita unas 10 por día, empezar por estas):
   - https://lafortaleza.site/
   - https://lafortaleza.site/transportistas
   - https://lafortaleza.site/productores
   - https://lafortaleza.site/sucursales
   - https://lafortaleza.site/transporte-de-granos/cordoba
   - https://lafortaleza.site/transporte-de-granos/santa-fe
   - https://lafortaleza.site/transporte-de-granos/corrientes
   - https://lafortaleza.site/transporte-de-granos/santiago-del-estero
   - https://lafortaleza.site/transporte-de-granos/buenos-aires
   - https://lafortaleza.site/transporte-de-granos/la-pampa
   - Al día siguiente: el resto de las provincias y las 4 sucursales.

> Alternativa sin tocar el DNS: propiedad de tipo **Prefijo de URL** con `https://lafortaleza.site`,
> método **Etiqueta HTML**. Copiar solo el código del `content="..."`, pegarlo en el `.env` del servidor
> como `GOOGLE_SITE_VERIFICATION=el-codigo`, reiniciar con `pm2 restart all` y tocar Verificar.

## 2. Bing (también alimenta a ChatGPT, Copilot y DuckDuckGo)

1. Entrar a https://www.bing.com/webmasters con la misma cuenta de Google.
2. Elegir **Importar desde Google Search Console**: trae el sitio y el sitemap sin verificar de nuevo.

---

## 3. Perfil de Empresa de Google (Maps y búsquedas por zona)

Es lo que más pesa para búsquedas como "transporte de granos Huinca Renancó" o "fletes cerca de mí".
Se crea en https://business.google.com, **un perfil por sucursal**.

**Reglas de Google que conviene respetar** (si no, suspenden el perfil):
- El nombre es el real, igual en los 4: **Transportadora La Fortaleza**. Sin agregar palabras como
  "fletes" o el nombre de la ciudad.
- Cada perfil necesita una dirección real donde Google pueda verificar (video, llamada o postal).
  Si la oficina no atiende público, marcar **"No, no tengo un local"** / **empresa de servicio a
  domicilio**: la dirección queda oculta y se muestra el área de servicio.
- Verificar con la persona que está en esa sucursal.

**Datos comunes a los 4 perfiles**
- Categoría principal: **Empresa de transporte por camión** (en inglés "Trucking company").
- Categorías adicionales: **Servicio de transporte de mercancías** y **Servicio de logística** (o las más
  parecidas que sugiera Google al escribir "transporte" y "logística").
  En Huinca Renancó sumar **Parada de camiones**.
- Teléfono: `+54 9 3544 58-9105` (si la sucursal tiene uno propio, usar ese).
- Horario: completarlo con el horario real de cada sucursal.
- Fotos: camiones con la marca, la oficina por fuera y por dentro, el equipo, el logo
  (en `public/landing/img/` están las del sitio). Mínimo 5 por perfil.

### Villa Huidobro (Córdoba)
- Sitio web: `https://lafortaleza.site/sucursales/villa-huidobro`
- Área de servicio: Villa Huidobro, Huinca Renancó, General Roca (Córdoba), La Pampa,
  San Luis, Buenos Aires.
- Descripción:
  > Transportadora La Fortaleza coordina camiones para la cosecha de maíz, soja, girasol y maní del
  > sur de Córdoba, el norte de La Pampa, San Luis y el oeste de Buenos Aires. Conectamos campos,
  > acopios y cooperativas con plantas industriales y puertos, con seguimiento satelital 24/7 y un
  > operador que responde en cada viaje. Para transportistas y empresas de transporte: cargas todo el
  > año y adelanto de gasoil y efectivo en todos los viajes.

### Huinca Renancó (Córdoba) · Parador de Camiones
- Sitio web: `https://lafortaleza.site/sucursales/huinca-renanco`
- Área de servicio: Huinca Renancó, General Roca (Córdoba), La Pampa, San Luis.
- Descripción:
  > Sucursal de Transportadora La Fortaleza en Huinca Renancó. Atendemos a productores, acopios y
  > cooperativas del departamento General Roca y provincias vecinas, con viajes de granos a puerto y a
  > industria y transporte de fertilizantes a granel. Acá funciona nuestro Parador de Camiones, abierto
  > en marzo de 2026: playa de descanso, duchas y baños, cocina y comedor y WiFi. Transportistas:
  > cargas todo el año con adelanto de gasoil y efectivo.

### Corrientes Capital
- Dirección: oficina en la estación Shell Virgen de Itatí, Corrientes (completar calle y número).
- Sitio web: `https://lafortaleza.site/sucursales/corrientes`
- Área de servicio: Corrientes, Chaco, Formosa, Entre Ríos.
- Descripción:
  > Oficina de Transportadora La Fortaleza en Corrientes Capital, en la estación Shell Virgen de Itatí.
  > Coordinamos la cosecha de arroz con cáscara en Corrientes, Chaco, Formosa y Entre Ríos, de
  > diciembre a marzo, y viajes de soja y maíz. Trabajamos con chasis y acoplado, bateas y tolvas.
  > Transportistas y empresas de transporte: adelanto de gasoil y efectivo en todos los viajes.

### Quimilí (Santiago del Estero)
- Sitio web: `https://lafortaleza.site/sucursales/quimili`
- Área de servicio: Quimilí, Campo Gallo, Otumpa, Santiago del Estero, Santa Fe.
- Descripción:
  > Sucursal de Transportadora La Fortaleza en Quimilí, abierta en 2026. Coordinamos cargas de maíz y
  > soja de Quimilí, Campo Gallo, Otumpa y el norte productivo hacia los puertos del Gran Rosario, con
  > seguimiento satelital 24/7. Para transportistas y empresas de transporte de la zona: cargas en la
  > cosecha gruesa con adelanto de gasoil y efectivo en todos los viajes.

---

## 4. Después de crear los perfiles

- **Reseñas**: pedirles a clientes y transportistas de confianza que dejen una reseña en el perfil
  de su sucursal (Google da un enlace corto para compartir por WhatsApp). Responder todas.
- **Publicaciones**: en el perfil, publicar novedades de campaña (por ejemplo, inicio de la cosecha
  de arroz en diciembre o de la gruesa en marzo). Mantienen el perfil activo.
- **Mismos datos en todos lados**: nombre, teléfono y sitio web iguales en Google, Facebook,
  Instagram y WhatsApp Business. En las redes, poner `https://lafortaleza.site` como sitio web.
- **Medir**: en Search Console → Rendimiento se ven las búsquedas por las que aparece el sitio. Revisar
  cada mes y avisar qué búsquedas faltan para ajustar los textos.
