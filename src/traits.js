// Option order and lengths define the saved profile and the integer sent
// to a room. Keep the v1 table stable when introducing another format.
export const cuts = [
  ["Brush back", "short01"],
  ["Short crop", "short02"],
  ["Side part", "short03"],
  ["Buzz cut", "short04"],
  ["Curls", "afro01"],
  ["Ponytail", "ponytail01"],
  ["Layered bob", "bob01"],
  ["Straight bob", "bob02"],
  ["Long", "long01"],
  ["Braid", "braid01"],
  ["Shaved", null],
];
export const swatches = {
  skin: [
    ["Porcelain", "#f3d3bd"],
    ["Peach", "#e7b999"],
    ["Warm beige", "#d4a485"],
    ["Honey", "#c48f68"],
    ["Tan", "#ab7653"],
    ["Umber", "#8d583d"],
    ["Sienna", "#79462f"],
    ["Chestnut", "#643822"],
    ["Ebony", "#4d2d22"],
    ["Espresso", "#3b251f"],
  ],
  shade: [
    ["Black", "#151217"],
    ["Espresso", "#2d1d19"],
    ["Chestnut", "#5b3325"],
    ["Copper", "#a74b29"],
    ["Honey", "#c3975d"],
    ["Blonde", "#e4c595"],
    ["Silver", "#b5bbc1"],
    ["Platinum", "#eaded3"],
    ["Cherry", "#892339"],
    ["Rose", "#d47896"],
    ["Plum", "#633457"],
    ["Violet", "#7246a0"],
    ["Cobalt", "#284c99"],
    ["Teal", "#227575"],
  ],
  iris: [
    ["Dark brown", "#503022"],
    ["Amber", "#a76a31"],
    ["Hazel", "#8b772e"],
    ["Green", "#568258"],
    ["Sea glass", "#509895"],
    ["Blue", "#4279aa"],
    ["Grey", "#889399"],
    ["Violet", "#9175bb"],
  ],
  lipColour: [
    ["Natural", null],
    ["Nude rose", "#b86d63"],
    ["Coral", "#d85d45"],
    ["Crimson", "#ab1e30"],
    ["Berry", "#742344"],
    ["Dark plum", "#381932"],
  ],
  fabric: [
    ["Original", null],
    ["Chestnut", "#693e32"],
    ["Sand", "#a39a82"],
    ["Charcoal", "#343640"],
    ["Denim", "#465879"],
    ["Olive", "#656240"],
    ["Mustard", "#c48d24"],
    ["Wine", "#842739"],
    ["Pine", "#1f635a"],
    ["Ivory", "#d7d0bf"],
  ],
  pants: [
    ["Original", null],
    ["Black", "#242328"],
    ["Stone", "#b2a68f"],
    ["Indigo", "#2c3f68"],
    ["Washed blue", "#708299"],
    ["Khaki", "#665e44"],
  ],
  shoes: [
    ["Original", null],
    ["Black", "#27262a"],
    ["White", "#f4efe4"],
    ["Brick", "#8c3830"],
  ],
};
export const choices = {
  sex: ["Male", "Female"],
  face: ["01", "02", "03"],
  outfit: ["Field jacket", "Ringer tee", "Button-down", "Crew tee"],
  build: ["Regular", "Lean", "Athletic", "Broad"],
  shape: ["Natural", "Oval", "Round", "Square", "Diamond"],
  jaw: ["Natural", "Tapered", "Square", "Defined", "Short"],
  eyes: ["Natural", "Open", "Narrow", "Upturned", "Downturned"],
  nose: ["Natural", "Narrow", "Wide", "Upturned", "Aquiline", "Short"],
  lips: ["Natural", "Wide", "Full", "Thin"],
  brow: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
  hair: cuts.map(([label]) => label),
  beard: ["None", "Stubble", "Moustache", "Goatee", "Short beard"],
  glasses: ["None", "Round", "Rectangular", "Tortoise", "Sunglasses"],
  complexion: ["Clear", "Freckles", "Beauty mark"],
  ...Object.fromEntries(
    Object.entries(swatches).map(([k, v]) => [k, v.map(([name]) => name)]),
  ),
};
const fields = Object.keys(choices);
export const combinations = fields.reduce(
  (n, key) => n * choices[key].length,
  1,
);
export const initial = {
  sex: 0,
  face: 0,
  outfit: 0,
  build: 0,
  shape: 0,
  jaw: 0,
  eyes: 0,
  nose: 0,
  lips: 0,
  brow: 0,
  hair: 0,
  beard: 0,
  glasses: 0,
  complexion: 0,
  skin: 3,
  shade: 2,
  iris: 0,
  lipColour: 0,
  fabric: 0,
  pants: 0,
  shoes: 0,
};

export function pack(traits) {
  let value = 0;
  for (let i = fields.length - 1; i >= 0; i--) {
    const key = fields[i],
      options = choices[key].length,
      n = traits[key];
    if (!Number.isInteger(n) || n < 0 || n >= options)
      throw Error("Unknown " + key);
    value = value * options + n;
  }
  return value;
}
export function unpack(value) {
  const result = {};
  for (const key of fields) {
    const count = choices[key].length;
    result[key] = value % count;
    value = Math.floor(value / count);
  }
  return result;
}
export function shuffle(traits, random = Math.random) {
  const next = {};
  for (const key of fields)
    next[key] = Math.floor(random() * choices[key].length);
  next.sex = traits.sex;
  if (next.face === traits.face)
    next.face = (traits.face + 1) % choices.face.length;
  // Make a useful starting point more common than a full set of accessories.
  for (const key of [
    "glasses",
    "complexion",
    "lipColour",
    "beard",
    "pants",
    "shoes",
  ])
    if (random() < 0.65) next[key] = 0;
  if (next.sex === 1) next.beard = 0;
  return next;
}
