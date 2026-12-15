---
name: capa-5-voz
description: Capa 5 del Vacacional NEXT Nivel 2. Crea un agente de voz de ElevenLabs tipo servicio al cliente que responde preguntas sobre el producto y lo pone en la landing. Úsala cuando escriba /capa-5-voz.
disable-model-invocation: true
---

# Capa 5 · Agente de voz (ElevenLabs)

**Entregable mínimo:** el agente respondiendo preguntas sobre el producto en la versión publicada.
**Extra:** personalizar la voz, el saludo y el estilo del agente según la marca.

Explícalo así: "Es un asesor que atiende a tus usuarios por voz y les responde preguntas sobre tu producto."

## 1. Revisa que todo esté listo

- Solo necesita la Capa 1 (landing publicada). Si no está, sugiere `/capa-1-mi-landing`.
- Lee en `FICHA.md` la sección del agente de voz y sus preguntas.
- Pregunta si ya tiene su cuenta de ElevenLabs (viene en la guía de setup).

## 2. Elige el camino

- **Mínimo (recomendado):** un agente en ElevenLabs con la ficha como base de conocimiento y el widget puesto en la landing.
- **Completo:** además, elegir la voz, escribir el saludo y ajustar la personalidad del agente.

## 3. Construye

- Ayúdale a escribir, desde la ficha:
  - **Indicaciones del agente:** quién es (el asistente de [producto]), qué hace (responde preguntas sobre el producto), su tono, y que no hable de temas que no tienen que ver con el producto.
  - **Primer mensaje:** un saludo corto con el nombre del producto.
  - **Base de conocimiento:** el contenido de `FICHA.md` y las preguntas frecuentes.
- Guíalo para crear el agente en el panel de ElevenLabs (o con el MCP de ElevenLabs si está conectado) y dejarlo disponible para la web.
- Agrega el widget oficial de ElevenLabs a la landing con el id del agente. Revisa la documentación actual del widget antes de escribir el código. El id del agente puede ir en `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`.
- La capa gratis tiene minutos limitados: que prueben con preguntas cortas.

## 4. Publica

1. Variable en Vercel, `npm run build`, commit y push.
2. Pídele que abra su link y le haga una pregunta al agente.

## 5. Verifica el entregable

- El agente responde preguntas sobre el producto en el link publicado.
- Marca la Capa 5 como lista en `PROGRESO.md` y guarda en GitHub.
- Siguiente: `/pitch`.
