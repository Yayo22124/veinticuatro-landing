# Fotos de la landing

Las fotos de la página principal se suben desde el panel y se guardan en la nube (R2). La landing las muestra en cuanto las guardas, **sin publicar una versión nueva**. Si falta una foto, en su lugar se muestra el recuadro de muestra, así que puedes subirlas poco a poco.

## Desde el panel

1. Entra a `/dashboard/landing` con tu cuenta del panel, desde cualquier computadora (en la versión publicada o con `pnpm dev`).
2. En cada espacio pulsa **Subir foto**, elige un JPG, PNG o WebP y ajusta el recorte: arrastra para encuadrar y usa el zoom. En las galerías eliges horizontal 3:2 o vertical 2:3.
3. Al guardar, tu navegador recorta la foto, la reduce al tamaño justo y la convierte a WebP **sin metadatos** (sin GPS ni datos de cámara). Solo se sube ese WebP; la foto original no sale de tu computadora.
4. La foto anterior de ese espacio se borra de la nube. Con **Quitar**, el espacio vuelve al recuadro de muestra.

Cada foto nueva recibe un nombre distinto, así que nadie ve la versión vieja por la caché. Vercel guarda en su caché cada tamaño de la foto, de modo que las visitas no consultan la API ni R2.

## Esta carpeta (respaldo)

Una foto copiada aquí con su nombre se usa solo si ese espacio no tiene foto en la nube, y requiere commit, push y despliegue. **El repositorio es público**: cualquiera podrá ver estas fotos en GitHub. Lo normal es dejar esta carpeta vacía y usar el panel.

## Nombres de archivo

Cada espacio del panel corresponde a uno de estos nombres. Si copias una foto a esta carpeta, usa el mismo nombre en minúsculas: `.webp` (recomendado), `.jpg` o `.png`. Si hay dos archivos con el mismo nombre, se usa el `.webp`.

| Archivo | Dónde aparece | Proporción |
|---|---|---|
| `hero-principal.webp` | Portada: foto grande junto al título | Vertical 2:3 (preboda) |
| `hero-2.webp` | Portada: foto pequeña de arriba | Horizontal 3:2 (XV) |
| `hero-3.webp` | Portada: foto pequeña de abajo | Horizontal 3:2 (preboda) |
| `escena.webp` | La foto que se abre a pantalla completa al bajar | Horizontal 3:2, tu mejor foto |
| `servicio-eventos.webp` | Servicio "Cobertura completa de evento" | Horizontal 3:2 (XV) |
| `servicio-sesiones.webp` | Servicio "Sesiones de retrato" | Vertical 2:3 (preboda) |
| `preboda-01.webp` … `preboda-24.webp` | Galería horizontal **Preboda**, en ese orden | 3:2 o 2:3 |
| `xv-01.webp` … `xv-24.webp` | Galería horizontal **XV años**, en ese orden | 3:2 o 2:3 |
| `cuadro.webp` | Sección de cuadros: dentro de los 3 marcos y las 3 medidas | Horizontal 3:2 |
| `fotolibro.webp` | Sección de fotolibro (opcional) | Panorámica 2:1 |
| `eli.webp`, `alejandro.webp` | Sección "Nosotros" (opcional) | Vertical 2:3 |

Las proporciones son las del sensor de la cámara (3:2), así que la mayoría de las fotos entran sin recortar.

### Galerías de preboda y XV

- Usa siempre dos dígitos: `preboda-01`, `preboda-02`… hasta `preboda-24`. Lo mismo con `xv-01` a `xv-24`.
- Salen en orden de número. Si falta un número, se lo salta.
- Cada foto conserva su proporción, así que puedes mezclar verticales y horizontales. Lo ideal son entre 6 y 12 fotos por galería.
- Las primeras seis fotos (preboda y luego XV) también aparecen en la muestra de "Tu galería privada".

### Qué pasa si la foto no tiene la proporción recomendada

Las fotos de lugar fijo (portada, escena, servicios, cuadro, fotolibro y retratos) se recortan desde el centro para llenar su espacio. Con el panel eliges tú el recorte.
