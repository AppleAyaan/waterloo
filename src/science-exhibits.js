import { PI, textures as t } from "./build";

// Grouped by discovery date in the UW Chemistry timeline. The lettering,
// colours and illustrations are original to the game.
const timeline = [
  "Cu Pb Ag Au Fe C Sn S Hg Zn",
  "As Sb P Bi",
  "Co Ni Pt Mg",
  "Ba Cl Mn H O N",
  "Mo W Te",
  "Sr Zr U Ti Y",
  "Cr Be V Nb Ta Pd Ce Os Ir Rh",
  "Na K B Ca I",
  "Li Se Cd Si",
  "Al Br Th",
  "La Tb Er Ru",
  "",
  "Cs Rb Tl In",
  "He",
  "Ga Ho Yb Sc Sm Gd Tm",
  "Pr Nd Ge Dy Ar F",
  "Eu Ne Kr Xe Po Ra Rn Ac",
  "Lu",
  "Hf Pa",
  "Re",
  "Tc Fr At Np Pu Am Cm",
  "Pm Bk Cf Es Fm",
  "Md No Rf",
  "Db Sg Lr",
  "Bh Mt Hs",
  "Ds Rg",
  "Cn Fl Lv Nh",
  "Ts Og Mc",
];
function elements(ctx, w, h) {
  ctx.save();
  ctx.scale(w / 3200, h / 660);
  ctx.fillStyle = "#16181a";
  ctx.fillRect(0, 0, 3200, 660);
  for (let y = 26; y < 660; y += 41) {
    ctx.fillStyle = "#202226";
    ctx.fillRect(0, y, 3200, 2);
  }
  ctx.fillStyle = "#e7f1f8";
  ctx.font = "bold 54px 'Barlow Condensed',sans-serif";
  ctx.fillText("Timeline of Elements", 52, 64);
  const colours = [
    "#c99460",
    "#bdcfce",
    "#ba9cb0",
    "#64a8ab",
    "#cbac6b",
    "#649dc1",
    "#a68572",
    "#9db695",
  ];
  ctx.textAlign = "center";
  for (const [i, col] of timeline.entries()) {
    const x = 68 + i * 113.5;
    ctx.fillStyle = colours[Math.floor(i / 4)];
    ctx.fillRect(x - 55, 125, 111, 7);
    ctx.fillStyle = "#deebef";
    ctx.font = "bold 18px Arial";
    ctx.fillText(
      i === 0
        ? "BCE"
        : i === 1
          ? "CE – 1734"
          : i === 2
            ? "1735–64"
            : i === 27
              ? "2005–19"
              : 1765 +
                10 * (i - 3) +
                "–" +
                String(1774 + 10 * (i - 3)).slice(-2),
      x,
      113,
    );
    if (!col) continue;
    for (const [j, symbol] of col.split(" ").entries()) {
      const y = 165 + j * 49;
      const c = colours[(i * 3 + j) % colours.length];
      ctx.beginPath();
      for (let k = 0; k < 6; k++)
        ctx.lineTo(
          x + 26 * Math.cos((k * PI) / 3),
          y + 26 * Math.sin((k * PI) / 3),
        );
      ctx.closePath();
      const glaze = ctx.createLinearGradient(x - 22, y - 16, x + 25, y + 19);
      glaze.addColorStop(0, "#e0e0dd");
      glaze.addColorStop(0.33, c);
      glaze.addColorStop(1, "#605959");
      ctx.fillStyle = glaze;
      ctx.fill();
      ctx.fillStyle = "#14181b";
      ctx.font = "bold 21px Georgia";
      ctx.fillText(symbol, x, y + 7);
    }
  }
  ctx.textAlign = "right";
  ctx.fillStyle = "#bde4ec";
  ctx.font = "bold 38px 'Barlow Condensed',sans-serif";
  ctx.fillText("1869 – 2019", 3147, 464);
  ctx.fillStyle = "#ffffff";
  ctx.font = "29px Arial";
  ctx.fillText("150 years of the periodic table", 3147, 516);
  ctx.fillRect(2638, 554, 506, 3);
  ctx.font = "bold 24px Arial";
  ctx.fillText("UNIVERSITY OF WATERLOO    /    CHEMISTRY", 3147, 606);
  ctx.restore();
}
const black = 0x191c20,
  blue = 0x4266a6,
  silver = 0xb2b9b8;
export function exhibits(b, y) {
  const lower = b.walls.between(y - 0.4, y + 1.26);
  const front = 54.491;
  b.box(17.109, y + 1.717, front, 16.01, 3.322, 0.153, black);
  b.panel(17.109, y + 1.716, 54.406, 16, 3.3, PI, elements, 3072);
  for (const [x, text] of [
    [7.892, "STC 0050"],
    [26.337, "STC 0060"],
  ]) {
    b.sign(x, y + 2.814, 54.337, 1.096, 0.291, PI, text);
  }
  // Insets with the sample dishes, voltaic pile and optical bench.
  for (const [x, n] of [
    [15.085, 3],
    [23.799, 1],
    [12.041, 2],
  ]) {
    b.box(x, y + 1.222, 54.339, 1.162, 0.796, 0.108, 0xddd9cf);
    b.box(x, y + 1.046, 54.124, 1.025, 0.051, 0.414, black);
    b.sign(
      x,
      y + 1.501,
      54.272,
      1.044,
      0.144,
      PI,
      ["", "VOLTAIC PILE", "SPECTRUM", "ELEMENTS"][n],
      "#e4e1d9",
      "#2a2a2e",
    );
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 0.278;
      b.pole(u, y + 1.105, 54.111, 0.228, 0.062, silver);
      if (n === 1)
        for (let k = 0; k < 11; k++)
          b.pole(
            u,
            y + 1.146 + k * 0.023,
            54.111,
            0.163,
            0.021,
            k % 2 ? silver : 0xb6773a,
          );
      else
        b.pole(
          u,
          y + 1.143,
          54.11,
          0.153,
          0.079,
          [0xba7844, 0x5a5454, 0x999d97][i],
        );
    }
    lower.rect(x, 54.233, 1.162, 0.527, false);
  }
  // The optics gallery includes a red/green/blue light table, a square
  // infinity mirror and the long illuminated board on the concrete return.
  b.box(-5.829, y + 1.632, 54.417, 7.517, 3.254, 0.236, black);
  b.box(-7.279, y + 1.779, 54.241, 1.732, 1.734, 0.194, silver);
  b.panel(
    -7.279,
    y + 1.779,
    54.122,
    1.617,
    1.617,
    PI,
    (ctx, W, H) => {
      ctx.fillStyle = "#071315";
      ctx.fillRect(0, 0, W, H);
      ctx.shadowColor = "#1effcb";
      ctx.shadowBlur = 13;
      for (let i = 0; i < 19; i++) {
        const fade = Math.pow(0.86, i),
          s = 233 * Math.pow(0.905, i);
        ctx.fillStyle = "rgba(32,243,174," + fade + ")";
        for (let k = 0; k < 4; k++) {
          ctx.translate(W / 2, H / 2);
          ctx.rotate(PI / 2);
          ctx.translate(-W / 2, -H / 2);
          for (let j = -s; j < s; j += s / 13) {
            ctx.beginPath();
            ctx.arc(W / 2 + j, H / 2 - s, 1.2 + 2.48 * fade, 0, 2 * PI);
            ctx.fill();
          }
        }
      }
    },
    512,
  );
  b.sign(-7.273, y + 2.884, 54.268, 1.875, 0.216, PI, "INFINITY MIRROR");
  b.box(-3.976, y + 0.491, 53.919, 2.576, 0.937, 1.018, 0x44444a);
  b.sign(-3.996, y + 2.887, 54.268, 2.326, 0.221, PI, "MIXING LIGHT");
  b.panel(-3.972, y + 1.918, 54.266, 1.86, 1.459, PI, (ctx, W, H) => {
    ctx.fillStyle = "#171b20";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const [x, z, c] of [
      [257, 135, "#e21320"],
      [180, 249, "#15de43"],
      [316, 249, "#2144e3"],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, z, 111, 0, 2 * PI);
      ctx.fill();
    }
  });
  lower.rect(-3.976, 53.919, 2.583, 1.09, false);
  for (const [x, c] of [
    [-3.267, 0xe13b31],
    [-3.992, 0x169467],
    [-4.694, 0x1b80bb],
  ]) {
    b.pole(x, y + 0.966, 53.947, 0.609, 0.061, silver);
    b.pole(x, y + 1.011, 53.947, 0.536, 0.061, c);
  }
  b.box(37.359, y + 1.769, 43.181, 17.847, 1.993, 0.176, black);
  b.panel(
    37.357,
    y + 1.764,
    43.284,
    17.779,
    1.968,
    0,
    (ctx, W, H) => {
      ctx.fillStyle = "#171b24";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#7eccf1";
      ctx.font = "bold 40px 'Barlow Condensed',sans-serif";
      ctx.fillText("THE SPEED OF LIGHT", 44, 53);
      for (const [i, l] of [1, 0.71, 0.326, 0.172, 0.099].entries()) {
        ctx.fillStyle = i === 0 ? "#eafcff" : "#96ace2";
        ctx.fillRect(44, 82 + 24 * i, l * 1932, 8);
      }
    },
    2048,
  );
  // Five study tables in the basement, leaving the central approach open.
  for (const [x, z] of [
    [-0.035, 52.864],
    [3.195, 52.878],
    [35.291, 52.974],
    [40.057, 52.954],
    [44.777, 52.933],
  ]) {
    b.box(x, y + 0.763, z, 1.905, 0.056, 0.937, 0xdcc5a4);
    for (const d of [-0.718, 0.718]) {
      b.pole(x + d, y + 0.36, z, 0.061, 0.733, silver);
      b.pole(x + d, y + 0.046, z, 0.377, 0.066, silver);
    }
    for (const d of [-0.519, 0.519]) {
      b.box(x + d, y + 0.448, z - 0.612, 0.439, 0.073, 0.454, blue);
      b.box(x + d, y + 0.708, z - 0.817, 0.425, 0.41, 0.063, blue);
      b.pole(x + d, y + 0.217, z - 0.619, 0.046, 0.437, silver);
      b.pole(x + d, y + 0.026, z - 0.619, 0.39, 0.044, black);
    }
    b.contact(x, z - 0.183, 3.058, 2.421, y + 0.011);
    lower.rect(x, z - 0.183, 1.915, 1.363, false);
  }
  b.actions.push({
    name: "Study in the lower atrium",
    building: "STC",
    x: 3.23,
    z: 51.443,
    y,
  });
}
