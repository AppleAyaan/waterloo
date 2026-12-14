const session = Math.random().toString(36).slice(2, 10);
const round = (x) => Math.round(x);

function gpuName(gl) {
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
}

function script(s) {
  return {
    ms: round(s.duration),
    fn: s.sourceFunctionName || "",
    file: (s.sourceURL || "").split("/").pop().split("?")[0],
    at: s.sourceCharPosition,
    by: s.invoker || "",
    kind: s.invokerType || "",
  };
}

export function hitches(renderer, context, { limit = 400, cap = 40 } = {}) {
  const gl = renderer.getContext();
  const gpu = gpuName(gl);
  const frames = [];
  const marks = [];
  let start = 0,
    last = 0,
    previous = 0,
    programs = 0,
    sent = 0,
    lastSent = 0,
    loaded = false;
  function post(event) {
    if (sent >= cap) return;
    sent++;
    const body = JSON.stringify({
      session,
      gpu,
      mobile: matchMedia("(any-pointer: coarse)").matches,
      screen: [innerWidth, innerHeight, devicePixelRatio],
      ...event,
    });
    if (!navigator.sendBeacon?.("/telemetry", body))
      fetch("/telemetry", { method: "POST", body, keepalive: true }).catch(
        () => {},
      );
  }
  if (PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame"))
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.duration < limit) continue;
        frames.push({
          start: e.startTime,
          end: e.startTime + e.duration,
          ms: round(e.duration),
          render: round(
            e.renderStart ? e.startTime + e.duration - e.renderStart : 0,
          ),
          style: round(
            e.styleAndLayoutStart
              ? e.startTime + e.duration - e.styleAndLayoutStart
              : 0,
          ),
          blocking: round(e.blockingDuration ?? 0),
          scripts: [...e.scripts]
            .sort((a, b) => b.duration - a.duration)
            .slice(0, 4)
            .map(script),
        });
        if (frames.length > 8) frames.shift();
      }
    }).observe({ type: "long-animation-frame" });
  renderer.domElement.addEventListener("webglcontextlost", () =>
    post({ type: "context-lost", ...context() }),
  );
  renderer.domElement.addEventListener("webglcontextrestored", () =>
    post({ type: "context-restored", ...context() }),
  );
  addEventListener("error", (e) =>
    post({
      type: "error",
      message: String(e.message).slice(0, 300),
      file: String(e.filename).split("/").pop(),
      line: e.lineno,
    }),
  );
  addEventListener("unhandledrejection", (e) =>
    post({
      type: "rejection",
      message: String(e.reason?.message ?? e.reason).slice(0, 300),
    }),
  );
  return {
    pause() {
      last = 0;
      previous = 0;
    },
    begin(now) {
      if (!loaded) {
        loaded = true;
        post({ type: "start", ...context() });
      }
      const gap = last ? now - last : 0;
      last = now;
      start = performance.now();
      marks.length = 0;
      programs = renderer.info.programs?.length ?? 0;
      return gap;
    },
    lap(name) {
      marks.push([name, performance.now()]);
    },
    end(gap) {
      const done = performance.now();
      const work = done - start;
      const before = previous;
      previous = work;
      if (work < limit && gap - before < limit) return;
      if (done - lastSent < 3000) return;
      lastSent = done;
      const phases = {};
      let from = start;
      for (const [name, at] of marks) {
        phases[name] = round(at - from);
        from = at;
      }
      const { memory, render } = renderer.info;
      const event = {
        type: work >= limit ? "slow-frame" : "stall",
        frame: round(work),
        gap: round(gap),
        outside: round(gap - before),
        phases,
        programs: renderer.info.programs?.length ?? 0,
        newPrograms: (renderer.info.programs?.length ?? 0) - programs,
        geometries: memory.geometries,
        textures: memory.textures,
        calls: render.calls,
        triangles: render.triangles,
        heap: round((performance.memory?.usedJSHeapSize ?? 0) / 1e6),
        uptime: round(performance.now() / 1000),
        ...context(),
      };
      const since = start - gap;
      setTimeout(() => {
        event.frames = frames.filter((f) => f.end >= since && f.start <= done);
        post(event);
      }, 1500);
    },
  };
}
