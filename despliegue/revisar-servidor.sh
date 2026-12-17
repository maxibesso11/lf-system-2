#!/usr/bin/env bash
# Revisa el servidor ANTES de desplegar. No cambia nada: solo muestra información.
# Uso:  sudo bash despliegue/revisar-servidor.sh  [dominio]     (por defecto lafortaleza.site)
DOMINIO="${1:-lafortaleza.site}"
PUERTO=3000

echo "== Sistema operativo";  (lsb_release -ds 2>/dev/null || head -2 /etc/os-release)
echo; echo "== Node.js (hace falta 20.12 o más nuevo)"; (node -v 2>/dev/null || echo "Node no está en el PATH"); command -v node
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
systemctl list-unit-files --no-pager 2>/dev/null | grep -i "la-fortaleza" || true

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
