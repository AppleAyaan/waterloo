// The room protocol carries an integer, never a client-supplied asset URL.
// Add matching full and distant filenames together. Each model supplies
// one face and one fitted outfit in the same order.
export const actors = [
  ["student", "walker"],
  ["player-2", "walker-2"],
  ["player-3", "walker-3"],
  ["player-4", "walker-4"],
];
// Order is part of the saved profile and multiplayer snapshot format.
export const outerwear = [
  { name: "Field jacket", colour: "#445d61", collar: 0 },
  { name: "Ringer tee", colour: "#b84336", collar: 0.018, fitted: true },
  { name: "Button-down", colour: "#d4b98b", collar: 0.012 },
  { name: "Crew tee", colour: "#bcbea4", collar: 0.014, lift: 0.011 },
];
export const fabrics = [
  ["Original", null],
  ["Chestnut", "#693e32"],
  ["Sand", "#a39a82"],
  ["Charcoal", "#343640"],
  ["Denim", "#465879"],
  ["Olive", "#656240"],
];
export const hairColours = [
  ["Natural", null],
  ["Espresso", "#251918"],
  ["Copper", "#944528"],
  ["Honey", "#bc9059"],
  ["Silver", "#989896"],
  ["Plum", "#63334e"],
];
// Swatch and median linear brightness of the hair on each MakeHuman atlas.
// The dark curls and the lighter ponytail need different dye strengths.
export const naturalHair = [
  { colour: "#2a211e", median: 0.0167 },
  { colour: "#5e3627", median: 0.0497, ponytail: true },
  { colour: "#100e0e", median: 0.0023, curls: true },
  { colour: "#353536", median: 0.0357 },
];
export const dyes = fabrics.length;
// The first 24 IDs keep the original fitted outfits. Additional blocks
// select a different outfit relative to the same actor, without migrating saves.
const block = actors.length * dyes,
  outfits = block * outerwear.length;
// All existing looks retain natural hair. Each new shade repeats the full
// actor/outfit palette, still encoded in a single bounded room value.
export const lookCount = outfits * hairColours.length;
export const validLook = (n) => Number.isInteger(n) && n >= 0 && n < lookCount;
export const actorId = (look) => Math.floor((look % block) / dyes);
export const outfitId = (look) =>
  (actorId(look) + Math.floor(look / block)) % outerwear.length;
export const hairId = (look) => Math.floor(look / outfits);
export function appearance(actor, outfit, dye, hair = 0) {
  return (
    hair * outfits +
    ((outfit - actor + outerwear.length) % outerwear.length) * block +
    actor * dyes +
    dye
  );
}
export function randomLook(previous = -1, random = Math.random) {
  const avoid = validLook(previous) && actors.length > 1;
  let id = Math.floor(random() * (actors.length - Number(avoid)));
  if (avoid && id >= actorId(previous)) id++;
  return appearance(
    id,
    Math.floor(random() * outerwear.length),
    Math.floor(random() * dyes),
    avoid ? Math.floor(random() * hairColours.length) : 0,
  );
}

export function savedProfile() {
  let name = "",
    look = null;
  try {
    name = localStorage.getItem("playerName") ?? "";
    look = localStorage.getItem("playerLook");
  } catch {}
  look = look === null ? NaN : Number(look);
  return { name, look: validLook(look) ? look : randomLook() };
}
export function saveProfile(name, look) {
  try {
    localStorage.setItem("playerName", name);
    localStorage.setItem("playerLook", String(look));
  } catch {}
}

// Never make two neighbours in a group wear the same look. Keep each
// group varied even if this is the only corner visible on a small screen.
export function crowdLooks(count, player, random = Math.random) {
  const result = [];
  let previous = player;
  while (result.length < count) {
    const cast = Array.from(actors.keys());
    while (cast.length && result.length < count) {
      const avoid = actorId(previous);
      let index = Math.floor(random() * cast.length);
      if (cast[index] === avoid && cast.length > 1)
        index = (index + 1) % cast.length;
      const id = cast.splice(index, 1)[0];
      let colour = Math.floor(random() * dyes);
      for (let j = 0; j < dyes - 1; j++) {
        const look = id * dyes + colour;
        if (look !== player && !result.slice(-2 * actors.length).includes(look))
          break;
        colour = (colour + 1) % dyes;
      }
      previous = id * dyes + colour;
      result.push(previous);
    }
  }
  return result;
}
