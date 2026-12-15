import "./home.css";

const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';

export function homeScreen(center, enter) {
  const root = document.createElement("section");
  root.id = "home";
  root.innerHTML = `<h1>Virtual Waterloo</h1><button type="button">Enter ${arrow}</button>`;
  document.body.classList.add("home");
  document.body.insertBefore(root, document.getElementById("loading"));
  const button = root.querySelector("button");
  let angle = Math.random() * Math.PI * 2,
    gone = false;
  const key = (e) => {
    if (e.code !== "Enter" && e.code !== "NumpadEnter") return;
    e.preventDefault();
    go();
  };
  function go() {
    if (gone) return;
    gone = true;
    removeEventListener("keydown", key);
    document.body.classList.remove("home");
    root.remove();
    enter();
  }
  button.onclick = go;
  addEventListener("keydown", key);
  return (dt, camera) => {
    angle += dt * 0.055;
    camera.position.set(
      center.x + Math.sin(angle) * 165,
      center.y + 105,
      center.z + Math.cos(angle) * 165,
    );
    camera.lookAt(center);
    camera.updateMatrixWorld();
  };
}
