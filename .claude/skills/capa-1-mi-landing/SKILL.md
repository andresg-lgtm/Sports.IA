---
name: capa-1-mi-landing
description: Capa 1 del Vacacional NEXT Nivel 2. Convierte la base de la plantilla en la landing propia del chico usando su FICHA.md, la guarda en GitHub y la deja publicada en Vercel. Úsala cuando escriba /capa-1-mi-landing.
disable-model-invocation: true
---

# Capa 1 · Mi producto en internet

**Entregable mínimo:** su landing propia publicada en su link de Vercel.
**Extra:** cambiar el nombre del link en Vercel o conectar un dominio propio.

## 1. Revisa que todo esté listo

- Si no existe `FICHA.md`: explícale que primero hay que definir la idea y sugiere `/ficha-de-producto`. No sigas.
- Revisa que el proyecto esté conectado a GitHub (`git remote -v`). Si no, guíalo para crear su repositorio desde la plantilla y conectarlo.
- Pregúntale si ya importó su repositorio en Vercel y tiene su link. Si no, guíalo paso a paso: Vercel → Add New → Project → importar el repositorio → Deploy.

## 2. Elige el camino

Pregunta con tu recomendación:
- **Camino mínimo (recomendado si va justo de tiempo):** cambiar textos, colores y secciones de la base con la información de la ficha.
- **Camino completo:** además, rediseñar la landing con secciones nuevas que cuenten mejor su producto (por ejemplo, preguntas frecuentes, testimonios de ejemplo marcados como ejemplo, capturas o ilustraciones).

## 3. Construye

- Antes de empezar, pídele su boceto y, si quiere, 1 o 2 capturas de referencia visual (de Mobbin, Behance, Dribbble o Pinterest). Úsalas como inspiración, sin copiar.
- La base es neutra a propósito: aplica los colores y el estilo de **su** marca (están en la ficha). No uses el estilo de NEXT.

- El contenido de la landing vive en `src/content/producto.ts` y el diseño en `src/app/page.tsx`. Empieza por el contenido.
- Usa la ficha: nombre, frase, para quién, qué soluciona, cómo funciona en 3 pasos, beneficios y los colores de su marca.
- Una buena landing tiene: un título claro que diga qué es, para quién y qué soluciona en una línea, cómo funciona en 3 pasos, un botón de acción y su marca.
- Mantén el pie de página "Hecho en NEXT".
- Que se vea bien en celular.
- Muestra el avance seguido y pregunta qué quiere cambiar. Cada cambio propio que quiera hacer pasa por **`/coding-agent`**: él describe la idea, el coding agent arma el prompt con PIDLE (Persona, Instrucciones, Destinatario, Límites, Estructura) y él lo pega. Que haga al menos un cambio así antes de terminar la capa.

## 4. Guarda y publica

Después de cada cambio que funcione: `npm run build`, commit con mensaje en español y `git push`. Recuérdale abrir su link en uno o dos minutos para ver el cambio.

## 5. Verifica el entregable

- Pídele que abra su link de Vercel desde el celular y confirme que ve su producto.
- Escribe el link en `PROGRESO.md` (sección "Link publicado") y marca la Capa 1 como lista.
- Guarda en GitHub.
- Cierra con: "¡Tu producto ya está en internet! 🎉 Si te sobra tiempo, puedes cambiar el nombre de tu link en Vercel. Mañana: `/capa-2-cuentas`."
