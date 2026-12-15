export const asphalt = 0.035;
export const apron = 0.051;

export function stalls(detail, a, b, n, depth = 5.1, y = asphalt) {
  const f = detail.face(a, b);
  for (let i = 0; i <= n; i++) {
    const x = (f.length * i) / n;
    f.deck(x - 0.043, x + 0.043, 0, depth, y + 0.009, 0xddd7c9);
  }
}

export function belt(main, ring, rim, bottom, top, skin, tint) {
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    main.quad(ring[i], ring[j], rim[j], rim[i], bottom, top, skin, tint);
  }
}

export function shell(main, ring, height, skin, tint) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    main.wall(a, b, -0.065, height, skin, tint);
    main.collision(a, b);
  }
}
