# Manda el sistema + landing desde esta PC al servidor y lo instala o actualiza (usa ssh y scp, que vienen con Windows).
# Solo despliega el sistema La Fortaleza: no toca el chatbot. Nunca manda el .env ni key.ssh de esta PC.
#
# Uso, en PowerShell desde la carpeta del proyecto (si Windows no deja correr scripts, anteponé:
#   powershell -ExecutionPolicy Bypass -File .\despliegue\desplegar.ps1 ...):
#   .\despliegue\desplegar.ps1 -Servidor usuario@ip-del-servidor -Revisar        # solo mira el servidor, no cambia nada
#   .\despliegue\desplegar.ps1 -Servidor usuario@ip-del-servidor -Dominio lafortaleza.site   # primera vez
#   .\despliegue\desplegar.ps1 -Servidor usuario@ip-del-servidor                  # actualizaciones
# Opcionales: -Carpeta /ruta/donde/corre/hoy  -Puerto 22  -Llave C:\ruta\a\la\llave
param(
  [Parameter(Mandatory = $true)][string]$Servidor,
  [string]$Dominio = "",
  [string]$Carpeta = "",
  [switch]$Revisar,
  [switch]$Claves,   # carga en el .env del servidor las claves DB_* y EMAIL_* del .env de esta PC (no se muestran)
  [int]$Puerto = 22,
  [string]$Llave = ""
)
$ErrorActionPreference = "Stop"
$raiz = Split-Path $PSScriptRoot -Parent
$paquete = Join-Path $env:TEMP "la-fortaleza.tgz"
$opcionesScp = @("-P", "$Puerto")
$opcionesSsh = @("-p", "$Puerto")
if ($Llave) { $opcionesScp += @("-i", $Llave); $opcionesSsh += @("-i", $Llave) }

Write-Host "1/3 Armando el paquete (sin node_modules, .env, key.ssh ni .git)..."
tar -czf $paquete --exclude=./node_modules --exclude=./.env --exclude=./key.ssh --exclude=./.git --exclude=*.tgz -C $raiz .
if ($LASTEXITCODE -ne 0) { throw "No se pudo armar el paquete" }

$archivos = @($paquete)
$argumentos = ""
$archivoClaves = Join-Path $env:TEMP "la-fortaleza-claves.env"
if ($Claves -and -not $Revisar) {
  # Solo las claves de la base y del correo del .env de esta PC. Viajan por SSH a la carpeta personal
  # del usuario en el servidor; el instalador las pasa al .env y borra el archivo.
  $envLocal = Join-Path $raiz ".env"
  if (-not (Test-Path $envLocal)) { throw "No hay .env en esta PC" }
  $lineas = [IO.File]::ReadAllLines($envLocal) | Where-Object { $_ -match "^(DB_HOST|DB_USER|DB_PASSWORD|DB_NAME|DB_PORT|EMAIL_USER|EMAIL_PASS)=" }
  [IO.File]::WriteAllText($archivoClaves, (($lineas -join "`n") + "`n"), (New-Object Text.UTF8Encoding $false))
  $archivos += $archivoClaves
  $argumentos += ' --claves "$HOME/la-fortaleza-claves.env"'
}

Write-Host "2/3 Copiando al servidor..."
try { scp @opcionesScp @archivos "${Servidor}:" }
finally { Remove-Item $archivoClaves -ErrorAction SilentlyContinue }
if ($LASTEXITCODE -ne 0) { throw "No se pudo copiar al servidor (revisá usuario, IP y acceso SSH)" }

if ($Carpeta) { $argumentos += " --carpeta '$Carpeta'" }
if ($Dominio) { $argumentos += " --dominio '$Dominio'" }
$script = if ($Revisar) { "revisar-servidor.sh $Dominio" } else { "instalar-servidor.sh$argumentos" }

Write-Host "3/3 Ejecutando en el servidor (puede pedir la contraseña de sudo)..."
$remoto = "chmod 600 ~/la-fortaleza-claves.env 2>/dev/null; rm -rf /tmp/la-fortaleza && mkdir -p /tmp/la-fortaleza && tar -xzf ~/la-fortaleza.tgz -C /tmp/la-fortaleza && find /tmp/la-fortaleza/despliegue -type f -exec sed -i 's/\r$//' {} + && sudo bash /tmp/la-fortaleza/despliegue/$script; r=`$?; rm -rf /tmp/la-fortaleza ~/la-fortaleza.tgz ~/la-fortaleza-claves.env; exit `$r"
ssh -t @opcionesSsh $Servidor $remoto
if ($LASTEXITCODE -ne 0) { throw "El servidor devolvió un error (mirá los mensajes de arriba)" }
Remove-Item $paquete -ErrorAction SilentlyContinue
Write-Host "Listo."
