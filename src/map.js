import { parkChart } from "./waterloo-park.js";
import { inWaterlooPark } from "./park-grade.js";
import { lotB } from "./lot-b.js";
import { point, length as islandLength } from "./island.js";
import { parkPoint, parkLength } from "./ion-park.js";
import { mobileGraphics } from "./render-budget.js";
import { outlets } from "./directory";
import { byId, places, scooters, distance } from "./places";
import { width } from "./grounds";
import { tileSize } from "./city-plan.js";
export function maps(data, player, go, close, notify, peers, actions, preview, tracks, city) {
  const directory = [
    ...places,
    ...[...places, byId.SLCB].flatMap((host) =>
      (outlets[host.id] || []).map((store, counter) => ({
        ...host,
        ...(host.walkIn
          ? actions
              .filter((a) => a.store && a.building === host.id)
              .map(({ x, y, z }) => ({ x, y, z }))[counter]
          : {}),
        name: store.name,
        host,
        counter,
      })),
    ),
  ];
  const cache = document.createElement("canvas");
  const side = mobileGraphics ? 1152 : 2400;
  cache.width = cache.height = side;
  const g = cache.getContext("2d");
  g.translate(side / 2, side / 2);
  g.scale(side / 1800, side / 1800);
  function line(p, c, w = 0) {
    g.beginPath();
    p.forEach(([x, z]) => g.lineTo(x, z));
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    } else {
      g.fillStyle = c;
      g.fill();
    }
  }
  data.water.forEach((p) => line(p, "#366778"));
  data.paths.forEach(([t, p]) =>
    line(p, width(t) > 4 ? "#65716d" : "#3f4d49", width(t) * 0.81),
  );
  line(lotB, "#53605d");
  // Reuse the exact two splines that guide the bogies, including both
  // fitted station approaches. No second railway on the minimap.
  for (const rail of tracks) {
    const path = [];
    for (let s = 0; s < rail.length; s += 5) {
      const { x, z } = rail.sample(s);
      path.push([x, z]);
    }
    line(path, "#75c6df", 2);
  }
  line([point(0), point(islandLength)], "#f8d671", 4.45);
  line([parkPoint(0), parkPoint(parkLength)], "#f8d671", 4.45);
  data.buildings.forEach(([id, , , , p]) =>
    line(p, id ? "#808884" : "#515d5c"),
  );
  const drawPark = parkChart(mobileGraphics, tracks);
  const radar = document.querySelector("#radar").getContext("2d");
  let target = null,
    selected;
  function draw(g, x, z, scale, angle, mini, interior) {
    const { width: w, height: h } = g.canvas;
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(angle);
    g.scale(scale, scale);
    g.translate(-x, -z);
    for (const tile of city?.tiles.values() ?? [])
      if (tile.chart)
        g.drawImage(tile.chart, ...tile.origin, tileSize, tileSize);
    g.drawImage(cache, -900, -900, 1800, 1800);
    drawPark(g);
    function marker(p, label, color, size) {
      g.save();
      g.translate(p.x, p.z);
      g.rotate(-angle);
      g.scale(1 / scale, 1 / scale);
      g.fillStyle = color;
      g.font = "bold " + size + "px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeStyle = "#121b1c";
      g.lineWidth = 5;
      g.strokeText(label, 0, 0);
      g.fillText(label, 0, 0);
      g.restore();
    }
    for (const p of directory)
      if ((!p.store && !p.host) || p === selected || p === target)
        marker(
          p,
          p.id,
          p === target || (!mini && p === selected) ? "#ffd137" : "#fff",
          mini ? 23 : 24,
        );
    for (const s of scooters)
      if (s !== player.board) marker(s, "●", "#a6ed45", mini ? 22 : 16);
    for (const friend of peers.values()) {
      const point = friend.zone === "world" ? friend : byId[friend.zone];
      if (point)
        marker(point, mini ? "◆" : friend.name, "#57ede2", mini ? 24 : 22);
    }
    const here = interior || player;
    g.translate(here.x, here.z);
    g.rotate(-player.angle);
    g.scale(1 / scale, 1 / scale);
    g.beginPath();
    g.moveTo(0, 18);
    g.lineTo(13, -13);
    g.lineTo(0, -7);
    g.lineTo(-13, -13);
    g.closePath();
    g.lineWidth = 5;
    g.strokeStyle = "#141618";
    g.stroke();
    g.fillStyle = "#ffca0b";
    g.fill();
    g.restore();
  }
  function indoor(g, room, yaw, zone) {
    const size = g.canvas.width,
      scale = (size - 42) / Math.hypot(room.w, room.d);
    g.clearRect(0, 0, size, size);
    g.save();
    g.translate(size / 2, size / 2);
    g.rotate(yaw);
    g.scale(scale, scale);
    g.fillStyle = "#334346";
    g.fillRect(-room.w / 2, -room.d / 2, room.w, room.d);
    g.fillStyle = "#859190";
    for (const [x, z, w, d] of room.layout)
      g.fillRect(
        x - w / 2,
        z - d / 2,
        Math.max(w, 2 / scale),
        Math.max(d, 2 / scale),
      );
    function dot(x, z, color) {
      g.beginPath();
      g.arc(x, z, 9 / scale, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
    }
    for (const a of room.actions) dot(a.x, a.z, "#ffd137");
    for (const friend of peers.values())
      if (friend.zone === zone) dot(friend.x, friend.z, "#57ede2");
    dot(...room.entrance, "#93ebae");
    g.translate(player.x, player.z);
    g.rotate(-player.angle);
    g.scale(1 / scale, 1 / scale);
    g.beginPath();
    g.moveTo(0, 14);
    g.lineTo(11, -12);
    g.lineTo(0, -9);
    g.lineTo(-11, -12);
    g.closePath();
    g.fillStyle = "white";
    g.fill();
    g.restore();
  }
  function tick(yaw, interior, room) {
    if (interior) indoor(radar, room, yaw, interior.id);
    if (!interior) draw(radar, player.x, player.z, 1.44, yaw, true);
    const el = document.querySelector("#target");
    el.hidden = !target || !!interior;
    if (!el.hidden) {
      const angle =
        Math.atan2(target.x - player.x, -(target.z - player.z)) + yaw;
      const rise = (target.y ?? player.y) - player.y;
      el.textContent =
        "↑↗→↘↓↙←↖"[(Math.round((angle * 4) / Math.PI) + 8000) % 8] +
        "   " +
        target.id +
        "   " +
        Math.round(distance(target, player)) +
        " m" +
        (rise > 1.85 ? ", upstairs" : rise < -1.85 ? ", downstairs" : "");
      if (distance(target, player) < 5 && Math.abs(rise) <= 1.85) {
        notify("Reached " + target.name);
        target = null;
      }
    }
  }
  function open(panel, interior) {
    panel.className = "map";
    panel.insertAdjacentHTML(
      "beforeend",
      '<h2>Campus map</h2><input id="searchMap" type="search" placeholder="Find a building or shop" aria-label="Find a building or shop"><div class="atlas"><canvas id="large" width="1340" height="1200"></canvas><div id="list"></div></div><footer><button id="pin"></button><button id="travel" class="gold">Fast travel</button></footer>',
    );
    const c = panel.querySelector("canvas"),
      list = panel.querySelector("#list"),
      pin = panel.querySelector("#pin");
    const campus = { x: 40, z: -12, scale: 0.934 };
    const park = { x: 522, z: 796, scale: 0.951 };
    let atlas = campus;
    function select(p, request = true) {
      selected = p;
      atlas = p.id === "WP" || p.id === "SL" ? park : campus;
      if (request) preview?.(p);
      draw(c.getContext("2d"), atlas.x, atlas.z, atlas.scale, 0, false, interior);
      Array.from(list.children).forEach((el, i) =>
        el.classList.toggle("selected", directory[i] === p),
      );
      pin.textContent =
        target === p ? "Clear waypoint" : "Set waypoint at " + p.id;
    }
    for (const p of directory) {
      const el = document.createElement("button");
      el.innerHTML = p.name + "<b>" + (p.store ? "Plaza" : p.id) + "</b>";
      el.onclick = () => select(p);
      list.append(el);
    }
    const search = panel.querySelector("#searchMap");
    search.oninput = () => {
      const q = search.value.toLowerCase().trim();
      let first;
      Array.from(list.children).forEach((el, i) => {
        const item = directory[i];
        const terms = (
          item.name +
          " " +
          item.id +
          " " +
          (item.host?.name || "")
        ).toLowerCase();
        el.hidden = !q.split(/\s+/).every((word) => terms.includes(word));
        if (!el.hidden) first ??= item;
      });
      list.scrollTop = 0;
      pin.disabled = panel.querySelector("#travel").disabled = !first;
      if (first) select(first);
    };
    select(target || (inWaterlooPark(player.x, player.z) ? byId.WP : places[0]), false);
    c.onclick = (e) => {
      const r = c.getBoundingClientRect(),
        pos = {
          x: atlas.x + ((e.clientX - r.left) / r.width - 0.5) * c.width / atlas.scale,
          z: atlas.z + ((e.clientY - r.top) / r.height - 0.5) * c.height / atlas.scale,
        };
      search.value = "";
      search.oninput();
      select(
        places.reduce((a, b) => (distance(pos, a) < distance(pos, b) ? a : b)),
      );
      list.querySelector(".selected").scrollIntoView({ block: "nearest" });
    };
    pin.onclick = () => {
      target = target === selected ? null : selected;
      close();
    };
    panel.querySelector("#travel").onclick = () => {
      target = null;
      go(selected);
      close();
    };
  }
  return { tick, open };
}
