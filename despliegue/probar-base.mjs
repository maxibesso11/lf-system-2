// Prueba la conexión a MySQL con la misma configuración que va a usar el sistema (su config.js y su .env).
// Lo usa instalar-servidor.sh antes de reiniciar: si la base no responde, no reinicia.
// Uso: node probar-base.mjs /carpeta/del/sistema      (sale con 0 si conecta, 1 si no)
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const carpeta = path.resolve(process.argv[2] || ".");
const salir = (codigo, mensaje) => { console.log(mensaje); process.exit(codigo); };
setTimeout(() => salir(1, "  La base no respondió en 15 segundos."), 15000).unref();

try {
    const mysql = createRequire(path.join(carpeta, "package.json"))("mysql2");
    const c = await import(pathToFileURL(path.join(carpeta, "config.js")).href);
    const conexion = mysql.createConnection({
        host: c.DB_HOST, user: c.DB_USER, password: c.DB_PASSWORD, port: Number(c.DB_PORT), database: c.DB_NAME,
    });
    conexion.query("SELECT 1", (err) => {
        conexion.destroy();
        if (err) salir(1, `  No conecta a la base "${c.DB_NAME}" como ${c.DB_USER}@${c.DB_HOST}: ${err.code} ${err.sqlMessage || err.message}`);
        salir(0, `  OK: conecta a la base "${c.DB_NAME}" como ${c.DB_USER}@${c.DB_HOST}`);
    });
} catch (err) {
    salir(1, `  No se pudo probar la base: ${err.message}`);
}
