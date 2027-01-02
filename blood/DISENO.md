# Diseño de NghtCrawler

Una ventana oscura, tranquila y sin adornos, con el campo para escribir como protagonista. El inicio
sigue a ChatGPT y los datos de la sesión, a Claude en la web. Este documento dice de dónde sale cada
color, medida y animación, y dónde cambiarlos.

## Principios

- El contenido manda: los grises hacen la estructura y el color solo señala algo.
- El borde de color aparece únicamente en lo elegido.
- Todo lo que se abre o se cierra se mueve, y tarda lo mismo en los dos sentidos.
- Nada salta. Si algo empuja a lo demás, lo empuja de a poco.
- Texto en español rioplatense, corto y sin emojis.

## De dónde sale todo

| Parte | Origen | Dónde se cambia |
|---|---|---|
| Ventana, distribución, texto, animaciones | `pkg/ui` de Blood, copiada en `vendor/ui_pkg/`; no se edita | Con sus funciones, desde las pantallas |
| Colores | Propios | `palette` y `accent_inks`, en `paint.blood` |
| Íconos | Dibujados a mano, con trazos en una grilla de 16 | `Glyph` y `paint_glyph`, en `paint.blood` |
| Tipografía | La del sistema, por `pkg/ui` | `ui.Font`, en cada pantalla |
| Fondo difuminado de los ajustes | Captura de la propia app, suavizada | `backdrop.blood` |
| Logo | `recursos/nghtcrawler.png` | Reemplazar el archivo y repetir `escritorio/instalar.sh` |
| Foto de perfil | `recursos/perfil.rgba` | Ver `README.md` |

No hay hojas de estilo, SVG ni animaciones descargadas.

## Color

Los tres temas tienen los mismos nombres; cada pantalla pide el nombre, no el valor.

| Nombre | Uso | Oscuro | Negro | Claro |
|---|---|---|---|---|
| `bg` | Fondo | `0d0d0d` | `000000` | `ffffff` |
| `sidebar` | Barra lateral y respuestas del agente | `171717` | `0b0b0b` | `f7f7f8` |
| `surface` | Campo, paneles y tarjetas | `1e1e1e` | `141414` | `f4f4f5` |
| `hover` | Bajo el puntero | `212121` | `191919` | `ebebee` |
| `active` | Elegido o presionado; mensajes del usuario | `2a2a2a` | `242424` | `e2e2e6` |
| `field_line` | Borde del campo y los paneles | `333333` | `2e2e2e` | `cfcfd5` |
| `text` | Texto principal | `ececec` | `ececec` | `18181b` |
| `muted` | Texto secundario | `9b9b9b` | `9b9b9b` | `5b5b64` |
| `faint` | Datos menores | `6b6b6b` | `6b6b6b` | `767680` |

El acento lo elige el usuario: violeta, azul, verde, naranja o rosa. Se usa en el botón de enviar, el
borde de lo elegido y el calendario.

Cada modo de permisos tiene su color, en `mode_ink` (`composer.blood`):

| Modo | Color | Oscuro | Claro |
|---|---|---|---|
| Normal | Gris | `9b9b9b` | `5b5b64` |
| Yolo | Ámbar | `f5b942` | `a75a00` |
| Super Yolo | Rojo | `f87171` | `d02525` |
| CTF | Violeta | `a78bfa` | `7c3aed` |
| Box | Verde | `4ade80` | `16a34a` |

## Medidas

| Elemento | Tamaño en puntos |
|---|---|
| Columna de la conversación y campo | Hasta 820 de ancho; en el inicio, 680 |
| Campo | 56 de alto, en forma de cápsula |
| Barra lateral | 280; plegada, 56 |
| Ajustes | 860 x 580 |
| Miniatura en el campo | 72 de alto, hasta 150 de ancho |
| Imagen en la conversación | Hasta 320 x 220 |
| Esquinas | Paneles 16, imágenes y tarjetas 12, filas 10 |
| Separación en la parte inferior | 8 (`DOCK_GAP`) |

Texto: saludo 34; campo 15; mensajes 13,5; secundario 12,5; datos 11,5.

## Animaciones

Salen de los resortes de `pkg/ui` (`vendor/ui_pkg/motion/`): la app dice a dónde tiene que llegar un
valor y la librería lo lleva cuadro a cuadro. Si el destino cambia a mitad de camino, sigue desde donde
está, sin cortarse.

**Ritmo único: `EVEN`, en `paint.blood`**, 0,3 segundos sin rebote, igual al entrar que al salir. Los
ritmos que trae la librería (`SETTLE`, `REFLOW` y otros) no se usan: salen más rápido de lo que entran y
se nota.

| Herramienta | Para qué |
|---|---|
| `v.spring(nombre, destino, EVEN)` | Alturas, anchos, posiciones, giros y colores |
| `fade_enter: true` | Algo nuevo aparece de a poco |
| `fade_exit: true` | Algo que se fue se desvanece |
| `animate: true` | Los vecinos se corren al lugar libre |
| `icon_fresh` | Un ícono reemplaza a otro |

Qué se mueve y dónde está:

| Qué | Cómo | Archivo |
|---|---|---|
| Panel de modos y de carpetas | Altura y opacidad; la marca se desliza hasta lo elegido | `composer.blood` |
| Nombre y color del modo | El color pasa por los intermedios; el nombre aparece | `composer.blood` |
| Adjuntos | Se abre el lugar, aparecen y los demás se corren | `composer.blood` |
| Imágenes | El cuadro toma la forma de la imagen y ella aparece | `photos.blood` |
| Mensajes, respuestas y herramientas | Aparecen al llegar | `thread.blood` |
| Razonamiento | Altura y opacidad | `thread.blood` |
| Avisos, errores y preguntas de Pi | Altura; un aviso se desvanece sobre el anterior | `composer.blood`, `thread.blood` |
| Anillo de contexto | Se llena | `thread.blood` |
| Tarjeta de un workspace y barra lateral | Altura, ancho y giro de la tuerca | `sidebar.blood` |
| Uso de tokens | Altura y opacidad | `home.blood` |
| Ajustes e interruptores | Opacidad; posición y color de la perilla | `settings.blood` |

### Agregar algo que se abre y se cierra

1. Pedir el avance: `let open = v.spring("algo_ver", if s.algo { 1.0 } else { 0.0 }, EVEN)`.
2. Dibujar mientras `open > 0.0`, con alto `alto * open` y `clip_children: true`.
3. Poner la separación **adentro** de esa altura, no en el `gap` de la columna. El `gap` aparece y
   desaparece de golpe: era el salto del aviso "Respondió en..." al cerrar los modos.
4. Si el alto depende del texto, medirlo: `measure`, en `thread.blood`, anota el del último dibujo. El
   contenedor tiene que ser `v.col`; un `v.stack` achica el contenido y la medida da mal.
5. Probarlo con `w.prefer(.Full)` y `pass`: a mitad de camino tiene que haber un valor intermedio, y al
   final `!w.wants_frame()`.
