#!/usr/bin/env bash
# Instala o actualiza el sistema de logística + landing pública en el servidor.
# Solo toca el sistema La Fortaleza: no instala ni modifica el chatbot ni otros sitios de nginx.
# Se puede correr las veces que haga falta: nunca pisa el .env, y antes de copiar guarda un respaldo.
#
# Uso (en el servidor, desde la carpeta del paquete):
#   sudo bash despliegue/instalar-servidor.sh                              # instala/actualiza en /opt/la-fortaleza
#   sudo bash despliegue/instalar-servidor.sh --carpeta /ruta/del/sistema  # actualiza donde ya corre hoy
#   sudo bash despliegue/instalar-servidor.sh --dominio lafortaleza.site   # además crea el sitio de nginx
#   sudo bash despliegue/instalar-servidor.sh --claves /ruta/claves.env     # carga en el .env las claves de la base y del correo
set -euo pipefail

ORIGEN="$(cd "$(dirname "$0")/.." && pwd)"
DESTINO=/opt/la-fortaleza
DOMINIO=""
PUERTO=3000
SERVICIO=la-fortaleza
CLAVES=""

while [ $# -gt 0 ]; do
  case "$1" in
    --carpeta) DESTINO="${2%/}"; shift 2 ;;
    --dominio) DOMINIO="$2"; shift 2 ;;
    --claves) CLAVES="$2"; shift 2 ;;
    *) echo "Opción desconocida: $1"; exit 1 ;;
  esac
done

[ "$(id -u)" -eq 0 ] || { echo "Correlo con sudo."; exit 1; }

echo "== 1. Node"
source "$(dirname "$0")/buscar-node.sh"   # también encuentra Node instalado con nvm, fnm, volta o n
[ -n "$NODE" ] || { echo "No encontré Node en el servidor (ni en el PATH, ni con nvm, fnm, volta o n). Fijate con: which node"; exit 1; }
echo "Node: $NODE"
"$NODE" -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>20||(a===20&&b>=12)?0:1)' \
  || { echo "Hace falta Node 20.12 o más nuevo y hay $("$NODE" -v)."; exit 1; }
echo "Node $("$NODE" -v)"

echo "== 2. ¿Dónde corre hoy el sistema? (puerto $PUERTO)"
PID=$(ss -ltnpH "sport = :$PUERTO" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2 || true)
GESTOR=ninguno; UNIDAD=""; PM2_USUARIO=""; PM2_NOMBRE=""; PM2_CARPETA=""; PM2_PID=""; PROC_USUARIO=""; DUPLICADO=""
PM2="$(command -v pm2 || true)"
DESTINO_REAL="$(readlink -f "$DESTINO" 2>/dev/null || echo "$DESTINO")"
# pm2 como el usuario que lo usa (con su HOME y el Node encontrado)
pm2_cmd() { local u="$1"; shift; sudo -u "$u" env PATH="$PATH" HOME="$(getent passwd "$u" | cut -d: -f6)" "$PM2" "$@"; }
# ¿El proceso o alguno de sus padres es pm2? (pm2 puede lanzar el sistema directo o a través de "npm start")
es_de_pm2() { local p="$1"; while [ -n "$p" ] && [ "$p" -gt 1 ] 2>/dev/null; do
  ps -o args= -p "$p" 2>/dev/null | grep -q "^PM2 v" && return 0
  p="$(ps -o ppid= -p "$p" 2>/dev/null | tr -d ' ')"; done; return 1; }
# La app de pm2 (de cualquier usuario) que es este sistema: primero la que corre en la carpeta destino,
# si no, cualquiera cuya carpeta tenga este mismo proyecto. Imprime usuario|nombre|carpeta|pid
pm2_sistema() {
  [ -n "$PM2" ] || return 0
  local u usuario
  for u in $(getent passwd | awk -F: '$6 != "" {print $1":"$6}'); do
    usuario="${u%%:*}"
    [ -d "${u#*:}/.pm2" ] || continue
    pgrep -u "$usuario" -f "^PM2 v" >/dev/null 2>&1 || continue   # sin pm2 andando para ese usuario
    pm2_cmd "$usuario" jlist 2>/dev/null | "$NODE" -e '
      const fs = require("fs"), path = require("path"), [usuario, destino] = process.argv.slice(1);
      const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
      let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
        let l = []; try { l = JSON.parse(s.slice(s.indexOf("["))); } catch {}
        for (const a of l) {
          const cwd = real((a.pm2_env || {}).pm_cwd || "");
          let nombre = ""; try { nombre = JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8")).name; } catch {}
          const prioridad = cwd === real(destino) ? 0 : nombre === "backend-logistica" ? 1 : -1;
          if (prioridad >= 0) console.log([usuario, a.name, cwd, a.pid || "", prioridad].join("|"));
        }
      });' "$usuario" "$DESTINO_REAL"
  done | sort -t'|' -k5,5n | head -1 | cut -d'|' -f1-4
}
IFS='|' read -r PM2_USUARIO PM2_NOMBRE PM2_CARPETA PM2_PID <<< "$(pm2_sistema)" || true

if [ -n "$PM2_NOMBRE" ]; then
  if [ "$PM2_CARPETA" != "$DESTINO_REAL" ]; then
    echo "El sistema está en pm2 como '$PM2_NOMBRE' (usuario $PM2_USUARIO), en la carpeta $PM2_CARPETA."
    echo "Para actualizarlo ahí, volvé a correr agregando:  -Carpeta $PM2_CARPETA"
    exit 1
  fi
  GESTOR=pm2; PROC_USUARIO="$PM2_USUARIO"
  echo "Lo maneja pm2: app '$PM2_NOMBRE' (usuario $PM2_USUARIO) en $PM2_CARPETA"
  # Una segunda copia (el servicio la-fortaleza o un proceso suelto) le quita el puerto a pm2: error EADDRINUSE
  if systemctl is-enabled "$SERVICIO" >/dev/null 2>&1 || systemctl is-active "$SERVICIO" >/dev/null 2>&1; then
    DUPLICADO=1
    echo "Atención: también está el servicio $SERVICIO, que compite con pm2 por el puerto $PUERTO. Se va a apagar y queda solo pm2."
  fi
  if [ -n "$PID" ] && ! es_de_pm2 "$PID" && [ "$(ps -o unit= -p "$PID" | tr -d ' ')" != "$SERVICIO.service" ]; then
    echo "Atención: el puerto $PUERTO lo ocupa otro proceso que no es pm2 ($PID: $(ps -o args= -p "$PID"))."
    echo "Detenelo (sudo kill $PID) y volvé a correr este comando."
    exit 1
  fi
elif [ -n "$PID" ]; then
  ACTUAL="$(readlink -f /proc/"$PID"/cwd)"
  if [ "$ACTUAL" != "$DESTINO_REAL" ]; then
    echo "El sistema ya corre desde $ACTUAL (proceso $PID)."
    echo "Para actualizarlo en ese mismo lugar, volvé a correr agregando:  -Carpeta $ACTUAL"
    exit 1
  fi
  UNIDAD="$(ps -o unit= -p "$PID" | tr -d ' ')"
  if es_de_pm2 "$PID"; then GESTOR=pm2; PM2_USUARIO="$(ps -o user= -p "$PID" | tr -d ' ')"
  elif [[ "$UNIDAD" == *.service ]]; then GESTOR=systemd
  else GESTOR=manual; fi
  PROC_USUARIO="$(ps -o user= -p "$PID" | tr -d ' ')"
  echo "Corre en $ACTUAL, manejado por: $GESTOR ${UNIDAD:+($UNIDAD)}"
else
  echo "No hay nada corriendo en el puerto $PUERTO."
fi

echo "== 3. Configuración (.env)"
if [ -d "$DESTINO" ]; then DUENO="$(stat -c %U "$DESTINO")"
elif [[ "$NODE" == /root/* ]]; then DUENO=root   # Node instalado dentro de /root (nvm): otro usuario no puede ejecutarlo
else
  id lafortaleza >/dev/null 2>&1 || useradd --system --create-home --shell /usr/sbin/nologin lafortaleza
  DUENO=lafortaleza
fi
mkdir -p "$DESTINO"
ENV="$DESTINO/.env"
# El .env tiene que poder leerlo el usuario que corre el sistema (pm2 o servicio), no solo el dueño de la carpeta
ENV_DUENO="${PROC_USUARIO:-$DUENO}"
if [ ! -f "$ENV" ]; then
  tr -d '\r' < "$ORIGEN/.env.example" > "$ENV"
  # Si ya estaba funcionando (por ejemplo entrando por IP:3000), se mantiene accesible igual que antes
  [ -n "$PID" ] && sed -i 's/^HOST=.*/HOST=0.0.0.0/' "$ENV"
  sed -i "s/^COOKIE_SECRET=.*/COOKIE_SECRET=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')/" "$ENV"
  chown "$ENV_DUENO": "$ENV"; chmod 600 "$ENV"
  echo "Se creó $ENV."
  if [ -z "$CLAVES" ]; then
  echo
  echo "Completá las claves (base de datos y correo) y volvé a correr este mismo comando:"
  echo "  sudo nano $ENV        (DB_PASSWORD, DB_NAME, EMAIL_PASS...)"
  echo "Todavía no se copió ni se reinició nada: el sistema sigue como estaba."
  exit 0
  fi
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
# Claves de la base y del correo mandadas desde la PC (desplegar.ps1 -Claves): reemplazan las del .env.
# Solo se aceptan estas variables; los valores no se muestran en pantalla.
if [ -n "$CLAVES" ]; then
  [ -f "$CLAVES" ] || { echo "No encuentro el archivo de claves $CLAVES"; exit 1; }
  "$NODE" -e '
    const fs = require("fs"), [envF, clavesF] = process.argv.slice(1);
    const permitidas = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME", "DB_PORT", "EMAIL_USER", "EMAIL_PASS"];
    const nuevas = {};
    for (const l of fs.readFileSync(clavesF, "utf8").split(/\r?\n/)) {
      const i = l.indexOf("="), k = l.slice(0, i);
      if (i > 0 && permitidas.includes(k)) nuevas[k] = l.slice(i + 1);
    }
    const lineas = fs.readFileSync(envF, "utf8").split("\n");
    for (const [k, v] of Object.entries(nuevas)) {
      const j = lineas.findIndex((l) => l.startsWith(k + "="));
      if (j >= 0) lineas[j] = k + "=" + v; else lineas.splice(lineas.length - (lineas.at(-1) === "" ? 1 : 0), 0, k + "=" + v);
      console.log("  * " + k + " cargada");
    }
    fs.writeFileSync(envF, lineas.join("\n"));
  ' "$ENV" "$CLAVES"
  rm -f "$CLAVES"
  chown "$ENV_DUENO": "$ENV"; chmod 600 "$ENV"
fi
for clave in DB_PASSWORD EMAIL_PASS; do
  grep -q "^$clave=." "$ENV" || echo "  Atención: $clave está vacía en el .env"
done
if ! grep -q "^DB_PASSWORD=." "$ENV"; then
  echo
  echo "Falta la contraseña de la base (DB_PASSWORD) en $ENV: el sistema no podría conectarse a MySQL."
  echo "Volvé a correr el despliegue agregando -Claves (copia las claves de la base y del correo desde tu PC)."
  echo "No se copió ni se reinició nada."
  exit 1
fi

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
chown "$ENV_DUENO": "$ENV"; chmod 600 "$ENV"
cd "$DESTINO"

echo "== 6. Dependencias"
sudo -u "$DUENO" env PATH="$(dirname "$NODE"):$PATH" npm install --omit=dev --no-audit --no-fund

echo "== 6b. Conexión a la base de datos"
if ! (cd "$DESTINO" && "$NODE" "$ORIGEN/despliegue/probar-base.mjs" "$DESTINO"); then
  echo "No reinicio el sistema: con esta configuración no podría conectarse a la base."
  echo "Revisá DB_HOST, DB_USER, DB_PASSWORD y DB_NAME en $ENV (o volvé a correr con -Claves)."
  exit 1
fi

echo "== 7. Reinicio"
case "$GESTOR" in
  systemd) systemctl restart "$UNIDAD" ;;
  pm2)
    if [ -n "$DUPLICADO" ]; then
      # Se apaga la copia duplicada y se borra su servicio, para que no vuelva a arrancar al reiniciar el servidor
      systemctl disable --now "$SERVICIO" 2>/dev/null || true
      rm -f "/etc/systemd/system/$SERVICIO.service"; systemctl daemon-reload; systemctl reset-failed "$SERVICIO" 2>/dev/null || true
      echo "Servicio duplicado $SERVICIO apagado y eliminado: el sistema queda solo en pm2."
    fi
    if [ -n "$PM2_NOMBRE" ]; then
      pm2_cmd "$PM2_USUARIO" restart "$PM2_NOMBRE" --update-env
      pm2_cmd "$PM2_USUARIO" save >/dev/null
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
for _ in $(seq 1 20); do   # hasta 20 segundos para que arranque
  [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PUERTO/" || true)" = 200 ] && break; sleep 1
done
for ruta in / /robots.txt /sitemap.xml /login; do
  codigo="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PUERTO$ruta" || true)"
  echo "  $ruta -> $codigo"
done
if [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PUERTO/" || true)" != 200 ]; then
  echo "El sistema no responde. Últimos mensajes:"
  if [ "$GESTOR" = pm2 ] && [ -n "$PM2_NOMBRE" ]; then
    pm2_cmd "$PM2_USUARIO" logs "$PM2_NOMBRE" --lines 40 --nostream
  else journalctl -u "$SERVICIO" -n 40 --no-pager; fi
fi
echo
echo "Listo. Si algo salió mal, el respaldo está en /var/backups/la-fortaleza (ver LEEME.md, 'Volver atrás')."
