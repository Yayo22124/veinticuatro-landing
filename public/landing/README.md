# Fotos de la landing

Pon aquí las fotos de la página principal. Cada foto aparece en su lugar según el **nombre del archivo**. Si falta una foto, en su lugar se muestra el recuadro de muestra, así que puedes subirlas poco a poco.

## La forma fácil: desde el panel (en tu computadora)

1. Abre el proyecto y arranca `pnpm dev`.
2. Entra a <http://localhost:3000/dashboard/landing> con tu cuenta del panel.
3. En cada espacio pulsa **Subir foto**, elige un JPG, PNG o WebP y ajusta el recorte: arrastra para encuadrar y usa el zoom. En las galerías eliges horizontal 3:2 o vertical 2:3.
4. Al guardar, la foto se recorta, se reduce al tamaño justo, se convierte a WebP **sin metadatos** (sin GPS ni datos de cámara) y se guarda aquí con su nombre. Si había otra versión (`.jpg`, `.png`), se borra.
5. Revisa la landing en <http://localhost:3000> y publica con commit y push (ver "Publicarlas").

En la versión publicada (Vercel) el panel solo muestra las fotos: allí no se pueden guardar archivos, porque la página sale de este repositorio.

## Nombres de archivo

Si prefieres copiarlas a mano, escribe los nombres en minúsculas, sin espacios ni acentos. Puedes usar `.webp` (recomendado), `.jpg` o `.png`. Si hay dos archivos con el mismo nombre, se usa el `.webp`.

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

Las fotos de lugar fijo (portada, escena, servicios, cuadro, fotolibro y retratos) se recortan desde el centro para llenar su espacio. Con el panel eliges tú el recorte; si las copias a mano, usa la proporción de la tabla o deja el motivo principal al centro.

## Si las exportas tú (Lightroom)

- **Tamaño:** 2560 px en el lado largo. Para `escena.jpg`, 3000 px.
- **Formato:** WebP al 80 % (o JPG al 80 %), idealmente menos de 1.5 MB por foto. La página genera sola versiones más ligeras para cada pantalla.
- **Espacio de color:** sRGB.
- **Metadatos:** elige "Solo copyright" o "Ninguno" y desactiva "Información de ubicación". Las fotos copiadas a mano **no** pasan por la limpieza de metadatos; las que guardas desde el panel sí.

## Publicarlas

1. Guarda las fotos desde el panel, o cópialas a esta carpeta (`public/landing/`) con los nombres de arriba. Con `pnpm dev` se ven al recargar la página.
2. Revisa con `git status` que solo vayan las fotos que quieres publicar.
3. Haz commit y push a `main`. Vercel las publica en el siguiente despliegue:

   ```bash
   git add public/landing
   git commit -m "feat(landing): fotos de preboda y xv"
   git push origin main
   ```

**Importante:** el repositorio es público, así que cualquiera podrá ver estas fotos en GitHub. Sube solo fotos que el cliente aprobó para publicar.
