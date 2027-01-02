// Cambia el nombre de una sesión guardada: node nombre.mjs SESION NOMBRE
// Usa el gestor de sesiones de Pi, que agrega una línea `session_info` al final del archivo y no
// modifica ninguna otra. Con el chat abierto no se usa: ahí lo hace Pi, por RPC.
import { accessSync, realpathSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

function piRoot() {
	for (const dir of (process.env.PATH ?? "").split(delimiter)) {
		try {
			let at = dirname(realpathSync(join(dir, "pi")));
			while (at !== dirname(at)) {
				try {
					accessSync(join(at, "dist", "core", "session-manager.js"));
					return at;
				} catch {
					at = dirname(at);
				}
			}
		} catch {
			// `pi` no está en esta carpeta del PATH.
		}
	}
	throw new Error("no se encontró Pi");
}

const [session, name] = process.argv.slice(2);
if (!session || !name?.trim()) throw new Error("faltan la sesión o el nombre");
accessSync(session);
const { SessionManager } = await import(pathToFileURL(join(piRoot(), "dist", "core", "session-manager.js")).href);
SessionManager.open(session).appendSessionInfo(name);
console.log("listo");
