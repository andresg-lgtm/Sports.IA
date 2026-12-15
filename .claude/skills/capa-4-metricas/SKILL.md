---
name: capa-4-metricas
description: Capa 4 del Vacacional NEXT Nivel 2. Conecta PostHog para ver cuánta gente entra al producto y qué toca. Úsala cuando escriba /capa-4-metricas.
disable-model-invocation: true
---

# Capa 4 · Métricas (PostHog)

**Entregable mínimo:** PostHog instalado en la versión publicada y sus primeros datos visibles en el panel.
**Extra:** un evento propio (por ejemplo, cuántas veces usan la acción principal) y una gráfica en el panel.

Explícalo así: "PostHog es el contador de tu local: te dice cuánta gente entró y qué tocó."

## 1. Revisa que todo esté listo

- Solo necesita la Capa 1 (landing publicada). Si no está, sugiere `/capa-1-mi-landing`.
- Lee en `FICHA.md` qué quieren medir.
- Pregunta si ya tiene su cuenta de PostHog (viene en la guía de setup).

## 2. Elige el camino

- **Mínimo (recomendado):** instalar PostHog para que registre visitas y clics automáticamente.
- **Completo:** además, 2 o 3 eventos propios según la ficha (por ejemplo `registro_completado`, `pedido_creado`) y una gráfica en el panel de PostHog.

## 3. Construye

- Usa la librería oficial de PostHog para Next.js y revisa su guía actual antes de escribir código (la forma recomendada de iniciarla depende de la versión de Next.js).
- Variables: `NEXT_PUBLIC_POSTHOG_KEY` y `NEXT_PUBLIC_POSTHOG_HOST` (esta clave es pública por diseño).
- Privacidad: no envíes correos, nombres ni datos personales a PostHog. Si identificas usuarios, usa solo el id interno.
- Si el MCP de PostHog está conectado, puedes usarlo para crear la gráfica.

## 4. Publica

1. Variables en Vercel, `npm run build`, commit y push.
2. Pídele que abra su link y toque cosas; luego, que mire el panel de PostHog (los datos pueden tardar un par de minutos).

## 5. Verifica el entregable

- Ve visitas o clics de su link publicado en PostHog.
- Marca la Capa 4 como lista en `PROGRESO.md` y guarda en GitHub.
- Sugiere la dinámica: "En la feria de prueba, tus compañeros van a usar tu producto: mira cómo aparecen en PostHog."
- Siguiente: `/capa-5-voz`.
