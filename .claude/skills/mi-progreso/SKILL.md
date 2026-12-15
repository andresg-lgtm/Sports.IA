---
name: mi-progreso
description: Muestra al chico (y al facilitador) qué capas de su producto están listas y cuál sigue, tipo semáforo. Úsala cuando escriba /mi-progreso o pregunte dónde va.
disable-model-invocation: true
---

# Mi progreso

1. Lee `PROGRESO.md` y `FICHA.md`.
2. Confirma rápido cada capa marcada como lista, sin hacer cambios:
   - Capa 0: existe `FICHA.md`.
   - Capa 1: hay link publicado en `PROGRESO.md` y la landing ya no tiene los textos de ejemplo de la plantilla.
   - Capa 2: el proyecto tiene login con WorkOS.
   - Pantalla principal (tiempo de producto): existe la pantalla de la acción principal del boceto, con datos de ejemplo (normalmente en `src/content/ejemplo.ts`) o ya con datos reales.
   - Capa 3: el proyecto guarda y muestra datos de Supabase.
   - Capa 4: PostHog está instalado.
   - Capa 5: el agente de ElevenLabs está en la landing.
   - Pitch: existe `PITCH.md`.
   Si algo marcado como listo no se ve en el proyecto, márcalo como "por revisar".
3. Muestra el resultado así, corto y claro:

```
🟢 Capa 0 · La idea
🟢 Capa 1 · Mi producto en internet → [link]
🟡 Capa 2 · Cuentas (en curso)
⚪ Pantalla principal (tiempo de producto)
⚪ Capa 3 · Datos
⚪ Capa 4 · Métricas
⚪ Capa 5 · Agente de voz
⚪ Pitch

👉 Siguiente paso: /capa-2-cuentas
```

🟢 lista · 🟡 en curso o por revisar · ⚪ sin empezar

4. Si la Capa 2 está lista y la pantalla principal no, el siguiente paso es construirla: sugiere escribir `/coding-agent` y contarle cuál es la pantalla principal de su boceto.
5. Recuerda que las capas 4 y 5 solo necesitan la Capa 1, así que se pueden hacer en cualquier orden si va adelantado.
