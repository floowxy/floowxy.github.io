# floowxy.github.io

Portafolio personal y técnico de **Diego Alejandro Sotelo Atuncar (`flowxy`)**, estudiante de Ciencias de la Computación en la Facultad de Ingeniería de Sistemas e Informática (FISI) de la Universidad Nacional Mayor de San Marcos (UNMSM).

- **Sitio público:** [https://floowxy.github.io/](https://floowxy.github.io/)
- **GitHub:** [https://github.com/floowxy](https://github.com/floowxy)
- **LinkedIn:** [Diego Alejandro Sotelo Atuncar](https://www.linkedin.com/in/diego-alejandro-sotelo-atuncar-aa9a35312/)
- **Correo institucional:** `diego.sotelo@unmsm.edu.pe`

## Enlaces directos para CV

- MYPExchange: `https://floowxy.github.io/#mypexchange`
- RAMar Attendance: `https://floowxy.github.io/#ramar-attendance`
- SEMCOMP (Liderazgo): `https://floowxy.github.io/#semcomp`

## Diseño

El portafolio se lee como una hoja de datos. Las reglas de color, tipografía y composición están en
`design-system/flowxy-datasheet/MASTER.md`.

## Estructura del proyecto

Sitio estático compatible directamente con GitHub Pages (sin backend ni proceso de compilación):

- `index.html`: contenido, metadatos SEO/Open Graph y sprite de íconos SVG.
- `style.css`: diseño claro con acento azul, responsive (índice lateral en escritorio, desplegable en móvil).
- `script.js`: índice, enlaces directos que abren sus detalles, resaltado de proyectos desde el pinout,
  visor de capturas y copia del correo.
- `favicon.svg`: ícono vectorial `fx`.
- `assets/`: capturas reales en WebP; `profile.png` se mantiene como respaldo y para Open Graph.

Al añadir un proyecto, revisa también su pin en la sección Tecnologías (`data-projects`).

## Origen de la evidencia

- `assets/lotka-volterra-rk4.webp`: dibujada con Matplotlib a partir de `simulate_lotka_volterra()` de
  `backend/simulation.py` (repositorio Project-Numerical-Analysis-Lotka-Volterra), con sus parámetros por defecto.
- Salida de terminal de Estructuras de Datos: extracto de `cargo run` en `PatternMatching` y del programa de
  `SuffixTrees` con el texto `banana` (repositorio advanced-data-structures).
- Overleaf FISI Toolkit: esquema, a la espera de una captura real de la instancia.

## Vista local

```bash
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`.
