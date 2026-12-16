// Cerebro de Sports.AI: decide qué responder en el chat.
// Corre en el servidor (src/app/api/chat/route.ts). Las respuestas están escritas a mano:
// más adelante se puede reemplazar por un modelo de IA sin cambiar la pantalla.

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
const SPEC = {
  futbol: { Delantero: [['Definición frente al arco', '4 series × 8 remates con ambas piernas'], ['Desmarque y arranque al espacio', '3 series × 6 arranques de 15 m']], Volante: [['Rondos de pase', '4 series × 3 min, a uno o dos toques'], ['Conducción con cambio de ritmo', '3 series × 6 repeticiones de 30 m']], Defensa: [['Duelos 1 contra 1', '3 series × 6 duelos de 30 s'], ['Juego aéreo', '3 series × 8 saltos de cabeceo']], Portero: [['Reflejos y blocaje', '4 series × 10 balones'], ['Desplazamiento lateral y estirada', '4 series × 6 repeticiones por lado']], _: [['Conducción y pase', '4 series × 3 min'], ['Remate a portería', '3 series × 8 remates']] },
  basket: { Base: [['Manejo con dos balones', '4 series × 45 s'], ['Penetración y pase', '3 series × 6 repeticiones por lado']], Escolta: [['Tiro tras bote', '5 series × 10 lanzamientos'], ['Salidas de bloqueo', '3 series × 6 repeticiones']], Alero: [['Tiro de media distancia', '5 series × 10 tiros'], ['Entrada a canasta por ambos lados', '4 series × 6 entradas']], 'Pívot': [['Movimientos de poste bajo', '4 series × 8 repeticiones'], ['Rebote ofensivo y defensivo', '4 series × 10 saltos']], _: [['Tiro libre', '5 series × 10 tiros'], ['Bandejas', '4 series × 8 bandejas']] },
  atletismo: { Velocista: [['Salidas de tacos', '3 series × 4 salidas de 20 m'], ['Técnica de carrera (A, B, C)', '3 series × 20 m de cada ejercicio']], Fondista: [['Rodaje continuo', '1 serie × 35 minutos a ritmo suave'], ['Cambios de ritmo', '2 series × 3 repeticiones de 2 min']], Saltador: [['Carrera de impulso', '3 series × 2 carreras'], ['Batida y técnica de vuelo', '5 series × 4 saltos']], Lanzador: [['Técnica de lanzamiento', '5 series × 6 lanzamientos'], ['Lanzamiento de balón medicinal', '4 series × 8 lanzamientos']], _: [['Técnica de carrera', '3 series × 20 m'], ['Progresivos', '1 serie × 4 repeticiones de 80 m']] },
  voley: { Colocador: [['Colocación a distintas zonas', '5 series × 10 colocaciones'], ['Desplazamiento a la red', '3 series × 6 repeticiones de 20 s']], Atacante: [['Remate con aproximación', '5 series × 6 remates'], ['Saltos de bloqueo', '4 series × 8 saltos']], Central: [['Bloqueo y desplazamiento', '4 series × 8 repeticiones'], ['Ataque rápido', '5 series × 6 ataques']], 'Líbero': [['Recepción de saque', '5 series × 10 recepciones'], ['Defensa con caídas', '4 series × 6 repeticiones']], _: [['Recepción y pase', '5 series × 10 repeticiones'], ['Saque', '4 series × 10 saques']] },
  natacion: { _: [['Técnica de brazada', '2 series × 4 repeticiones de 50 m suave'], ['Series de ritmo', '2 series × 3 repeticiones de 100 m · pausa 30 s']] },
  ciclismo: { _: [['Rodaje de base', '1 serie × 60 minutos en zona suave'], ['Intervalos en subida', '5 series × 3 min']] },
  tenis: { _: [['Golpes de fondo', '4 series × 3 min de drive y revés'], ['Saque', '4 series × 10 saques por lado']] },
  _: { _: [['Técnica de tu deporte', '4 series × 5 min de trabajo específico'], ['Gesto deportivo principal', '4 series × 10 repeticiones con tu entrenador']] }
};
const FOCUS = [
  ['velocidad', 'Velocidad', ['velocidad', 'rapido', 'rapidez', 'sprint', 'arranque', 'explosiv', 'lento'], [['Sprints de 30 m', '2 series × 3 sprints · pausa 90 s'], ['Arranques desde parado', '5 series × 2 arranques de 10 m']]],
  ['fuerza', 'Fuerza', ['fuerza', 'fuerte', 'choque', 'potencia', 'musculo', 'debil'], [['Sentadilla trasera', '4 series × 6 repeticiones · pausa 2 min'], ['Peso muerto rumano', '3 series × 8 repeticiones']]],
  ['salto', 'Salto', ['salto', 'saltar', 'cabeceo', 'cabeza', 'vertical', 'rebote'], [['Saltos al cajón', '4 series × 5 saltos'], ['Saltos sobre vallas', '4 series × 6 saltos']]],
  ['resistencia', 'Resistencia', ['resistencia', 'cansa', 'aguant', 'cardio', 'aire', 'fisico', 'ahogo'], [['Intervalos de 400 m', '2 series × 3 repeticiones · pausa 1 min'], ['Fartlek', '3 series × 5 min cambiando el ritmo']]],
  ['agilidad', 'Agilidad', ['agilidad', 'agil', 'cambio de direccion', 'regate', 'reaccion', 'coordinacion'], [['Escalera de agilidad', '4 series × 4 pasadas'], ['Conos con cambio de dirección', '3 series × 6 repeticiones de 20 m']]],
  ['tecnica', 'Técnica', ['tecnica', 'control', 'pase', 'tiro', 'definicion', 'punteria', 'precision', 'toque', 'fallo'], [['Repetición del gesto técnico', '4 series × 10 repeticiones, con corrección en video'], ['Ejercicio de precisión', '3 series × 10 repeticiones']]],
  ['flex', 'Flexibilidad', ['flexib', 'movilidad', 'elastic', 'estir', 'rigido'], [['Movilidad de cadera y tobillo', '2 series × 10 repeticiones por lado'], ['Estiramientos dinámicos', '2 series × 10 repeticiones por ejercicio']]]
];
const INJ = [['Tobillo', ['tobillo']], ['Rodilla', ['rodilla', 'menisco', 'ligamento']], ['Isquiotibiales', ['isquio', 'posterior']], ['Hombro', ['hombro']], ['Espalda', ['espalda', 'lumbar']], ['Pantorrilla', ['pantorrilla', 'gemelo']], ['Cuádriceps', ['cuadriceps', 'muslo']], ['Muñeca', ['muneca', 'mano']], ['Cadera', ['cadera', 'ingle', 'pubalgia']]];
const SPECIALISTS = [['Fisioterapeuta', ['fisio', 'terapia']], ['Nutricionista', ['nutri', 'dieta', 'comida']], ['Ortopedista', ['ortoped', 'hueso', 'fractura']], ['Psicólogo deportivo', ['psico', 'ansiedad', 'nervios', 'mental']], ['Podólogo', ['podolog', 'pie']]];
const SHOES = [
  [['Soporte de arco', 'Plantilla o calzado con arco firme'], ['Contrafuerte de talón', 'Que el talón no se vaya hacia adentro'], ['Horma', 'Ancha y estable'], ['Tenis de entreno', 'Modelo de estabilidad'], ['Revisión', 'Valoración con podólogo']],
  [['Horma estándar', 'Sin corrección especial'], ['Peso', 'Ligero para tu posición'], ['Tenis de entreno', 'Modelo neutro con buena amortiguación'], ['Talla', 'Deja un dedo de espacio al frente'], ['Cambio', 'Renueva el calzado cada temporada']],
  [['Amortiguación', 'Extra en talón y antepié'], ['Suela flexible', 'Para absorber mejor el impacto'], ['Plantilla', 'Acolchada'], ['Tenis de entreno', 'Modelo neutro muy amortiguado'], ['Revisión', 'Valoración con podólogo']]
];
const MEALS = [
  ['Ganar masa muscular', ['masa', 'musculo', 'subir', 'volumen', 'engordar'], [['Desayuno', 'Huevos, arepa o pan integral y fruta'], ['Antes de entrenar', 'Banano con mantequilla de maní'], ['Después de entrenar', 'Batido o yogur con proteína y avena'], ['Almuerzo', 'Carne o pollo, arroz, fríjoles y ensalada'], ['Cena', 'Pescado, papa y verduras']]],
  ['Energía para competir', ['energia', 'competir', 'rendir', 'partido', 'cansa'], [['Desayuno', 'Avena con fruta y una fuente de proteína'], ['Antes de entrenar (2 h)', 'Pasta o arroz con poca grasa'], ['Durante', 'Agua o bebida con electrolitos'], ['Después de entrenar', 'Fruta y yogur'], ['Cena', 'Proteína magra, arroz y ensalada']]],
  ['Recuperarme mejor', ['recuper', 'lesion', 'dolor'], [['Desayuno', 'Yogur, fruta roja y frutos secos'], ['Media mañana', 'Fruta y un puñado de nueces'], ['Almuerzo', 'Pescado, legumbres y verduras de colores'], ['Algo', 'Leche o kumis con fruta'], ['Cena', 'Proteína ligera y verduras']]],
  ['Controlar mi peso', ['peso', 'bajar', 'adelgaz', 'grasa'], [['Desayuno', 'Huevos, fruta y café o té'], ['Media mañana', 'Fruta o yogur natural'], ['Almuerzo', 'Media porción de arroz, proteína y mucha verdura'], ['Algo', 'Palitos de verdura o una fruta'], ['Cena', 'Proteína magra y verduras']]]
];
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
// Fotos con licencia libre (Wikimedia Commons). Son de referencia: muestran el tipo de calzado, no siempre el modelo exacto.
const SHOE_PHOTOS = {
  futbol: ['futbol.jpg', 'Guayos de fútbol Adidas Predator', 'Andy Hay', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Football_boots_(3293104040).jpg'],
  atletismo: ['atletismo.jpg', 'Zapatilla de correr Adidas Adizero Boston', 'SUNSmania41', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Adidas_Adizero_Boston_12_Taipei_Marathon_Collaboration_Edition.jpeg'],
  basket: ['baloncesto.jpg', 'Tenis de baloncesto Adidas', 'Peachyeung316', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:A_Pair_of_White_Adidas_Basketball_Shoe_Size_46.jpg'],
  voley: ['voleibol.jpg', 'Tenis de voleibol', 'israelavila', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:AcTiger_(5087991267).jpg'],
  tenis: ['tenis.jpg', 'Tenis para cancha ASICS Gel Court', 'Warinhari', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Asics_Gel_Court_Bella_Femme.jpg'],
  ciclismo: ['ciclismo.jpg', 'Zapatillas de ciclismo Specialized', 'Ludwik o', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Buty_specialized.jpg'],
  _: ['entreno.jpg', 'Zapatilla de entrenamiento', 'IceCreamForEveryone', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Altra_trail_running_shoe,_Lone_Peak,_side_view.jpg']
};
const POS_TIP = {
  Delantero: 'Como delantero, prioriza ligereza y tracción para arrancar: F50 o Mercurial son las más rápidas.', Volante: 'Como volante, busca control de balón y comodidad para 90 minutos: Puma Future o Predator.', Defensa: 'Como defensa, prioriza estabilidad y protección en los choques: Predator o Tiempo.', Portero: 'Como portero, busca estabilidad y buen agarre lateral: Predator te da control en saques y despejes.',
  Base: 'Como base, elige calzado bajo y rápido para cambios de dirección.', Escolta: 'Como escolta, busca agarre y ligereza para salir de bloqueos.', Alero: 'Como alero, equilibra amortiguación y velocidad.', 'Pívot': 'Como pívot, prioriza amortiguación y soporte de tobillo para el rebote.',
  Velocista: 'Para competir en pista usa clavos de velocidad; los modelos de arriba son para entrenar.', Fondista: 'Para competir, una zapatilla ligera de carrera; para entrenar, las de arriba.', Saltador: 'Para competir usa clavos de salto específicos de tu prueba.', Lanzador: 'Para competir usa calzado de lanzamiento con suela lisa para girar.',
  Colocador: 'Como colocador, busca rapidez en desplazamientos cortos.', 'Líbero': 'Como líbero, prioriza agarre y estabilidad baja para defender.', Central: 'Como central, prioriza amortiguación para tantos saltos de bloqueo.', Atacante: 'Como atacante, busca rebote en el antepié para saltar más.'
};
const findIn = (t, list) => { const f = list.find((x) => has(t, x[1])); return f ? f[0] : null; };

    return { norm, has, SPORTS, POSITIONS, SPEC, FOCUS, INJ, SPECIALISTS, MEALS, SHOE_MODELS, SHOE_PHOTOS, POS_TIP, findIn };
  }

  trivia(t) {
    const { has } = this.K;
    const y = (t.match(/\b(19[3-9]\d|20[0-2]\d)\b/) || [])[1];
    const WC = { 1930: 'Uruguay', 1934: 'Italia', 1938: 'Italia', 1950: 'Uruguay, con el famoso "Maracanazo" ante Brasil', 1954: 'Alemania Federal', 1958: 'Brasil, con un Pelé de 17 años', 1962: 'Brasil', 1966: 'Inglaterra', 1970: 'Brasil, con Pelé ganando su tercer Mundial', 1974: 'Alemania Federal', 1978: 'Argentina', 1982: 'Italia', 1986: 'Argentina, 3-2 a Alemania Federal: el Mundial de Maradona', 1990: 'Alemania Federal, 1-0 a Argentina', 1994: 'Brasil, que le ganó a Italia en penales (3-2) tras el 0-0', 1998: 'Francia, 3-0 a Brasil en París', 2002: 'Brasil. Le ganó 2-0 a Alemania en la final de Yokohama (Japón), con dos goles de Ronaldo, que además fue el goleador del torneo con 8. Fue su quinta estrella', 2006: 'Italia, que venció a Francia en penales (5-3) tras el 1-1', 2010: 'España, 1-0 a Países Bajos con gol de Iniesta en la prórroga', 2014: 'Alemania, 1-0 a Argentina en el Maracaná con gol de Götze en la prórroga. En ese Mundial James Rodríguez fue el goleador con 6 goles y Colombia llegó a cuartos', 2018: 'Francia, 4-2 a Croacia en Moscú', 2022: 'Argentina. Empató 3-3 con Francia en la final de Qatar y ganó 4-2 en penales; Messi fue el mejor jugador del torneo' };
    const CA = { 2001: 'Colombia, 1-0 a México en Bogotá con gol de Iván Ramiro Córdoba. Es el único título de Copa América de Colombia', 2004: 'Brasil', 2007: 'Brasil', 2011: 'Uruguay', 2015: 'Chile', 2016: 'Chile (Copa Centenario)', 2019: 'Brasil', 2021: 'Argentina, 1-0 a Brasil en el Maracaná', 2024: 'Argentina, 1-0 a Colombia en la final de Miami con gol de Lautaro Martínez en la prórroga' };
    const UCL = { 2019: 'Liverpool, 2-0 al Tottenham', 2020: 'Bayern Múnich, 1-0 al PSG', 2021: 'Chelsea, 1-0 al Manchester City', 2022: 'Real Madrid, 1-0 al Liverpool en París', 2023: 'Manchester City, 1-0 al Inter en Estambul', 2024: 'Real Madrid, 2-0 al Dortmund en Wembley', 2025: 'PSG, 5-0 al Inter en Múnich: su primera Champions' };
    const BO = { 2018: 'Luka Modrić', 2019: 'Lionel Messi', 2021: 'Lionel Messi', 2022: 'Karim Benzema', 2023: 'Lionel Messi', 2024: 'Rodri', 2025: 'Ousmane Dembélé' };
    const NBA = { 2022: 'Golden State Warriors', 2023: 'Denver Nuggets', 2024: 'Boston Celtics', 2025: 'Oklahoma City Thunder' };
    const TDF = { 2019: 'Egan Bernal, el primer latinoamericano en ganarlo', 2020: 'Tadej Pogačar', 2021: 'Tadej Pogačar', 2022: 'Jonas Vingegaard', 2023: 'Jonas Vingegaard', 2024: 'Tadej Pogačar', 2025: 'Tadej Pogačar' };
    const pick = (map, name, pr) => y ? (map[y] ? name + ' ' + y + ' ' + pr + ' ganó ' + map[y] + '.' : 'Ese año todavía no lo tengo en este prototipo; en la app real lo buscaría al momento.') : null;
    if (has(t, ['mundial', 'copa del mundo'])) {
      if (y === '2026') return 'El Mundial 2026 se jugó en Estados Unidos, México y Canadá. El resultado todavía no está cargado en este prototipo; la app real lo buscaría al momento.';
      if (y) return WC[y] ? 'El Mundial de ' + y + ' lo ganó ' + WC[y] + '.' : 'En ' + y + ' no hubo Mundial: se juega cada cuatro años (el último fue en 2026 y el anterior en 2022).';
      if (has(t, ['goleador', 'goles', 'gol'])) return 'El máximo goleador en la historia de los Mundiales es Miroslav Klose (Alemania), con 16 goles.';
      if (has(t, ['colombia'])) return 'El mejor Mundial de Colombia fue Brasil 2014: llegó a cuartos de final y James Rodríguez fue el goleador del torneo con 6 goles.';
      if (has(t, ['mas', 'cuantos'])) return 'Brasil es el país con más Mundiales: 5 (1958, 1962, 1970, 1994 y 2002). Le siguen Alemania e Italia con 4.';
    }
    if (has(t, ['copa america'])) return pick(CA, 'La Copa América', 'la') || 'Argentina tiene más Copas América: 16. Colombia la ganó una vez, en 2001.';
    if (has(t, ['champions', 'liga de campeones'])) return pick(UCL, 'La Champions', 'la') || 'El club con más Champions es el Real Madrid, con 15.';
    if (has(t, ['balon de oro', 'balones de oro'])) return pick(BO, 'El Balón de Oro', 'lo') || 'Lionel Messi es quien más Balones de Oro tiene: 8.';
    if (has(t, ['nba'])) {
      if (has(t, ['anotador', 'puntos'])) return 'El máximo anotador en la historia de la NBA es LeBron James.';
      return pick(NBA, 'El título de la NBA', 'lo') || 'Los Boston Celtics son el equipo con más títulos de la NBA: 18. Los siguen los Lakers con 17.';
    }
    if (has(t, ['tour de francia', 'tour de france'])) return pick(TDF, 'El Tour de Francia', 'lo') || 'Egan Bernal ganó el Tour en 2019, el primer latinoamericano en lograrlo. Los que más Tours tienen son Anquetil, Merckx, Hinault e Induráin, con 5 cada uno.';
    if (has(t, ['egan'])) return 'Egan Bernal ganó el Tour de Francia 2019, el primer latinoamericano en hacerlo, y el Giro de Italia 2021.';
    if (has(t, ['nairo'])) return 'Nairo Quintana ganó el Giro de Italia 2014 y la Vuelta a España 2016.';
    if (has(t, ['bolt', 'record de 100', 'record mundial de 100', '100 metros'])) return 'El récord mundial de los 100 metros es de Usain Bolt: 9,58 segundos, en Berlín 2009.';
    if (has(t, ['phelps'])) return 'Michael Phelps es el deportista con más oros olímpicos: 23 (y 28 medallas en total).';
    if (has(t, ['pele'])) return 'Pelé ganó 3 Mundiales con Brasil: 1958, 1962 y 1970. Es el único jugador con tres títulos.';
    if (has(t, ['olimpic'])) {
      if (has(t, ['colombia'])) return 'Colombia tiene oros olímpicos de María Isabel Urrutia (pesas, Sídney 2000, el primero), Mariana Pajón (BMX, 2012 y 2016), Caterine Ibargüen (triple salto, Río 2016) y Óscar Figueroa (pesas, Río 2016).';
      return 'Los últimos Juegos Olímpicos fueron París 2024. Los próximos de verano serán Los Ángeles 2028.';
    }
    if (has(t, ['pajon'])) return 'Mariana Pajón es bicampeona olímpica de BMX: Londres 2012 y Río 2016.';
    if (has(t, ['ibarguen'])) return 'Caterine Ibargüen ganó el oro olímpico en triple salto en Río 2016 y plata en Londres 2012.';
    return null;
  }

  faq(t) {
    const { has } = this.K;
    const food = /\b(comer|como|comida|comidas|alimento|alimentarme|desayun\w*|almuerz\w*|almorz\w*|snack|merienda|meriendo)\b/.test(t);
    const drink = /\b(tomar|tomo|beber|bebo|agua|hidrat\w*|electrolit\w*|bebida)\b/.test(t);
    const pre = /\b(antes|previo|pre)\b/.test(t), mid = /\b(durante|mientras|medio tiempo|entretiempo)\b/.test(t), post = /\b(despues|post|al terminar|luego de)\b/.test(t);
    const parts = [];
    if (has(t, ['agua fria', 'hielo', 'bano frio', 'inmersion', 'contraste'])) return 'El agua fría ayuda a sentir menos las piernas cargadas: 10 minutos en agua de 10 a 15 °C, o duchas de contraste (2 minutos caliente, 1 minuto fría, 3 o 4 veces). Úsala después de partidos o entrenos muy duros, no después de cada sesión de fuerza.';
    if (has(t, ['creatina', 'proteina en polvo', 'suplement', 'whey', 'pre entreno', 'preentreno'])) return 'La base siempre es la comida. La proteína en polvo es una forma cómoda de completar la que comes, y la creatina es de los suplementos más estudiados para fuerza y potencia. Aun así, antes de tomar cualquier suplemento consúltalo con un nutricionista o médico deportivo, sobre todo si eres menor de edad.';
    if (food || (drink && (pre || mid || post))) {
      if (pre) parts.push('Antes del entreno:\n• 2 a 3 horas antes, una comida con carbohidratos y algo de proteína, baja en grasa: arroz o pasta con pollo, arepa con huevo, avena con fruta.\n• 30 a 60 minutos antes, algo ligero: banano, pan con mermelada o un yogur.\n• Evita frituras y comer mucho justo antes. Toma 2 o 3 vasos de agua en las dos horas previas.');
      if (mid) parts.push('Durante el entreno:\n• Si dura menos de una hora, basta con agua: sorbos cada 15 a 20 minutos.\n• Si pasa de una hora o hace mucho calor, suma bebida con electrolitos y algo fácil de digerir cada 30 a 45 minutos: medio banano, un bocadillo, uvas pasas, gomitas o un gel.\n• En partidos, aprovecha el medio tiempo para tomar líquido y algo dulce.');
      if (post) parts.push('Después del entreno:\n• En la primera hora, proteína con carbohidrato: yogur con avena, sándwich de pollo, leche chocolatada o arroz con huevo.\n• Repón el líquido que sudaste: bebe hasta que la orina vuelva a ser clara.');
      if (!parts.length && drink) parts.push('Hidratación:\n• Bebe agua durante todo el día; la mejor señal es que la orina sea clara.\n• Antes: 2 o 3 vasos en las dos horas previas. Durante: sorbos cada 15 a 20 minutos. Después: repón lo que sudaste.\n• En entrenos de más de una hora o con calor, usa bebida con electrolitos.');
      if (parts.length) return parts.join('\n\n');
    }
    if (drink && !food) return 'Hidratación:\n• Bebe agua durante todo el día; la mejor señal es que la orina sea clara.\n• Antes: 2 o 3 vasos en las dos horas previas. Durante: sorbos cada 15 a 20 minutos. Después: repón lo que sudaste.\n• En entrenos de más de una hora o con calor, usa bebida con electrolitos.';
    if (has(t, ['calent', 'calientes', 'caliento'])) return 'Un buen calentamiento dura 10 a 15 minutos:\n1. Trote suave, 5 minutos.\n2. Movilidad de tobillos, rodillas, cadera y hombros.\n3. Ejercicios dinámicos: skipping, talones al glúteo, zancadas y desplazamientos laterales.\n4. Dos o tres aceleraciones progresivas.\nDeja los estiramientos largos y quietos para el final.';
    if (has(t, ['roller', 'foam', 'rodillo'])) return 'Cómo usar el foam roller:\n• 1 a 2 minutos por músculo, rodando lento.\n• Si encuentras un punto cargado, quédate ahí 20 a 30 segundos respirando.\n• Úsalo después de entrenar o en el día de descarga. Antes de entrenar, solo 30 segundos por músculo para activar.\n• No ruedes sobre huesos, articulaciones ni zonas lesionadas o inflamadas.';
    if (has(t, ['estir'])) return 'Antes de entrenar, mejor estiramientos dinámicos (en movimiento). Los estáticos, de 20 a 30 segundos por músculo, déjalos para el final, cuando el cuerpo está caliente.';
    if (has(t, ['agujeta', 'dolor muscular', 'adolorido', 'molido', 'me duelen las piernas'])) return 'El dolor muscular de 1 a 3 días después de entrenar es normal. Ayuda moverte suave (trote o bici ligera), hidratarte, comer proteína y dormir bien. Si el dolor es punzante, está en una articulación o no mejora, consúltalo.';
    if (has(t, ['calambre'])) return 'Si te da un calambre, para y estira suave el músculo hasta que se suelte. Para prevenirlos, hidrátate con electrolitos y calienta bien. Si te pasan seguido, coméntalo con tu médico.';
    if (has(t, ['dormir', 'sueno', 'descanso', 'descansar'])) return 'El descanso también es entreno: duerme de 8 a 9 horas y deja al menos un día de descanso a la semana. El músculo se recupera y se fortalece mientras descansas.';
    if (has(t, ['cuantos dias', 'cuantas veces', 'cuantas sesiones', 'cada cuanto'])) return 'Para alto rendimiento suelen ser 4 o 5 sesiones por semana, con 1 o 2 días de descanso, alternando días intensos y suaves. Tu entrenador ajusta según tu calendario de partidos.';
    if (has(t, ['ayunas'])) return 'Una sesión suave y corta en ayunas puede estar bien, pero para entrenos intensos o largos es mejor comer algo ligero antes, como un banano, para rendir y no marearte.';
    if (has(t, ['nervio', 'ansiedad', 'presion', 'miedo a competir'])) return 'Sentir nervios antes de competir es normal. Ayuda tener una rutina fija antes del partido, respirar lento (inhala 4 segundos y exhala 4 segundos) y visualizar tus mejores jugadas. Si te bloquean seguido, un psicólogo deportivo te puede ayudar.';
    return null;
  }

  esSiONo(t) {
    return /(^si\b|^sí|dale|claro|de una|^ok|listo|agrega|agenda|hagale|por favor|perfecto|busca|^no\b|nah|despues|luego|ahora no)/.test(t);
  }

  isPost(t) {
    const food = /\b(comer|comida|comidas|desayun\w*|almorz\w*|tomar|tomo|beber|bebo|hidrat\w*)\b/.test(t) || /\bque como\b/.test(t);
    return !food && this.K.has(t, ['despues del partido', 'despues de un partido', 'despues del juego', 'despues de jugar', 'despues de competir', 'despues de la competencia', 'despues del entreno', 'despues de un entreno', 'despues de entrenar', 'despues del entrenamiento', 'post partido', 'postpartido', 'descarga', 'bajar carga', 'bajar las carga', 'piernas cargadas', 'cargado', 'cargada', 'recuperarme del partido', 'regenerativ']);
  }

  postPlan(c, raw) {
    const { norm, has, SPORTS } = this.K;
    const t = norm(raw || '');
    if (SPORTS.some((x) => has(t, x.w))) this.parseSport(raw, c);
    const what = has(t, ['entren', 'entreno']) ? 'del entreno fuerte' : 'del partido';
    const MUSC = { futbol: 'isquiotibiales, cuádriceps, gemelos, aductores y glúteos', basket: 'gemelos, cuádriceps, glúteos y zona lumbar', atletismo: 'gemelos, isquiotibiales, cuádriceps y planta del pie', voley: 'hombros, gemelos, cuádriceps y zona lumbar', natacion: 'hombros, dorsales, pecho y tobillos', ciclismo: 'cuádriceps, glúteos, flexores de cadera y zona lumbar', tenis: 'hombro, antebrazo, gemelos y zona lumbar' };
    const m = MUSC[c.spKey] || 'cuádriceps, isquiotibiales, gemelos, glúteos y espalda baja';
    const text = 'Recuperación después ' + what + (c.sportLabel ? ' para ' + this.who(c) : '') + ', para bajar las cargas:\n\nAl terminar (primeros 30 minutos):\n1. Vuelta a la calma: 5 a 10 minutos de trote muy suave o caminata.\n2. Estiramientos suaves de ' + m + ': 30 segundos por músculo, sin rebotes.\n3. Agua o bebida con electrolitos, y en la primera hora proteína con carbohidrato (yogur con avena, sándwich de pollo).\n\nEsa noche, en casa:\n4. Foam roller: 1 a 2 minutos por músculo, lento, parando 20 segundos en los puntos cargados. No ruedes sobre articulaciones ni zonas con dolor agudo.\n5. Ducha fría en las piernas o baño de agua fría (10 a 15 °C) por 10 minutos, si tienes cómo.\n6. Piernas elevadas contra la pared, 10 minutos.\n7. Dormir de 8 a 9 horas.\n\nAl día siguiente (sesión regenerativa, 30 a 40 minutos):\n8. Bici estática o trote suave, 15 a 20 minutos a ritmo cómodo.\n9. Movilidad articular y roller otra vez.\n10. Estiramientos o yoga suave, 10 minutos.\n\nSi al otro día sientes un dolor punzante o en un punto fijo (no solo cansancio), cuéntame y lo revisamos como posible lesión.\n\n¿Te agendo la sesión regenerativa de mañana?';
    return { text, mode: 'rec', stage: 'postcal' };
  }

  who(c) { return (c.pos ? c.pos.toLowerCase() + ' de ' : '') + (c.spKey ? c.sportLabel.toLowerCase() : (c.sportLabel || 'tu deporte')); }

  parseSport(raw, c) {
    const { norm, has, SPORTS, POSITIONS, findIn } = this.K;
    const t = norm(raw);
    const sp = SPORTS.find((x) => has(t, x.w));
    if (sp) { c.spKey = sp.k; c.sportLabel = sp.label; c.pos = POSITIONS[sp.k] ? findIn(t, POSITIONS[sp.k]) : null; return true; }
    const guess = raw.split(/[,.;]| y | soy | de /)[0].trim();
    // No adivinar un deporte si en realidad está diciendo lo que quiere mejorar.
    const pareceDeseo = /^(quiero|necesito|me falta|mas |más |mejorar|no se|no sé)/i.test(guess) || this.K.FOCUS.some((f) => has(t, f[2]));
    if (guess && guess.length < 30 && !pareceDeseo) { c.spKey = null; c.sportLabel = guess; c.pos = null; return true; }
    return false;
  }

  routine(c, needTxt) {
    const { norm, has, SPORTS, SPEC, FOCUS } = this.K;
    const nt = norm(needTxt || '');
    const sp = SPORTS.find((x) => x.k === c.spKey);
    let foci = FOCUS.filter((f) => has(nt, f[2]));
    if (!foci.length) { const dk = c.pos === 'Fondista' ? 'resistencia' : (sp ? sp.focus : 'fuerza'); foci = FOCUS.filter((f) => f[0] === dk); }
    foci = foci.slice(0, 2);
    const set = SPEC[c.spKey] || SPEC._;
    const spec = set[c.pos] || set._;
    const fx = foci.length === 1 ? foci[0][3] : [foci[0][3][0], foci[1][3][0]];
    const items = [['Calentamiento dinámico', '2 series × 10 repeticiones de movilidad y activación'], spec[0], spec[1], fx[0], fx[1], ['Vuelta a la calma', '1 serie × 30 s por músculo, con respiración lenta']];
    const list = items.map((it, i) => (i + 1) + '. ' + it[0] + ': ' + it[1]).join('\n');
    return 'Listo, esta es tu rutina para ' + this.who(c) + ', enfocada en ' + foci.map((f) => f[1].toLowerCase()).join(' y ') + ' (4 sesiones por semana de 50 a 60 minutos):\n\n' + list + '\n\nConsejo: lleva agua y toma sorbos cada 15 a 20 minutos. Si la sesión pasa de una hora, suma bebida con electrolitos y algo fácil como medio banano.\n\n¿Te la agrego a tu Google Calendar?';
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
    const PH = this.K.SHOE_PHOTOS[c.spKey] || this.K.SHOE_PHOTOS._;
    const img = { src: '/calzado/' + PH[0], alt: PH[1], credito: PH[2] + ' · ' + PH[3], fuente: PH[4] };
    return { text, links, img };
  }

  prof() { return this.state.profile || { name: '', email: '', eps: '', cal: true }; }
  hasEps() { return Boolean(this.prof().eps); }
  noEps() { return { text: 'Para buscarte citas médicas necesito saber tu EPS. Es opcional: si quieres, toca tu inicial arriba a la derecha y agrégala en Mi cuenta. Mientras tanto te ayudo con tu rutina, recuperación, calzado o comida.', mode: null, stage: null, chips: ['Arma mi rutina', '¿Qué guayos me sirven?'] }; }
  epsName() { const e = this.prof().eps; return !e ? 'tu seguro ([Tu seguro / EPS])' : e === 'Prepagada / otra' ? 'tu seguro' : 'tu EPS ' + e; }
  noCal() { return 'La dejé guardada aquí en el chat, pero todavía no tienes Google Calendar conectado. Toca tu inicial, arriba a la derecha, conéctalo y te la agendo.'; }

  slots(spec) {
    return 'Estos son los de ' + spec.toLowerCase() + ' que cubre ' + this.epsName() + ':\n\n1. Dr(a). [Nombre], [Clínica 1]: jueves 17 dic, 8:00 a. m.\n2. Dr(a). [Nombre], [Clínica 2]: viernes 18 dic, 2:30 p. m.\n3. Dr(a). [Nombre], [Clínica 3]: lunes 21 dic, 10:00 a. m.\n\n¿Cuál te sirve?';
  }

  pending(mode, stage) {
    const P = { 'ent.sport': '¿qué deporte practicas y en qué posición?', 'ent.need': '¿qué sientes que te falta para destacar?', 'ent.cal': '¿te agrego la rutina al calendario?', 'rec.where': '¿dónde te duele?', 'rec.type': '¿es por una lesión o para recuperarte después de un partido?', 'rec.postcal': '¿te agendo la sesión regenerativa de mañana?', 'rec.offer': '¿te busco cita con un deportólogo?', 'cit.spec': '¿con qué especialista necesitas la cita?', 'cit.pick': '¿cuál horario te sirve: 1, 2 o 3?', 'shoe.sport': '¿qué deporte practicas y en qué posición?', 'shoe.foot': '¿cómo es tu pie: plano, neutro o cavo?', 'nut.goal': '¿qué quieres lograr con tu alimentación?' };
    return P[mode + '.' + stage] || '';
  }
  stageChips(mode, stage) {
    const C = { 'ent.need': ['Velocidad', 'Fuerza', 'Salto', 'Resistencia'], 'ent.cal': ['Sí, agrégala', 'No por ahora'], 'rec.where': ['Tobillo', 'Rodilla', 'Isquiotibiales', 'Hombro'], 'rec.type': ['Después de un partido', 'Después de un entreno fuerte', 'Tengo una lesión'], 'rec.postcal': ['Sí, agéndala', 'No, gracias'], 'rec.offer': ['Sí, búscame cita', 'No, gracias'], 'cit.spec': ['Deportólogo', 'Fisioterapeuta', 'Ortopedista', 'Nutricionista'], 'cit.pick': ['1', '2', '3'], 'shoe.foot': ['Plano', 'Neutro', 'Cavo', 'No sé'], 'nut.goal': ['Ganar masa', 'Más energía', 'Recuperarme', 'Controlar peso'] };
    return C[mode + '.' + stage] || [];
  }

  start(mode, raw, c) {
    const { norm, has, FOCUS } = this.K;
    const t = norm(raw);
    if (mode === 'ent') {
      if (FOCUS.some((f) => has(t, f[2]))) c.needTxt = raw;
      const gotSport = this.K.SPORTS.some((x) => has(t, x.w));
      if (gotSport) return this.handle('ent', 'sport', raw, c);
      if (c.sportLabel) return c.needTxt ? { text: this.routine(c, c.needTxt), mode: 'ent', stage: 'cal' } : { text: 'Vamos con tu entrenamiento de ' + this.who(c) + '. ¿Qué sientes que te falta para destacar?', mode: 'ent', stage: 'need' };
      return { text: '¡Vamos a entrenar! Cuéntame, ¿qué deporte practicas y en qué posición juegas?', mode: 'ent', stage: 'sport' };
    }
    if (mode === 'rec') {
      if (has(t, this.K.INJ.flatMap((x) => x[1]))) return this.handle('rec', 'where', raw, c);
      if (this.isPost(t)) return this.postPlan(c, raw);
      if (has(t, ['lesion', 'duele', 'dolor', 'torci', 'esguince', 'golpe'])) return { text: 'Uy, lo siento. Cuéntame qué te pasó y dónde te duele.', mode: 'rec', stage: 'where' };
      return { text: 'Claro. ¿Qué necesitas: recuperarte de una lesión, o bajar las cargas después de un partido o un entreno fuerte?', mode: 'rec', stage: 'type' };
    }
    if (mode === 'cit' && !this.hasEps()) return this.noEps();
    if (mode === 'cit') return has(t, ['deportolog', 'fisio', 'ortoped', 'nutri']) ? this.handle('cit', 'spec', raw, c) : { text: 'Claro. ¿Con qué especialista necesitas la cita? Puede ser deportólogo, fisioterapeuta, ortopedista o nutricionista.', mode: 'cit', stage: 'spec' };
    if (mode === 'shoe') {
      if (this.K.SPORTS.some((x) => has(t, x.w))) return this.handle('shoe', 'sport', raw, c);
      if (c.sportLabel) return { text: 'Te ayudo a escoger calzado para ' + this.who(c) + '. ¿Cómo es tu pie: plano, neutro o cavo? Si no sabes, te explico cómo saberlo.', mode: 'shoe', stage: 'foot' };
      return { text: 'Te ayudo a escoger. ¿Qué deporte practicas y en qué posición? Si sabes cómo es tu pie (plano, neutro o cavo), cuéntamelo también.', mode: 'shoe', stage: 'sport' };
    }
    if (mode === 'nut') return this.K.MEALS.some((m) => has(t, m[1])) ? this.handle('nut', 'goal', raw, c) : { text: '¡Buena! La comida también entrena. ¿Qué quieres lograr: ganar masa, tener más energía para competir, recuperarte mejor o controlar tu peso?', mode: 'nut', stage: 'goal' };
    return { text: 'Pregúntame lo que quieras de deporte: mundiales, Champions, Copa América, NBA, ciclismo, récords… Por ejemplo: ¿quién ganó el Mundial 2002?', mode: null, stage: null, chips: ['¿Quién ganó el Mundial 2002?', '¿Quién tiene más Balones de Oro?', '¿Cuándo ganó Colombia la Copa América?'] };
  }

  handle(mode, stage, raw, c) {
    const { norm, has, INJ, SPECIALISTS, MEALS, FOCUS, findIn } = this.K;
    const t = norm(raw);
    const yes = /(^si\b|^sí|dale|claro|de una|^ok|listo|agrega|hagale|por favor|perfecto|busca)/.test(t);
    const no = /^(no\b|nah|despues|luego|ahora no)/.test(t);
    if (mode === 'ent') {
      if (stage === 'sport') {
        if (!this.parseSport(raw, c)) {
          if (FOCUS.some((f) => has(t, f[2]))) { c.needTxt = raw; return { text: '¡Anotado, trabajamos eso! Ahora dime, ¿qué deporte practicas y en qué posición?', mode, stage }; }
          return { text: 'No te entendí bien. ¿Qué deporte practicas? Por ejemplo: fútbol, soy delantero.', mode, stage };
        }
        if (c.needTxt) return { text: this.routine(c, c.needTxt), mode, stage: 'cal' };
        return { text: '¡Buenísimo, ' + this.who(c) + '! Cuéntame, ¿qué sientes que te falta para destacar? Puede ser velocidad, fuerza, salto, resistencia… o dímelo con tus palabras.', mode, stage: 'need' };
      }
      if (stage === 'need') { c.needTxt = raw; return { text: this.routine(c, raw), mode, stage: 'cal' }; }
      if (stage === 'cal') {
        c.needTxt = null;
        if (no) return { text: 'Va, la dejo aquí en el chat por si la quieres después. ¿Te ayudo con algo más?', mode: null, stage: null, chips: ['¿Qué como antes de entrenar?', '¿Qué guayos me sirven?'] };
        if (!this.prof().cal) return { text: this.noCal() + ' ¿Algo más?', mode: null, stage: null, chips: ['¿Qué como antes de entrenar?', '¿Qué guayos me sirven?'] };
        return { text: 'Hecho. Quedó en tu Google Calendar: lunes, miércoles, viernes y sábado a las 6:00 a. m., con recordatorio la noche anterior. ¡A darle! ¿Algo más?', mode: null, stage: null, chips: ['¿Qué como antes de entrenar?', '¿Qué guayos me sirven?'] };
      }
    }
    if (mode === 'rec') {
      if (stage === 'type') {
        if (has(t, INJ.flatMap((x) => x[1]))) return this.handle('rec', 'where', raw, c);
        if (has(t, ['lesion', 'duele', 'dolor', 'torci', 'esguince', 'golpe'])) return { text: 'Uy, lo siento. Cuéntame qué te pasó y dónde te duele.', mode, stage: 'where' };
        if (this.isPost(t) || has(t, ['partido', 'juego', 'entren', 'carga', 'cansad', 'estir'])) return this.postPlan(c, raw);
        return { text: '¿Es por una lesión, o para recuperarte después de un partido o entreno fuerte?', mode, stage };
      }
      if (stage === 'postcal') {
        if (no) return { text: 'Va. Escucha a tu cuerpo y si al otro día algo duele de más, me cuentas. ¿Algo más?', mode: null, stage: null };
        if (!this.prof().cal) return { text: 'Todavía no tienes Google Calendar conectado. Toca tu inicial, arriba a la derecha, conéctalo y te la agendo. ¿Algo más?', mode: null, stage: null };
        return { text: 'Listo: agendé la sesión regenerativa para mañana a las 9:00 a. m. (40 minutos) en tu Google Calendar, con recordatorio. Y esta noche, roller y a dormir temprano. ¿Algo más?', mode: null, stage: null, chips: ['¿Cómo uso el foam roller?', '¿Qué como después del partido?'] };
      }
      if (stage === 'where') {
        const inj = findIn(t, INJ);
        if (!inj) return { text: '¿En qué parte del cuerpo es? Por ejemplo tobillo, rodilla, isquiotibiales u hombro.', mode, stage };
        c.inj = inj;
        const z = inj.toLowerCase();
        return { text: 'Entiendo, ' + z + '. Este sería tu plan por fases:\n\n1. Protección: reposo relativo, hielo 15 minutos tres veces al día y compresión.\n2. Movilidad: ejercicios de rango de movimiento sin carga.\n3. Fortalecimiento: bandas elásticas 3 series × 15 repeticiones, y equilibrio en un pie 3 series × 30 s.\n4. Regreso' + (c.sportLabel ? ' a ' + (c.spKey ? c.sportLabel.toLowerCase() : c.sportLabel) : ' a tu deporte') + ': gestos de tu deporte sin contacto, de menos a más.\n5. Alta: valoración final antes de competir.\n\nAvanza de fase solo si no hay dolor. Mientras te recuperas, hidrátate bien y no dejes de comer proteína.\n\nOjo: esto orienta, pero quien manda es tu médico o fisio.' + (this.hasEps() ? ' ¿Quieres que te busque una cita con un deportólogo de tu seguro?' : ' Si agregas tu EPS en Mi cuenta, también te busco cita con un deportólogo.'), mode: this.hasEps() ? mode : null, stage: this.hasEps() ? 'offer' : null };
      }
      if (stage === 'offer') {
        if (no) return { text: 'Listo. Cuídate mucho y si el dolor aumenta, consulta pronto. Aquí estoy.', mode: null, stage: null };
        c.spec = 'Deportólogo';
        return { text: this.slots('Deportólogo'), mode: 'cit', stage: 'pick' };
      }
    }
    if (mode === 'cit' && !this.hasEps()) return this.noEps();
    if (mode === 'cit') {
      if (stage === 'spec') { c.spec = findIn(t, SPECIALISTS) || 'Deportólogo'; return { text: this.slots(c.spec), mode, stage: 'pick' }; }
      if (stage === 'pick') {
        const n = (t.match(/\b([123])\b/) || [])[1] || (has(t, ['primer']) ? '1' : has(t, ['segund']) ? '2' : has(t, ['tercer']) ? '3' : null);
        if (!n) return { text: '¿Cuál prefieres: la 1, la 2 o la 3?', mode, stage };
        const when = { 1: 'el jueves 17 de diciembre a las 8:00 a. m. en [Clínica 1]', 2: 'el viernes 18 de diciembre a las 2:30 p. m. en [Clínica 2]', 3: 'el lunes 21 de diciembre a las 10:00 a. m. en [Clínica 3]' }[n];
        return { text: 'Agendado: cita con ' + (c.spec || 'deportólogo').toLowerCase() + ' ' + when + '.' + (this.prof().cal ? ' Ya está en tu Google Calendar con recordatorio un día antes.' : '') + (this.prof().email ? ' Te mandé la confirmación a ' + this.prof().email + '.' : '') + ' Lleva tus exámenes si tienes. ¿Algo más?', mode: null, stage: null };
      }
    }
    if (mode === 'shoe') {
      const footOf = (x) => has(x, ['plano']) ? 0 : has(x, ['cavo', 'arco alto']) ? 2 : has(x, ['neutro', 'normal']) ? 1 : null;
      if (stage === 'sport') {
        if (!this.parseSport(raw, c)) return { text: '¿Qué deporte practicas? Por ejemplo: fútbol, soy volante.', mode, stage };
        const f = footOf(t);
        if (f !== null) { c.foot = f; const r = this.shoes(c); return { text: r.text, links: r.links, img: r.img, mode: null, stage: null }; }
        return { text: 'Perfecto, ' + this.who(c) + '. ¿Y cómo es tu pie? Si no sabes: moja la planta, pisa un papel y mira la huella. Si se marca toda la planta es plano; si ves una curva en el medio, neutro; si casi solo se ven el talón y la punta, cavo.', mode, stage: 'foot' };
      }
      if (stage === 'foot') {
        const f = footOf(t);
        if (f === null) return { text: 'Haz la prueba: moja la planta del pie, pisa un papel y mira la huella. Toda la planta marcada es pie plano; una curva en el medio, neutro; casi solo talón y punta, cavo. ¿Cuál te salió?', mode, stage };
        c.foot = f; const r = this.shoes(c);
        return { text: r.text, links: r.links, img: r.img, mode: null, stage: null };
      }
    }
    if (mode === 'nut') {
      const meal = MEALS.find((m) => has(t, m[1])) || (has(t, ['masa']) ? MEALS[0] : MEALS[1]);
      return { text: 'Para ' + meal[0].toLowerCase() + ', un día tipo sería:\n\n' + meal[2].map((m) => '• ' + m[0] + ': ' + m[1]).join('\n') + '\n\nY agua durante todo el día; en entrenos largos, bebida con electrolitos. Para un plan a tu medida, te puedo agendar con un nutricionista.', mode: null, stage: null, chips: ['Agéndame con nutricionista', 'Arma mi rutina'] };
    }
    return { text: '¿Me lo explicas de otra forma?', mode, stage };
  }

  respond(raw) {
    const { norm, has } = this.K;
    const s = this.state;
    const c = Object.assign({}, s.ctx);
    const t = norm(raw).trim();
    const TABS = { entrenamiento: 'ent', recuperacion: 'rec', citas: 'cit', 'citas medicas': 'cit', calzado: 'shoe', nutricion: 'nut', 'preguntas de deporte': 'triv', preguntas: 'triv' };
    let r;
    if (TABS[t]) r = this.start(TABS[t], '', c);
    else if (this.isPost(t)) r = this.postPlan(c, raw);
    else if (has(t, ['cancelar', 'otra cosa', 'olvidalo'])) r = { text: 'Listo, lo dejamos ahí. ¿En qué más te ayudo?', mode: null, stage: null };
    else {
      const fq = this.faq(t);
      const triv = fq || this.trivia(t);
      if (triv) {
        const p = s.mode ? this.pending(s.mode, s.stage) : '';
        const idle = (fq ? ['¿Qué como antes y durante el entreno?', '¿Qué como después de entrenar?', '¿Cómo caliento bien?', 'Arma mi rutina'] : ['Otra pregunta de deporte', 'Arma mi rutina']).filter((x) => norm(x).replace(/[¿?]/g, '').trim() !== t.replace(/[¿?]/g, '').trim()).slice(0, 3);
        r = { text: triv + (p ? '\n\nY volviendo a lo tuyo: ' + p : ''), mode: s.mode, stage: s.stage, chips: s.mode ? this.stageChips(s.mode, s.stage) : idle, libre: !s.mode };
      } else if (s.mode && ['cal', 'postcal', 'offer'].includes(s.stage) && !this.esSiONo(t)) {
        // Le preguntamos sí o no y pidió otra cosa: atendemos lo nuevo.
        return new Brain(Object.assign({}, s, { mode: null, stage: null, ctx: c })).respond(raw);
      } else if (s.mode) {
        r = this.handle(s.mode, s.stage, raw, c);
      } else if (/^(hola|buenas|hey|que mas|quiubo|ola)/.test(t)) {
        r = { libre: true, text: '¡Hola! ¿Cómo vas? Cuéntame en qué te ayudo: te armo una rutina, te acompaño si estás lesionado, te busco cita, te recomiendo calzado o comida… o pregúntame lo que quieras de deporte.' };
      } else if (has(t, ['gracias'])) {
        r = { libre: true, text: '¡Con mucho gusto! Aquí estoy cuando me necesites.' };
      } else if (t === 'otra pregunta de deporte') {
        r = this.start('triv', '', c);
      } else {
        const I = [['ent', ['rutina', 'entren', 'mejorar', 'ejercicio', 'gimnasio', 'velocidad', 'fuerza']], ['rec', ['lesion', 'duele', 'dolor', 'torci', 'esguince', 'recuper']], ['cit', ['cita', 'medico', 'doctor', 'deportolog', 'fisio', 'especialista', 'agendame']], ['shoe', ['guayo', 'zapato', 'calzado', 'zapatilla', 'botas', 'tenis me']], ['nut', ['comer', 'comida', 'nutri', 'dieta', 'desayun', 'alimenta', 'como antes']]];
        const hit = I.find((x) => has(t, x[1]));
        // Las preguntas abiertas ("¿cómo mejoro…?") van a la IA; los pedidos concretos abren su flujo guiado.
        const pregunta = /[?¿]/.test(raw) || /^(como|que|cual|cuales|cuanto|cuantos|cuantas|por que|para que|quien|donde|cuando|es bueno|es malo|sirve|puedo|debo|se puede)\b/.test(t);
        const pedido = has(t, ['rutina', 'arma', 'cita', 'agend', 'guayo', 'zapat', 'calzado', 'tenis para', 'me duele', 'me lesione', 'me torci', 'plan de comida']);
        r = hit ? Object.assign(this.start(hit[0], raw, c), pregunta && !pedido ? { libre: true } : {}) : { libre: true, text: 'Mmm, esa no la tengo clara en este prototipo. En la app real la buscaría al momento. Mientras tanto, puedo armarte rutinas, resolver dudas del entreno (qué comer antes, durante y después, hidratación, calentamiento, descanso), ayudarte si estás lesionado, agendar citas, recomendarte calzado y responder preguntas de mundiales, Champions, Copa América, NBA o ciclismo.', chips: ['¿Qué como antes y durante el entreno?', '¿Quién ganó el Mundial 2002?', 'Arma mi rutina'] };
      }
    }
    const mode = r.mode === undefined ? s.mode : r.mode;
    const stage = r.stage === undefined ? s.stage : r.stage;
    const chips = r.chips || (mode ? this.stageChips(mode, stage) : []);
    return { msg: { role: 'bot', text: r.text, links: r.links || [], img: r.img || null }, mode, stage, ctx: c, chips, libre: r.libre === true };
  }
}

/**
 * Responde un mensaje del deportista.
 * @param {{ text: string, mode: string | null, stage: string | null, ctx: Record<string, unknown>, profile: { name: string, email: string, eps: string, cal: boolean } | null }} input
 * @returns {{ msg: { role: 'bot', text: string, links: { label: string, url: string }[], img: { src: string, alt: string, credito: string, fuente: string } | null }, mode: string | null, stage: string | null, ctx: Record<string, unknown>, chips: string[], libre: boolean }}
 */
export function reply(input) {
  const brain = new Brain({ mode: input.mode, stage: input.stage, ctx: input.ctx || {}, profile: input.profile || null });
  return brain.respond(input.text);
}
