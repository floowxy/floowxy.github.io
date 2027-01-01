# Sistema de diseño — flowxy producto

> Fuente de verdad del portafolio. Generado con `ui-ux-pro-max --design-system --persist`
> y corregido a mano para coincidir con el encargo: donde la generación proponía azul,
> vidrio esmerilado u otra cosa, manda lo escrito aquí. Si existe `pages/<página>.md`, complementa este archivo.

**Objetivo:** conseguir prácticas preprofesionales. Debe entenderlo también alguien sin formación técnica.
**Carácter:** web de un buen producto de software: moderna, limpia, con personalidad.
**Diales:** variedad 6/10, movimiento 3/10, densidad 4/10.

## Color

Neutros y un único acento naranja quemado. Variables CSS en `style.css`; el tema se elige con `data-theme`.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | `#f6f6f4` | `#17181a` | Fondo (gris carbón en oscuro, nunca negro puro) |
| `--surface` | `#ffffff` | `#1f2023` | Tarjetas |
| `--surface-2` | `#eeeeea` | `#292b2f` | Zonas interiores |
| `--text` | `#1a1a18` | `#ecece9` | Texto |
| `--muted` | `#55554e` | `#abaca7` | Texto secundario |
| `--line` | `#dcdcd5` | `#35373c` | Bordes decorativos |
| `--line-strong` | `#7d7d75` | `#787b83` | Bordes de controles (3:1 o más) |
| `--accent` | `#a23f00` | `#f28c4b` | Acento, enlaces, foco |
| `--on-accent` | `#ffffff` | `#1c0e03` | Texto sobre acento |
| `--accent-soft` | `#f8e8dd` | `#35251a` | Fondo de selección |

Contraste mínimo: 4,5:1 en texto y 3:1 en controles, en ambos temas.

## Tipografía

- **Sans:** Schibsted Grotesk para todo. Títulos 700–800, grandes y firmes.
- **Monoespaciada:** solo en código (`ui-monospace` del sistema). Nunca en títulos ni etiquetas.
- Texto normal de 16 px o más; interlineado 1,6.

## Forma y espacio

- Bordes de 1 px, esquinas de 10 a 16 px, sombras casi nulas.
- Tamaños según importancia: Overleaf es el bloque mayor.
- Escala de espacio: 4, 8, 12, 16, 24, 32, 48, 72 px.
- Ninguna columna en blanco junto a otra con contenido.

## Movimiento

- Entradas de 500 a 700 ms con 24 a 40 px de recorrido y escalonado; títulos con máscara, demos que se abren, listas en cascada.
- Cuatro demos interactivas. Lo automático se puede pausar y se detiene fuera de pantalla.
- Cambio de tema con View Transitions desde el botón; sin soporte, cambio directo.
- Sin partículas, cursor personalizado, pantalla de carga ni scroll alterado o fijado.
- Contenido visible sin JavaScript. Con `prefers-reduced-motion`, las demos funcionan a mano.

## Evitar

Neón, degradados morados, vidrio esmerilado, emojis, barras de porcentaje, filas de tarjetas idénticas,
datos o métricas inventados.
