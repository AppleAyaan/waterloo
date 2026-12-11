// Keep pointer ownership separate for both thumbs, including during pointer capture.
export function bindStick(base, value) {
  const knob = base.firstElementChild;
  let owner = null;
  function update(e) {
    if (owner !== e.pointerId) return;
    const r = base.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const travel = r.width * 0.315,
      length = Math.hypot(x, y),
      fraction = Math.min(1, length / travel);
    const nx = x / (length || 1),
      ny = y / (length || 1);
    const amount = Math.max(0, (fraction - 0.14) / 0.86);
    value.x = nx * amount;
    value.y = -ny * amount;
    knob.style.transform =
      "translate3d(" +
      nx * travel * fraction +
      "px," +
      ny * travel * fraction +
      "px,0)";
  }
  function reset(e) {
    if (e && e.pointerId !== owner) return;
    const previous = owner;
    owner = null;
    if (previous !== null && base.hasPointerCapture(previous))
      base.releasePointerCapture(previous);
    base.classList.remove("active");
    value.x = value.y = 0;
    knob.style.transform = "";
  }
  base.onpointerdown = (e) => {
    if (owner !== null) return;
    e.preventDefault();
    owner = e.pointerId;
    base.setPointerCapture(owner);
    base.classList.add("active");
    update(e);
  };
  base.onpointermove = update;
  base.onpointerup = base.onpointercancel = base.onlostpointercapture = reset;
  return reset;
}
export function cameraRate(n) {
  return n * (0.38 + 0.62 * Math.abs(n));
}
