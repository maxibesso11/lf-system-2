#!/usr/bin/env bash
# Instala o actualiza el sistema de logística + landing pública en el servidor.
# Solo toca el sistema La Fortaleza: no instala ni modifica el chatbot ni otros sitios de nginx.
# Se puede correr las veces que haga falta: nunca pisa el .env, y antes de copiar guarda un respaldo.
#
# Uso (en el servidor, desde la carpeta del paquete):
#   sudo bash despliegue/instalar-servidor.sh                              # instala/actualiza en /opt/la-fortaleza
#   sudo bash despliegue/instalar-servidor.sh --carpeta /ruta/del/sistema  # actualiza donde ya corre hoy
#   sudo bash despliegue/instalar-servidor.sh --dominio lafortaleza.site   # además crea el sitio de nginx
set -euo pipefail

ORIGEN="$(cd "$(dirname "$0")/.." && pwd)"
DESTINO=/opt/la-fortaleza
DOMINIO=""
PUERTO=3000
SERVICIO=la-fortaleza

while [ $# -gt 0 ]; do
  case "$1" in
    --carpeta) DESTINO="${2%/}"; shift 2 ;;
    --dominio) DOMINIO="$2"; shift 2 ;;
    *) echo "Opción desconocida: $1"; exit 1 ;;
  esac
done

[ "$(id -u)" -eq 0 ] || { echo "Correlo con sudo."; exit 1; }

echo "== 1. Node"
NODE="$(command -v node || true)"
[ -n "$NODE" ] || { echo "No hay Node instalado en el servidor."; exit 1; }
"$NODE" -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>20||(a===20&&b>=12)?0:1)' \
  || { echo "Hace falta Node 20.12 o más nuevo y hay $("$NODE" -v)."; exit 1; }
echo "Node $("$NODE" -v)"

echo "== 2. ¿Dónde corre hoy el sistema? (puerto $PUERTO)"
PID=$(ss -ltnpH "sport = :$PUERTO" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2 || true)
GESTOR=ninguno; UNIDAD=""; PM2_USUARIO=""; PM2_NOMBRE=""
if [ -n "$PID" ]; then
  ACTUAL="$(readlink -f /proc/"$PID"/cwd)"
  if [ "$ACTUAL" != "$(readlink -f "$DESTINO" 2>/dev/null || echo "$DESTINO")" ]; then
    echo "El sistema ya corre desde $ACTUAL (proceso $PID)."
    echo "Para actualizarlo en ese mismo lugar, volvé a correr con:  --carpeta $ACTUAL"
    exit 1
  fi
  UNIDAD="$(ps -o unit= -p "$PID" | tr -d ' ')"
  PADRE="$(ps -o ppid= -p "$PID" | tr -d ' ')"
  if ps -o args= -p "$PADRE" | grep -q "PM2"; then
    GESTOR=pm2
    PM2_USUARIO="$(ps -o user= -p "$PID" | tr -d ' ')"
    PM2_NOMBRE="$(sudo -u "$PM2_USUARIO" pm2 jlist 2>/dev/null | "$NODE" -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const a=JSON.parse(s||"[]").find(x=>x.pid==process.argv[1]);console.log(a?a.name:"")})' "$PID")"
  elif [[ "$UNIDAD" == *.service ]]; then
    GESTOR=systemd
  else
    GESTOR=manual
  fi
  echo "Corre en $ACTUAL, manejado por: $GESTOR ${UNIDAD:+($UNIDAD)}${PM2_NOMBRE:+ (pm2: $PM2_NOMBRE)}"
else
  echo "No hay nada corriendo en el puerto $PUERTO."
fi

echo "== 3. Configuración (.env)"
if [ -d "$DESTINO" ]; then DUENO="$(stat -c %U "$DESTINO")"; else
  id lafortaleza >/dev/null 2>&1 || useradd --system --create-home --shell /usr/sbin/nologin lafortaleza
  DUENO=lafortaleza
fi
mkdir -p "$DESTINO"
ENV="$DESTINO/.env"
if [ ! -f "$ENV" ]; then
  tr -d '\r' < "$ORIGEN/.env.example" > "$ENV"
  # Si ya estaba funcionando (por ejemplo entrando por IP:3000), se mantiene accesible igual que antes
  [ -n "$PID" ] && sed -i 's/^HOST=.*/HOST=0.0.0.0/' "$ENV"
  sed -i "s/^COOKIE_SECRET=.*/COOKIE_SECRET=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')/" "$ENV"
  chown "$DUENO": "$ENV"; chmod 600 "$ENV"
  echo
  echo "Se creó $ENV. Completá las claves (base de datos y correo) y volvé a correr este mismo comando:"
  echo "  sudo nano $ENV        (DB_PASSWORD, DB_NAME, EMAIL_PASS...)"
  echo "Todavía no se copió ni se reinició nada: el sistema sigue como estaba."
  exit 0
fi
# Agrega las variables nuevas que falten, sin tocar las que ya están
while IFS= read -r linea; do
  [[ "$linea" =~ ^[A-Z_]+= ]] || continue
  clave="${linea%%=*}"
  grep -q "^$clave=" "$ENV" && continue
  case "$clave" in
    HOST) [ -n "$PID" ] && linea="HOST=0.0.0.0" ;;
    COOKIE_SECRET) linea="COOKIE_SECRET=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')" ;;
  esac
  echo "$linea" >> "$ENV"
  echo "  + $clave agregada al .env"
done < <(tr -d '\r' < "$ORIGEN/.env.example")
chmod 600 "$ENV"
for clave in DB_PASSWORD EMAIL_PASS; do
  grep -q "^$clave=." "$ENV" || echo "  Atención: $clave está vacía en el .env"
done

echo "== 4. Respaldo de la versión actual"
if [ -n "$(ls -A "$DESTINO" | grep -v '^\.env$' || true)" ]; then
  mkdir -p /var/backups/la-fortaleza
  RESPALDO="/var/backups/la-fortaleza/$(date +%Y%m%d-%H%M%S).tgz"
  tar --exclude=./node_modules -czf "$RESPALDO" -C "$DESTINO" .
  echo "Respaldo: $RESPALDO"
  ls -1t /var/backups/la-fortaleza/*.tgz | tail -n +6 | xargs -r rm -f   # se guardan los últimos 5
fi

echo "== 5. Archivos nuevos en $DESTINO (sin tocar .env)"
if [ "$ORIGEN" != "$DESTINO" ]; then
  (cd "$ORIGEN" && tar --exclude=./node_modules --exclude=./.env --exclude=./key.ssh --exclude=./.git -cf - .) | (cd "$DESTINO" && tar -xf -)
fi
chown -R "$DUENO": "$DESTINO"
cd "$DESTINO"

echo "== 6. Dependencias"
sudo -u "$DUENO" env PATH="$(dirname "$NODE"):$PATH" npm install --omit=dev --no-audit --no-fund

echo "== 7. Reinicio"
case "$GESTOR" in
  systemd) systemctl restart "$UNIDAD" ;;
  pm2)
    if [ -n "$PM2_NOMBRE" ]; then sudo -u "$PM2_USUARIO" pm2 restart "$PM2_NOMBRE" --update-env
    else echo "No pude identificar el proceso en pm2: reinicialo a mano (pm2 ls / pm2 restart <nombre>)."; fi ;;
  manual)
    tr -d '\r' < despliegue/la-fortaleza.service | sed "s#^User=.*#User=$DUENO#; s#^WorkingDirectory=.*#WorkingDirectory=$DESTINO#; s#^ExecStart=.*#ExecStart=$NODE index.js#" > /etc/systemd/system/$SERVICIO.service
    systemctl daemon-reload
    echo "El sistema corre a mano (proceso $PID), sin servicio que lo reinicie si se cae."
    echo "Dejé instalado el servicio '$SERVICIO'. Para pasar a usarlo (corte de unos segundos):"
    echo "  sudo kill $PID && sudo systemctl enable --now $SERVICIO" ;;
  ninguno)
    tr -d '\r' < despliegue/la-fortaleza.service | sed "s#^User=.*#User=$DUENO#; s#^WorkingDirectory=.*#WorkingDirectory=$DESTINO#; s#^ExecStart=.*#ExecStart=$NODE index.js#" > /etc/systemd/system/$SERVICIO.service
    systemctl daemon-reload
    systemctl enable --now "$SERVICIO" ;;
esac

if [ -n "$DOMINIO" ]; then
  echo "== 8. nginx para $DOMINIO (los demás sitios no se tocan)"
  if ! command -v nginx >/dev/null; then
    echo "No hay nginx en el servidor: instalalo o publicá el sitio con el servidor web que uses."
  elif grep -rqsE "server_name[^;]*[[:space:]]$DOMINIO[[:space:];]" /etc/nginx/sites-enabled /etc/nginx/conf.d; then
    echo "Ya hay un sitio de nginx para $DOMINIO: no se modifica."
  else
    if [ -d /etc/nginx/sites-available ]; then SITIO=/etc/nginx/sites-available/la-fortaleza; ACTIVO=/etc/nginx/sites-enabled/la-fortaleza
    else SITIO=/etc/nginx/conf.d/la-fortaleza.conf; ACTIVO=""; fi
    tr -d '\r' < despliegue/nginx-lafortaleza.conf | sed "s/lafortaleza\.site/$DOMINIO/g; s/127\.0\.0\.1:3000/127.0.0.1:$PUERTO/" > "$SITIO"
    [ -n "$ACTIVO" ] && ln -sf "$SITIO" "$ACTIVO"
    if nginx -t; then
      systemctl reload nginx
      echo "Sitio publicado. Para el HTTPS:  sudo certbot --nginx -d $DOMINIO -d www.$DOMINIO --redirect"
    else
      echo "La configuración de nginx dio error: se deshace el sitio nuevo y nginx sigue como estaba."
      rm -f "$SITIO" ${ACTIVO:+"$ACTIVO"}
    fi
  fi
fi

echo "== 9. Prueba"
sleep 3
for ruta in / /robots.txt /sitemap.xml /login; do
  codigo="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PUERTO$ruta" || true)"
  echo "  $ruta -> $codigo"
done
echo
echo "Listo. Si algo salió mal, el respaldo está en /var/backups/la-fortaleza (ver LEEME.md, 'Volver atrás')."
