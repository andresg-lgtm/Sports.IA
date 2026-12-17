## Prompt del coding agent · Galería de fotos en las respuestas de nutrición

**P · Persona:** Actúa como diseñador de apps deportivas para jóvenes y desarrollador web con experiencia en Next.js.

**I · Instrucciones:**
1. Consigue 12 fotos de licencia libre (Wikimedia Commons, con su autor, licencia y enlace) de comidas y bebidas típicas de deportistas: banano, avena, arroz, pollo, huevos, pasta, papa, yogur, frutos secos, agua, bebida hidratante y jugo natural. Guárdalas livianas (máximo unos 100 KB cada una) en `public/nutricion/`.
2. Crea un archivo con la lista de esas fotos (archivo, nombre en español, palabras que la identifican, autor, licencia y enlace), siguiendo el mismo estilo de las fotos de calzado que ya existen (`SHOE_PHOTOS` en `src/lib/brain.js`).
3. Cuando la IA responda una pregunta de nutrición (la pestaña Nutrición o una pregunta sobre comida o bebida), busca en su respuesta qué comidas de la lista menciona y muestra debajo una galería de hasta 4 fotos, en el orden en que aparecen en la respuesta. Si no menciona ninguna, no sale galería.
4. Cada foto lleva su nombre y, en letra pequeña, el crédito con el enlace a la fuente, como las fotos de calzado.
5. La galería también debe verse al abrir un chat guardado (los chats se guardan en Supabase con `src/app/conversaciones.ts`); solo se aceptan fotos de `/nutricion/`.

**D · Destinatario:** Deportistas jóvenes de alto rendimiento en Colombia que usan Sports.AI para saber qué comer y tomar.

**L · Límites:**
- No cambies cómo responde la IA, las otras pestañas, el micrófono de Max, la cámara, el balón que rebota ni las fotos de calzado.
- No uses fotos de internet en vivo: solo las guardadas en la app, con licencia libre y su crédito.
- Usa solo el stack del proyecto. Las claves secretas van en .env.local y en Vercel, nunca en el código.
- Mantén el pie de página "Hecho en NEXT" y que se vea bien en celular (en celular, galería de 2 columnas).

**E · Estructura y cómo sabremos que quedó:**
- Al tocar la pestaña Nutrición y preguntar "¿Qué como antes de un partido?", debajo de la respuesta aparecen fotos de las comidas que la IA recomendó, con su crédito.
- Al abrir ese chat otra vez desde la barra de la izquierda, las fotos siguen ahí.
- Al terminar: verifica con npm run build, haz commit con un mensaje corto en español y git push. Explícame en 2 líneas qué cambió.

**Siguientes pasos:**
- Prompt 03: la misma galería de hasta 4 fotos para los guayos y tenis (por ejemplo, tipos de suela para cancha natural, sintética y futsal), en vez de una sola foto.
