# Fotos de la landing

Pon aquí las fotos de la página principal. Cada foto aparece en su lugar según el **nombre del archivo**. Si falta una foto, en su lugar se muestra el recuadro de muestra, así que puedes subirlas poco a poco.

## Nombres de archivo

Escribe los nombres en minúsculas, sin espacios ni acentos. Puedes usar `.jpg`, `.png` o `.webp`.

| Archivo | Dónde aparece | Formato recomendado |
|---|---|---|
| `hero-principal.jpg` | Portada: foto grande junto al título | Vertical 4:5 (preboda) |
| `hero-2.jpg` | Portada: foto pequeña de arriba | Horizontal 3:2 (XV) |
| `hero-3.jpg` | Portada: foto pequeña de abajo | Horizontal 3:2 (preboda) |
| `escena.jpg` | La foto que se abre a pantalla completa al bajar | Horizontal 16:9, tu mejor foto |
| `servicio-eventos.jpg` | Servicio "Cobertura completa de evento" | Horizontal 16:9 (XV) |
| `servicio-sesiones.jpg` | Servicio "Sesiones de retrato" | Vertical 4:5 (preboda) |
| `preboda-01.jpg` … `preboda-24.jpg` | Galería horizontal **Preboda**, en ese orden | Cualquier orientación |
| `xv-01.jpg` … `xv-24.jpg` | Galería horizontal **XV años**, en ese orden | Cualquier orientación |
| `cuadro.jpg` | Sección de cuadros: dentro de los 3 marcos y las 3 medidas | Horizontal 3:2 |
| `fotolibro.jpg` | Sección de fotolibro (opcional) | Panorámica 2:1 |
| `eli.jpg`, `alejandro.jpg` | Sección "Nosotros" (opcional) | Vertical 4:5 |

### Galerías de preboda y XV

- Usa siempre dos dígitos: `preboda-01`, `preboda-02`… hasta `preboda-24`. Lo mismo con `xv-01` a `xv-24`.
- Salen en orden de número. Si falta un número, se lo salta.
- Cada foto conserva su proporción, así que puedes mezclar verticales y horizontales. Lo ideal son entre 6 y 12 fotos por galería.
- Las primeras seis fotos (preboda y luego XV) también aparecen en la muestra de "Tu galería privada".

### Qué pasa si la foto no tiene la proporción recomendada

Las fotos de lugar fijo (portada, escena, servicios, cuadro, fotolibro y retratos) se recortan desde el centro para llenar su espacio. Usa la proporción recomendada, o deja el motivo principal al centro.

## Cómo exportar (Lightroom)

- **Tamaño:** 2560 px en el lado largo. Para `escena.jpg`, 3000 px.
- **Calidad:** JPG al 80 %, idealmente menos de 1.5 MB por foto. La página genera sola versiones más ligeras para cada pantalla.
- **Espacio de color:** sRGB.
- **Metadatos:** elige "Solo copyright" o "Ninguno" y desactiva "Información de ubicación". Aquí las fotos **no** pasan por la limpieza automática del panel, porque se suben con git.

## Publicarlas

1. Copia las fotos a esta carpeta, `public/landing/`, con los nombres de arriba.
2. Si tienes `pnpm dev` abierto, reinícialo. Las fotos se detectan al arrancar.
3. Haz commit y push a `main`. Vercel las publica en el siguiente despliegue:

   ```bash
   git add public/landing
   git commit -m "feat(landing): fotos de preboda y xv"
   git push origin main
   ```

**Importante:** el repositorio es público, así que cualquiera podrá ver estas fotos en GitHub. Sube solo fotos que el cliente aprobó para publicar.
