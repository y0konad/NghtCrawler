import { readFileSync } from "node:fs";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

// Perfil de Pi exclusivo de la app: saca del prompt las skills listadas en perfil.json y
// compacta la conversación al llegar a limite_contexto.
// Las herramientas las desactiva la app con --exclude-tools, leyendo el mismo archivo.
// No modifica ~/.pi/agent: el Pi de la terminal sigue igual.

function disabledSkills(raw: Record<string, unknown>): Set<string> {
	const names = raw.skills_desactivadas;
	return new Set(Array.isArray(names) ? names.filter((name) => typeof name === "string") : []);
}

// Pi compacta cuando el contexto supera "ventana del modelo - reserva". Achicar la ventana en
// este proceso adelanta esa compactación sin cortar la respuesta en curso, cosa que sí hace
// ctx.compact(). Si Pi cambia y esto deja de tener efecto, vuelve a valer su límite normal.
function limitContext(pi: ExtensionAPI, limit: number) {
	const apply = (ctx: ExtensionContext) => {
		const model = ctx.model;
		if (!model) return;
		const reserve = pi.getSettings?.()?.compaction?.reserveTokens ?? 16384;
		if (model.contextWindow > limit + reserve) model.contextWindow = limit + reserve;
	};
	pi.on("session_start", (_event, ctx) => apply(ctx));
	pi.on("model_select", (_event, ctx) => apply(ctx));
	pi.on("before_agent_start", (_event, ctx) => apply(ctx));
	pi.on("turn_end", (_event, ctx) => apply(ctx));
}

export default function (pi: ExtensionAPI) {
	const raw = JSON.parse(readFileSync(new URL("./perfil.json", import.meta.url), "utf8"));
	const limit = raw.limite_contexto;
	if (Number.isSafeInteger(limit) && limit > 0) limitContext(pi, limit);
	const off = disabledSkills(raw);
	pi.on("before_agent_start", (event) => {
		const skills = event.systemPromptOptions.skills;
		if (!Array.isArray(skills)) return;
		for (let i = skills.length - 1; i >= 0; i--) {
			if (off.has(skills[i].name)) skills.splice(i, 1);
		}
	});
}
