---
name: capa-2-cuentas
description: Capa 2 del Vacacional NEXT Nivel 2. Agrega cuentas de usuario con WorkOS (AuthKit) para que cada persona pueda registrarse e iniciar sesión, idealmente con Google. Úsala cuando escriba /capa-2-cuentas.
disable-model-invocation: true
---

# Capa 2 · Cuentas de usuario (WorkOS)

**Entregable mínimo:** login funcionando en la versión publicada.
**Extra:** mostrar el nombre del usuario y una página privada solo para quien inició sesión.

Explícalo así: "WorkOS es el portero de tu producto: revisa quién es cada persona y la deja entrar a su cuenta."

## 1. Revisa que todo esté listo

- La Capa 1 debe estar lista en `PROGRESO.md` (landing publicada). Si no, explícale por qué conviene terminarla primero y sugiere `/capa-1-mi-landing`.
- Lee en `FICHA.md` cómo entra la gente y qué parte del producto es privada.
- Pregunta si ya tiene su cuenta de WorkOS (viene en la guía de setup). Si no, guíalo a crearla.

## 2. Elige el camino

- **Mínimo (recomendado):** botón de "Iniciar sesión" y "Cerrar sesión", login con el AuthKit de WorkOS (correo y Google) y una página `/mi-cuenta` que solo se ve con sesión iniciada.
- **Completo:** además, personalizar lo que ve cada usuario según la ficha.

## 3. Construye

- Usa el SDK oficial de WorkOS para Next.js (`@workos-inc/authkit-nextjs`). Antes de escribir código, revisa su README y la guía de Next.js de este proyecto (`AGENTS.md`): esta versión de Next.js tiene cambios, y el nombre del archivo de intercepción de rutas (middleware o proxy) depende de la versión.
- Variables de entorno (nunca en el código): `WORKOS_API_KEY`, `WORKOS_CLIENT_ID`, `WORKOS_COOKIE_PASSWORD` (mínimo 32 caracteres, genérala tú) y `NEXT_PUBLIC_WORKOS_REDIRECT_URI`.
- Guíalo en el panel de WorkOS, paso a paso y en simple:
  1. Copiar el Client ID y la API Key al archivo `.env.local`.
  2. Agregar las direcciones de regreso (redirect URIs): la local (`http://localhost:3000/callback`) y la de su link de Vercel (`https://[su-link]/callback`).
  3. Activar Google como forma de entrar, si la ficha lo dice.
- Prueba en local con `npm run dev` antes de publicar.

## 4. Publica

1. Guíalo para poner las mismas variables en Vercel (Settings → Environment Variables), con `NEXT_PUBLIC_WORKOS_REDIRECT_URI` apuntando a su link de Vercel.
2. `npm run build`, commit y push.
3. Pídele que pruebe el login desde su link publicado.

## 5. Verifica el entregable

- El login funciona en el link publicado.
- Marca la Capa 2 como lista en `PROGRESO.md` y guarda en GitHub.
- Sugiere la dinámica: "Pídele a otra pareja que cree una cuenta en tu producto."
- Siguiente: `/capa-3-datos`.
