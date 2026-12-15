// Contenido de la landing. En la Capa 1, Claude cambia este archivo con la información de tu FICHA.md.
// Puedes pedirle cambios con tus palabras: "cambia el título", "agrega un paso", "usa colores más alegres".

export const producto = {
  nombre: "Tu producto",
  // Frase del proyecto: ¿Qué es? → ¿Para quién? → ¿Qué soluciona?
  titulo: "Aquí va lo que hace tu producto, en una frase",
  subtitulo:
    "Para quién es y qué problema le soluciona. En la Capa 1 Claude lo escribe con la información de tu ficha.",
  botonPrincipal: "Pruébalo",
  pasos: [
    { titulo: "Paso 1", texto: "Qué hace la persona primero." },
    { titulo: "Paso 2", texto: "Qué pasa después." },
    { titulo: "Paso 3", texto: "Qué consigue al final." },
  ],
  beneficios: [
    { titulo: "Beneficio 1", texto: "Por qué alguien lo usaría." },
    { titulo: "Beneficio 2", texto: "Qué lo hace diferente." },
    { titulo: "Beneficio 3", texto: "Qué gana quien lo usa." },
  ],
  // Colores de tu marca. La base es neutra a propósito: en la Capa 1 se cambian por los tuyos.
  colores: {
    principal: "#111827",
    secundario: "#6B7280",
  },
};
