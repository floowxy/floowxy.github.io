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

Web de producto, con modo claro y oscuro y un solo acento naranja quemado. Las reglas de color,
tipografía y composición están en `design-system/flowxy-producto/MASTER.md`.

## Estructura del proyecto

Sitio estático compatible directamente con GitHub Pages (sin backend ni proceso de compilación):

- `index.html`: contenido, metadatos SEO/Open Graph, sprite de íconos SVG y elección de tema antes de pintar.
- `style.css`: variables de color para ambos temas y diseño responsive.
- `script.js`: tema, sección actual, enlaces directos, entrada de bloques, demostraciones, visor y copia del correo.
- `demos.js`: las cuatro demostraciones interactivas (portada, recorrido de Overleaf, gráfica y tabla hash).
- `favicon.svg`: ícono vectorial `fx`.
- `assets/`: capturas reales en WebP; `profile.png` se mantiene como respaldo y para Open Graph.

Al añadir un proyecto, enlázalo también en la sección Tecnologías.

## Origen de la evidencia

- `assets/lotka-volterra-rk4.webp`: dibujada con Matplotlib a partir de `simulate_lotka_volterra()` de
  `backend/simulation.py` (repositorio Project-Numerical-Analysis-Lotka-Volterra), con sus parámetros por defecto.
- Salida de terminal de Estructuras de Datos: extracto de `cargo run` en `PatternMatching` y del programa de
  `SuffixTrees` con el texto `banana` (repositorio advanced-data-structures).
- Gráfica interactiva de Lotka–Volterra: adaptación en JavaScript del RK4 de `backend/simulation.py`.
- Animación de la tabla hash: réplica de la lógica de `HashTable/src`.
- Vista del editor Overleaf en el inicio: ilustración, señalada como tal; no es una captura.

## Vista local

```bash
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`.
