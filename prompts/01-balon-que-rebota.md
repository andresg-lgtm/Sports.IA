## Prompt del coding agent · Balón que rebota mientras la IA piensa

**P · Persona:** Actúa como diseñador de apps deportivas para jóvenes y desarrollador web experto en animaciones.

**I · Instrucciones:**
1. En `src/components/SportsApp.tsx`, en el bloque que aparece mientras la IA piensa (`escribiendo`), cambia los tres puntitos (`s.dot`) por un balón de fútbol pequeño (unos 22 px) dibujado en SVG, que rebote suave sobre una sombrita que se agranda y se achica.
2. El balón usa los colores azules de la app: relleno oscuro (#0b1120), líneas y parches en #3FD0FF y un brillo en #2F7BFF.
3. Pon los estilos en `src/components/SportsApp.css` (clases con prefijo `sa-`, agregadas al mapa `s` de `src/components/ui.tsx`). El balón rebota y gira un poquito en cada salto, en un ciclo de más o menos 0,8 segundos.
4. Si la persona tiene activado "reducir movimiento" en su celular o computador, el balón se queda quieto.

**D · Destinatario:** Deportistas jóvenes de alto rendimiento en Colombia que usan el chat de Sports.AI.

**L · Límites:**
- No cambies cómo responde la IA, las pestañas, el micrófono de Max ni la cámara.
- Mantén el texto oculto para lectores de pantalla ("Sports.AI está escribiendo") y el texto de estado del video cuando se analiza un partido.
- Usa solo el stack del proyecto. Las claves secretas van en .env.local y en Vercel, nunca en el código.
- Mantén el pie de página "Hecho en NEXT" y que se vea bien en celular.

**E · Estructura y cómo sabremos que quedó:**
- Al enviar una pregunta en el chat, en vez de los tres puntitos aparece un balón azul rebotando hasta que llega la respuesta.
- Al analizar un video, el balón rebota al lado del texto de estado.
- Al terminar: verifica con npm run build, haz commit con un mensaje corto en español y git push. Explícame en 2 líneas qué cambió.
