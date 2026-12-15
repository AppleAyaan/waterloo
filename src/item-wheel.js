const slots = 8,
  outer = 170,
  inner = 74,
  gap = 0.025;
const icons = {
  hands:
    '<path d="M15 25v-7a3 3 0 0 1 6 0v5m0-6a3 3 0 0 1 6 0v6m0-5a3 3 0 0 1 6 0v6m0-3a3 3 0 0 1 6 0v8c0 8-5 13-12 13h-1c-7 0-12-4-12-11v-4c0-3 2-5 5-5h5c2 0 3 1 3 3s-1 3-3 3h-3"/>',
  chainsaw:
    '<rect x="8" y="20" width="18" height="13" rx="2"/><path d="M8 24H3v6h5M12 20v-6h11v6M26 22h15a4 4 0 0 1 0 8H26"/><path d="M28 26h13" stroke-dasharray="2 2"/>',
};

function sector(i) {
  const a0 = ((i - 0.5) / slots) * Math.PI * 2 + gap,
    a1 = ((i + 0.5) / slots) * Math.PI * 2 - gap;
  const at = (r, a) =>
    (r * Math.sin(a)).toFixed(1) + " " + (-r * Math.cos(a)).toFixed(1);
  return (
    `M${at(outer, a0)}A${outer} ${outer} 0 0 1 ${at(outer, a1)}` +
    `L${at(inner, a1)}A${inner} ${inner} 0 0 0 ${at(inner, a0)}Z`
  );
}

// A GTA weapon wheel: hold to open, point at a slot, let go to equip.
// items: [{ id, name, icon, owned() }] placed clockwise from the top.
export function itemWheel(root, items, equip, current) {
  const box = document.createElement("div");
  box.id = "wheel";
  box.hidden = true;
  const center = (outer + 6) | 0;
  box.innerHTML =
    `<svg viewBox="${-center} ${-center} ${center * 2} ${center * 2}">` +
    Array.from({ length: slots }, (_, i) => {
      const item = items[i];
      const mid = (i / slots) * Math.PI * 2,
        r = (outer + inner) / 2;
      const x = r * Math.sin(mid) - 24,
        y = -r * Math.cos(mid) - 24;
      return (
        `<g data-slot="${i}"><path d="${sector(i)}"/>` +
        (item
          ? `<g class="icon" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${icons[item.icon]}</g>`
          : "") +
        "</g>"
      );
    }).join("") +
    '<text y="6" text-anchor="middle"></text></svg>';
  root.append(box);
  const groups = [...box.querySelectorAll("[data-slot]")],
    label = box.querySelector("text"),
    ring = box.querySelector("svg");
  let chosen = -1;
  function usable(i) {
    return !!items[i] && items[i].owned();
  }
  function show() {
    groups.forEach((g, i) => {
      g.classList.toggle("on", i === chosen);
      g.classList.toggle("empty", !usable(i));
    });
    label.textContent = chosen >= 0 ? items[chosen].name : "";
  }
  function aim(x, y) {
    const r = ring.getBoundingClientRect(),
      dx = x - (r.left + r.width / 2),
      dy = y - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.15) return;
    const i =
      Math.round((Math.atan2(dx, -dy) / (Math.PI * 2)) * slots + slots) % slots;
    if (usable(i) && i !== chosen) {
      chosen = i;
      show();
    }
  }
  box.addEventListener("pointermove", (e) => aim(e.clientX, e.clientY));
  box.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const slot = e.target.closest("[data-slot]");
    if (slot && usable(+slot.dataset.slot)) chosen = +slot.dataset.slot;
    else if (slot) return;
    close(!!slot);
  });
  function open() {
    if (!box.hidden) return;
    chosen = Math.max(
      0,
      items.findIndex((item) => item.id === current()),
    );
    show();
    box.hidden = false;
  }
  function close(apply = true) {
    if (box.hidden) return;
    box.hidden = true;
    if (apply && chosen >= 0 && items[chosen].id !== current())
      equip(items[chosen].id);
  }
  return {
    open,
    close,
    aim,
    get shown() {
      return !box.hidden;
    },
  };
}
