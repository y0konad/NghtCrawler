# Guía para agentes: NghtCrawler

App de escritorio nativa, escrita en Blood, que reemplaza la terminal de Pi. Es el único proyecto
de este repositorio y está en `blood/`.

La app es solo la interfaz: el motor es el `pi` instalado, con todo Gentle AI, lanzado con
`--mode rpc`. Si algo ya lo hace Pi o Gentle, se le pide a Pi; no se reimplementa.

## Empezar

1. Leer esta guía entera.
2. Leer `odd/tasks/pi-escritorio.md`: qué pidió el usuario, con sus palabras, qué está hecho y qué
   falta. La próxima tarea está al final.
3. Leer `SKILL.md` de Blood, en `~/.blood/toolchains/v0.0.22/share/skill/`. El lenguaje es nuevo:
   no sirve escribirlo de memoria ni por parecido con Rust.
4. Comprobar que todo está sano antes de cambiar algo:

```sh
cd blood
blood check
blood test          # unos 8 segundos; un módulo: blood test sessions.app_tests
```

`blood/README.md` tiene el detalle de cada función y `blood/DISENO.md`, el diseño: colores, medidas y de
dónde sale cada animación. Leer este último antes de tocar algo visual. Las rutas de esta guía son relativas a
`blood/`, salvo `odd/` y los archivos de la raíz.

## Reglas

- No hacer commit, push ni PR sin que el usuario lo pida. Commits convencionales, sin atribución a
  una IA.
- No leer ni mostrar secretos, como `~/.pi/agent/auth.json`, `.env`, `*.key` o `*.pem`.
- No modificar `~/.pi/agent` ni la configuración de Pi. Lo propio de la app va en `pi/` o en
  `~/.local/share/sesiones-pi/`, la carpeta de datos, que conserva el nombre anterior de la app.
- No agregar dependencias. Solo `pkg/ui`, que está en `vendor/` y no se edita.
- No inventar funciones de Blood ni de `pkg/ui`: buscarlas primero (ver "Dónde buscar").
- Interfaz en español rioplatense, sin emojis. Comentarios y documentos en español neutro.
- Las animaciones están siempre activas y duran lo mismo en los dos sentidos: usar siempre `EVEN`, de
  `paint.blood`. Nada aparece, desaparece ni salta de golpe.
- No gastar tokens del usuario en pruebas: para probar el chat se simulan líneas de Pi.
- Decir con claridad qué se comprobó y qué no.

## Cómo funciona

```
clic o tecla ─► Msg ─► handle() cambia State ─► draw() dibuja todo de nuevo
                          │
Pi, zenity, find, --uso ◄─┴─ pump_*() en cada vuelta del ciclo ─► Msg
```

- `State` y `Msg` están en `main.blood`. `draw` nunca cambia el estado.
- `handle` no lanza procesos: deja un pedido en el estado (`usage_ask`, `find_ask`, `browse_ask`,
  `names_ask`, `rename_queue`, `photos_ask`, `paste_ask` o la cola `live.outbox`) y `pump_*` lo ejecuta sin bloquear la ventana.
- Nada lento puede correr en `handle` ni en `draw`: congela la ventana.

| Archivo | Responsabilidad |
|---|---|
| `main.blood` | Estado, mensajes, `handle`, `draw` y ciclo de la ventana |
| `home.blood`, `thread.blood`, `composer.blood`, `sidebar.blood`, `settings.blood` | Pantallas: inicio, conversación, campo y paneles, barra lateral, ajustes |
| `paint.blood` | Colores por tema, iconos y botones compartidos |
| `chat.blood` | Chat en vivo y protocolo RPC de Pi, sin procesos |
| `engine.blood` | Lanza, escribe, lee y cierra procesos; argumentos de Pi en `pi_args` |
| `parse.blood`, `model.blood` | Lectura de las sesiones guardadas; tipos y funciones puras |
| `usage.blood` | Conteo de tokens; corre en otro proceso (`sessions --uso`) |
| `names.blood`, `pi/nombre.mjs` | Nombre de las sesiones: edición y guardado en una sesión sin chat abierto |
| `photos.blood` | Miniaturas de las imágenes y portapapeles |
| `files.blood`, `prefs.blood`, `backdrop.blood` | Adjuntos y carpetas; ajustes y modo de cada sesión; fondo difuminado |
| `escritorio/`, `recursos/` | Instalador del menú de aplicaciones y lanzador; logo y foto |
| `pi/perfil.json`, `pi/perfil.ts` | Modelo, límite de contexto y herramientas que la app desactiva; extensión que los aplica |

## Cambios frecuentes

| Para | Tocar |
|---|---|
| Agregar una acción | Variante en `Msg`, su rama en `handle` y `v.on_click(.Accion)` en la pantalla |
| Agregar un ajuste | `settings_of` (fila) y `setting_control` (control); si se guarda, también `prefs.blood` |
| Agregar una sección de ajustes | `sections` y `settings_of`, en `settings.blood` |
| Agregar algo que se abre y se cierra | Los cinco pasos de `DISENO.md` |
| Agregar un modo de permisos | `modes` y `mode_ink`, en `composer.blood`; si no es de Gentle, `mode_step` en `chat.blood` |
| Cambiar colores | `palette` y `accent_inks`, en `paint.blood`; probar oscuro, negro y claro |
| Cambiar el modelo, las herramientas o cuándo se compacta | `pi/perfil.json`, sin recompilar |
| Entender un mensaje nuevo de Pi | `feed`, en `chat.blood` |

## Trampas conocidas

- La raíz es `v.stack`. Dentro de un `v.col`, un panel con `overlay: true` le quita lugar al resto.
- Un hijo con `max_w` no se centra solo dentro de un `v.stack`: envolverlo en un `v.col` con
  `align: .Center`.
- Un diálogo con `describe_dialog` necesita su propio `v.key(.Escape, ...)`.
- Los tokens de `ui.motion` salen más rápido de lo que entran: usar `EVEN`.
- El `gap` de una columna aparece y desaparece de golpe con el hijo. Si el hijo se abre de a poco, la
  separación va adentro de su altura (`DOCK_GAP`).
- Dentro de un `v.stack` de alto fijo el contenido se achica; para medir su alto real (`measure`), usar
  `v.col`.
- Las entradas de la conversación se numeran de corrido, también lo que está llegando. Si una cambia de
  número, vuelve a aparecer de a poco y parpadea.
- `/ctf off` y `/box off` restauran los permisos anteriores y pisan un cambio pedido a la vez: los modos
  se cambian de a un comando (`mode_step`).
- `v.image` no suaviza al achicar mucho: por eso cada imagen se carga en dos tamaños.
- Una tecla declarada con `v.key` en la raíz le gana al campo: `Ctrl+V` llega como `.Paste` y el texto se
  pega desde `pump_paste`.
- Las transparencias se mezclan en luz lineal: sobre fondo oscuro se ven mucho más claras. Usar
  `tint`, en `settings.blood`.
- En Linux la ventana visible no deja leer sus píxeles; una superficie `Headless`, sí.
- Las conversaciones pueden pesar decenas de MB. Al crecer se lee solo lo nuevo (`load_more`).
- `compact` por RPC y `ctx.compact()` cortan la respuesta en curso. Para adelantar la compactación
  automática, `pi/perfil.ts` achica la ventana del modelo en el proceso de la app.
- Gentle no guarda el modo de permisos en la sesión: lo recuerda la app y lo pide al reabrirla.
- Al listar se lee solo el comienzo de cada sesión: lo que Pi agrega al final, como el nombre, hay que
  buscarlo aparte (`find_names_args`).
- Un campo de texto que desaparece deja el foco en su identificador: al cerrarlo, pasar el foco a otro
  o la próxima vez no lo recibe.
- Mover un campo de una estructura invalida el resto: usar `.clone()`.

## Probar

Cada cambio de comportamiento lleva su test, escrito antes que el código cuando se pueda. En
`app_tests.blood` ya existen estas ayudas:

| Ayuda | Uso |
|---|---|
| `act`, `press`, `click`, `write` | Enviar un mensaje, un evento, un clic o texto |
| `engine` | Simular una línea que llega de Pi |
| `pass`, `settle` | Avanzar el tiempo de las animaciones |
| `screen`, `sidebar`, `settings` | Identificadores de las partes de la pantalla |
| `scene_has_text`, `height_of`, `width_of` | Comprobar lo que se ve |

`w.prefer(.Instant)` saltea las animaciones; `.Full` las prueba.

Los tests no ven colores ni proporciones. Un cambio visual se revisa además en la ventana real,
capturando solo la de la app:

```sh
blood build sessions.main -o ./build/sessions
./build/sessions
```

Para abrirla como la abre el usuario: `gio launch ~/.local/share/applications/nghtcrawler.desktop`. El
lanzador apunta a `build/sessions`: compilar ahí actualiza la app instalada.

Antes de reiniciar la app, comprobar que no tenga un chat abierto: cerrarla cierra Pi.

## Dónde buscar

- Blood, en `~/.blood/toolchains/v0.0.22/share/skill/`: `std.sig` tiene todas las funciones;
  `references/` y `examples/`, explicaciones y código.
- Funciones de la interfaz: `vendor/ui_pkg/view.blood`, y ejemplos en `vendor/ui_pkg/kit/`.
- Lo que ya usa el proyecto: es la mejor referencia de estilo.

## Antes de terminar

- [ ] `blood check` y `blood test` sin errores.
- [ ] Un cambio visual se revisó en la app real, en tema oscuro y claro.
- [ ] `blood/README.md` está al día si cambió algo que el usuario ve, y `blood/DISENO.md` si cambió un
      color, una medida o una animación.
- [ ] `odd/tasks/pi-escritorio.md` está al día: pedido textual en `Log`, requisito en `Specs`, tarea
      en `Tasks`.
- [ ] Esta guía está al día si cambió la estructura o apareció una trampa nueva.
