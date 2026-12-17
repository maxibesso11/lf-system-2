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

Write-Host "2/3 Copiando al servidor..."
scp @opcionesScp $paquete "${Servidor}:/tmp/la-fortaleza.tgz"
if ($LASTEXITCODE -ne 0) { throw "No se pudo copiar al servidor (revisá usuario, IP y acceso SSH)" }

$argumentos = ""
if ($Carpeta) { $argumentos += " --carpeta '$Carpeta'" }
if ($Dominio) { $argumentos += " --dominio '$Dominio'" }
$script = if ($Revisar) { "revisar-servidor.sh $Dominio" } else { "instalar-servidor.sh$argumentos" }

Write-Host "3/3 Ejecutando en el servidor (puede pedir la contraseña de sudo)..."
$remoto = "rm -rf /tmp/la-fortaleza && mkdir -p /tmp/la-fortaleza && tar -xzf /tmp/la-fortaleza.tgz -C /tmp/la-fortaleza && find /tmp/la-fortaleza/despliegue -type f -exec sed -i 's/\r$//' {} + && sudo bash /tmp/la-fortaleza/despliegue/$script; r=`$?; rm -rf /tmp/la-fortaleza /tmp/la-fortaleza.tgz; exit `$r"
ssh -t @opcionesSsh $Servidor $remoto
if ($LASTEXITCODE -ne 0) { throw "El servidor devolvió un error (mirá los mensajes de arriba)" }
Remove-Item $paquete -ErrorAction SilentlyContinue
Write-Host "Listo."
