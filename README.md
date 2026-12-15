# Tu producto · Vacacional NEXT Nivel 2

Esta es la base de tu producto. Ya funciona y se puede publicar en internet: durante la semana lo vas a convertir en **tu propio producto**, capa por capa, con Claude Code.

## Primeros pasos (Día 1)

1. Toca **"Use this template"** arriba a la derecha y crea tu repositorio. Ponle el nombre de tu producto y márcalo como **privado**.
2. Si trabajas en pareja: en tu repositorio ve a **Settings → Collaborators** e invita a tu compañero.
3. Entra a **Vercel**, toca **Add New → Project**, importa tu repositorio y toca **Deploy**. En un par de minutos tendrás tu link.
4. Abre Claude Code y pídele: *"Clona mi repositorio [pega aquí el link de tu repositorio] y ábrelo"*.
5. Escribe **`/ficha-de-producto`** y empieza.

## Las capas de tu producto

| Comando | Qué construyes | Herramienta |
| --- | --- | --- |
| `/ficha-de-producto` | Capa 0 · Tu idea, clara y lista para construir | Claude |
| `/capa-1-mi-landing` | Capa 1 · Tu producto en internet | GitHub + Vercel |
| `/capa-2-cuentas` | Capa 2 · Cada persona entra con su cuenta | WorkOS |
| `/capa-3-datos` | Capa 3 · Tu producto guarda información | Supabase |
| `/capa-4-metricas` | Capa 4 · Ves quién entra y qué toca | PostHog |
| `/capa-5-voz` | Capa 5 · Un agente que responde por voz | ElevenLabs |
| `/pitch` | Tu pitch de 2 minutos para el Demo Day | Claude |
| `/mi-progreso` | Ver qué capas tienes listas y cuál sigue | Claude |

## Tiempo de producto

Además de las capas, tienes bloques para construir tu producto. El Día 2 construyes tu pantalla principal (la de tu boceto) con datos de ejemplo usando `/coding-agent`, y el Día 3 la Capa 3 la conecta a datos reales.

## Antes de cualquier cambio: el coding agent

1. Escribe **`/coding-agent`** y cuéntale con tus palabras qué quieres hacer.
2. Te hace un par de preguntas y te entrega un **prompt detallado** (con PIDLE). No toca tu código.
3. Léelo, ajústalo si quieres, **cópialo y pégalo** como mensaje nuevo. Ahí Claude lo construye.

Tus prompts quedan guardados en la carpeta `prompts/`: son la historia de cómo construiste tu producto.

## Reglas de oro

- Cada cambio que funciona se guarda en GitHub y se publica solo. Claude lo hace por ti.
- Tus claves secretas nunca van en el código: Claude te ayuda a ponerlas en Vercel.
- ¿Algo no funciona? Pídele ayuda a Claude con tus palabras. Si sigue sin salir, levanta la mano.

---

Hecho en NEXT · Lanza tu producto con IA
