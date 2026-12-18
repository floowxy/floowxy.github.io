# floowxy.github.io

Portafolio personal de **Diego Alejandro Sotelo Atuncar (`flowxy`)**, estudiante de Ciencias de la Computación en la Universidad Nacional Mayor de San Marcos (UNMSM).

- **Sitio público:** [https://floowxy.github.io/](https://floowxy.github.io/)
- **GitHub:** [https://github.com/floowxy](https://github.com/floowxy)
- **LinkedIn:** [Diego Alejandro Sotelo Atuncar](https://www.linkedin.com/in/diego-alejandro-sotelo-atuncar-aa9a35312/)
- **Correo:** `diego.sotelo@unmsm.edu.pe`

## Estructura del proyecto

Sitio estático compatible directamente con GitHub Pages (sin backend ni proceso de compilación):

- `index.html`: estructura semántica, metadatos SEO/Open Graph y contenido del portafolio.
- `style.css`: diseño oscuro minimalista con acento ámbar (`#f59e0b`), responsive y accesible.
- `script.js`: navegación móvil accesible, indicador de sección activa, copia de correo y consulta en vivo a la API pública de GitHub.
- `favicon.svg`: ícono vectorial `fx`.
- `assets/`: capturas reales de proyectos con interfaz web publicada (`flowxy-translator`, `simulador-rendimiento-cpu-gpu`) y versión WebP optimizada del retrato de perfil (`profile.png` se mantiene como respaldo y Open Graph).

## Vista local

```bash
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`.
