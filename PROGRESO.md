# Progreso del producto

Las skills de cada capa actualizan este archivo. Escribe `/mi-progreso` para ver dónde vas.

- [ ] Capa 0 · La idea — `/ficha-de-producto`
- [ ] Capa 1 · Mi producto en internet — `/capa-1-mi-landing`
- [x] Capa 2 · Cuentas de usuario (WorkOS) — `/capa-2-cuentas`
- [ ] Pantalla principal (tiempo de producto) — `/coding-agent`
- [x] Capa 3 · Datos reales (Supabase) — `/capa-3-datos`
- [x] Capa 4 · Métricas (PostHog) — `/capa-4-metricas`
- [x] Capa 5 · Agente de voz (ElevenLabs) — `/capa-5-voz`
- [ ] Pitch — `/pitch`

## Link publicado

https://sports-ia-ashy.vercel.app (también abre en https://sports-ia-next-067d.vercel.app)

## Prompts

Cada idea pasa por `/coding-agent` y su prompt queda en la carpeta `prompts/`.

## Notas

- Capa 2 lista: inicio de sesión con WorkOS (correo y Google), perfil con EPS y calendario, y página privada /mi-cuenta. Probado en el link publicado.
- Capa 3 lista: los chats de cada usuario se guardan en Supabase (tabla protegida, solo el servidor la usa) y se pueden abrir y borrar. Probado en el link publicado.
- Capa 4 lista: PostHog mide visitas, clics y 4 eventos propios (pregunta_enviada, pestana_tocada, video_analizado, chat_borrado) sin datos personales. Gráfica "Sports.AI · Uso del chat" en el panel.
- Capa 5 lista: Max, entrenador por voz de ElevenLabs (voz diseñada estilo asistente británico), se abre con el micrófono de la barra de escribir y responde de entrenamiento, recuperación, nutrición, calzado y de la app. Probado en el link publicado.

