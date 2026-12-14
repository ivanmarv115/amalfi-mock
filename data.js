// Sample data for the mock. Later this comes from the database through the backend.
window.STORE = {
  name: "Amalfi Charms",
  whatsapp: "10000000000", // placeholder
  currency: "PYG",
  locale: "es-PY",
};

window.COLORS = {
  plata: "Plateado",
  oro: "Dorado",
  "oro-rosa": "Oro rosa",
};

// Her category list, in her order.
window.CATEGORIES = [
  { slug: "navidad", name: "Navidad", icon: ["arbol", "plata", "link"] },
  { slug: "plata", name: "Plata", icon: ["cristal", "plata", "link"] },
  { slug: "oro", name: "Oro", icon: ["cristal", "oro", "link"] },
  { slug: "animales", name: "Animales", icon: ["huella", "plata", "link"] },
  { slug: "arte", name: "Arte", icon: ["noche", "plata", "link"] },
  { slug: "charms-colgantes", name: "Charms colgantes", icon: ["flor", "oro", "dangle"] },
  { slug: "deportes", name: "Deportes", icon: ["balon", "plata", "link"] },
  { slug: "dobles", name: "Dobles", icon: ["corazon", "plata", "double"] },
  { slug: "halloween", name: "Halloween", icon: ["calabaza", "plata", "link"] },
  { slug: "circo", name: "Circo", icon: ["carpa", "oro", "link"] },
  { slug: "playa", name: "Playa", icon: ["ola", "plata", "link"] },
  { slug: "pulseras", name: "Pulseras", icon: ["liso", "plata", "bracelet"] },
  { slug: "musica", name: "Música", icon: ["nota", "plata", "link"] },
  { slug: "flores", name: "Flores", icon: ["girasol", "oro", "link"] },
  { slug: "gotico-sets", name: "Gótico - Sets", icon: ["calavera", "plata", "link"] },
];

// [name, category, design, shape, { color: unitsLeft }, price, compareAt]
const P = [
  ["Charm Árbol de Navidad", "navidad", "arbol", "link", { plata: 6, oro: 2 }, 29000, 58000],
  ["Charm Regalo Navideño", "navidad", "regalo", "link", { plata: 4 }, 29000, 58000],
  ["Charm Estrella de Belén", "navidad", "estrella", "link", { plata: 3, oro: 5 }, 29000, 58000],
  ["Charm Colgante Estrella Navidad", "navidad", "estrella", "dangle", { oro: 2, plata: 0 }, 33000, 66000],

  ["Charm Cristal Blanco", "plata", "cristal", "link", { plata: 12 }, 29000, 58000],
  ["Charm Letra A", "plata", "letra", "link", { plata: 9 }, 29000, 58000],
  ["Charm Liso Pulido", "plata", "liso", "link", { plata: 20 }, 22000, 44000],
  ["Charm Trébol de la Suerte", "plata", "trebol", "link", { plata: 5, oro: 3 }, 29000, 58000],

  ["Charm Cristal Blanco", "oro", "cristal", "link", { oro: 7 }, 29000, 58000],
  ["Charm Letra A", "oro", "letra", "link", { oro: 4 }, 29000, 58000],
  ["Charm Liso Pulido", "oro", "liso", "link", { oro: 15, "oro-rosa": 6 }, 22000, 44000],
  ["Charm Corazón Rojo", "oro", "corazon", "link", { oro: 3 }, 29000, 58000],

  ["Charm Huella Perrito", "animales", "huella", "link", { plata: 8, "oro-rosa": 2 }, 29000, 58000],
  ["Charm Gato Negro", "animales", "gato", "link", { plata: 5, oro: 1 }, 29000, 58000],
  ["Charm Colgante Huella", "animales", "huella", "dangle", { plata: 4, "oro-rosa": 3 }, 33000, 66000],

  ["Charm Noche Azul", "arte", "noche", "link", { plata: 6, oro: 4 }, 29000, 58000],
  ["Charm Paleta de Pintor", "arte", "paleta", "link", { plata: 3 }, 29000, 58000],
  ["Charm Luna y Estrellas", "arte", "luna", "link", { plata: 2, oro: 2 }, 29000, 58000],

  ["Charm Colgante Sol Rosa", "charms-colgantes", "girasol", "dangle", { oro: 5, plata: 2 }, 29000, 58000],
  ["Charm Colgante Flor Rosa", "charms-colgantes", "flor", "dangle", { oro: 3, "oro-rosa": 4 }, 29000, 58000],
  ["Charm Colgante Corazón", "charms-colgantes", "corazon", "dangle", { plata: 6, oro: 1 }, 29000, 58000],
  ["Charm Colgante Ojo Turco", "charms-colgantes", "ojo", "dangle", { plata: 0, oro: 3 }, 29000, 58000],

  ["Charm Balón de Fútbol", "deportes", "balon", "link", { plata: 7 }, 29000, 58000],
  ["Charm Pelota de Tenis", "deportes", "tenis", "link", { plata: 3, oro: 2 }, 29000, 58000],

  ["Charm Doble Corazón", "dobles", "corazon", "double", { plata: 4, oro: 2 }, 52000, 104000],
  ["Charm Doble Ojo Turco", "dobles", "ojo", "double", { plata: 3 }, 52000, 104000],
  ["Charm Doble Noche Azul", "dobles", "noche", "double", { plata: 1, oro: 2 }, 52000, 104000],

  ["Charm Calabaza", "halloween", "calabaza", "link", { plata: 6 }, 29000, 58000],
  ["Charm Fantasma", "halloween", "fantasma", "link", { plata: 4, oro: 0 }, 29000, 58000],
  ["Charm Colgante Calabaza", "halloween", "calabaza", "dangle", { oro: 2 }, 33000, 66000],

  ["Charm Carpa de Circo", "circo", "carpa", "link", { plata: 3, oro: 3 }, 29000, 58000],
  ["Charm Globos", "circo", "globo", "link", { plata: 5 }, 29000, 58000],

  ["Charm Sol y Mar", "playa", "ola", "link", { plata: 6, oro: 2 }, 29000, 58000],
  ["Charm Concha de Mar", "playa", "concha", "link", { plata: 2, "oro-rosa": 3 }, 29000, 58000],
  ["Charm Colgante Concha", "playa", "concha", "dangle", { oro: 4 }, 33000, 66000],

  ["Pulsera Base 18 eslabones", "pulseras", "liso", "bracelet", { plata: 10, oro: 6, "oro-rosa": 4 }, 95000, 190000],
  ["Pulsera con Corazón", "pulseras", "corazon", "bracelet", { plata: 3, oro: 2 }, 119000, 238000],

  ["Charm Nota Musical", "musica", "nota", "link", { plata: 7, oro: 3 }, 29000, 58000],
  ["Charm Colgante Nota Musical", "musica", "nota", "dangle", { plata: 2 }, 33000, 66000],

  ["Charm Flor Rosa", "flores", "flor", "link", { plata: 5, "oro-rosa": 4 }, 29000, 58000],
  ["Charm Girasol", "flores", "girasol", "link", { plata: 4, oro: 6 }, 29000, 58000],
  ["Charm Trébol Verde", "flores", "trebol", "link", { plata: 3 }, 29000, 58000],

  ["Charm Calavera", "gotico-sets", "calavera", "link", { plata: 5 }, 29000, 58000],
  ["Charm Rosa Negra", "gotico-sets", "rosa", "link", { plata: 2, oro: 1 }, 29000, 58000],
  ["Set Gótico (3 charms)", "gotico-sets", "luna", "double", { plata: 2 }, 75000, 150000],
];

window.PRODUCTS = P.map(([name, category, design, shape, stock, price, compareAt], i) => ({
  id: `p${i + 1}`,
  name, category, design, shape, price, compareAt,
  description: "Charm de acero inoxidable compatible con pulseras italianas de 9 mm. Esmaltado a mano.",
  variants: Object.entries(stock).map(([color, units]) => ({ color, units })),
}));
