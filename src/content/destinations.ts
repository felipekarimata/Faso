import { z } from "zod";

/* Regras de voz (brandbook): frases curtas, voz ativa, sem travessão,
   sem "viagem dos sonhos", sem superlativo vazio, sem preço, sem emoji. */

const L = z.object({ pt: z.string().min(1), en: z.string().min(1) });
const Spot = z.object({ name: L, line: L });
export const DestinationSchema = z.object({
  slug: z.string().regex(/^[a-z-]+$/),
  num: z.number().int().min(1).max(20).optional(),
  brasil: z.boolean().optional(),
  name: L,
  region: L,
  tz: z.string(),
  geo: z.object({ lat: z.number(), lon: z.number(), airport: z.string().length(3) }),
  why: L,
  spots: z.tuple([Spot, Spot, Spot]),
  tips: z.array(L).min(4).max(6),
  incident: z.object({ problem: L, fix: L }),
  sound: z.enum(["mar", "neve", "cidade", "campo", "deserto", "savana"]),
  palette: z.tuple([z.string(), z.string(), z.string()]),
});
export type Destination = z.infer<typeof DestinationSchema>;
export type Localized = z.infer<typeof L>;

const l = (pt: string, en: string) => ({ pt, en });
const s = (pn: string, en: string, pl: string, el: string) => ({ name: l(pn, en), line: l(pl, el) });

const RAW: Destination[] = [
  /* ---------------- Internacionais ---------------- */
  {
    slug: "grecia", num: 1, name: l("Santorini e Míconos", "Santorini and Mykonos"), region: l("Grécia", "Greece"),
    tz: "Europe/Athens", geo: { lat: 36.39, lon: 25.46, airport: "JTR" },
    why: l("Alto verão no Egeu", "High summer on the Aegean"),
    spots: [
      s("Pôr do sol na caldeira", "Sunset on the caldera", "A luz que encerra o dia no Egeu", "The light that closes the day on the Aegean"),
      s("A caldeira", "The caldera", "Casas brancas sobre a cratera do vulcão", "White houses above the volcano's crater"),
      s("Míconos", "Mykonos", "O porto antigo e os barcos de pesca", "The old harbour and the fishing boats"),
    ],
    tips: [
      l("Um catamarã privado pela caldeira, com jantar a bordo.", "A private catamaran on the caldera, with dinner on board."),
      l("Desça a Ammoudi para peixe fresco ao pôr do sol.", "Head down to Ammoudi for fresh fish at sunset."),
      l("Uma degustação de Assyrtiko nas vinícolas da ilha.", "An Assyrtiko tasting at the island's wineries."),
      l("Chegue a Oia cedo, antes dos grupos de cruzeiro.", "Reach Oia early, before the cruise groups."),
      l("Uma manhã em Little Venice, antes de a cidade acordar.", "A morning in Little Venice, before the town wakes up."),
    ],
    incident: {
      problem: l("O vento meltemi fechou o porto.", "The meltemi wind closed the port."),
      fix: l("O passeio de barco virou um jantar em Oia, com mesa de frente para a caldeira.", "The boat trip became dinner in Oia, at a table facing the caldera."),
    },
    sound: "mar", palette: ["#8fb2d6", "#f1ece2", "#3e6fa3"],
  },
  {
    slug: "japao", num: 2, name: l("Kyoto e Naoshima", "Kyoto and Naoshima"), region: l("Japão", "Japan"),
    tz: "Asia/Tokyo", geo: { lat: 35.01, lon: 135.77, airport: "KIX" },
    why: l("As cerejeiras em flor", "Cherry blossom season"),
    spots: [
      s("Templos de Kyoto", "Kyoto's temples", "Jardins e madeira escura sob as árvores", "Gardens and dark timber beneath the trees"),
      s("Pontocho", "Pontocho", "Becos de lanternas ao lado do rio", "Lantern lanes beside the river"),
      s("Naoshima", "Naoshima", "A ilha da arte, no Mar Interior", "The art island on the Inland Sea"),
    ],
    tips: [
      l("Chegue a Arashiyama antes das 7h, com a floresta vazia.", "Reach Arashiyama before 7 am, while the grove is empty."),
      l("Uma cerimônia do chá privada numa casa tradicional.", "A private tea ceremony in a traditional house."),
      l("Jantar kaiseki num ryokan, em Kyoto.", "A kaiseki dinner in a ryokan, in Kyoto."),
      l("Uma noite no Benesse House, dentro do museu.", "A night at Benesse House, inside the museum."),
      l("Caminhe pelo Caminho do Filósofo sob as cerejeiras.", "Walk the Philosopher's Path under the blossoms."),
      l("Chegue à floresta de bambu de Arashiyama antes das 7h.", "Reach the Arashiyama bamboo grove before 7 am."),
    ],
    incident: {
      problem: l("O trem-bala atrasou por causa do vento.", "The bullet train was delayed by wind."),
      fix: l("O jantar foi remarcado e um carro espera você na estação de Kyoto.", "Dinner was moved and a car is waiting at Kyoto Station."),
    },
    sound: "campo", palette: ["#c7cfdc", "#efe2e4", "#6d7b5a"],
  },
  {
    slug: "italia", num: 3, name: l("Amalfi e Toscana", "Amalfi and Tuscany"), region: l("Itália", "Italy"),
    tz: "Europe/Rome", geo: { lat: 40.63, lon: 14.6, airport: "NAP" },
    why: l("Fim do verão, com menos gente", "Late summer, fewer crowds"),
    spots: [
      s("Costa Amalfitana", "Amalfi Coast", "Vilas coloridas descendo até o mar", "Colourful villages tumbling to the sea"),
      s("Falésias sobre o Tirreno", "Cliffs above the Tyrrhenian", "Enseadas de água transparente", "Coves of clear water"),
      s("Val d'Orcia", "Val d'Orcia", "Ciprestes, colinas e a vindima", "Cypresses, hills and the harvest"),
    ],
    tips: [
      l("Um barco privado até Capri, com parada para nadar.", "A private boat to Capri, with a swim stop."),
      l("Um concerto nos jardins de Ravello.", "A concert in the gardens of Ravello."),
      l("Almoço numa vinícola de Montalcino, no meio da vindima.", "Lunch at a Montalcino winery, in the middle of the harvest."),
      l("Dois dias em Roma no fim, com o Vaticano antes da abertura.", "Two days in Rome to finish, with the Vatican before opening."),
      l("Uma aula de limoncello com uma família local.", "A limoncello class with a local family."),
    ],
    incident: {
      problem: l("O mar agitado cancelou a balsa para Capri.", "Rough sea cancelled the Capri ferry."),
      fix: l("O passeio foi para amanhã e hoje você conhece Ravello.", "The trip moved to tomorrow, and today you discover Ravello."),
    },
    sound: "mar", palette: ["#8fb3d3", "#efe3cf", "#3d74a3"],
  },
  {
    slug: "franca", num: 4, name: l("Provence e Paris", "Provence and Paris"), region: l("França", "France"),
    tz: "Europe/Paris", geo: { lat: 48.86, lon: 2.35, airport: "CDG" },
    why: l("A lavanda em flor", "Lavender in bloom"),
    spots: [
      s("Campos de lavanda", "Lavender fields", "A Provence em julho", "Provence in July"),
      s("Gordes", "Gordes", "A vila de pedra sobre o Luberon", "The stone village above the Luberon"),
      s("Paris", "Paris", "A cidade acesa ao anoitecer", "The city lit at nightfall"),
    ],
    tips: [
      l("Um piquenique entre a lavanda, ao amanhecer.", "A picnic among the lavender, at dawn."),
      l("O mercado de Isle-sur-la-Sorgue num domingo.", "The Isle-sur-la-Sorgue market on a Sunday."),
      l("Um barco privado pelo Sena ao anoitecer.", "A private boat on the Seine at nightfall."),
      l("Uma manhã no Musée de l'Orangerie, diante das Ninfeias.", "A morning at the Orangerie, facing the Water Lilies."),
      l("Um dia em Versalhes, com os jardins em flor.", "A day at Versailles, with the gardens in bloom."),
    ],
    incident: {
      problem: l("Uma greve parou os trens para Avignon.", "A strike stopped the trains to Avignon."),
      fix: l("Um carro com motorista leva você à Provence no mesmo horário.", "A private driver takes you to Provence right on time."),
    },
    sound: "campo", palette: ["#b9b4d6", "#ece5da", "#6f6a8f"],
  },
  {
    slug: "maldivas", num: 5, name: l("Atol de Baa", "Baa Atoll"), region: l("Maldivas", "Maldives"),
    tz: "Indian/Maldives", geo: { lat: 5.15, lon: 73.07, airport: "MLE" },
    why: l("Estação seca, mar transparente", "Dry season, crystal water"),
    spots: [
      s("Atol de Baa", "Baa Atoll", "Reserva da Biosfera da UNESCO", "A UNESCO Biosphere Reserve"),
      s("Vilas sobre a água", "Overwater villas", "Acordar com o mar debaixo do quarto", "Waking up above the sea"),
      s("Praias de areia branca", "White sand beaches", "Ilhas que se atravessam a pé", "Islands you can cross on foot"),
    ],
    tips: [
      l("Peça o café da manhã servido de barco, na sua vila.", "Ask for breakfast delivered by boat to your villa."),
      l("Saia ao pôr do sol para ver golfinhos.", "Head out at sunset to see dolphins."),
      l("Um jantar na areia, só com a luz das tochas.", "Dinner on the sand, lit only by torches."),
      l("Voe de hidroavião pela manhã, quando a luz sobre os atóis é mais bonita.", "Fly the seaplane in the morning, when the light over the atolls is at its best."),
      l("Um almoço só seu, num banco de areia no meio do atol.", "A private lunch on a sandbank in the middle of the atoll."),
    ],
    incident: {
      problem: l("O hidroavião atrasou por causa do vento.", "The seaplane was delayed by wind."),
      fix: l("Esperamos com você no lounge e o jantar foi remarcado para a sua chegada.", "We waited with you in the lounge and dinner was moved to your arrival."),
    },
    sound: "mar", palette: ["#7fb0cf", "#cfe6ea", "#3f8aa6"],
  },
  {
    slug: "suica", num: 6, name: l("St. Moritz e Zermatt", "St. Moritz and Zermatt"), region: l("Suíça", "Switzerland"),
    tz: "Europe/Zurich", geo: { lat: 46.5, lon: 9.84, airport: "ZRH" },
    why: l("Auge do esqui e o White Turf sobre o lago", "Peak ski season and White Turf on the lake"),
    spots: [
      s("Lago de St. Moritz", "Lake St. Moritz", "Que congela no inverno e recebe o White Turf", "It freezes in winter and hosts White Turf"),
      s("Matterhorn", "The Matterhorn", "A montanha que guarda Zermatt", "The peak that watches over Zermatt"),
      s("Zermatt", "Zermatt", "A vila sem carros, ao pé da montanha", "The car free village beneath the peak"),
    ],
    tips: [
      l("Assista ao White Turf de um camarote aquecido.", "Watch White Turf from a heated box."),
      l("Suba ao Muottas Muragl para o pôr do sol.", "Go up Muottas Muragl for sunset."),
      l("Esqui com guia particular em Zermatt, descendo até a Itália.", "Ski with a private guide in Zermatt, down into Italy."),
      l("Fondue numa cabana de montanha, depois do esqui.", "Fondue in a mountain hut after skiing."),
      l("Oito horas de Alpes pela janela do Glacier Express.", "Eight hours of Alps through the Glacier Express window."),
    ],
    incident: {
      problem: l("A estrada para St. Moritz fechou com a neve.", "The road to St. Moritz closed with snow."),
      fix: l("Trocamos o carro pelo trem panorâmico e as malas seguem direto para o hotel.", "We swapped the car for the panoramic train and your luggage goes straight to the hotel."),
    },
    sound: "neve", palette: ["#b5c3d6", "#f0f1ee", "#5f6e78"],
  },
  {
    slug: "emirados", num: 7, name: l("Dubai", "Dubai"), region: l("Emirados Árabes", "United Arab Emirates"),
    tz: "Asia/Dubai", geo: { lat: 25.2, lon: 55.27, airport: "DXB" },
    why: l("Inverno ameno no deserto", "Mild desert winter"),
    spots: [
      s("Dubai Marina", "Dubai Marina", "A cidade acesa sobre a água", "The city lit above the water"),
      s("O deserto", "The desert", "Dunas, falcoaria e jantar sob as estrelas", "Dunes, falconry and dinner under the stars"),
      s("Burj Al Arab", "Burj Al Arab", "A vela sobre o Golfo", "The sail above the Gulf"),
    ],
    tips: [
      l("Um voo de balão sobre as dunas ao amanhecer.", "A balloon flight over the dunes at sunrise."),
      l("Suba ao terraço mais alto do Burj Khalifa no pôr do sol.", "Go up to the Burj Khalifa's highest deck at sunset."),
      l("Atravesse o Dubai Creek de abra até o mercado de especiarias.", "Cross Dubai Creek by abra to the spice souk."),
      l("Um dia em Abu Dhabi, no Louvre e na Mesquita Sheikh Zayed.", "A day in Abu Dhabi for the Louvre and Sheikh Zayed Mosque."),
    ],
    incident: {
      problem: l("Uma tempestade de areia adiou o safári no deserto.", "A sandstorm postponed the desert safari."),
      fix: l("Remarcamos para a manhã seguinte e a tarde virou um dia de spa.", "We moved it to the next morning and the afternoon became a spa day."),
    },
    sound: "deserto", palette: ["#c9cfd6", "#ecdcc2", "#b78a5c"],
  },
  {
    slug: "tanzania", num: 8, name: l("Serengeti e Zanzibar", "Serengeti and Zanzibar"), region: l("Tanzânia", "Tanzania"),
    tz: "Africa/Dar_es_Salaam", geo: { lat: -2.33, lon: 34.83, airport: "JRO" },
    why: l("A Grande Migração", "The Great Migration"),
    spots: [
      s("A Grande Migração", "The Great Migration", "Gnus e zebras pela planície", "Wildebeest and zebra across the plains"),
      s("Serengeti", "Serengeti", "A planície sem fim, ao amanhecer", "The endless plain at dawn"),
      s("Zanzibar", "Zanzibar", "Areia branca para terminar a viagem", "White sand to end the journey"),
    ],
    tips: [
      l("Um voo de balão sobre a planície ao amanhecer.", "A balloon flight over the plains at dawn."),
      l("Safári em veículo privado, no seu ritmo.", "A private vehicle, at your own pace."),
      l("Jantar no meio da savana, à luz de lampiões.", "Dinner in the bush, by lantern light."),
      l("Termine com três dias em Zanzibar.", "Finish with three days in Zanzibar."),
      l("Um dia na cratera de Ngorongoro, com almoço na borda.", "A day in the Ngorongoro Crater, with lunch on the rim."),
    ],
    incident: {
      problem: l("A chuva fechou a pista do voo interno.", "Rain closed the airstrip for the bush flight."),
      fix: l("O guia levou você por terra, com almoço numa reserva no caminho.", "Your guide took you by road, with lunch at a reserve on the way."),
    },
    sound: "savana", palette: ["#c4cdd2", "#e8d7b4", "#9a7a45"],
  },
  {
    slug: "africa-do-sul", num: 9, name: l("Cidade do Cabo", "Cape Town"), region: l("África do Sul", "South Africa"),
    tz: "Africa/Johannesburg", geo: { lat: -33.92, lon: 18.42, airport: "CPT" },
    why: l("Verão no Cabo", "Summer at the Cape"),
    spots: [
      s("Table Mountain", "Table Mountain", "A montanha que guarda a cidade", "The mountain that watches over the city"),
      s("Doze Apóstolos", "Twelve Apostles", "As montanhas sobre Camps Bay", "The peaks above Camps Bay"),
      s("A cidade do alto", "The city from above", "Dois oceanos e a baía, vistos da montanha", "Two oceans and the bay, seen from the mountain"),
    ],
    tips: [
      l("Suba a Table Mountain no fim da tarde.", "Go up Table Mountain late in the afternoon."),
      l("Visite os pinguins de Boulders Beach.", "Visit the penguins at Boulders Beach."),
      l("Um dia de vinho em Franschhoek.", "A wine day in Franschhoek."),
      l("Termine com um safári em Sabi Sand.", "Finish with a safari in Sabi Sand."),
    ],
    incident: {
      problem: l("O vento fechou o teleférico da Table Mountain.", "Wind closed the Table Mountain cableway."),
      fix: l("Trocamos o dia com as vinícolas. A montanha fica para amanhã cedo.", "We swapped the day with the winelands. The mountain is tomorrow morning."),
    },
    sound: "savana", palette: ["#93b3cf", "#e9e3d4", "#4f6e5a"],
  },
  {
    slug: "marrocos", num: 10, name: l("Marrakech", "Marrakech"), region: l("Marrocos", "Morocco"),
    tz: "Africa/Casablanca", geo: { lat: 31.63, lon: -7.99, airport: "RAK" },
    why: l("Primavera amena", "Mild spring"),
    spots: [
      s("A medina", "The medina", "Os souks e a praça Jemaa el-Fna", "The souks and Jemaa el-Fna square"),
      s("Palácio da Bahia", "Bahia Palace", "Azulejos, cedro e pátios internos", "Tiles, cedar and inner courtyards"),
      s("Koutoubia", "Koutoubia", "O minarete que guia a cidade", "The minaret that guides the city"),
    ],
    tips: [
      l("Um guia particular pela medina, entrando nos ateliês.", "A private guide through the medina, into the workshops."),
      l("Chá de menta num terraço ao pôr do sol.", "Mint tea on a rooftop at sunset."),
      l("Um hammam tradicional no fim do dia.", "A traditional hammam at the end of the day."),
      l("Uma noite no deserto de Agafay, a 40 minutos.", "A night in the Agafay desert, 40 minutes away."),
      l("Um dia nas montanhas do Atlas, nos vilarejos berberes.", "A day in the Atlas Mountains, in the Berber villages."),
    ],
    incident: {
      problem: l("O riad avisou que o quarto não ficaria pronto a tempo.", "The riad said your room would not be ready in time."),
      fix: l("Já confirmamos uma suíte maior, no mesmo riad.", "We already confirmed a larger suite in the same riad."),
    },
    sound: "deserto", palette: ["#c6cfd8", "#ecd3bd", "#b5654a"],
  },
  {
    slug: "polinesia", num: 11, name: l("Bora Bora", "Bora Bora"), region: l("Polinésia Francesa", "French Polynesia"),
    tz: "Pacific/Tahiti", geo: { lat: -16.5, lon: -151.74, airport: "BOB" },
    why: l("Estação seca", "Dry season"),
    spots: [
      s("A lagoa", "The lagoon", "Vinte tons de azul vistos do alto", "Twenty shades of blue from above"),
      s("Monte Otemanu", "Mount Otemanu", "O pico que domina a ilha", "The peak that crowns the island"),
      s("Os bangalôs", "The bungalows", "Quartos sobre a água da lagoa", "Rooms above the lagoon"),
    ],
    tips: [
      l("Café da manhã entregue de canoa no bangalô.", "Breakfast delivered by canoe to your bungalow."),
      l("Nade com raias na lagoa, com guia.", "Swim with rays in the lagoon, with a guide."),
      l("Jantar num motu só para vocês.", "Dinner on a private motu."),
      l("Uma volta de helicóptero sobre a lagoa.", "A helicopter flight over the lagoon."),
      l("Mergulho no Coral Garden, entre peixes tropicais.", "Snorkelling at Coral Garden, among tropical fish."),
    ],
    incident: {
      problem: l("O voo de Papeete atrasou.", "The flight from Papeete was delayed."),
      fix: l("Remarcamos o barco do resort e o jantar espera você no bangalô.", "We moved the resort boat, and dinner awaits in your bungalow."),
    },
    sound: "mar", palette: ["#7fb4d0", "#d8eee8", "#2f8f9c"],
  },
  {
    slug: "seicheles", num: 12, name: l("Mahé e La Digue", "Mahé and La Digue"), region: l("Seicheles", "Seychelles"),
    tz: "Indian/Mahe", geo: { lat: -4.68, lon: 55.49, airport: "SEZ" },
    why: l("Mar calmo entre as monções", "Calm sea between the monsoons"),
    spots: [
      s("Anse Source d'Argent", "Anse Source d'Argent", "As rochas de granito sobre a areia", "Granite boulders on the sand"),
      s("La Digue", "La Digue", "Granito, palmeiras e água morna", "Granite, palms and warm water"),
      s("O mar das ilhas", "The island sea", "Azul até onde a vista alcança", "Blue as far as the eye can see"),
    ],
    tips: [
      l("Percorra La Digue de bicicleta, sem pressa.", "Ride around La Digue by bicycle, unhurried."),
      l("Chegue a Anse Source d'Argent na maré baixa.", "Reach Anse Source d'Argent at low tide."),
      l("Um dia de veleiro entre as ilhas internas.", "A sailing day between the inner islands."),
      l("Um jantar crioulo, com peixe do dia.", "A Creole dinner with the catch of the day."),
      l("Uma manhã na Vallée de Mai, a floresta do coco de mer.", "A morning in the Vallée de Mai, the coco de mer forest."),
    ],
    incident: {
      problem: l("O mar subiu e o barco para La Digue não saiu.", "The sea rose and the boat to La Digue did not sail."),
      fix: l("Um helicóptero leva vocês e as malas seguem no barco da tarde.", "A helicopter takes you there, and the bags follow on the afternoon boat."),
    },
    sound: "mar", palette: ["#86bccf", "#ede6d6", "#3a8f8a"],
  },
  {
    slug: "islandia", num: 13, name: l("Islândia", "Iceland"), region: l("Islândia", "Iceland"),
    tz: "Atlantic/Reykjavik", geo: { lat: 64.15, lon: -21.94, airport: "KEF" },
    why: l("Noites longas e a aurora boreal", "Long nights and the northern lights"),
    spots: [
      s("Aurora boreal", "Northern lights", "O céu que se move sobre a neve", "A moving sky above the snow"),
      s("Jökulsárlón", "Jökulsárlón", "Icebergs que flutuam até o mar", "Icebergs drifting out to sea"),
      s("Kirkjufell", "Kirkjufell", "A montanha sob a aurora, em Snæfellsnes", "The mountain beneath the aurora, in Snæfellsnes"),
    ],
    tips: [
      l("Um guia particular que segue a aurora pela previsão da noite.", "A private guide who chases the aurora by the night's forecast."),
      l("Entre numa caverna de gelo azul, com equipamento.", "Step into a blue ice cave, fully equipped."),
      l("Um banho termal ao ar livre, com neve caindo.", "An outdoor thermal bath, with snow falling."),
      l("Um voo de helicóptero sobre a geleira.", "A helicopter flight over the glacier."),
      l("Um dia pela costa sul, entre cachoeiras e a praia de areia preta.", "A day along the south coast, between waterfalls and the black sand beach."),
    ],
    incident: {
      problem: l("O céu fechou na noite marcada para a aurora.", "Clouds closed in on the night set for the aurora."),
      fix: l("O guia mudou a rota para o norte, onde o céu abriu.", "Your guide moved the route north, where the sky cleared."),
    },
    sound: "neve", palette: ["#9fb5c9", "#e6ebee", "#3f5f6e"],
  },
  {
    slug: "noruega", num: 14, name: l("Ilhas Lofoten", "Lofoten Islands"), region: l("Noruega", "Norway"),
    tz: "Europe/Oslo", geo: { lat: 68.23, lon: 13.95, airport: "BOO" },
    why: l("O sol da meia-noite", "The midnight sun"),
    spots: [
      s("Reinefjord", "Reinefjord", "Montanhas que caem direto no mar", "Mountains that fall straight into the sea"),
      s("Vilas de pescadores", "Fishing villages", "As cabanas vermelhas sobre a água", "Red cabins above the water"),
      s("Hamnøy", "Hamnøy", "A vila sob a neve, no inverno", "The village under snow, in winter"),
    ],
    tips: [
      l("Um barco privado pelo fiorde, à meia-noite.", "A private boat on the fjord at midnight."),
      l("Uma noite numa rorbu, a cabana dos pescadores.", "A night in a rorbu, the fishermen's cabin."),
      l("Caiaque entre as ilhas de Lofoten.", "Kayaking between the Lofoten islands."),
      l("Um jantar de bacalhau fresco em Reine.", "A fresh cod dinner in Reine."),
    ],
    incident: {
      problem: l("A balsa entre as ilhas foi cancelada.", "The ferry between the islands was cancelled."),
      fix: l("Um hidroavião leva vocês, com vista para o arquipélago.", "A seaplane takes you there, with a view of the archipelago."),
    },
    sound: "mar", palette: ["#9db6c8", "#e8eae4", "#3d5a4f"],
  },
  {
    slug: "peru", num: 15, name: l("Cusco e Machu Picchu", "Cusco and Machu Picchu"), region: l("Peru", "Peru"),
    tz: "America/Lima", geo: { lat: -13.53, lon: -71.97, airport: "CUZ" },
    why: l("Estação seca nos Andes", "Dry season in the Andes"),
    spots: [
      s("Machu Picchu", "Machu Picchu", "A cidadela entre as nuvens", "The citadel among the clouds"),
      s("Huayna Picchu", "Huayna Picchu", "A montanha que guarda a cidadela", "The peak that guards the citadel"),
      s("Os terraços incas", "The Inca terraces", "Pedra sobre pedra, há cinco séculos", "Stone on stone, for five centuries"),
    ],
    tips: [
      l("Entre em Machu Picchu no primeiro horário, com a névoa.", "Enter Machu Picchu at first light, with the mist."),
      l("O trem Hiram Bingham, com almoço a bordo.", "The Hiram Bingham train, with lunch on board."),
      l("Dois dias no Vale Sagrado para se acostumar com a altitude.", "Two days in the Sacred Valley to adjust to the altitude."),
      l("Um jantar em Lima no fim, num dos balcões da cidade.", "Dinner in Lima to finish, at one of the city's counters."),
      l("Dois dias em Cusco e no Vale Sagrado antes de subir.", "Two days in Cusco and the Sacred Valley before going up."),
    ],
    incident: {
      problem: l("Uma manifestação parou a estrada para Ollantaytambo.", "A protest stopped the road to Ollantaytambo."),
      fix: l("Reservamos o trem do fim da tarde e o hotel guardou o jantar.", "We booked the late afternoon train and the hotel kept dinner for you."),
    },
    sound: "campo", palette: ["#a9bccd", "#e7e0cf", "#5e6f43"],
  },
  {
    slug: "argentina", num: 16, name: l("Patagônia e Mendoza", "Patagonia and Mendoza"), region: l("Argentina", "Argentina"),
    tz: "America/Argentina/Rio_Gallegos", geo: { lat: -50.34, lon: -72.26, airport: "FTE" },
    why: l("Verão na Patagônia", "Summer in Patagonia"),
    spots: [
      s("Perito Moreno", "Perito Moreno", "O glaciar que avança sobre o lago", "The glacier that advances into the lake"),
      s("O paredão de gelo", "The ice wall", "Setenta metros de azul sobre a água", "Seventy metres of blue above the water"),
      s("Mendoza", "Mendoza", "Vinhedos ao pé dos Andes", "Vineyards at the foot of the Andes"),
    ],
    tips: [
      l("Navegue até a parede do Perito Moreno.", "Sail up to the face of Perito Moreno."),
      l("Faça a trilha até a Laguna de los Tres ao amanhecer.", "Hike to Laguna de los Tres at dawn."),
      l("Cordeiro patagônico assado no fogo de chão.", "Patagonian lamb roasted over an open fire."),
      l("Uma degustação no Valle de Uco, com almoço entre os vinhedos.", "A tasting in the Uco Valley, with lunch among the vines."),
      l("A trilha até a Laguna de los Tres, em El Chaltén.", "The trail to Laguna de los Tres, in El Chaltén."),
    ],
    incident: {
      problem: l("O vento forte cancelou a navegação no glaciar.", "Strong wind cancelled the glacier cruise."),
      fix: l("Hoje você vai às passarelas do Perito Moreno e navega amanhã.", "Today you visit the Perito Moreno walkways and sail tomorrow."),
    },
    sound: "neve", palette: ["#a3b9d0", "#e7ecef", "#5d6e74"],
  },
  {
    slug: "eua", num: 17, name: l("Aspen e Nova York", "Aspen and New York"), region: l("Estados Unidos", "United States"),
    tz: "America/New_York", geo: { lat: 40.71, lon: -74.01, airport: "JFK" },
    why: l("Outono em Nova York", "Autumn in New York"),
    spots: [
      s("Central Park", "Central Park", "As árvores no auge do outono", "The trees at their autumn peak"),
      s("Ponte do Brooklyn", "Brooklyn Bridge", "Manhattan vista entre os cabos", "Manhattan between the cables"),
      s("Manhattan à noite", "Manhattan at night", "A cidade que não apaga", "The city that never goes dark"),
    ],
    tips: [
      l("Uma manhã no Met, antes da multidão.", "A morning at the Met, before the crowds."),
      l("Um voo de helicóptero ao redor de Manhattan.", "A helicopter flight around Manhattan."),
      l("Caminhe pela High Line no fim da tarde.", "Walk the High Line late in the afternoon."),
      l("Lugares na Broadway reservados com antecedência.", "Broadway seats booked well ahead."),
      l("Volte em janeiro para esquiar em Aspen.", "Come back in January to ski Aspen."),
    ],
    incident: {
      problem: l("O espetáculo da Broadway foi cancelado.", "The Broadway show was cancelled."),
      fix: l("Já remarcamos para sexta, e hoje há uma mesa esperando no jantar.", "We rebooked for Friday, and tonight a dinner table is waiting."),
    },
    sound: "cidade", palette: ["#b3bfcd", "#e6ddd0", "#7a5c43"],
  },
  {
    slug: "mexico", num: 18, name: l("Los Cabos e Riviera Maia", "Los Cabos and the Riviera Maya"), region: l("México", "Mexico"),
    tz: "America/Mazatlan", geo: { lat: 22.89, lon: -109.91, airport: "SJD" },
    why: l("Estação seca, mar calmo", "Dry season, calm sea"),
    spots: [
      s("El Arco", "El Arco", "Onde o deserto encontra o Pacífico", "Where the desert meets the Pacific"),
      s("Cabo San Lucas", "Cabo San Lucas", "A baía vista do alto", "The bay from above"),
      s("Tulum", "Tulum", "Ruínas maias de frente para o Caribe", "Mayan ruins facing the Caribbean"),
    ],
    tips: [
      l("Saia de barco para ver as baleias-jubarte.", "Head out by boat to see the humpback whales."),
      l("Nade num cenote antes da abertura ao público.", "Swim in a cenote before it opens to the public."),
      l("Um jantar na praia, com a mesa posta na areia.", "Dinner on the beach, with the table set on the sand."),
      l("Chegue às ruínas de Tulum na primeira hora.", "Reach the Tulum ruins in the first hour."),
    ],
    incident: {
      problem: l("O sargaço chegou à praia do hotel.", "Seaweed reached the hotel beach."),
      fix: l("Reservamos uma ilha em Isla Mujeres para o dia, com barco privado.", "We booked a day on Isla Mujeres, with a private boat."),
    },
    sound: "mar", palette: ["#86b9cf", "#efe3cd", "#3c8a96"],
  },
  {
    slug: "indonesia", num: 19, name: l("Bali e Sumba", "Bali and Sumba"), region: l("Indonésia", "Indonesia"),
    tz: "Asia/Makassar", geo: { lat: -8.51, lon: 115.26, airport: "DPS" },
    why: l("Começo da estação seca", "The dry season begins"),
    spots: [
      s("Arrozais de Bali", "Bali's rice terraces", "Degraus verdes entre as palmeiras", "Green steps among the palms"),
      s("Altares no arrozal", "Shrines in the fields", "Pequenos templos no meio da água", "Small temples standing in the water"),
      s("Sumba", "Sumba", "Uma ilha quase intocada", "An island almost untouched"),
    ],
    tips: [
      l("Uma caminhada pelos arrozais de Jatiluwih ao amanhecer.", "A walk through the Jatiluwih rice terraces at dawn."),
      l("A dança Kecak no templo de Uluwatu, ao pôr do sol.", "The Kecak dance at Uluwatu temple, at sunset."),
      l("Uma bênção balinesa com um sacerdote local.", "A Balinese blessing with a local priest."),
      l("Quatro dias em Sumba para terminar em silêncio.", "Four days in Sumba to end in quiet."),
    ],
    incident: {
      problem: l("O voo para Sumba mudou de horário.", "The flight to Sumba changed time."),
      fix: l("Antecipamos o check-out e o almoço foi servido na sala VIP.", "We moved check-out earlier, and lunch was served in the lounge."),
    },
    sound: "campo", palette: ["#9fc0b0", "#e8e4cf", "#4f7a4a"],
  },
  {
    slug: "portugal", num: 20, name: l("Douro e Comporta", "The Douro and Comporta"), region: l("Portugal", "Portugal"),
    tz: "Europe/Lisbon", geo: { lat: 41.16, lon: -7.79, airport: "OPO" },
    why: l("Começo do verão", "Early summer"),
    spots: [
      s("Vale do Douro", "Douro Valley", "Vinhedos em socalcos sobre o rio", "Terraced vineyards above the river"),
      s("Quintas do Douro", "Douro quintas", "Casas de vinho à beira do rio", "Wine estates on the riverbank"),
      s("Comporta", "Comporta", "Praias longas e quase vazias", "Long, almost empty beaches"),
    ],
    tips: [
      l("Um barco rabelo pelo Douro, com almoço numa quinta.", "A rabelo boat on the Douro, with lunch at a quinta."),
      l("O fim de tarde num miradouro de Lisboa.", "Late afternoon at a Lisbon viewpoint."),
      l("Um passeio a cavalo pelas praias de Comporta.", "A horseback ride on Comporta's beaches."),
      l("Uma noite de fado em Alfama.", "An evening of fado in Alfama."),
      l("Dois dias em Lisboa, com um miradouro ao fim da tarde.", "Two days in Lisbon, with a viewpoint at dusk."),
    ],
    incident: {
      problem: l("O voo para o Porto foi cancelado.", "The flight to Porto was cancelled."),
      fix: l("Você segue de trem em primeira classe e o almoço na quinta continua de pé.", "You travel by first class train and lunch at the quinta stays on."),
    },
    sound: "campo", palette: ["#a9bed2", "#ebe1cf", "#8a7350"],
  },

  /* ---------------- Brasil ---------------- */
  {
    slug: "trancoso", brasil: true, name: l("Trancoso", "Trancoso"), region: l("Bahia", "Bahia"),
    tz: "America/Bahia", geo: { lat: -16.59, lon: -39.1, airport: "BPS" },
    why: l("Verão e Réveillon", "Summer and New Year"),
    spots: [
      s("O Quadrado", "The Quadrado", "A igreja branca e as casas coloridas", "The white church and the coloured houses"),
      s("As praias", "The beaches", "Água rasa e morna, entre falésias", "Shallow warm water between the cliffs"),
      s("A costa do alto", "The coast from above", "Mata, rio e mar no fim de tarde", "Forest, river and sea at dusk"),
    ],
    tips: [
      l("Jante no Quadrado, à luz de velas.", "Dinner at the Quadrado, by candlelight."),
      l("Vá ao Espelho na maré baixa.", "Go to Espelho at low tide."),
      l("Atravesse de canoa até Caraíva.", "Cross by canoe to Caraíva."),
      l("Um fim de tarde no Rio da Barra.", "Late afternoon at Rio da Barra."),
    ],
    incident: {
      problem: l("A chuva alagou a estrada para o Espelho.", "Rain flooded the road to Espelho."),
      fix: l("Trocamos o carro por um barco e o almoço foi mantido.", "We swapped the car for a boat and kept lunch."),
    },
    sound: "mar", palette: ["#8fb6cf", "#efe4cc", "#5a8a5c"],
  },
  {
    slug: "rio", brasil: true, name: l("Rio de Janeiro", "Rio de Janeiro"), region: l("Rio de Janeiro", "Rio de Janeiro"),
    tz: "America/Sao_Paulo", geo: { lat: -22.91, lon: -43.17, airport: "GIG" },
    why: l("Verão e Carnaval", "Summer and Carnival"),
    spots: [
      s("Pão de Açúcar", "Sugarloaf", "O bondinho ao pôr do sol", "The cable car at sunset"),
      s("Cristo Redentor", "Christ the Redeemer", "A cidade inteira aos seus pés", "The whole city at your feet"),
      s("A baía do alto", "The bay from above", "Botafogo, a Urca e a Guanabara", "Botafogo, Urca and Guanabara Bay"),
    ],
    tips: [
      l("Um voo de helicóptero sobre a baía.", "A helicopter flight over the bay."),
      l("Suba ao Cristo cedo, antes do calor.", "Go up to Christ the Redeemer early, before the heat."),
      l("Aplauda o pôr do sol no Arpoador.", "Applaud the sunset at Arpoador."),
      l("Um camarote no Sambódromo, no Carnaval.", "A box at the Sambadrome for Carnival."),
    ],
    incident: {
      problem: l("A chuva fechou o acesso ao Cristo.", "Rain closed access to Christ the Redeemer."),
      fix: l("A visita foi para amanhã cedo e hoje você vai ao Jardim Botânico.", "Your visit moved to tomorrow morning. Today you go to the Botanical Garden."),
    },
    sound: "mar", palette: ["#8db2d2", "#e9e2cf", "#3f7a55"],
  },
  {
    slug: "foz", brasil: true, name: l("Foz do Iguaçu", "Iguaçu Falls"), region: l("Paraná", "Paraná"),
    tz: "America/Sao_Paulo", geo: { lat: -25.55, lon: -54.59, airport: "IGU" },
    why: l("Outono ameno", "Mild autumn"),
    spots: [
      s("As cataratas", "The falls", "Duzentas e setenta quedas na mata", "Two hundred and seventy falls in the forest"),
      s("O lado argentino", "The Argentine side", "As quedas vistas de perto", "The falls seen up close"),
      s("As passarelas", "The walkways", "Caminhar sobre a água, do lado brasileiro", "Walking above the water, on the Brazilian side"),
    ],
    tips: [
      l("Chegue na abertura do parque.", "Arrive when the park opens."),
      l("Um voo de helicóptero sobre as cataratas.", "A helicopter flight over the falls."),
      l("Reserve um dia inteiro para o lado argentino.", "Save a full day for the Argentine side."),
      l("Jantar com vista para as quedas.", "Dinner overlooking the falls."),
      l("O barco do Macuco Safari, que entra nas quedas.", "The Macuco Safari boat that goes into the falls."),
    ],
    incident: {
      problem: l("Choveu na hora do passeio de barco.", "It rained just as the boat trip was due."),
      fix: l("Trocamos a ordem: hoje as passarelas, amanhã o barco.", "We swapped the order: walkways today, boat tomorrow."),
    },
    sound: "campo", palette: ["#a6bccf", "#dfe6d4", "#3f6b45"],
  },
  {
    slug: "amazonia", brasil: true, name: l("Amazônia", "The Amazon"), region: l("Amazonas", "Amazonas"),
    tz: "America/Manaus", geo: { lat: -3.12, lon: -60.02, airport: "MAO" },
    why: l("Outono, rios cheios", "Autumn, high rivers"),
    spots: [
      s("Rio Negro", "Rio Negro", "Praias de areia branca na vazante", "White sand beaches as the river falls"),
      s("O rio do alto", "The river from above", "Ilhas e curvas entre a floresta", "Islands and bends among the forest"),
      s("Igapós", "Igapós", "A floresta dentro d'água", "The forest standing in water"),
    ],
    tips: [
      l("Saia de canoa ao amanhecer pelos igapós.", "Take a canoe through the igapós at dawn."),
      l("Veja os botos-cor-de-rosa no Rio Negro.", "See pink river dolphins on the Rio Negro."),
      l("Uma noite num lodge na selva.", "A night in a jungle lodge."),
      l("Um fim de tarde no Teatro Amazonas, em Manaus.", "An evening at Teatro Amazonas in Manaus."),
    ],
    incident: {
      problem: l("A chuva atrasou o barco para o lodge.", "Rain delayed the boat to the lodge."),
      fix: l("Esperamos com você num hotel em Manaus e o barco sai ao amanhecer.", "We waited with you at a hotel in Manaus. The boat leaves at dawn."),
    },
    sound: "campo", palette: ["#a3b8c4", "#d6dfcf", "#2f5a3a"],
  },
  {
    slug: "lencois", brasil: true, name: l("Lençóis Maranhenses", "Lençóis Maranhenses"), region: l("Maranhão", "Maranhão"),
    tz: "America/Fortaleza", geo: { lat: -2.5, lon: -43.12, airport: "SLZ" },
    why: l("Inverno, lagoas cheias", "Winter, full lagoons"),
    spots: [
      s("As lagoas", "The lagoons", "Água doce e transparente entre as dunas", "Clear fresh water between the dunes"),
      s("As dunas", "The dunes", "Lençóis de areia até o horizonte", "Sheets of sand to the horizon"),
      s("Atins", "Atins", "O pôr do sol sobre as lagoas", "Sunset over the lagoons"),
    ],
    tips: [
      l("Um sobrevoo de monomotor sobre as dunas.", "A light aircraft flight over the dunes."),
      l("Fique até o pôr do sol na Lagoa Bonita.", "Stay for sunset at Lagoa Bonita."),
      l("Almoço de camarão em Atins.", "A shrimp lunch in Atins."),
      l("Desça o Rio Preguiças de barco até Caburé.", "Sail the Preguiças River down to Caburé."),
    ],
    incident: {
      problem: l("O 4x4 atolou na areia a caminho da lagoa.", "The 4x4 got stuck in the sand on the way to the lagoon."),
      fix: l("Outro veículo já estava a caminho e você chegou a tempo do pôr do sol.", "A second vehicle was already on its way, and you made it for sunset."),
    },
    sound: "deserto", palette: ["#93b7d6", "#f3eee1", "#5fa3b8"],
  },
  {
    slug: "pantanal", brasil: true, name: l("Pantanal", "Pantanal"), region: l("Mato Grosso", "Mato Grosso"),
    tz: "America/Cuiaba", geo: { lat: -17.36, lon: -56.77, airport: "CGB" },
    why: l("Inverno, estação seca", "Winter, dry season"),
    spots: [
      s("Porto Jofre", "Porto Jofre", "A melhor chance de ver a onça-pintada", "The best chance to see a jaguar"),
      s("Os jacarés", "The caimans", "À beira de cada rio", "On the bank of every river"),
      s("As aves", "The birds", "Tucanos, araras e tuiuiús", "Toucans, macaws and jabirus"),
    ],
    tips: [
      l("Saia de barco ao amanhecer para procurar onças.", "Head out by boat at dawn to look for jaguars."),
      l("Um passeio a cavalo com um peão pantaneiro.", "A horseback ride with a Pantanal cowboy."),
      l("Uma saída noturna para ver jacarés.", "A night outing to spot caimans."),
      l("O fim de tarde com os tuiuiús nos ninhos.", "Late afternoon with the jabirus at their nests."),
    ],
    incident: {
      problem: l("A Transpantaneira foi interditada.", "The Transpantaneira road was closed."),
      fix: l("Um monomotor leva você direto à pousada.", "A light aircraft takes you straight to the lodge."),
    },
    sound: "savana", palette: ["#b3c3cc", "#e3dcc2", "#6b7d45"],
  },
  {
    slug: "noronha", brasil: true, name: l("Fernando de Noronha", "Fernando de Noronha"), region: l("Pernambuco", "Pernambuco"),
    tz: "America/Noronha", geo: { lat: -3.85, lon: -32.42, airport: "FEN" },
    why: l("Primavera, mar calmo e transparente", "Spring, calm clear sea"),
    spots: [
      s("Baía dos Porcos", "Baía dos Porcos", "Piscinas entre as pedras, ao lado do Sancho", "Pools among the rocks, next to Sancho"),
      s("Morro Dois Irmãos", "Dois Irmãos Hill", "O cartão-postal da ilha", "The island's postcard view"),
      s("Morro do Pico", "Morro do Pico", "O ponto mais alto da ilha", "The island's highest point"),
    ],
    tips: [
      l("Desça ao Sancho cedo, pela escada na rocha.", "Go down to Sancho early, by the ladder in the rock."),
      l("Veja o pôr do sol no Forte do Boldró.", "Watch the sunset at Forte do Boldró."),
      l("Um mergulho no naufrágio da Corveta Ipiranga.", "A dive at the Corveta Ipiranga wreck."),
      l("Um passeio de barco até a Ponta da Sapata.", "A boat trip to Ponta da Sapata."),
      l("Veja os golfinhos-rotadores ao amanhecer, na Baía dos Golfinhos.", "See the spinner dolphins at dawn, in Dolphin Bay."),
    ],
    incident: {
      problem: l("O voo de Recife foi cancelado.", "The flight from Recife was cancelled."),
      fix: l("Você dorme numa suíte em Recife e embarca no primeiro voo da manhã.", "You stay in a suite in Recife and board the first morning flight."),
    },
    sound: "mar", palette: ["#7fb5cf", "#e6ecd8", "#2f8a8f"],
  },
  {
    slug: "jericoacoara", brasil: true, name: l("Jericoacoara", "Jericoacoara"), region: l("Ceará", "Ceará"),
    tz: "America/Fortaleza", geo: { lat: -2.79, lon: -40.51, airport: "JJD" },
    why: l("Primavera, vento e céu limpo", "Spring, wind and clear skies"),
    spots: [
      s("Duna do Pôr do Sol", "Sunset Dune", "O fim de tarde que reúne a vila", "The sunset that gathers the village"),
      s("Pedra Furada", "Pedra Furada", "O arco de pedra sobre o mar", "The stone arch over the sea"),
      s("As dunas", "The dunes", "De buggy até onde o vento leva", "By buggy wherever the wind takes you"),
    ],
    tips: [
      l("Um passeio de buggy até a Lagoa do Paraíso.", "A buggy ride to Lagoa do Paraíso."),
      l("Vá à Pedra Furada na maré baixa.", "Visit Pedra Furada at low tide."),
      l("Uma aula de kitesurf com instrutor particular.", "A private kitesurfing lesson."),
      l("Jante na vila depois do pôr do sol na duna.", "Dinner in the village after sunset on the dune."),
    ],
    incident: {
      problem: l("A maré alta fechou o caminho para a Pedra Furada.", "High tide cut off the path to Pedra Furada."),
      fix: l("Remarcamos para a maré baixa de amanhã cedo, com café da manhã na praia.", "We moved it to tomorrow's low tide, with breakfast on the beach."),
    },
    sound: "mar", palette: ["#90b6d0", "#f1e7d0", "#c99a5a"],
  },
];

export const DESTINATIONS: Destination[] = z.array(DestinationSchema).parse(RAW);
export const DEST_BY_SLUG: Record<string, Destination> = Object.fromEntries(DESTINATIONS.map((d) => [d.slug, d]));
export const SLUGS = DESTINATIONS.map((d) => d.slug);
export const ORIGIN = { lat: -23.43, lon: -46.47, airport: "GRU" } as const;
