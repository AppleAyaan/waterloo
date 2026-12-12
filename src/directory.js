import { shopFront } from "./plaza-floor.js";
// Placements in metres, measured at the frontage. Angles point out of the
// doorway. Names follow the plaza survey snapshot. Prices are game values.
const half = Math.PI / 2;
function shop(name, kind, paint, ink, menu, subtitle = "") {
  return {
    name,
    kind,
    paint: "#" + paint,
    ink: "#" + ink,
    menu: menu.map(([title, cost]) => ({ title, cost })),
    subtitle,
  };
}
const cafe = (n, c, d, item, s) =>
  shop(
    n,
    "coffee",
    c,
    d,
    [
      [item, 3.5],
      ["Coffee", 2],
      ["Muffin", 2.5],
    ],
    s,
  );
const dine = (n, c, d, a, b, s) =>
  shop(
    n,
    "kitchen",
    c,
    d,
    [
      [a, 10],
      [b, 8],
      ["Iced tea", 2],
    ],
    s,
  );
const retail = (n, c, d, a, b, s) =>
  shop(
    n,
    "retail",
    c,
    d,
    [
      [a, 4],
      [b, 2.5],
    ],
    s,
  );
const desk = (n, c, d, info) => shop(n, "desk", c, d, [], info);
const tea = (n, c, d, a, b, s) =>
  shop(
    n,
    "tea",
    c,
    d,
    [
      [a, 5],
      [b, 5.5],
    ],
    s,
  );
const oven = (n, c, d, a, b, s) =>
  shop(
    n,
    "oven",
    c,
    d,
    [
      [a, 4],
      [b, 7.5],
    ],
    s,
  );
const noodle = (n, c, d, a, b, s) =>
  shop(
    n,
    "noodle",
    c,
    d,
    [
      [a, 11],
      [b, 8.5],
    ],
    s,
  );
const pub = (n, c, d, a, b, s) =>
  shop(
    n,
    "pub",
    c,
    d,
    [
      [a, 9],
      [b, 5],
    ],
    s,
  );
const plaza = [];
function bay(id, x, z, angle, width, store) {
  plaza.push({
    id,
    x,
    z,
    angle,
    width,
    name: store.name,
    interior: store.name,
    store,
  });
}
function shopUnit(id, store) {
  plaza.push({
    id,
    ...shopFront(id),
    name: store.name,
    interior: store.name,
    store,
  });
}
shopUnit(
  "RC",
  dine(
    "Rani Chettinad",
    "242022",
    "ffbc67",
    "Masala dosa",
    "Idli",
    "The Indian Kitchen",
  ),
);
shopUnit(
  "SS",
  dine(
    "Seoul Soul",
    "181719",
    "fff1de",
    "Bibimbap",
    "Tteokbokki",
    "Korean cuisine",
  ),
);
shopUnit(
  "IP",
  dine(
    "iPotato",
    "935920",
    "ffdb55",
    "Chicken wrap",
    "Poutine",
    "Sandwiches and wraps",
  ),
);
shopUnit(
  "WF",
  cafe(
    "Williams Fresh Cafe",
    "382e27",
    "fee7bf",
    "Belgian waffle",
    "Coffee & bakery",
  ),
);
const west = half - 0.42;
bay(
  "SD",
  406.53,
  79.8,
  west,
  8.38,
  tea(
    "Sweet Dreams Teashop",
    "e1dacf",
    "263945",
    "Oolong milk tea",
    "Taro bubble tea",
    "Tea shop • since 1999",
  ),
);
bay(
  "WC",
  410.22,
  87.95,
  west,
  9.35,
  desk("Waterloo Walk-in Clinic", "235878", "f7f9fb", "Reception"),
);
bay(
  "PS",
  414.04,
  96.54,
  west,
  9.32,
  retail(
    "Pharmasave",
    "b6222b",
    "fffbec",
    "Sunscreen",
    "Tissues",
    "Live well with",
  ),
);
bay(
  "SO",
  417.9,
  105.15,
  west,
  9.35,
  noodle(
    "Sowon",
    "ece9e0",
    "352629",
    "Bulgogi rice bowl",
    "Japchae",
    "Korean kitchen",
  ),
);
bay(
  "HV",
  421.74,
  113.74,
  west,
  9.37,
  dine(
    "Harvey's",
    "1c3851",
    "ff9a4f",
    "Original burger",
    "Poutine",
    "Grilled your way",
  ),
);
bay(
  "KH",
  425.56,
  122.31,
  west,
  9.36,
  dine(
    "Kabob Hut",
    "9a2524",
    "ffdf99",
    "Koobideh",
    "Saffron rice",
    "Persian grill",
  ),
);
bay(
  "TA",
  429.4,
  130.94,
  west,
  9.38,
  tea(
    "The Alley",
    "1f2526",
    "f8f5ed",
    "Brown sugar milk",
    "Peach oolong",
    "Handcrafted tea",
  ),
);
bay(
  "FF",
  433.25,
  139.51,
  west,
  9.37,
  retail(
    "Farah's Food Mart",
    "28463e",
    "ffd241",
    "Chips",
    "Lemonade",
    "Groceries • snacks",
  ),
);
bay(
  "IS",
  436.9,
  147.1,
  west,
  7.08,
  dine(
    "Indian Sweet Master",
    "7e2921",
    "f7cc69",
    "Chole bhature",
    "Samosa chaat",
    "Sweets & snacks",
  ),
);
bay(
  "HN",
  440.32,
  154.76,
  west,
  8.95,
  noodle(
    "Hakka Nation",
    "301b1c",
    "ffb65a",
    "Chilli chicken",
    "Hakka noodles",
    "Indo-Chinese",
  ),
);
const south = Math.PI;
bay(
  "CC",
  483.27,
  81.04,
  south,
  6.44,
  dine(
    "Chungchun",
    "e5ad2b",
    "362723",
    "Mozzarella dog",
    "Rice hotdog",
    "Rice hotdog",
  ),
);
bay(
  "CP",
  489.54,
  81.03,
  south,
  6.04,
  oven(
    "Campus Pizza",
    "bd221d",
    "fff3cf",
    "Cheese slice",
    "Two slices",
    "Slices • pizza • wings",
  ),
);
bay(
  "SW",
  499.84,
  81.05,
  south,
  14.39,
  noodle(
    "Shinwa Asian Cuisine",
    "342827",
    "ecd6a3",
    "Hakka noodles",
    "Fried rice",
    "Asian cuisine",
  ),
);
bay(
  "SUB",
  511.02,
  81.09,
  south,
  7.76,
  dine("Subway", "144b36", "ffdf42", "Turkey sub", "Veggie sub", "Sandwiches"),
);
bay(
  "NV",
  518.32,
  81.09,
  south,
  6.72,
  dine(
    "Nuri Village",
    "f1e8d9",
    "5c3528",
    "Kimchi jjigae",
    "Kimbap",
    "Korean restaurant",
  ),
);
bay(
  "YC",
  524.8,
  81.1,
  south,
  6.14,
  noodle(
    "Yummy Chongqin",
    "a62d23",
    "f8ecc7",
    "Spicy beef noodles",
    "Wontons",
    "Noodle bar",
  ),
);
bay(
  "HG",
  531.39,
  81.11,
  south,
  6.9,
  dine(
    "Home Garden",
    "365334",
    "ffebba",
    "Tofu rice bowl",
    "Dumplings",
    "Chinese restaurant",
  ),
);
bay(
  "AD",
  538,
  81.12,
  south,
  6.15,
  desk("Akkila Dental Clinic", "eff4ef", "1c736b", "Dental reception"),
);
bay(
  "DS",
  544.46,
  81.13,
  south,
  6.64,
  cafe(
    "D Spot Dessert Cafe",
    "382728",
    "ffbd35",
    "Chocolate crepe",
    "Dessert café",
  ),
);
bay(
  "MV",
  554.94,
  81.16,
  south,
  14.11,
  noodle(
    "Morals Village",
    "872e20",
    "ffce7a",
    "Tomato hot pot",
    "Beef plate",
    "Hot pot",
  ),
);
bay(
  "KS",
  576.98,
  85.52,
  half,
  8.24,
  dine(
    "Kismet",
    "702b28",
    "fedf92",
    "Butter chicken",
    "Aloo gobi",
    "Indian cuisine",
  ),
);
bay(
  "QS",
  577,
  94.1,
  half,
  8.81,
  noodle(
    "青蔬麻辣烫 Qing Shu Hot Pot (Malatang)",
    "075e45",
    "feeeda",
    "Malatang",
    "Vegetable soup",
    "Qing Shu • malatang",
  ),
);
bay(
  "HP",
  577,
  103.47,
  half,
  9.67,
  noodle(
    "Souper Hot Pot",
    "c63228",
    "ffe1a2",
    "Mushroom hot pot",
    "Fish balls",
    "Hot pot",
  ),
);
bay(
  "MB",
  495.8,
  51.18,
  0.02,
  11.11,
  dine(
    "Mom’s Pan Fried Bun",
    "9c3527",
    "fff0cd",
    "Pork buns",
    "Scallion pancake",
    "Pan fried buns",
  ),
);
bay(
  "PX",
  505.39,
  51.09,
  0.023,
  7.65,
  desk("Phoenix Cannabis", "293834", "bfba89", "Storefront"),
);
bay(
  "BG",
  513.38,
  50.87,
  0.04,
  7.95,
  dine(
    "Baba Chicken Grill",
    "a63325",
    "fff4bf",
    "Chicken biryani",
    "Tikka wrap",
    "Charcoal grill",
  ),
);
bay(
  "UCV",
  519.63,
  50.58,
  0.04,
  4.34,
  retail(
    "University Convenience",
    "2a4b89",
    "fcde80",
    "Trail mix",
    "Soda",
    "Snacks",
  ),
);
bay(
  "FB",
  525.16,
  50.3,
  0.045,
  6.45,
  dine(
    "Fresh Burrito",
    "44823d",
    "ffedc9",
    "Bean burrito",
    "Chicken taco",
    "Mexican grill",
  ),
);
bay(
  "SB",
  531.9,
  49.89,
  0.049,
  6.91,
  dine(
    "Slap Burger",
    "f3b232",
    "2e2319",
    "Double smash",
    "Loaded fries",
    "Burgers & fries",
  ),
);
bay(
  "DSN",
  541.26,
  49.38,
  0.05,
  11.6,
  dine(
    "Dine Stination",
    "1f2431",
    "ffa232",
    "Curry platter",
    "Chaat",
    "Indian street food",
  ),
);
bay(
  "YR",
  550.57,
  48.97,
  0.049,
  6.74,
  noodle(
    "Yunshang Rice Noodle",
    "f6eada",
    "992d24",
    "Crossing bridge soup",
    "Rice noodles",
    "Rice noodle house",
  ),
);
bay(
  "YB",
  556.12,
  48.63,
  0.045,
  4.18,
  dine(
    "Yang’s Braised Chicken Rice",
    "ffc64a",
    "312118",
    "Braised chicken",
    "Mushroom rice",
    "Braised chicken rice",
  ),
);
bay(
  "FV",
  560.86,
  48.39,
  0.05,
  5.07,
  desk("The Friendly Vapour", "2b3035", "6dd7d3", "Storefront"),
);
bay(
  "FW",
  566.96,
  48.03,
  0.051,
  7.06,
  noodle(
    "Fantastic Wok!",
    "b52a1b",
    "fff2b9",
    "Sesame chicken",
    "Vegetable noodles",
    "Wok kitchen",
  ),
);
bay(
  "MI",
  582.5,
  50.5,
  0.017,
  12.2,
  pub(
    "Molly Bloom's Irish Pub",
    "1f3529",
    "ebce8e",
    "Fish & chips",
    "Potato wedges",
    "Irish pub",
  ),
);
bay(
  "AK",
  540.26,
  122.5,
  -half,
  7.53,
  dine(
    "Aunty's Kitchen",
    "282a2d",
    "f24839",
    "Chicken karahi",
    "Chaat",
    "Pakistani grill",
  ),
);
bay(
  "SP",
  540.32,
  131.89,
  -half,
  11.16,
  dine(
    "Shawerma Plus",
    "7d211d",
    "ffdf91",
    "Shawerma plate",
    "Falafel wrap",
    "Mediterranean cuisine",
  ),
);
bay(
  "RF",
  540.4,
  146.53,
  -half,
  17.81,
  dine(
    "Rooster's Fried Chicken",
    "ab331c",
    "ffd477",
    "Chicken sandwich",
    "Wings",
    "Fried chicken",
  ),
);
bay(
  "TZ",
  576,
  143.24,
  south,
  6.39,
  dine(
    "Tandoori Zaoka",
    "48242c",
    "fbaa54",
    "Tandoori paneer",
    "Biryani",
    "Tandoori kitchen",
  ),
);
bay(
  "UV",
  582.6,
  143.28,
  south,
  6.7,
  desk("University Vision Centre", "143e56", "dddcd7", "Eyewear"),
);
bay(
  "PPS",
  589.8,
  143.35,
  south,
  7.38,
  retail(
    "Popeye's Supplements",
    "171c21",
    "ee4a39",
    "Protein bar",
    "Shaker",
    "Supplements",
  ),
);
bay(
  "PH",
  404.7,
  67.11,
  0.87,
  10.2,
  noodle(
    "Pho Ahn Vu Waterloo",
    "224439",
    "ffdda5",
    "Beef pho",
    "Fresh rolls",
    "Vietnamese cuisine",
  ),
);
bay(
  "BM",
  414.83,
  56.94,
  half - 0.12,
  8.4,
  dine(
    "Banh Mi Saigon",
    "bd3224",
    "ffde6a",
    "Grilled pork banh mi",
    "Tofu banh mi",
    "Vietnamese subs",
  ),
);
export const storefronts = plaza;
const tim = shop(
  "Tim Hortons",
  "tim",
  "971e22",
  "fff3d9",
  [
    ["Double-double", 2],
    ["Iced Capp", 3.75],
    ["Honey cruller", 1.75],
    ["Timbits", 3.25],
  ],
  "Coffee • donuts • sandwiches",
);
const star = cafe(
  "Starbucks",
  "104b3a",
  "f5f4ef",
  "Caffè latte",
  "Espresso bar",
);
const gear = retail(
  "W Store",
  "15181c",
  "ffda33",
  "Waterloo notebook",
  "Pencil",
  "Campus gear",
);
const slc = [
  tim,
  retail(
    "Flock Stop",
    "e5af2e",
    "17191e",
    "Granola bar",
    "Soda",
    "Convenience",
  ),
  desk("W Print", "231f20", "ffd24c", "Self-serve printing"),
  tea(
    "Jugo Juice",
    "52275e",
    "a0cd53",
    "Mango smoothie",
    "Green juice",
    "Fresh smoothies",
  ),
  dine(
    "Chaska",
    "db5725",
    "fffbe3",
    "Kathi roll",
    "Chaat",
    "Indian street food",
  ),
  pub("The Bomber", "27242a", "f8cc56", "Nachos", "Fries", "Campus pub"),
  cafe("Smarty Pants", "ffd4de", "46254d", "Ice cream cone", "Ice cream"),
  dine(
    "Shawarma Hub",
    "8a2420",
    "fff1d6",
    "Shawarma plate",
    "Falafel wrap",
    "Mediterranean",
  ),
  dine("Quesada", "ac2228", "f5dd90", "Burrito", "Tacos", "Burritos & tacos"),
  plaza.find((p) => p.id === "SUB").store,
  dine("Masala", "ad3922", "ffd143", "Chicken curry", "Dal", "Indian kitchen"),
  oven(
    "Pizza Pizza",
    "ec631f",
    "ffffff",
    "Pepperoni slice",
    "Panzerotti",
    "Fresh slices",
  ),
  dine(
    "Teriyaki Experience",
    "242329",
    "fb6751",
    "Teriyaki chicken",
    "Tofu bowl",
    "Grill",
  ),
  dine(
    "Chef and the Farmer",
    "32312c",
    "ffeacc",
    "Smoked brisket",
    "Grilled vegetables",
    "Smokehouse",
  ),
  desk("Turnkey Desk", "222526", "ffcc36", "Campus information"),
];
export const outlets = {
  DC: [tim, desk("DC Bytes", "263a41", "f0b946", "Closed during construction")],
  SLC: slc,
  SLCB: [
    retail(
      "Bike Centre",
      "243c3a",
      "e7ecaa",
      "Patch kit",
      "Bike bell",
      "WUSA • bike repair",
    ),
    retail(
      "WUSA Thrift",
      "443668",
      "f4ce85",
      "Vintage tee",
      "Scarf",
      "Second-hand clothing",
    ),
    desk("CIBC", "922043", "fff1db", "Banking services"),
    desk("Physiotherapy", "234b69", "f0f4f3", "Reception"),
    desk("Campus Dentist", "508a86", "ffffff", "Reception"),
    retail(
      "Student Health Pharmacy",
      "14503c",
      "f1f3ed",
      "Hand cream",
      "Tissues",
      "Campus pharmacy",
    ),
  ],
  MC: [
    cafe("Math C&D", "412437", "ffa2cc", "Chocolate donut", "MathSoc"),
    { ...gear, name: "W Store Essentials" },
  ],
  LIB: [
    cafe(
      "Browsers Café",
      "38362a",
      "ebe2bd",
      "Cappuccino",
      "Dana Porter Library",
    ),
  ],
  STC: [star],
  EIT: [cafe("CEIT Café", "1a524e", "cee482", "Mocha", "Science & technology")],
  SCH: [
    tim,
    gear,
    dine(
      "South Side Marketplace",
      "1c282d",
      "f5cf6b",
      "Noodle bowl",
      "Flatbread",
      "Marketplace",
    ),
  ],
  V1: [
    dine(
      "Mudie’s",
      "2b5345",
      "ffe8cb",
      "Dinner plate",
      "Grilled sandwich",
      "Village 1",
    ),
  ],
  HH: [
    cafe("Liquid Assets Café", "482e3c", "fff3cf", "Espresso", "Hagey Hall"),
  ],
  CIF: [
    tea(
      "Warriors Fuel",
      "191b20",
      "ffcf22",
      "Protein smoothie",
      "Berry shake",
      "Athletics",
    ),
  ],
  ML: [
    tim,
    dine(
      "ML’s Diner",
      "852927",
      "ffde93",
      "Breakfast plate",
      "Grilled cheese",
      "All day breakfast",
    ),
  ],
  EC5: [tim],
  AHS: [
    star,
    dine(
      "Rolltation",
      "38352c",
      "a0e198",
      "Poke bowl",
      "Sushi burrito",
      "Poke & wraps",
    ),
  ],
  EV3: [
    cafe("Ev3rgreen Café", "235a3b", "e3eea1", "Chai latte", "Environment"),
  ],
  CMH: [
    dine(
      "The Market",
      "703e2f",
      "fff2bd",
      "Pasta bowl",
      "Salad",
      "Residence dining",
    ),
  ],
  B1: [cafe("Science C&D", "223a68", "ddedff", "Croissant", "SciSoc")],
  PSE: [
    cafe(
      "Engineering C&D",
      "452555",
      "ead1ff",
      "Chocolate doughnut",
      "EngSoc · E7 1416",
    ),
  ],
  CPH: [
    cafe("Engineering C&D", "452555", "ead1ff", "Blueberry muffin", "EngSoc"),
  ],
};
