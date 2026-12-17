#!/usr/bin/env bash
# Encuentra el Node que ya usa el servidor, aunque no esté en el PATH de sudo o de una sesión SSH sin terminal
# (pasa cuando se instaló con nvm, fnm, volta o n). No instala nada. Lo usan instalar-servidor.sh y revisar-servidor.sh.
# Deja en NODE la ruta del ejecutable y agrega su carpeta al PATH (así se encuentran también npm y pm2).
# RAIZ solo sirve para probarlo con carpetas simuladas.

buscar_node() {
  local r="${RAIZ:-}" pid exe f v candidatos=() mejor="" mejor_v=""
  # 1. El que está en el PATH
  exe="$(command -v node 2>/dev/null || true)"
  [ -n "$exe" ] && [ -z "$r" ] && { echo "$exe"; return; }
  # 2. El que está usando pm2 o el sistema en el puerto 3000 ahora mismo (el mismo que ya funciona)
  if [ -z "$r" ]; then
    for pid in $(pgrep -f "PM2 v" 2>/dev/null) $(ss -ltnpH "sport = :${PUERTO:-3000}" 2>/dev/null | grep -o 'pid=[0-9]*' | cut -d= -f2); do
      exe="$(readlink -f "/proc/$pid/exe" 2>/dev/null || true)"
      case "$exe" in */node) [ -x "$exe" ] && [ -x "$(dirname "$exe")/npm" ] && { echo "$exe"; return; } ;; esac
    done
  fi
  # 3. Instalaciones conocidas de cualquier usuario: la versión más nueva
  shopt -s nullglob
  candidatos=(
    "$r"/root/.nvm/versions/node/*/bin/node "$r"/home/*/.nvm/versions/node/*/bin/node
    "$r"/usr/local/nvm/versions/node/*/bin/node "$r"/opt/nvm/versions/node/*/bin/node
    "$r"/root/.local/share/fnm/node-versions/*/installation/bin/node
    "$r"/home/*/.local/share/fnm/node-versions/*/installation/bin/node
    "$r"/root/.volta/tools/image/node/*/bin/node "$r"/home/*/.volta/tools/image/node/*/bin/node
    "$r"/usr/local/n/versions/node/*/bin/node "$r"/usr/local/bin/node "$r"/usr/bin/node
    "$r"/opt/node*/bin/node "$r"/usr/local/lib/nodejs/*/bin/node
  )
  shopt -u nullglob
  for f in "${candidatos[@]}"; do
    [ -x "$f" ] || continue
    v="$("$f" -v 2>/dev/null | tr -d 'v')" || continue
    [ -n "$v" ] || continue
    if [ -z "$mejor_v" ] || [ "$(printf '%s\n%s\n' "$mejor_v" "$v" | sort -V | tail -1)" = "$v" ]; then
      mejor="$f"; mejor_v="$v"
    fi
  done
  echo "$mejor"
}

NODE="$(buscar_node)"
if [ -n "$NODE" ]; then
  export PATH="$(dirname "$NODE"):$PATH"
fi
