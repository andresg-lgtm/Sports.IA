# Sports.AI

Asistente virtual para deportistas de alto rendimiento: rutinas de entrenamiento, recuperación de lesiones, citas con deportólogos del seguro, recomendación de calzado y nutrición, todo conectado a Google Calendar.

Esta carpeta guarda el **prototipo de diseño** (todavía no es la app en Next.js).

## Contenido

| Archivo | Qué es |
|---|---|
| `design/Main.dc.html` | Prototipo interactivo de la app (390×844): registro (nombre, correo, EPS y Google Calendar) y un chat tipo ChatGPT con pestañas de Entrenamiento, Recuperación (lesión o descarga post partido), Citas médicas, Calzado, Nutrición y Preguntas de deporte. Responde dudas del entreno y preguntas como «¿quién ganó el Mundial 2002?». |
| `design/Ficha.dc.html` | Ficha de producto página por página: Ingresar → ¿Qué necesitas hoy? → preguntas (abiertas y de opción múltiple) → tu rutina o plan → ¿Lo agrego a tu calendario? |
| `design/canvas.json` | Distribución de los dos tableros en el lienzo de diseño. |

Los archivos `.dc.html` son tableros del lienzo de diseño de Claude: se ven y se prueban en el lienzo publicado, no abriéndolos directamente en el navegador.

## Flujo de la ficha

1. **Al entrar:** logo y botón Ingresar.
2. **¿Qué necesitas hoy, deportista?** Entrenamiento, Recuperación, Citas médicas, Recomendación de calzado o Nutrición.
3. **Cuéntanos de ti:** deporte y posición (abierta), una pregunta de opción múltiple y un comentario opcional.
4. **Tu plan:** rutina armada con las respuestas; en calzado, modelos recomendados por tipo de pie con enlaces de tienda.
5. **¿Lo agrego a tu calendario?**

## Identidad visual

- Colores: negro `#05070D`, azul `#2F7BFF`, cian `#3FD0FF`.
- Tipografías: Space Grotesk (títulos) e Inter (texto).

## Pendiente

- Rutinas definitivas (las actuales son ejemplos).
- Precio y aseguradoras / EPS aliadas.
- Validación de rutinas, planes de recuperación y nutrición con profesionales.
- Aviso: la app orienta y no reemplaza a un médico, fisioterapeuta o nutricionista.
