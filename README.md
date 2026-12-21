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

## Estructura del proyecto

Sitio estático compatible directamente con GitHub Pages (sin backend ni proceso de compilación):

- `index.html`: estructura semántica HTML5, metadatos SEO/Open Graph, sprite de íconos SVG inline y contenido detallado del portafolio.
- `style.css`: diseño oscuro minimalista con acento ámbar (`#f59e0b`), transiciones discretas, responsive y accesible.
- `script.js`: navegación móvil accesible, indicador de sección activa, filtro de proyectos, apertura automática de detalles en enlaces directos (`#mypexchange`, `#ramar-attendance`, etc.), visor modal `<dialog>` para capturas técnicas, copia de correo y consulta en vivo a la API pública de GitHub.
- `favicon.svg`: ícono vectorial `fx`.
- `assets/`: capturas reales optimizadas en WebP (`profile.webp`, `simulador-cpu-gpu-preview.webp`, `redes-topologia.webp`, `flowxy-translator-preview.webp`); `profile.png` se mantiene como respaldo y para Open Graph.

## Vista local

```bash
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`.
