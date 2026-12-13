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
shopUnit(
  "SD",
  tea(
    "Sweet Dreams Teashop",
    "e1dacf",
    "263945",
    "Oolong milk tea",
    "Taro bubble tea",
    "Tea shop • since 1999",
  ),
);
shopUnit(
  "WC",
  desk("Waterloo Walk-in Clinic", "235878", "f7f9fb", "Reception"),
);
shopUnit(
  "PS",
  retail(
    "Campus Pharmasave",
    "b6222b",
    "fffbec",
    "Sunscreen",
    "Tissues",
    "Live well with",
  ),
);
shopUnit(
  "SO",
  noodle(
    "Sowon",
    "ece9e0",
    "352629",
    "Bulgogi rice bowl",
    "Japchae",
    "Korean kitchen",
  ),
);
shopUnit(
  "HV",
  dine(
    "Harvey's",
    "1c3851",
    "ff9a4f",
    "Original burger",
    "Poutine",
    "Grilled your way",
  ),
);
shopUnit(
  "KH",
  dine(
    "Kabob Hut",
    "9a2524",
    "ffdf99",
    "Koobideh",
    "Saffron rice",
    "Persian grill",
  ),
);
shopUnit(
  "WB",
  dine(
    "Waterloo BBQ House",
    "fff8e9",
    "b01416",
    "Barbecue pork on rice",
    "Roast duck on rice",
    "華記燒臘",
  ),
);
shopUnit(
  "TA",
  tea(
    "The Alley",
    "1f2526",
    "f8f5ed",
    "Brown sugar milk",
    "Peach oolong",
    "Handcrafted tea",
  ),
);
shopUnit(
  "IZ",
  dine(
    "Izna Poké Plus",
    "fff3e2",
    "af191a",
    "Salmon poké",
    "Bibimbap",
    "Poké bowls and Korean rice bowls",
  ),
);
shopUnit(
  "FF",
  retail(
    "Farah Foods",
    "28463e",
    "ffd241",
    "Chips",
    "Lemonade",
    "Groceries • snacks",
  ),
);
shopUnit(
  "IS",
  dine(
    "Indian Sweet Master",
    "7e2921",
    "f7cc69",
    "Chole bhature",
    "Samosa chaat",
    "Sweets & snacks",
  ),
);
shopUnit(
  "HN",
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
shopUnit(
  "CC",
  dine(
    "Chungchun",
    "f1eee4",
    "362723",
    "Mozzarella dog",
    "Rice hotdog",
    "Rice hotdog",
  ),
);
shopUnit(
  "CP",
  oven(
    "Campus Pizza",
    "fddd38",
    "af2021",
    "Cheese slice",
    "Two slices",
    "Slices • pizza • wings",
  ),
);
shopUnit(
  "SW",
  noodle(
    "Shinwa Asian Cuisine",
    "342827",
    "ecd6a3",
    "Hakka noodles",
    "Fried rice",
    "Asian cuisine",
  ),
);
shopUnit(
  "SUB",
  dine("Subway", "144b36", "ffdf42", "Turkey sub", "Veggie sub", "Sandwiches"),
);
shopUnit(
  "NV",
  dine(
    "Nuri Village",
    "f1e8d9",
    "5c3528",
    "Kimchi jjigae",
    "Kimbap",
    "Korean restaurant",
  ),
);
shopUnit(
  "YC",
  noodle(
    "Yummy Chongqing",
    "a62d23",
    "f8ecc7",
    "Spicy beef noodles",
    "Wontons",
    "Noodle bar",
  ),
);
shopUnit(
  "HG",
  dine(
    "Home Garden Taste of Taiwan",
    "365334",
    "ffebba",
    "Tofu rice bowl",
    "Dumplings",
    "Chinese restaurant",
  ),
);
shopUnit(
  "AD",
  desk("Akkila Dental Clinic", "eff4ef", "1c736b", "Dental reception"),
);
shopUnit(
  "DS",
  cafe(
    "D Spot Dessert Café",
    "382728",
    "ffbd35",
    "Chocolate crepe",
    "Dessert café",
  ),
);
shopUnit(
  "XI",
  noodle(
    "Xiang Hotpot",
    "872e20",
    "ffce7a",
    "Tomato hot pot",
    "Beef plate",
    "Hot pot",
  ),
);
shopUnit(
  "KS",
  dine(
    "Kismet",
    "702b28",
    "fedf92",
    "Butter chicken",
    "Aloo gobi",
    "Indian cuisine",
  ),
);
shopUnit(
  "QS",
  noodle(
    "青蔬麻辣烫 Qing Shu Hot Pot (Malatang)",
    "075e45",
    "feeeda",
    "Malatang",
    "Vegetable soup",
    "Qing Shu • malatang",
  ),
);
shopUnit(
  "HP",
  noodle(
    "Souper Hot Pot & Tea",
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
shopUnit(
  "PH",
  noodle(
    "Phở Anh Vũ",
    "224439",
    "ffdda5",
    "Beef pho",
    "Fresh rolls",
    "Vietnamese cuisine",
  ),
);
shopUnit(
  "BM",
  dine(
    "Bánh Mì Saigon",
    "bd3224",
    "ffde6a",
    "Grilled pork banh mi",
    "Tofu banh mi",
    "Vietnamese subs",
  ),
);
shopUnit(
  "society-starbucks",
  cafe("Starbucks", "00543b", "ffffff", "Caffè latte", "Society 145"),
);
// ICON 330, north to south along Phillip.
shopUnit(
  "icon-ohime",
  cafe("O.Hime Cake", "f4e5cf", "653422", "Strawberry shortcake", "Pâtisserie"),
);
shopUnit(
  "icon-citystyle",
  desk("City Style Salon & Barber Shop", "202324", "f1ecde", "Salon & barber shop"),
);
shopUnit(
  "icon-hotpot",
  dine("Kuroki Shabu Shabu", "1e1b19", "f4e6ce", "Beef shabu shabu", "Vegetable hot pot", "Japanese hot pot"),
);
shopUnit(
  "icon-popularpizza",
  dine("Popular Pizza", "b5221b", "ffd742", "Butter chicken pizza", "Cheese pizza", "Pizza & wings"),
);
shopUnit(
  "icon-tsujiri",
  tea("Tsujiri", "283c2a", "eee6cd", "Matcha latte", "Hojicha latte", "Japanese tea"),
);
shopUnit(
  "icon-optical",
  desk("Premier Optical", "161619", "f4f4f4", "Eyewear & eye exams"),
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
const davisTim = {
  ...tim,
  subtitle: "Coffee & baked goods",
  menu: [
    ...tim.menu.map((item, i) => ({
      ...item,
      pack: ["hot", "iced", "bag", "box"][i],
    })),
    { title: "Toasted bagel", cost: 2.65, pack: "bag" },
  ],
};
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
  {
    ...retail(
      "Flock Stop",
      "e5af2e",
      "17191e",
      "Granola bar",
      "Soda",
      "Convenience",
    ),
    menu: [
      { title: "Granola bar", cost: 4 },
      { title: "Soda", cost: 2.5 },
      { title: "Bread for the geese", cost: 3, bread: 8 },
    ],
  },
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
  DC: [
    davisTim,
    desk("DC Bytes", "263a41", "f0b946", "Closed during construction"),
  ],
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
    shop(
      "South Side Marketplace",
      "kitchen",
      "1c282d",
      "f5cf6b",
      [
        ["Pizza slice", 4],
        ["Shawarma wrap", 8],
        ["Pasta bowl", 9],
        ["Noodle bowl", 10],
        ["Iced tea", 2],
      ],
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
  AL: [
    cafe("ASU Tuck Shop", "202b33", "efaa51", "Snacks", "Arts Lecture Hall"),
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
  EV1: [
    cafe("ES Coffee Shop", "194434", "f3e7c9", "Iced coffee", "Environment"),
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
      "EngSoc",
    ),
  ],
  CPH: [
    cafe("Engineering C&D", "452555", "ead1ff", "Blueberry muffin", "EngSoc"),
  ],
};
