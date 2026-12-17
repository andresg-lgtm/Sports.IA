// Fotos de comidas y bebidas para las respuestas de nutrición.
// Fotos con licencia libre (Wikimedia Commons), guardadas en public/nutricion/. Son de referencia.
// [archivo, nombre, palabras que la identifican, autor, licencia, enlace]
export type FotoComida = { src: string; alt: string; credito: string; fuente: string };

const FOTOS_COMIDA: [string, string, string[], string, string, string][] = [
  ["banano.jpg", "Banano", ["banano", "banana"], "Krzysztof Golik", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bananas_on_black_background_02.jpg"],
  ["avena.jpg", "Avena", ["avena"], "Bodhi Peace", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Cooked_oatmeal_in_bowl_3.jpg"],
  ["arroz.jpg", "Arroz", ["arroz"], "Ocdp", "CC0", "https://commons.wikimedia.org/wiki/File:Meshi_001.jpg"],
  ["pollo.jpg", "Pollo", ["pollo", "pechuga"], "Gerda Arendt", "CC0", "https://commons.wikimedia.org/wiki/File:Grilled_chicken_breast,_Santo_Domingo,_La_Palma.jpg"],
  ["huevos.jpg", "Huevos", ["huevo"], "Ramesh NG", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Boiled_Egg_-_Crossection.jpg"],
  ["pasta.jpg", "Pasta", ["pasta", "espagueti", "spaghetti"], "HaJunkiyada", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Spaghetti_bolognese_with_peas.jpg"],
  ["papa.jpg", "Papa", ["papa", "patata"], "benjgibbs", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Boiled,_floury_potatoes_(5299865427).jpg"],
  ["yogur.jpg", "Yogur", ["yogur", "yogurt", "kumis"], "Jumbocombo0811", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Yogurt_fruit_bowl.jpg"],
  ["frutos.jpg", "Frutos secos", ["frutos secos", "nuez", "nueces", "almendra", "mani", "marañon"], "NIAID", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Bowl_of_Cashews_and_Almonds_(48140118636).jpg"],
  ["agua.jpg", "Agua", ["agua"], "Mia Gaitanidis", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Glass_of_water,_detail.jpg"],
  ["hidratante.jpg", "Bebida hidratante", ["hidratante", "isotonica", "electrolito", "suero oral"], "Lucasdmitchell", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Korean_Low_Calorie_Gatorade_(Blue_Bolt_flavor).jpg"],
  ["jugo.jpg", "Jugo natural", ["jugo", "zumo"], "Rebeloasisx", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Glass_of_Fresh_Orange_Juice.jpg"],
];

const MAX_FOTOS = 4;

/** Quita tildes y pasa a minúsculas, para comparar palabras. */
function normal(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** ¿La pregunta es de comida o bebida? */
export function esPreguntaDeNutricion(pregunta: string): boolean {
  return /\bque (como|tomo|ceno|almuerzo)\b|\b(comer|comida|comidas|desayun\w*|almuerz\w*|cena|cenar|merienda\w*|nutri\w*|dieta|beber|bebida\w*|tomar|hidrat\w*|agua|proteina\w*|carbohidrato\w*|snack\w*|alimenta\w*)\b/.test(normal(pregunta));
}

/** Busca qué comidas de la lista menciona la respuesta, en orden de aparición (máximo 4). */
export function fotosDeComidas(respuesta: string): FotoComida[] {
  const t = normal(respuesta);
  return FOTOS_COMIDA.flatMap(([archivo, nombre, palabras, autor, licencia, fuente]) => {
    const pos = palabras
      .map((p) => t.search(new RegExp(`(^|[^a-zñ])${normal(p)}(s|es)?([^a-zñ]|$)`)))
      .filter((i) => i >= 0);
    if (pos.length === 0) return [];
    return [{ pos: Math.min(...pos), foto: { src: `/nutricion/${archivo}`, alt: nombre, credito: `${autor} · ${licencia}`, fuente } }];
  })
    .sort((a, b) => a.pos - b.pos)
    .slice(0, MAX_FOTOS)
    .map((x) => x.foto);
}
