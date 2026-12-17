#!/usr/bin/env bash
# Revisa el servidor ANTES de desplegar. No cambia nada: solo muestra información.
# Uso:  sudo bash despliegue/revisar-servidor.sh  [dominio]     (por defecto lafortaleza.site)
DOMINIO="${1:-lafortaleza.site}"
PUERTO=3000

echo "== Sistema operativo";  (lsb_release -ds 2>/dev/null || head -2 /etc/os-release)
echo; echo "== Node.js (hace falta 20.12 o más nuevo)"
source "$(dirname "$0")/buscar-node.sh"
if [ -n "$NODE" ]; then echo "$("$NODE" -v) en $NODE"; echo "pm2: $(command -v pm2 || echo no encontrado)"; else echo "No encontré Node"; fi
echo; echo "== Memoria y disco"; free -h | head -2; df -h / | tail -1

echo; echo "== ¿Cómo corre hoy el sistema? (puerto $PUERTO)"
PID=$(ss -ltnpH "sport = :$PUERTO" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
if [ -z "$PID" ]; then
  echo "Nadie escucha en el puerto $PUERTO (o falta sudo para verlo)."
else
  echo "Proceso: $PID  ($(ps -o user=,args= -p "$PID"))"
  echo "Carpeta: $(readlink -f /proc/"$PID"/cwd)"
  echo "Unidad:  $(ps -o unit= -p "$PID")"
  PADRE=$(ps -o ppid= -p "$PID" | tr -d ' ')
  ps -o args= -p "$PADRE" | grep -q "PM2" && echo "Lo maneja pm2 (usuario $(ps -o user= -p "$PID"))"
  [ -f "$(readlink -f /proc/"$PID"/cwd)/.env" ] && echo ".env: sí" || echo ".env: NO (la configuración estaba escrita en config.js)"
fi
if systemctl list-unit-files --no-pager 2>/dev/null | grep -qi "^la-fortaleza"; then
  echo "Servicio la-fortaleza: $(systemctl is-active la-fortaleza 2>/dev/null) / $(systemctl is-enabled la-fortaleza 2>/dev/null)"
  journalctl -u la-fortaleza -n 15 --no-pager 2>/dev/null | sed 's/^/   /'
fi

echo; echo "== pm2"
# Todas las apps de pm2 de cada usuario: estado, carpeta, Node que usan y últimos errores
VISTOS=0
for u in $(getent passwd | awk -F: '$6 != "" {print $1":"$6}'); do
  usuario="${u%%:*}"; casa="${u#*:}"
  [ -d "$casa/.pm2" ] || continue
  VISTOS=1
  echo "-- pm2 del usuario $usuario"
  if [ -z "$NODE" ] || ! command -v pm2 >/dev/null; then echo "   pm2 no encontrado en el PATH"; continue; fi
  sudo -u "$usuario" env PATH="$PATH" HOME="$casa" pm2 jlist 2>/dev/null | "$NODE" -e '
    const fs = require("fs");
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      let l = []; try { l = JSON.parse(s.slice(s.indexOf("["))); } catch { console.log("   no pude leer la lista de pm2"); return; }
      if (!l.length) console.log("   (sin apps)");
      for (const a of l) {
        const e = a.pm2_env || {};
        console.log(`   [${a.name}] estado: ${e.status}  reinicios: ${e.restart_time}  modo: ${e.exec_mode}`);
        console.log(`      carpeta: ${e.pm_cwd}  script: ${e.pm_exec_path}`);
        console.log(`      Node: ${e.exec_interpreter || "node"} ${e.node_version || ""}`);
        try {
          const env = fs.readFileSync(require("path").join(e.pm_cwd, ".env"), "utf8").split(/\r?\n/)
            .filter((x) => /^[A-Z_]+=/.test(x)).map((x) => x.split("=")[0] + (x.split("=").slice(1).join("=").trim() ? "" : "(vacía)"));
          console.log(`      .env: ${env.join(" ")}`);
        } catch { console.log("      .env: no hay"); }
        for (const [titulo, f] of [["errores", e.pm_err_log_path], ["salida", e.pm_out_log_path]]) {
          try {
            const t = fs.readFileSync(f, "utf8").trimEnd().split("\n").slice(titulo === "errores" ? -25 : -8);
            console.log(`      últimas líneas de ${titulo}:`); for (const x of t) console.log("        " + x);
          } catch {}
        }
      }
    });'
done
[ "$VISTOS" = 1 ] || echo "No hay pm2 configurado para ningún usuario."

echo; echo "== nginx"
systemctl is-active nginx 2>/dev/null || echo "nginx no está activo"
for d in /etc/nginx/sites-enabled /etc/nginx/conf.d; do
  [ -d "$d" ] && grep -H "server_name\|proxy_pass" "$d"/* 2>/dev/null
done

echo; echo "== Certificados (certbot)"
(certbot certificates 2>/dev/null | grep -E "Certificate Name|Domains|Expiry") || echo "certbot no instalado o sin certificados"

echo; echo "== DNS de $DOMINIO"
echo "Resuelve a: $(getent hosts "$DOMINIO" | awk '{print $1}' | tr '\n' ' ')"
echo "www:        $(getent hosts "www.$DOMINIO" | awk '{print $1}' | tr '\n' ' ')"
echo "IPs de este servidor: $(hostname -I)"

echo; echo "== MySQL"; (systemctl is-active mysql 2>/dev/null || systemctl is-active mariadb 2>/dev/null || echo "no detectado como servicio")

echo; echo "== Salida de correo (formulario de contacto -> smtp.gmail.com:465)"
if timeout 6 bash -c '</dev/tcp/smtp.gmail.com/465' 2>/dev/null; then echo "OK: el servidor puede enviar correos por Gmail"
else echo "BLOQUEADO: el proveedor del VPS no deja salir el puerto 465 (pedí que lo habiliten)"; fi
