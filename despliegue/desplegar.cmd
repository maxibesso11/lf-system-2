@echo off
rem Lanza desplegar.ps1 sin cambiar la politica de scripts de Windows (solo para esta ejecucion).
rem Uso: .\despliegue\desplegar.cmd -Servidor root@77.37.69.18 -Claves
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desplegar.ps1" %*
exit /b %ERRORLEVEL%
