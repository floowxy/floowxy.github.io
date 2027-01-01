# Sistema de diseño: flowxy, "Hoja de datos"

Base generada con `ui-ux-pro-max` (`--design-system --persist`, variance 4, motion 2, density 6) y
corregida a mano. De la salida del generador se conserva la paleta *Portfolio/Personal*. Se
descartaron el estilo (Dark OLED / Brutalism), las fuentes (Caveat) y el patrón de página, porque no
corresponden a la dirección elegida. El estilo sale de `--domain style` (Minimalism & Swiss) y la
tipografía de `--domain typography` (Developer Mono).

## Concepto
La página se lee como la hoja de datos de un componente: identificación, resumen, pinout y evidencia.
Cada título usa palabras comunes ("Tecnologías", no solo "Pinout").

## Color
| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#FAFAFA` | fondo |
| `--surface` | `#FFFFFF` | hojas y tablas |
| `--ink` | `#09090B` | texto principal, reglas gruesas |
| `--ink-2` | `#3F3F46` | texto secundario |
| `--muted` | `#475569` | etiquetas |
| `--line` | `#E4E4E7` | divisores decorativos |
| `--line-strong` | `#71717A` | bordes de controles (3:1 o más) |
| `--accent` | `#2563EB` | enlaces, selección, foco |
| `--accent-soft` | `#EFF6FF` | fondo de selección |

## Tipografía
- **IBM Plex Sans** (400, 500, 600, 700): todo el texto, mínimo 16 px.
- **JetBrains Mono** (500): solo etiquetas y datos cortos, de 13 a 14 px y sin mayúsculas forzadas.

## Retícula y forma
- Escala de espacio: 4, 8, 12, 16, 24, 32, 48, 64.
- Reglas de 1 px y regla superior de 2 px en cada sección. Sin sombras ni degradados.
- Radio de 2 px.
- Escritorio (1100 px o más): índice lateral fijo. Menor: barra superior con índice desplegable.

## Orden de la página
Resumen con tabla de especificaciones y contacto · Proyectos destacados (uno principal y dos compactos, con composición distinta) · Tecnologías (pinout) · Experiencia ·
Otros proyectos · Perfil, liderazgo y formación · Contacto.

## Componente memorable: pinout
- Cada pin es un botón. Forma y texto indican el nivel: ● proyectos o formación, ○ básico,
  ◆ fundamento (en el centro del chip).
- La evidencia de cada pin está escrita en el propio pin: se entiende sin interactuar.
- Al activarlo se resaltan los proyectos relacionados y se anuncian con enlaces.
- Móvil: dos columnas de pines unidas a un cuerpo central, para que conserve forma de chip.

## Reglas
- Solo datos y evidencia reales. En proyectos grupales, decir el rol. En lo generado con IA, decirlo.
- Redacción en positivo, sin disculpas. Negrita: como máximo un dato por bloque.
- Foco visible, navegación completa con teclado, `prefers-reduced-motion`.
- Movimiento: solo transiciones de estado de 150 a 200 ms. Sin animaciones al hacer scroll.
- Móvil (375 × 812): 8 pantallas o menos; detalles en `<details>`.
