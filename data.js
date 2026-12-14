// Mock catalog built from the supplier photos by tools/build-catalog.py: do not edit by hand.
// Names, prices and stock are placeholders until Jazmín confirms them.
window.STORE = {
  name: "Amalfi Charms",
  whatsapp: "10000000000", // placeholder
  currency: "PYG",
  locale: "es-PY",
};

window.COLORS = { plata: "Silver", oro: "Gold" };

window.CATEGORIES = [
  {
    "slug": "pulseras",
    "name": "Pulseras",
    "image": "img/p/cat-pulseras.jpg"
  },
  {
    "slug": "dobles",
    "name": "Dobles",
    "image": "img/p/charm-doble-estrellas-de-cristal.jpg"
  },
  {
    "slug": "charms-colgantes",
    "name": "Colgantes",
    "image": "img/p/charm-colgante-corazon-de-cristal-celeste.jpg"
  },
  {
    "slug": "animales",
    "name": "Animales",
    "image": "img/p/charm-colgante-gato-negro-con-flores.jpg"
  },
  {
    "slug": "arte",
    "name": "Arte",
    "image": "img/p/charm-lirios-del-valle.jpg"
  },
  {
    "slug": "flores",
    "name": "Flores",
    "image": "img/p/charm-colgante-flor-rosa.jpg"
  },
  {
    "slug": "playa",
    "name": "Playa",
    "image": "img/p/charm-estrella-de-mar-rosa.jpg"
  },
  {
    "slug": "deportes",
    "name": "Deportes",
    "image": "img/p/charm-colgante-camiseta-y-pelota-de-futbol.jpg"
  },
  {
    "slug": "musica",
    "name": "Música",
    "image": "img/p/charm-colgante-teclado-y-guitarra.jpg"
  },
  {
    "slug": "gotico",
    "name": "Gótico",
    "image": "img/p/charm-colgante-arana-roja.jpg"
  },
  {
    "slug": "halloween",
    "name": "Halloween",
    "image": "img/p/charm-colgante-sombrero-de-bruja.jpg"
  },
  {
    "slug": "navidad",
    "name": "Navidad",
    "image": "img/p/charm-corona-navidena.jpg"
  },
  {
    "slug": "circo",
    "name": "Circo",
    "image": "img/p/charm-carpa-de-circo.jpg"
  },
  {
    "slug": "sets",
    "name": "Sets",
    "image": "img/p/set-musica-3-charms.jpg"
  },
  {
    "slug": "herramientas",
    "name": "Herramientas",
    "image": "img/p/herramienta-para-abrir-eslabones.jpg",
    "hidden": true
  }
];

window.PRODUCTS = [
  {
    "name": "Charm Corona Navideña",
    "category": "navidad",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "oro": "img/p/charm-corona-navidena.jpg"
    },
    "face": [
      0.19,
      0.23,
      0.6950000000000001,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 6
      }
    ],
    "id": "p1",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Bastón de Caramelo",
    "category": "navidad",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "oro": "img/p/charm-baston-de-caramelo.jpg"
    },
    "face": [
      0.19,
      0.23,
      0.6950000000000001,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p2",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Galleta de Jengibre",
    "category": "navidad",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "oro": "img/p/charm-galleta-de-jengibre.jpg"
    },
    "face": [
      0.19,
      0.23,
      0.6950000000000001,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 9
      }
    ],
    "id": "p3",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Ángel con Perla",
    "category": "navidad",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-angel-con-perla.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 2
      }
    ],
    "id": "p4",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gorro Navideño",
    "category": "navidad",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-gorro-navideno.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 5
      }
    ],
    "id": "p5",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Flor de Cristal Rojo",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "plata": "img/p/charm-flor-de-cristal-rojo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 1
      }
    ],
    "id": "p6",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Lazo de Cristal Rosa",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "plata": "img/p/charm-lazo-de-cristal-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 7
      }
    ],
    "id": "p7",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Reloj Romano",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "plata": "img/p/charm-reloj-romano.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p8",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Reloj de Bolsillo",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-reloj-de-bolsillo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p9",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Mariposa y Corazones de Cristal",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-mariposa-y-corazones-de-cristal.jpg"
    },
    "face": [
      0.175,
      0.18,
      0.71,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 8
      }
    ],
    "id": "p10",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Mariposa Azul de Cristal",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-mariposa-azul-de-cristal.jpg"
    },
    "face": [
      0.175,
      0.18,
      0.71,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p11",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Espejo Corazón Durazno",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-espejo-corazon-durazno.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 12
      }
    ],
    "id": "p12",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Espejo Corazón Celeste",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-espejo-corazon-celeste.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 6
      }
    ],
    "id": "p13",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Corazón con Perla",
    "category": null,
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-corazon-con-perla.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p14",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Conejo de Cristal Verde",
    "category": "animales",
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-conejo-de-cristal-verde.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 9
      }
    ],
    "id": "p15",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Conejo de Cristal Rojo",
    "category": "animales",
    "shape": "link",
    "price": 33000,
    "compareAt": 66000,
    "images": {
      "oro": "img/p/charm-conejo-de-cristal-rojo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 2
      }
    ],
    "id": "p16",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gato Negro con Flores",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-gato-negro-con-flores.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 5
      }
    ],
    "id": "p17",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gata Blanca con Corazones",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-gata-blanca-con-corazones.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 1
      }
    ],
    "id": "p18",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gato Negro con Corazones",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-gato-negro-con-corazones.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 7
      }
    ],
    "id": "p19",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Perrito Vaquero",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-perrito-vaquero.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p20",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gato Vaquero",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-gato-vaquero.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p21",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gato Caramelo",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-gato-caramelo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 8
      }
    ],
    "id": "p22",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Grulla de Origami",
    "category": "animales",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-grulla-de-origami.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "id": "p23",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Arcoíris",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-arcoiris.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 12
      }
    ],
    "id": "p24",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Astronauta",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-astronauta.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 6
      }
    ],
    "id": "p25",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Estatua de la Libertad",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-estatua-de-la-libertad.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "id": "p26",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Torre Eiffel",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-torre-eiffel.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 9
      }
    ],
    "id": "p27",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Café para Llevar",
    "category": null,
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-cafe-para-llevar.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 2
      }
    ],
    "id": "p28",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Ángel de Cristal",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-angel-de-cristal.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 5
      }
    ],
    "id": "p29",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Concha de Cristal",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-concha-de-cristal.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 1
      }
    ],
    "id": "p30",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Flor de Cristal Azul",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-flor-de-cristal-azul.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 7
      }
    ],
    "id": "p31",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Corazón de Cristal Celeste",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-corazon-de-cristal-celeste.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p32",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Luna de Cristal Celeste",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-luna-de-cristal-celeste.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p33",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Flor de Cristal Brillante",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-flor-de-cristal-brillante.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 8
      }
    ],
    "id": "p34",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Bola Disco Rosa",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-bola-disco-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "id": "p35",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Luna Rosa",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-luna-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 12
      }
    ],
    "id": "p36",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Corona Rosa",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-corona-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 6
      }
    ],
    "id": "p37",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Estrella Rosa",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-estrella-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p38",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Labial",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-labial.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 9
      }
    ],
    "id": "p39",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Dona Rosa",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-dona-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 2
      }
    ],
    "id": "p40",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Cerezas",
    "category": "charms-colgantes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-cerezas.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 5
      }
    ],
    "id": "p41",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Banderas de Carrera",
    "category": "deportes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-banderas-de-carrera.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 1
      }
    ],
    "id": "p42",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Camiseta y Pelota de Fútbol",
    "category": "deportes",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-camiseta-y-pelota-de-futbol.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 7
      }
    ],
    "id": "p43",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Doble Estrellas de Cristal",
    "category": "dobles",
    "shape": "double",
    "price": 52000,
    "compareAt": 104000,
    "images": {
      "plata": "img/p/charm-doble-estrellas-de-cristal.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p44",
    "description": "Charm doble (ocupa dos eslabones), compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Doble Cereza y Estrella",
    "category": "dobles",
    "shape": "double",
    "price": 52000,
    "compareAt": 104000,
    "images": {
      "plata": "img/p/charm-doble-cereza-y-estrella.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p45",
    "description": "Charm doble (ocupa dos eslabones), compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Doble Cadena con Estrella",
    "category": "dobles",
    "shape": "double",
    "price": 52000,
    "compareAt": 104000,
    "images": {
      "plata": "img/p/charm-doble-cadena-con-estrella.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 8
      }
    ],
    "id": "p46",
    "description": "Charm doble (ocupa dos eslabones), compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Doble Cadena con Cristal Azul",
    "category": "dobles",
    "shape": "double",
    "price": 52000,
    "compareAt": 104000,
    "images": {
      "plata": "img/p/charm-doble-cadena-con-cristal-azul.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "id": "p47",
    "description": "Charm doble (ocupa dos eslabones), compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Telaraña con Cristal",
    "category": "halloween",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-telarana-con-cristal.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 12
      }
    ],
    "id": "p48",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Gato Esqueleto",
    "category": "halloween",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-gato-esqueleto.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 6
      }
    ],
    "id": "p49",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Sombrero de Bruja",
    "category": "halloween",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-sombrero-de-bruja.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p50",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Rueda de la Fortuna",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-rueda-de-la-fortuna.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 9
      }
    ],
    "id": "p51",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Globo Aerostático",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-globo-aerostatico.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 2
      }
    ],
    "id": "p52",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Carpa de Circo",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-carpa-de-circo.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 5
      }
    ],
    "id": "p53",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Patito Payaso",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-patito-payaso.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 1
      }
    ],
    "id": "p54",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Boletería",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-boleteria.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 7
      }
    ],
    "id": "p55",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Payaso",
    "category": "circo",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-payaso.jpg"
    },
    "face": [
      0.105,
      0.11,
      0.82,
      0.76
    ],
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p56",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Estrella de Mar Rosa",
    "category": "playa",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "oro": "img/p/charm-estrella-de-mar-rosa.jpg"
    },
    "face": [
      0.19,
      0.18,
      0.6950000000000001,
      0.605
    ],
    "variants": [
      {
        "color": "oro",
        "units": 0
      }
    ],
    "id": "p57",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Cangrejo",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-cangrejo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 8
      }
    ],
    "id": "p58",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Cangrejo de Cristal Azul",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-cangrejo-de-cristal-azul.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p59",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Flamenco",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-flamenco.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 12
      }
    ],
    "id": "p60",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Pelota de Playa",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-pelota-de-playa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 6
      }
    ],
    "id": "p61",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Silla de Playa",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-silla-de-playa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p62",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Helado",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-helado.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 9
      }
    ],
    "id": "p63",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Sombrilla",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-sombrilla.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 2
      }
    ],
    "id": "p64",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Trago Tropical",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-trago-tropical.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 5
      }
    ],
    "id": "p65",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Naranja",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-naranja.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 1
      }
    ],
    "id": "p66",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Piña",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-pina.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 7
      }
    ],
    "id": "p67",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Tortuga y Estrella de Mar",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-tortuga-y-estrella-de-mar.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p68",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Pulpo",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-pulpo.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p69",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Concha con Perla",
    "category": "playa",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-concha-con-perla.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 8
      }
    ],
    "id": "p70",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Pulsera Base Silver 18 eslabones",
    "category": "pulseras",
    "shape": "bracelet",
    "price": 95000,
    "compareAt": 190000,
    "images": {
      "plata": "img/p/pulsera-base-plata.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 10
      }
    ],
    "id": "p71",
    "description": "Pulsera italiana base de acero inoxidable, 18 eslabones. Sumale tus charms."
  },
  {
    "name": "Charm Colgante Guitarra Eléctrica",
    "category": "musica",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-guitarra-electrica.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "id": "p72",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Clave de Sol",
    "category": "musica",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-clave-de-sol.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 12
      }
    ],
    "id": "p73",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Teclado y Guitarra",
    "category": "musica",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-teclado-y-guitarra.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 6
      }
    ],
    "id": "p74",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Campanillas Blancas",
    "category": "flores",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-campanillas-blancas.jpg"
    },
    "face": [
      0.175,
      0.195,
      0.71,
      0.605
    ],
    "variants": [
      {
        "color": "plata",
        "units": 3
      }
    ],
    "also": [
      "arte"
    ],
    "id": "p75",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Lirios del Valle",
    "category": "flores",
    "shape": "link",
    "price": 29000,
    "compareAt": 58000,
    "images": {
      "plata": "img/p/charm-lirios-del-valle.jpg"
    },
    "face": [
      0.175,
      0.195,
      0.71,
      0.605
    ],
    "variants": [
      {
        "color": "plata",
        "units": 9
      }
    ],
    "also": [
      "arte"
    ],
    "id": "p76",
    "description": "Charm de acero inoxidable compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Rosa Grabada",
    "category": "flores",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-rosa-grabada.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 2
      }
    ],
    "id": "p77",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Tulipán Azul",
    "category": "flores",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-tulipan-azul.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 5
      }
    ],
    "id": "p78",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Rosa",
    "category": "flores",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 1
      }
    ],
    "id": "p79",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Flor Rosa",
    "category": "flores",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "oro": "img/p/charm-colgante-flor-rosa.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 7
      }
    ],
    "id": "p80",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Ramo de Lirios",
    "category": "flores",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-ramo-de-lirios.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 4
      }
    ],
    "id": "p81",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Araña Roja",
    "category": "gotico",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-arana-roja.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 0
      }
    ],
    "id": "p82",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Charm Colgante Luna y Estrellas",
    "category": "gotico",
    "shape": "dangle",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/charm-colgante-luna-y-estrellas.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 8
      }
    ],
    "id": "p83",
    "description": "Charm con colgante, de acero inoxidable, compatible con pulseras italianas de 9 mm."
  },
  {
    "name": "Set Música (3 charms)",
    "category": "sets",
    "shape": "set",
    "price": 95000,
    "compareAt": 190000,
    "images": {
      "oro": "img/p/set-musica-3-charms.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 3
      }
    ],
    "id": "p84",
    "description": "Set de charms de acero inoxidable, compatibles con pulseras italianas de 9 mm."
  },
  {
    "name": "Herramienta para abrir eslabones",
    "category": "herramientas",
    "shape": "tool",
    "price": 35000,
    "compareAt": 70000,
    "images": {
      "plata": "img/p/herramienta-para-abrir-eslabones.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "plata",
        "units": 12
      }
    ],
    "id": "p85",
    "description": "Herramienta para abrir los eslabones y cambiar tus charms fácilmente."
  },
  {
    "name": "Pulsera Base Gold 18 eslabones",
    "category": "pulseras",
    "shape": "bracelet",
    "price": 95000,
    "compareAt": 190000,
    "images": {
      "oro": "img/p/pulsera-base-oro.jpg"
    },
    "face": null,
    "variants": [
      {
        "color": "oro",
        "units": 6
      }
    ],
    "id": "p86",
    "description": "Pulsera italiana base de acero inoxidable, 18 eslabones. Sumale tus charms."
  }
];
