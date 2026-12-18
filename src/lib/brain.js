// Cerebro de Sports.AI: guarda solo el flujo del pie y el calzado (prueba de la huella, modelos y foto).
// Todo lo demás lo responde la IA de OpenRouter (src/lib/ia.ts). Corre en el servidor (src/app/api/chat/route.ts).

const OCUPADO = 'Uy, la IA está atendiendo a mucha gente en este momento. Intenta otra vez en unos segundos. 🙏';
const PRUEBA_PIE = 'Para saber cómo es tu pie, haz la prueba de la huella:\n\n1. Moja la planta del pie.\n2. Pisa una hoja de papel o el piso seco.\n3. Mira la huella:\n• Se marca toda la planta: pie plano.\n• Se ve una curva en el medio: pie neutro.\n• Casi solo se ven el talón y la punta: pie cavo (arco alto).';

class Brain {
  constructor(state) {
    this.state = state;
    this.K = this.kb();
  }

  kb() {
const norm = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const has = (t, words) => words.some((w) => t.indexOf(w) !== -1);
const SPORTS = [
  { k: 'futbol', label: 'Fútbol', w: ['futbol', 'soccer', 'futsal', 'microfutbol', 'banquitas'], focus: 'velocidad' },
  { k: 'basket', label: 'Baloncesto', w: ['baloncesto', 'basket', 'basquet'], focus: 'salto' },
  { k: 'atletismo', label: 'Atletismo', w: ['atletismo', 'atleta', 'correr', 'velocista', 'fondista', 'maraton', 'vallas', 'pista'], focus: 'velocidad' },
  { k: 'voley', label: 'Voleibol', w: ['voleibol', 'voley', 'volley'], focus: 'salto' },
  { k: 'natacion', label: 'Natación', w: ['natacion', 'nadar', 'nadador', 'piscina'], focus: 'resistencia' },
  { k: 'ciclismo', label: 'Ciclismo', w: ['ciclismo', 'ciclista', 'bicicleta', 'bici', 'mtb'], focus: 'resistencia' },
  { k: 'tenis', label: 'Tenis', w: ['tenis'], focus: 'agilidad' }
];
const POSITIONS = {
  futbol: [['Portero', ['portero', 'arquero', 'golero']], ['Defensa', ['defensa', 'central', 'lateral', 'zaguero', 'defensor']], ['Volante', ['volante', 'mediocampista', 'medio', 'enganche', 'creativo']], ['Delantero', ['delantero', 'punta', 'extremo', 'atacante', 'goleador']]],
  basket: [['Base', ['base', 'armador']], ['Escolta', ['escolta']], ['Alero', ['alero']], ['Pívot', ['pivot', 'poste', 'center']]],
  atletismo: [['Velocista', ['velocista', '100', '200', 'sprint', 'vallas']], ['Fondista', ['fondista', 'fondo', 'maraton', '5k', '10k']], ['Saltador', ['saltador', 'salto largo', 'salto alto', 'triple']], ['Lanzador', ['lanzador', 'bala', 'disco', 'jabalina']]],
  voley: [['Colocador', ['colocador', 'armador']], ['Líbero', ['libero']], ['Central', ['central']], ['Atacante', ['atacante', 'opuesto', 'punta', 'rematador']]]
};
const SHOE_MODELS = {
  futbol: [
    [['Adidas', 'Predator', 'Horma más ancha y estable, con buen soporte en el mediopié. Admite plantilla con arco.'], ['Mizuno', 'Morelia Neo', 'Cuero suave que se adapta al pie ancho o plano y no aprieta el arco.'], ['Nike', 'Tiempo Legend', 'Estable y cómodo; deja espacio para una plantilla de soporte.']],
    [['Adidas', 'F50', 'Ultraligero y ajustado: ideal para velocidad y arranques explosivos.'], ['Nike', 'Mercurial Vapor', 'Ligero y con tracción agresiva para cambios de ritmo.'], ['Puma', 'Future', 'Ajuste adaptable al empeine; da control de balón para volantes.']],
    [['Adidas', 'Copa Pure', 'Cuero acolchado que reparte la presión del arco alto.'], ['Nike', 'Tiempo Legend', 'Más amortiguación que otros guayos; reduce el impacto en talón y antepié.'], ['Mizuno', 'Morelia Neo', 'Suela flexible y cuero que amortigua cada pisada.']]
  ],
  atletismo: [
    [['ASICS', 'Gel-Kayano', 'Estabilidad que controla la pronación típica del pie plano.'], ['Brooks', 'Adrenaline GTS', 'Sistema de guía que mantiene la rodilla alineada al correr.'], ['Saucony', 'Guide', 'Soporte medial y buena amortiguación para entrenar todos los días.']],
    [['Nike', 'Pegasus', 'Versátil y cómoda para rodajes y series.'], ['Adidas', 'Adizero Boston', 'Ligera y reactiva para trabajar ritmo.'], ['ASICS', 'Novablast', 'Mucho rebote para entrenar con alegría.']],
    [['ASICS', 'Gel-Nimbus', 'Máxima amortiguación para el impacto que no absorbe el arco alto.'], ['Hoka', 'Clifton', 'Suela gruesa y blanda; protege talón y antepié.'], ['Brooks', 'Glycerin', 'Pisada suave y neutra, sin corrección.']]
  ],
  basket: [
    [['Nike', 'LeBron', 'Base ancha y estable, mucha sujeción para el pie plano.'], ['Adidas', 'Harden Vol.', 'Horma amplia y buena contención lateral.'], ['Jordan', 'Air Jordan', 'Soporte de tobillo y mediopié para aterrizar seguro.']],
    [['Nike', 'G.T. Cut', 'Ligera y pegada al piso para cambios de dirección.'], ['Under Armour', 'Curry', 'Baja y rápida, ideal para bases y escoltas.'], ['Adidas', 'Anthony Edwards (AE)', 'Equilibrio entre amortiguación y respuesta.']],
    [['Nike', 'G.T. Jump', 'Amortiguación pensada para saltar y caer protegido.'], ['Nike', 'LeBron', 'Mucha amortiguación en todo el pie.'], ['Adidas', 'Harden Vol.', 'Espuma gruesa que suaviza los aterrizajes.']]
  ],
  voley: [
    [['Mizuno', 'Wave Momentum', 'Estabilidad lateral y soporte para pie plano.'], ['ASICS', 'Gel-Rocket', 'Estable y económica para empezar.'], ['ASICS', 'Sky Elite FF', 'Buena base para saltar y caer alineado.']],
    [['ASICS', 'Sky Elite FF', 'Ligera y reactiva para saltar más.'], ['Mizuno', 'Wave Lightning', 'Rápida en los desplazamientos cortos.'], ['Nike', 'Zoom Hyperace', 'Agarre y respuesta en la cancha.']],
    [['Mizuno', 'Wave Momentum', 'Placa Wave que amortigua cada caída.'], ['ASICS', 'Netburner Ballistic FF', 'Espuma suave para el arco alto.'], ['ASICS', 'Sky Elite FF', 'Amortiguación en el antepié para saltar.']]
  ],
  tenis: [
    [['ASICS', 'Gel-Resolution', 'Muy estable en los desplazamientos laterales.'], ['Adidas', 'Barricade', 'Soporte firme y suela muy duradera.'], ['Nike', 'Vapor Pro', 'Sujeción del mediopié a buen precio.']],
    [['Nike', 'Vapor Pro', 'Ligera para moverse rápido en la cancha.'], ['ASICS', 'Solution Speed FF', 'Rápida y reactiva.'], ['Adidas', 'Barricade', 'Durable para entrenar mucho.']],
    [['ASICS', 'Gel-Resolution', 'Gel en talón y antepié para amortiguar.'], ['ASICS', 'Gel-Challenger', 'Cómoda y acolchada.'], ['Adidas', 'Barricade', 'Buena amortiguación y estabilidad.']]
  ],
  ciclismo: [
    [['Specialized', 'S-Works Torch', 'Horma ancha disponible; úsala con plantilla de arco.'], ['Shimano', 'RC', 'Suela rígida que transmite toda tu fuerza al pedal.'], ['Fizik', 'Tempo', 'Cómoda para rodajes largos.']],
    [['Shimano', 'RC', 'Suela rígida y ajuste preciso.'], ['Specialized', 'S-Works Torch', 'Ligera y eficiente.'], ['Fizik', 'Tempo', 'Buena relación precio y comodidad.']],
    [['Specialized', 'S-Works Torch', 'Combínala con plantilla de arco alto.'], ['Shimano', 'RC', 'Ajuste con rueda que no presiona el empeine alto.'], ['Fizik', 'Tempo', 'Interior acolchado para el arco alto.']]
  ],
  natacion: [
    [['Nike', 'Metcon', 'Base plana y estable para el gimnasio fuera del agua.'], ['Reebok', 'Nano', 'Estable para trabajo de fuerza.'], ['Chanclas', 'Antideslizantes', 'Para caminar seguro en la piscina.']],
    [['Nike', 'Metcon', 'Para la preparación física en seco.'], ['Reebok', 'Nano', 'Versátil para fuerza y saltos.'], ['Chanclas', 'Antideslizantes', 'Para caminar seguro en la piscina.']],
    [['Nike', 'Pegasus', 'Amortiguada para el trabajo en seco.'], ['Reebok', 'Nano', 'Para fuerza en el gimnasio.'], ['Chanclas', 'Antideslizantes', 'Para caminar seguro en la piscina.']]
  ],
  _: [
    [['Brooks', 'Adrenaline GTS', 'Estabilidad para pie plano en cualquier entreno.'], ['ASICS', 'Gel-Kayano', 'Controla la pronación.'], ['Nike', 'Metcon', 'Base estable para el gimnasio.']],
    [['Nike', 'Pegasus', 'Versátil para entrenar.'], ['Nike', 'Metcon', 'Para fuerza en el gimnasio.'], ['Adidas', 'Ultraboost', 'Cómoda para el día a día.']],
    [['ASICS', 'Gel-Nimbus', 'Máxima amortiguación para el arco alto.'], ['Hoka', 'Clifton', 'Suela blanda que protege del impacto.'], ['Adidas', 'Ultraboost', 'Espuma suave y cómoda.']]
  ]
};
// Fotos con licencia libre (Wikimedia Commons), guardadas en public/calzado/. Son de referencia:
// muestran el tipo de calzado, no siempre el modelo exacto. [archivo, nombre, autor, licencia, enlace]
const F = {
  tacos: ['futbol.jpg', 'Tacos · cancha natural', 'Andy Hay', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Football_boots_(3293104040).jpg'],
  multitaco: ['multitaco.jpg', 'Multitaco · cancha sintética', 'Flickr 81571077@N00', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Football_Shoes_(2520854876).jpg'],
  plantilla: ['plantilla.jpg', 'Plantilla con soporte de arco', 'Cogitato', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Footbalance_Insole.jpg'],
  correr: ['correr.jpg', 'Zapatilla de entrenamiento', 'JSFarman', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Brooks_Adrenaline_GTS_18.jpg'],
  competencia: ['atletismo.jpg', 'Zapatilla ligera de competencia', 'SUNSmania41', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Adidas_Adizero_Boston_12_Taipei_Marathon_Collaboration_Edition.jpeg'],
  clavos: ['clavos.jpg', 'Clavos de pista', 'Santeri Viinamäki', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Nike_track_spikes.jpg'],
  alta: ['basket-alta.jpg', 'Caña alta · más soporte de tobillo', 'Dwbrodsky', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Under_Armour_Black_Ice.jpg'],
  baja: ['basket-baja.jpg', 'Caña baja · más rapidez', 'Tdorante10', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Stanton_Street_Courts_td_(2019-02-26)_34_-_Nike_Kobe_A.D._2017.jpg'],
  voley: ['voleibol.jpg', 'Tenis de voleibol', 'israelavila', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:AcTiger_(5087991267).jpg'],
  dura: ['tenis.jpg', 'Zapatilla para cancha dura', 'Warinhari', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Asics_Gel_Court_Bella_Femme.jpg'],
  ruta: ['ciclismo.jpg', 'Zapatilla de ruta', 'Ludwik o', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Buty_specialized.jpg'],
  mtb: ['ciclismo-mtb.jpg', 'Zapatilla de montaña', 'Bigstones', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Mtb_shoes_for_clipless_pedals.jpg'],
  calas: ['calas.jpg', 'Calas · vista de la suela', 'Bastian Fuhrmann', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Bild_eines_Cleats.jpg'],
  entreno: ['entreno.jpg', 'Zapatilla de entrenamiento', 'IceCreamForEveryone', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Altra_trail_running_shoe,_Lone_Peak,_side_view.jpg'],
  paraCorrer: ['correr.jpg', 'Zapatilla para correr', 'JSFarman', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Brooks_Adrenaline_GTS_18.jpg']
};
// Galería de tipos de calzado por deporte (hasta 4 fotos).
const SHOE_GALLERY = {
  futbol: [F.tacos, F.multitaco, F.plantilla],
  atletismo: [F.correr, F.competencia, F.clavos, F.plantilla],
  basket: [F.alta, F.baja, F.plantilla],
  voley: [F.voley, F.plantilla],
  tenis: [F.dura, F.plantilla],
  ciclismo: [F.ruta, F.mtb, F.calas],
  _: [F.entreno, F.paraCorrer, F.plantilla]
};
const POS_TIP = {
  Delantero: 'Como delantero, prioriza ligereza y tracción para arrancar: F50 o Mercurial son las más rápidas.', Volante: 'Como volante, busca control de balón y comodidad para 90 minutos: Puma Future o Predator.', Defensa: 'Como defensa, prioriza estabilidad y protección en los choques: Predator o Tiempo.', Portero: 'Como portero, busca estabilidad y buen agarre lateral: Predator te da control en saques y despejes.',
  Base: 'Como base, elige calzado bajo y rápido para cambios de dirección.', Escolta: 'Como escolta, busca agarre y ligereza para salir de bloqueos.', Alero: 'Como alero, equilibra amortiguación y velocidad.', 'Pívot': 'Como pívot, prioriza amortiguación y soporte de tobillo para el rebote.',
  Velocista: 'Para competir en pista usa clavos de velocidad; los modelos de arriba son para entrenar.', Fondista: 'Para competir, una zapatilla ligera de carrera; para entrenar, las de arriba.', Saltador: 'Para competir usa clavos de salto específicos de tu prueba.', Lanzador: 'Para competir usa calzado de lanzamiento con suela lisa para girar.',
  Colocador: 'Como colocador, busca rapidez en desplazamientos cortos.', 'Líbero': 'Como líbero, prioriza agarre y estabilidad baja para defender.', Central: 'Como central, prioriza amortiguación para tantos saltos de bloqueo.', Atacante: 'Como atacante, busca rebote en el antepié para saltar más.'
};
const findIn = (t, list) => { const f = list.find((x) => has(t, x[1])); return f ? f[0] : null; };

    return { norm, has, SPORTS, POSITIONS, SHOE_MODELS, SHOE_GALLERY, POS_TIP, findIn };
  }

  who(c) { return (c.pos ? c.pos.toLowerCase() + ' de ' : '') + (c.spKey ? c.sportLabel.toLowerCase() : (c.sportLabel || 'tu deporte')); }

  parseSport(raw, c) {
    const { norm, has, SPORTS, POSITIONS, findIn } = this.K;
    const t = norm(raw);
    const sp = SPORTS.find((x) => has(t, x.w));
    if (sp) { c.spKey = sp.k; c.sportLabel = sp.label; c.pos = POSITIONS[sp.k] ? findIn(t, POSITIONS[sp.k]) : null; return true; }
    const guess = raw.split(/[,.;?¿]| y | soy | de /)[0].trim();
    const noEsDeporte = /^(quiero|necesito|me falta|mas |más |mejorar|no se|no sé|como|cómo|que|qué|cual|cuál|plano|neutro|cavo)/i.test(guess);
    if (guess && guess.length < 30 && guess.split(' ').length <= 3 && !noEsDeporte) { c.spKey = null; c.sportLabel = guess; c.pos = null; return true; }
    return false;
  }

  shoes(c) {
    const { SHOE_MODELS, POS_TIP } = this.K;
    const SITES = { Adidas: (q) => 'https://www.adidas.co/search?q=' + q, Nike: (q) => 'https://www.nike.com/w?q=' + q, Jordan: (q) => 'https://www.nike.com/w?q=' + q };
    const set = SHOE_MODELS[c.spKey && SHOE_MODELS[c.spKey] ? c.spKey : '_'][c.foot];
    const FT = ['plano', 'neutro', 'cavo'][c.foot];
    const text = 'Para ' + this.who(c) + ' con pie ' + FT + ' te recomiendo:\n\n' + set.map((m, i) => (i + 1) + '. ' + m[0] + ' ' + m[1] + ': ' + m[2]).join('\n') + '\n\n' + (POS_TIP[c.pos] || 'Pruébatelos con las medias que usas para entrenar.') + (c.foot === 0 ? ' Con pie plano, suma una plantilla con soporte de arco.' : c.foot === 2 ? ' Con pie cavo, una plantilla acolchada ayuda mucho.' : '');
    const links = [];
    set.forEach((m) => {
      const q = encodeURIComponent(m[0] === 'Chanclas' ? 'chanclas antideslizantes piscina' : m[0] + ' ' + m[1]);
      if (SITES[m[0]]) links.push({ label: m[0] + ' ' + m[1], url: SITES[m[0]](encodeURIComponent(m[1])) });
      else links.push({ label: 'Precios ' + (m[0] === 'Chanclas' ? 'chanclas' : m[1]), url: 'https://www.google.com/search?tbm=shop&q=' + q });
    });
    const fotos = this.K.SHOE_GALLERY[c.spKey] || this.K.SHOE_GALLERY._;
    const galeria = fotos.slice(0, 4).map((f) => ({ src: '/calzado/' + f[0], alt: f[1], credito: f[2] + ' · ' + f[3], fuente: f[4] }));
    return { text, links, galeria };
  }

  noCal() { return 'La dejé guardada aquí en el chat, pero todavía no tienes Google Calendar conectado. Toca tu inicial, arriba a la derecha, conéctalo y te la agendo.'; }


  footOf(t) {
    const { has } = this.K;
    return has(t, ['plano']) ? 0 : has(t, ['cavo', 'arco alto']) ? 2 : has(t, ['neutro', 'normal']) ? 1 : null;
  }

  /** El flujo del calzado: deporte → tipo de pie → modelos con foto. */
  calzado(stage, raw, c) {
    const { norm, has } = this.K;
    const t = norm(raw);
    const listo = () => { const r = this.shoes(c); return { text: r.text, links: r.links, galeria: r.galeria, mode: null, stage: null }; };
    if (has(t, ['no se', 'no sé', 'como se', 'como saber', 'como lo se', 'huella', 'prueba'])) {
      return { text: PRUEBA_PIE + '\n\n¿Cuál te salió?', mode: 'shoe', stage: c.sportLabel ? 'foot' : 'sport', chips: ['Plano', 'Neutro', 'Cavo'] };
    }
    if (stage === 'sport' || !c.sportLabel) {
      this.parseSport(raw, c);
      const f = this.footOf(t);
      if (f !== null) c.foot = f;
      if (!c.sportLabel) return { text: '¿Qué deporte practicas y en qué posición? Por ejemplo: fútbol, soy volante.', mode: 'shoe', stage: 'sport' };
      if (c.foot !== undefined && c.foot !== null) return listo();
      return { text: 'Perfecto, ' + this.who(c) + '. ¿Y cómo es tu pie: plano, neutro o cavo?', mode: 'shoe', stage: 'foot', chips: ['Plano', 'Neutro', 'Cavo', 'No sé'] };
    }
    const f = this.footOf(t);
    if (f === null) return null;
    c.foot = f;
    return listo();
  }

  respond(raw) {
    const { norm, has } = this.K;
    const s = this.state;
    const c = Object.assign({}, s.ctx);
    const t = norm(raw).trim();
    const pregunta = /[?¿]/.test(raw);
    const deCalzado = has(t, ['guayo', 'zapat', 'calzado', 'tenis para', 'tenis de', 'botines', 'spikes', 'clavos']);
    const dePie = has(t, ['tipo de pie', 'mi pie', 'pie plano', 'pie cavo', 'pie neutro', 'huella', 'pisada', 'arco del pie']);
    let r = null;
    if (s.mode === 'shoe') {
      // Respuesta dentro del flujo del calzado. Si pregunta otra cosa, responde la IA.
      const sigue = this.footOf(t) !== null || deCalzado || dePie || (!pregunta && s.stage === 'sport') || has(t, ['no se', 'no sé']);
      if (sigue) r = this.calzado(s.stage, raw, c);
    } else if (deCalzado) {
      r = this.calzado(c.sportLabel ? 'foot' : 'sport', raw, c);
    } else if (dePie && (has(t, ['como se', 'como saber', 'que tipo', 'cual es mi', 'como es mi', 'tengo']) || pregunta)) {
      r = { text: PRUEBA_PIE + '\n\nCuando sepas tu tipo de pie, pregúntame qué calzado te sirve para tu deporte y te muestro modelos con foto.', mode: null, stage: null, chips: ['¿Qué guayos me sirven?'] };
    }
    if (!r) r = { libre: true, text: OCUPADO, mode: null, stage: null };
    return { msg: { role: 'bot', text: r.text, links: r.links || [], img: r.img || null, ...(r.galeria ? { galeria: r.galeria } : {}) }, mode: r.mode ?? null, stage: r.stage ?? null, ctx: c, chips: r.chips || [], libre: r.libre === true };
  }
}

/**
 * Responde un mensaje del deportista.
 * @param {{ text: string, mode: string | null, stage: string | null, ctx: Record<string, unknown> }} input
 * @returns {{ msg: { role: 'bot', text: string, links: { label: string, url: string }[], img: { src: string, alt: string, credito: string, fuente: string } | null, galeria?: { src: string, alt: string, credito: string, fuente: string }[] }, mode: string | null, stage: string | null, ctx: Record<string, unknown>, chips: string[], libre: boolean }}
 */
export function reply(input) {
  const brain = new Brain({ mode: input.mode, stage: input.stage, ctx: input.ctx || {} });
  return brain.respond(input.text);
}
