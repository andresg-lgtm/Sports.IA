## Prompt del coding agent · Galería de tipos de calzado por deporte

**P · Persona:** Actúa como diseñador de apps deportivas para jóvenes y desarrollador web con experiencia en Next.js.

**I · Instrucciones:**
1. Consigue fotos de licencia libre (Wikimedia Commons, con su autor, licencia y enlace) de los tipos de calzado de cada deporte, livianas (máximo unos 100 KB cada una), y guárdalas en `public/calzado/`. Reutiliza las fotos que ya están ahí cuando sirvan. Hasta 4 por deporte:
   - Fútbol: guayo de tacos para cancha natural, guayo multitaco para cancha sintética, tenis de suela lisa para futsal y plantilla con soporte de arco.
   - Atletismo: zapatilla de entrenamiento, zapatilla ligera de competencia, clavos de pista y plantilla con soporte de arco.
   - Baloncesto: tenis de caña alta, tenis de caña baja, suela con agarre y plantilla con soporte de arco.
   - Voleibol: tenis de voleibol, suela de goma antideslizante y plantilla con soporte de arco.
   - Tenis: zapatilla para polvo de ladrillo, zapatilla para cancha dura y plantilla con soporte de arco.
   - Ciclismo: zapatilla de ruta, zapatilla de montaña y calas (vista de la suela).
   - Otro deporte: zapatilla de entrenamiento, zapatilla para correr y plantilla con soporte de arco.
   Si no encuentras una foto libre que se vea bien para algún tipo, deja ese deporte con menos fotos en vez de usar una mala.
2. En `src/lib/brain.js`, cambia la foto única del calzado (`SHOE_PHOTOS` y la función `shoes`) por una galería con las fotos del deporte, con el mismo formato de la galería de nutrición (`galeria` con src, alt, credito y fuente).
3. En la app, la galería del calzado se ve igual que la de nutrición: cuadrícula de 2 columnas, cada foto con su nombre (por ejemplo "Multitaco · cancha sintética") y el crédito en letra pequeña con el enlace a la fuente.
4. Que la galería también se vea al abrir un chat guardado: en `src/app/conversaciones.ts`, acepta en la galería fotos de `/calzado/` además de `/nutricion/`.

**D · Destinatario:** Deportistas jóvenes de alto rendimiento en Colombia que usan Sports.AI para escoger sus guayos o tenis.

**L · Límites:**
- No cambies el texto de la recomendación, los 3 modelos, los links de las tiendas, las preguntas del flujo (deporte y tipo de pie) ni la prueba de la huella.
- No cambies la galería de nutrición, cómo responde la IA, el micrófono de Max, la cámara ni el balón que rebota.
- No uses fotos de internet en vivo: solo las guardadas en la app, con licencia libre y su crédito.
- Usa solo el stack del proyecto. Las claves secretas van en .env.local y en Vercel, nunca en el código.
- Mantén el pie de página "Hecho en NEXT" y que se vea bien en celular.

**E · Estructura y cómo sabremos que quedó:**
- En la pestaña Calzado, al escribir "¿Qué guayos me sirven?", responder "fútbol" y luego "plano", debajo de los 3 modelos recomendados aparecen 4 fotos: tacos, multitaco, futsal y plantilla, con su crédito.
- Con otro deporte (por ejemplo atletismo) salen las fotos de ese deporte.
- Al abrir ese chat otra vez desde la barra de la izquierda, las fotos siguen ahí.
- Esto se puede probar aunque la IA gratis se haya acabado, porque el flujo del calzado no usa la IA.
- Al terminar: verifica con npm run build, haz commit con un mensaje corto en español y git push. Explícame en 2 líneas qué cambió.
