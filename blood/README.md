# Sesiones Pi

Aplicación de escritorio nativa escrita en Blood con `pkg/ui` para chatear con
Pi y recorrer todas sus sesiones en una sola ventana. Pi sigue siendo el motor:
la app lanza el `pi` instalado con `--mode rpc`, así que usa la configuración,
las extensiones y el razonamiento de Gentle AI que ya tiene el usuario.

## Chat con Pi

- Desde el inicio, escribir y `Enter` empieza un chat nuevo en `$HOME`. El `+` de
  un workspace lo empieza en esa carpeta; la línea debajo del campo lo indica.
- Desde una conversación guardada, escribir la continúa en su misma sesión y
  carpeta. Conviene no tenerla abierta a la vez en otra terminal: los dos
  procesos escribirían en el mismo archivo.
- La respuesta se ve mientras llega. El botón violeta la detiene si el campo
  está vacío; con texto, lo envía y Pi lo toma en medio de la tarea.
- Permisos y preguntas de Pi aparecen en una tarjeta sobre el campo.
- Hay un solo Pi a la vez. Se pueden mirar otras conversaciones mientras
  responde; el chat en curso queda a la vista en su workspace con un punto de
  color. Cerrar la ventana cierra Pi.
- Si Pi no llega a arrancar, el texto vuelve al campo.
- Límites actuales: el campo es de una línea y el Markdown se muestra sin formato.

## Modelo y razonamiento

La app inicia Pi con DeepSeek V4.1 Flash, el `modelo` de `pi/perfil.json`, y
razonamiento alto. Sin esa clave, Pi usa su modelo por defecto.

DeepSeek tiene tres niveles: bajo, alto y máximo. `medium` no existe como nivel propio:
el servicio lo trata como alto, al mismo precio. El nivel se elige en los ajustes; vale
para el chat abierto y los siguientes, y no modifica la configuración de Pi.

## Contexto y memoria

Arriba a la derecha del chat se ve cuánto contexto lleva la conversación y con cuánto se
compacta: `contexto 120,0k de 250,0k`. Al llegar al límite, Pi resume lo anterior y sigue con la
tarea sin cortarla. El dato desaparece hasta la siguiente respuesta, que trae el valor nuevo.

El límite es `limite_contexto`, en `pi/perfil.json`. Con 250.000, el historial del usuario habría
gastado un 8 % menos que con el límite de Pi (400.000), sin contar las respuestas. Más bajo compacta
más seguido y pierde más detalle; más alto relee más en cada paso. Una conversación vieja que ya lo
supera se compacta al continuarla.

Engram no necesita nada de la app: su extensión guarda cada resumen de compactación y le devuelve
a Pi la memoria reciente del proyecto con el mensaje siguiente.

## Ajustes

La tuerca junto al perfil abre una ventana modal de vidrio sobre el fondo difuminado. Se
cierra con la cruz, `Esc` o un clic afuera. El buscador junta lo que coincide de todas
las secciones:

- Pi: modelo, nivel de razonamiento y si se muestra desplegado.
- Permisos: los mismos modos que el botón del campo.
- Apariencia: tema (oscuro, negro o claro) y color.
- Perfil, Uso y Atajos: solo informan.

El razonamiento y la apariencia se guardan en `~/.local/share/sesiones-pi/ajustes.json`. Si el archivo falta o está
dañado, se usan los valores de fábrica.

## Modos de permisos

El botón con el nombre del modo, en el campo, elige el modo de permisos de Gentle. La app lo pide con
el comando oficial `/gentle:mode` y muestra el que Gentle confirma.

| Modo | Qué hace |
|---|---|
| Normal | Pregunta antes de las acciones sensibles |
| Yolo | No pregunta por el trabajo habitual; las acciones destructivas sí |
| Super Yolo | No pregunta nada; las rutas privadas siguen bloqueadas |

El cambio vale para el chat en curso y los que se empiecen después, hasta cerrar
la app. No modifica el valor por defecto de Pi, que se lee de
`~/.pi/gentle-ai/permission-mode.json`. Si Gentle no confirma el modo pedido al
empezar un chat, el mensaje no se envía.

Gentle tiene también el modo `auto`, que la app no ofrece. Los modos que se ofrecen están en `modes()`, en `composer.blood`.

## Workspaces

La lista empieza vacía. El `+` del título "Workspaces" busca entre las carpetas de `$HOME`, hasta
cuatro niveles, sin las ocultas; también acepta una ruta completa. Un clic fuera del
panel lo cierra. Sin workspace elegido, el chat trabaja en `$HOME`, como al abrir Pi
en la terminal, y se agrega a la lista con el nombre del usuario.

La lista se guarda en `~/.local/share/sesiones-pi/workspaces.jsonl`. La primera línea
(`since`) es el momento en que se abrió la app por primera vez: las sesiones
anteriores no se muestran, pero siguen en `~/.pi/agent` y en `/resume` de Pi. Para
verlas en la app, poner ahí una fecha anterior con el mismo formato y reiniciarla.

## Adjuntar archivos

El `+` del campo abre el selector de archivos del escritorio en la carpeta del chat.
Se pueden elegir varios archivos, de cualquier tipo. Necesita `zenity`. Pi recibe la
ruta de cada archivo; las imágenes de hasta 5 MB viajan además dentro del mensaje. Que el
modelo las interprete bien depende del modelo.

## Uso de tokens

La tarjeta del inicio suma los tokens de todas las sesiones, subagentes incluidos,
por día local. El total de cada respuesta es el que informa el proveedor e incluye
el contexto leído de caché. Cuenta todo el historial, también el anterior a los
workspaces.

Como el gráfico de contribuciones de GitHub, muestra un cuadrado por día y un resumen
del período: total, días activos y racha más larga. El color va de casi blanco, en el
día de menor uso, al color elegido en los ajustes, en el de mayor; los dos valores están en la
leyenda. Los días sin uso quedan en gris. Se puede ver por año o por mes.

Se actualiza sola. Cuenta un proceso auxiliar (`sessions --uso HOME`) que cada 5 segundos lee solo lo
agregado a los archivos. No guarda nada en disco.

## Elegir qué herramientas usa la app

`pi/perfil.json` es el único lugar donde se decide:

- `modelo`: proveedor y modelo con los que arranca cada chat.
- `limite_contexto`: tokens con los que se compacta la conversación. Sin esa clave, vale el límite de Pi.
- `herramientas_desactivadas`: nombres que se le pasan a Pi con
  `--exclude-tools`. Borrar una línea la vuelve a habilitar.
- `skills_desactivadas`: skills que `pi/perfil.ts` saca del prompt.

Los cambios se aplican al abrir el próximo chat, sin recompilar. El perfil es
solo de la app: `~/.pi/agent` no se modifica y el Pi de la terminal conserva
todo. Si el archivo falta o no es JSON válido, la app no inicia Pi y lo avisa.
El binario busca la carpeta `pi/` junto a `build/`; si se mueve, hay que
mover las dos.

## Qué muestra

- **Barra lateral (280 pt)**: se pliega a una columna de 56 pt con inicio, `+`, la
  inicial de cada workspace, la tuerca y la foto. Tocar una inicial la despliega en ese
  workspace. Desplegada tiene:
  - "Inicio".
  - El borde de color marca el workspace elegido con su `+`. Una carpeta recién agregada
    recibe el próximo chat, pero no se marca.
  - "Workspaces": una tarjeta por carpeta agregada. El `+` del título agrega otra;
    el `+` de la tarjeta empieza un chat ahí; el reloj, o un clic en la tarjeta,
    despliega sus conversaciones (ocho, y el resto con "Ver más"). "Quitar de la
    lista" no borra la carpeta ni sus sesiones. No se listan las sesiones de
    subagentes ni las carpetas que ya no existen.
  - Pie con la foto, el nombre del usuario y la tuerca de ajustes. La foto es `recursos/perfil.rgba`:
    64x64 píxeles RGBA sin cabecera. Para cambiarla, con ImageMagick:
    `magick foto.jpg -resize 64x64! -depth 8 rgba:recursos/perfil.rgba`. Si falta,
    se ve la inicial.
- **Inicio**: una pregunta que cambia con cada chat nuevo, el campo para escribirle a Pi,
  el uso de tokens y, debajo, la carpeta de trabajo y los
  totales de la barra lateral (`3 sesiones · 2 workspaces`).
- **Vista de conversación**:
  - Título y `proyecto · fecha · modelo` arriba; `← Inicio` para volver.
  - Metadatos que registró Pi: versión del formato, si es una bifurcación, nivel
    de razonamiento, contexto de la última respuesta, tokens de salida, costo y
    compactaciones. Lo que la sesión no registró se omite.
  - Línea de plan (`Plan 5/6 · tarea en curso`) si la sesión guardó una lista de
    tareas de `gentle-todo-state`.
  - Hilo desplazable, con la posición de scroll separada por archivo:
    - `VOS`, con la cantidad de imágenes adjuntas si las hay.
    - `ASISTENTE`.
    - `HERRAMIENTA · nombre · argumentos`, recortados a 120 caracteres.
    - `RESULTADO`, o `ERROR · herramienta` si falló; hasta 600 caracteres.
    - `COMANDO`: comandos de shell que ejecutó el usuario.
    - `COMPACTACIÓN` y `RESUMEN DE RAMA`, con su resumen.
    - `NOTA · tipo`: mensajes visibles de extensiones.
    - Eventos en una línea: cambio de modelo o de nivel, respuesta interrumpida,
      error del modelo, marcadores y ediciones de contexto.
    - `Razonamiento`: plegado; un clic abre ese bloque, y `t` o el botón de la
      estrella los abren todos. Los bloques cifrados por el proveedor se indican
      como tales.
  - Los mensajes `system`, los de extensiones con `display: false`, el estado
    interno (`custom`) y las líneas desconocidas o rotas se ignoran.
- El hilo se muestra en el orden del archivo. Si hubo ramas (`/tree`), aparecen
  todas, no solo la activa.
- Los mensajes conservan sus saltos de línea y se recortan a 16000 caracteres. Se
  conservan como máximo las últimas 800 entradas de cada sesión.
- La app nunca escribe en los transcripts: eso lo hace Pi al chatear. Solo guarda su
  lista de workspaces y sus ajustes.

## Origen de los datos

Se leen dos raíces bajo el `HOME` del proceso:

- `$HOME/.pi/agent/sessions/<proyecto>/<timestamp>_<uuid>.jsonl`
- `$HOME/.pi/agent/gentle-agents/sessions/<timestamp>_<uuid>.jsonl`

Para armar la lista no se lee cada archivo completo: se abre con
`std.io.FdLineReader` y se recorre solo hasta encontrar la primera línea
`"type":"session"` (para `id` y `cwd`), el primer `"type":"model_change"`
(para `modelId`) y el primer mensaje `"role":"user"` con una parte
`"type":"text"` (que pasa a ser el título, recortado a 90 caracteres). Ahí
se corta la lectura de ese archivo, salvo hasta 16 líneas más para encontrar el
nombre (`session_info`), que reemplaza al título. Si el nombre está más lejos,
se aplica al abrir la sesión. Las cabeceras ya leídas quedan cacheadas
por ruta, así que un refresco solo abre archivos nuevos o desconocidos.
El hilo de una sesión se lee completo recién al abrirla y se
cachea por ruta con su tamaño y `mtime`, de modo que un refresco solo lo
relee si el archivo cambió.

## Atajos

| Tecla | Acción |
|---|---|
| `Enter` | Enviar; en el buscador de carpetas, elegir la primera |
| `Backspace` | Volver de la conversación al inicio |
| `r` | Actualizar en el momento, releyendo entera la conversación abierta |
| `t` | Desplegar o plegar todo el razonamiento |
| `Esc` | Cerrar el panel abierto; si no hay, soltar el campo; después, detener a Pi, volver al inicio o salir |

La lista, la conversación abierta y el uso de tokens se actualizan solos cada 5 segundos
y apenas Pi termina de responder; no hay botones para eso. De una conversación que creció
se lee solo lo nuevo, así que no traba la ventana aunque el archivo sea enorme. Mientras un campo tiene foco, `t`,
`r` y `Backspace` escriben en el campo en vez de disparar atajos.

## Compilar

Requisitos en Linux: Blood 0.0.22, Clang, driver Vulkan y `libwgpu_native.so`
disponible en `/usr/local/lib` (o el prefijo que indique `rpath`), más las
bibliotecas de desarrollo de Wayland, XCB, xkbcommon, FreeType, HarfBuzz,
Fontconfig y D-Bus. Para adjuntar archivos, `zenity`.

```sh
cd blood
blood check
blood test
blood build sessions.main -o ./build/sessions
```

El paquete `ui` está vendorizado en `vendor/ui_pkg` (junto con sus
dependencias) con las cabeceras `webgpu` en
`vendor/ui_pkg/linux/third_party/webgpu` y la lista de bibliotecas Linux
declarada directo en `vendor/ui_pkg/package.blood`. Por eso no hace falta
`BLOOD_CC` para compilar en esta máquina.

Mientras se desarrolla conviene el modo rápido, que optimiza menos y enlaza con `lld`
si está instalado:

```sh
BLOOD_CC="$PWD/wgpu-cc" blood build sessions.main --dev -o ./build/sessions
```

Tiempos medidos tras cambiar una línea: 2,6 s la compilación normal, 2,1 s con `lld` y
1,7 s con `lld` y `--dev`. Desde cero, 8 s. Para el uso diario conviene la normal (sin
`--dev`): el primer conteo de tokens tarda 0,3 s en lugar de 1,9 s.

## Ejecutar

```sh
./build/sessions
```

En segundo plano, dejando log:

```sh
setsid ./build/sessions >/tmp/pi-sessions-app.log 2>&1 &
```

## Estructura

- `../AGENTS.md`: guía para que una IA trabaje en el repositorio; `../CLAUDE.md` la importa.
- `package.blood` / `workspace.blood`: manifiesto del paquete y miembros
  vendorizados.
- `main.blood`: estado de la app, manejo de mensajes y ciclo de la ventana.
- `home.blood`, `thread.blood`, `composer.blood`, `sidebar.blood`: pantallas.
- `settings.blood`: tuerca y ventana de ajustes; `prefs.blood`: su lectura y guardado.
- `backdrop.blood`: difuminado de lo que queda detrás de los ajustes.
- `paint.blood`: paleta por tema y color, iconos y botones compartidos.
- `usage.blood`: conteo de tokens por día y calendario.
- `files.blood`: selector de archivos, búsqueda de carpetas y armado de adjuntos.
- `chat.blood`: estado del chat en vivo y protocolo RPC de Pi, sin procesos.
- `engine.blood`: lanza Pi con el perfil, le escribe y lo lee sin bloquear, y lo
  cierra.
- `recursos/`: foto del usuario.
- `pi/`: perfil de la app (`perfil.json`) y la extensión que lo aplica.
- `model.blood`: tipos (`SessionInfo`, `Entry`, `Project`) y helpers puros
  (recorte, una línea, plegado de mayúsculas, fecha, rutas, proyectos y
  workspaces).
- `parse.blood`: lectura de cabeceras con `FdLineReader`, escaneo de ambas
  raíces con caché, parseo defensivo con `std.json.Cursor` y carga de hilos.
- `*_tests.blood`: pruebas de helpers puros, parseo, lectura de archivos
  temporales, estado y comportamiento de la UI en modo headless.
- `vendor/`: `pkg/ui` y dependencias necesarias para compilar localmente.
