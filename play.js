/* Bend the light: a daily puzzle.
   Light follows the same equation as blackhole.js (a photon in Schwarzschild space-time,
   with the event horizon at r = 1), here in a flat plane seen from above.
   The day's board comes from the date, so everyone gets the same one, and a solver
   checks that it can be solved and that no straight shot works. */
const LIGHT = (() => {
  const W = 30, H = 18, STAR = 0.6, SPAN = 80, TRIES = 6;       // board in horizon radii, aim in degrees either way
  const rad = d => d * Math.PI / 180;
  const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* Follow one ray. end: "star" | "hole" | "moon" | "out". near: closest it came to the star. */
  function trace(b, deg, path) {
    let x = b.src.x - b.hole.x, y = b.src.y - b.hole.y, vx = Math.cos(rad(deg)), vy = Math.sin(rad(deg));
    const h = x * vy - y * vx, k = -1.5 * h * h, gx = b.star.x - b.hole.x, gy = b.star.y - b.hole.y;
    let near = 1e9, skim = 1e9, turn = 0, end = "out";
    for (let i = 0; i < 4000; i++) {
      const r2 = x * x + y * y, r = Math.sqrt(r2);
      if (r < skim) skim = r;
      if (r < 1.02) { end = "hole"; break; }
      const speed = Math.sqrt(vx * vx + vy * vy), dt = Math.min(0.12, 0.035 * r) / speed;
      const a = k / (r2 * r2 * r), nx = x + vx * dt + 0.5 * a * x * dt * dt, ny = y + vy * dt + 0.5 * a * y * dt * dt;
      const n2 = nx * nx + ny * ny, c = k / (n2 * n2 * Math.sqrt(n2));
      const ux = vx + 0.5 * (a * x + c * nx) * dt, uy = vy + 0.5 * (a * y + c * ny) * dt;
      turn += Math.atan2(vx * uy - vy * ux, vx * ux + vy * uy);
      x = nx; y = ny; vx = ux; vy = uy;
      if (path) path.push(x + b.hole.x, y + b.hole.y);
      const d = Math.hypot(x - gx, y - gy);
      if (d < near) near = d;
      if (d < STAR) { end = "star"; break; }
      const px = x + b.hole.x, py = y + b.hole.y;
      if (b.moons.some(m => (px - m.x) ** 2 + (py - m.y) ** 2 < m.r * m.r)) { end = "moon"; break; }
      if (px < -0.5 || py < -0.5 || px > W + 0.5 || py > H + 0.5) break;
    }
    return { deg, end, near, skim, turn: Math.abs(turn) * 180 / Math.PI };
  }

  /* All aims that reach the star, as [from, to, turn]. */
  function solve(b, step = 0.1) {
    const found = []; let open = null;
    for (let i = 0; i <= 2 * SPAN / step; i++) {
      const t = trace(b, -SPAN + i * step);
      if (t.end === "star") { if (open) { open[1] = t.deg; open[2] = Math.min(open[2], t.turn); } else found.push(open = [t.deg, t.deg, t.turn]); }
      else open = null;
    }
    return found;
  }

  function make(seed) {
    const rnd = random(seed), pick = (a, b) => a + (b - a) * rnd();
    for (let n = 0; n < 400; n++) {
      const b = { src: { x: 1.4, y: pick(3, 15) }, hole: { x: pick(12.5, 17), y: pick(6.5, 11.5) }, moons: [] };
      b.star = rnd() < 0.25 ? { x: pick(5, 11), y: pick(1.8, 16.2) } : { x: pick(20, 28), y: pick(1.8, 16.2) };
      const far = (p, q, d) => Math.hypot(p.x - q.x, p.y - q.y) > d;
      if (!far(b.star, b.hole, 5) || !far(b.star, b.src, 7)) continue;
      // one moon sits on the straight line to the star, unless the hole already does
      const t = pick(0.35, 0.7), count = 3 + (rnd() * 2 | 0);
      const add = m => { if (far(m, b.hole, m.r + 3.6) && far(m, b.star, m.r + 1.6) && far(m, b.src, m.r + 3.2) && b.moons.every(o => far(m, o, m.r + o.r + 0.8))) b.moons.push(m); };
      add({ x: b.src.x + (b.star.x - b.src.x) * t, y: b.src.y + (b.star.y - b.src.y) * t, r: pick(0.9, 1.3) });
      for (let k = 0; k < 14 && b.moons.length < count; k++) add({ x: pick(5, 27), y: pick(1.5, 16.5), r: pick(0.6, 1.25) });
      if (b.moons.length < 3) continue;
      const rough = solve(b, 0.5);
      if (!rough.length || rough.length > 3) continue;
      const s = solve(b), wide = Math.max(0, ...s.map(q => q[1] - q[0]));
      if (wide < 0.9 || wide > 3.2 || s.some(q => q[2] < 28)) continue;
      b.answer = s.reduce((p, q) => q[1] - q[0] > p[1] - p[0] ? q : p); b.found = s; b.n = n;
      return b;
    }
    return null;
  }
  const dayNumber = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 16)) / 864e5) + 1;
  return { W, H, STAR, SPAN, TRIES, trace, solve, make, dayNumber, rad };
})();
if (typeof module !== "undefined") module.exports = LIGHT;
// the same file doubles as a worker, so finding a board never stalls the page
if (typeof document === "undefined" && typeof postMessage === "function" && typeof module === "undefined") onmessage = e => postMessage(LIGHT.make(e.data));

if (typeof document !== "undefined") {
  const { W, H, SPAN, TRIES, trace, make, dayNumber, rad } = LIGHT;
  const $ = id => document.getElementById(id);
  const cv = $("board"), c = cv.getContext("2d"), aim = $("aim"), fire = $("fire"), msg = $("play-msg"), dots = $("tries"), done = $("play-done");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MARK = { star: "⭐", hole: "⚫", moon: "🌑", near: "🔹", out: "▫️" };
  const store = { get: () => { try { return JSON.parse(localStorage.getItem("bend-the-light")) || {}; } catch { return {}; } }, set: v => { try { localStorage.setItem("bend-the-light", JSON.stringify(v)); } catch { /* private mode: play without saving */ } } };

  let board = null, day = dayNumber(), daily = true, shots = [], angle = 0, flying = null, over = false, tall = false, u = 1, dpr = 1, burst = 0, raf = 0, seen = false;
  const kind = s => s.end === "out" && s.near < 2 ? "near" : s.end;

  /* ---- drawing: on narrow screens the same board is stood on its side ---- */
  const P = (x, y) => tall ? [y * u, (W - x) * u] : [x * u, y * u];
  const fit = () => {
    tall = cv.parentElement.clientWidth < 620; dpr = Math.min(devicePixelRatio || 1, 2);
    const w = cv.parentElement.clientWidth; u = w / (tall ? H : W);
    cv.style.height = (tall ? W : H) * u + "px"; cv.width = w * dpr; cv.height = (tall ? W : H) * u * dpr;
    paint();
  };
  const dot = (x, y, r, fill) => { const [a, b] = P(x, y); c.beginPath(); c.arc(a, b, r * u, 0, 7); c.fillStyle = fill; c.fill(); };
  const line = (pts, n, color, width) => { c.beginPath(); for (let i = 0; i < n; i += 2) c[i ? "lineTo" : "moveTo"](...P(pts[i], pts[i + 1])); c.strokeStyle = color; c.lineWidth = width; c.stroke(); };
  const glow = (x, y, r, stops) => { const [a, b] = P(x, y), g = c.createRadialGradient(a, b, 0, a, b, r * u); stops.forEach(([t, col]) => g.addColorStop(t, col)); c.fillStyle = g; c.fillRect(a - r * u, b - r * u, 2 * r * u, 2 * r * u); };

  function paint(now = 0) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.lineCap = c.lineJoin = "round";
    if (!board) return;
    const { hole, star, src, moons } = board;
    // space itself, pulled toward the hole
    const pull = (x, y) => { const dx = x - hole.x, dy = y - hole.y, d = Math.hypot(dx, dy) || 1e-6, k = Math.min(0.94, 2.6 / (d * d * 0.22 + 2.2)); return [x - dx * k, y - dy * k]; };
    c.strokeStyle = "rgba(143, 180, 240, .13)"; c.lineWidth = 1;
    const grid = (a, b, f) => { for (let i = 0; i <= a; i += 1.5) { c.beginPath(); for (let j = 0; j <= b; j += 0.3) c[j ? "lineTo" : "moveTo"](...P(...f(i, j))); c.stroke(); } };
    grid(W, H, (i, j) => pull(i, j)); grid(H, W, (i, j) => pull(j, i));

    glow(hole.x, hole.y, 5.2, [[0, "rgba(220,234,255,.95)"], [0.21, "rgba(190,214,255,.8)"], [0.32, "rgba(110,160,255,.34)"], [1, "rgba(60,100,220,0)"]]);
    dot(hole.x, hole.y, 1, "#000");
    for (const m of moons) {
      const [a, b] = P(m.x, m.y), [hx, hy] = P(hole.x, hole.y), d = Math.hypot(hx - a, hy - b), r = m.r * u;
      const g = c.createRadialGradient(a + (hx - a) / d * r * 0.75, b + (hy - b) / d * r * 0.75, 0, a, b, r * 1.5);   // lit from the hole
      g.addColorStop(0, "#93a8cc"); g.addColorStop(0.5, "#3b4a69"); g.addColorStop(1, "#131a2b");
      dot(m.x, m.y, m.r, g);
    }

    c.globalCompositeOperation = "lighter";
    shots.forEach((s, i) => { if (s !== flying?.shot) { const hit = s.end === "star"; line(s.path, s.path.length, hit ? "rgba(225,238,255,.95)" : `rgba(143,180,240,${0.22 + 0.3 * (i + 1) / shots.length})`, hit ? 2.6 : 1.5); } });
    if (over && !shots.some(s => s.end === "star") && board.way) line(board.way, board.way.length, "rgba(255,154,140,.8)", 2);
    if (flying) {
      const n = flying.n, pts = flying.shot.path, from = Math.max(0, n - 60);
      line(pts, n, "rgba(143,180,240,.55)", 2); c.beginPath();
      for (let i = from; i < n; i += 2) c[i > from ? "lineTo" : "moveTo"](...P(pts[i], pts[i + 1])); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke();
      if (n) glow(pts[n - 2], pts[n - 1], 1.1, [[0, "rgba(255,255,255,1)"], [0.25, "rgba(190,214,255,.7)"], [1, "rgba(143,180,240,0)"]]);
    }

    // the star to reach
    const beat = still ? 1 : 1 + 0.12 * Math.sin(now / 420), won = over && shots.some(s => s.end === "star");
    glow(star.x, star.y, (won ? 3.4 : 1.9) * beat, [[0, "rgba(255,255,255,1)"], [0.16, "rgba(220,234,255,.85)"], [0.4, "rgba(143,180,240,.28)"], [1, "rgba(143,180,240,0)"]]);
    const [sx, sy] = P(star.x, star.y); c.strokeStyle = "rgba(230,240,255,.85)"; c.lineWidth = 1.2;
    for (const [dx, dy] of [[1, 0], [0, 1]]) { const q = 1.15 * u * beat; c.beginPath(); c.moveTo(sx - dx * q, sy - dy * q); c.lineTo(sx + dx * q, sy + dy * q); c.stroke(); }
    if (burst && now - burst < 1400) { const t = (now - burst) / 1400; for (const k of [1, 0.6]) { c.beginPath(); c.arc(sx, sy, t * 9 * u * k, 0, 7); c.strokeStyle = `rgba(211,227,255,${(1 - t) * 0.8})`; c.lineWidth = 3 * (1 - t) + 0.5; c.stroke(); } }
    c.globalCompositeOperation = "source-over";

    // the lamp, its aim, and a handle to drag
    const ax = Math.cos(rad(angle)), ay = Math.sin(rad(angle));
    if (!over && !flying) {
      c.setLineDash([3, 7]); line([src.x, src.y, src.x + ax * 5.2, src.y + ay * 5.2], 4, "rgba(230,240,255,.8)", 1.6); c.setLineDash([]);
      const [hx, hy] = P(src.x + ax * 5.2, src.y + ay * 5.2);
      c.beginPath(); c.arc(hx, hy, 9, 0, 7); c.fillStyle = "#101624"; c.fill(); c.strokeStyle = "#d3e3ff"; c.lineWidth = 2; c.stroke();
    }
    glow(src.x, src.y, 1.2, [[0, "rgba(255,255,255,1)"], [0.3, "rgba(190,214,255,.6)"], [1, "rgba(143,180,240,0)"]]); dot(src.x, src.y, 0.3, "#fff");
    c.font = "500 14px Archivo, sans-serif"; c.fillStyle = "#c4d2ea"; c.textAlign = "center";
    if (!shots.length) { const [a, b] = P(star.x, star.y), [e, f] = P(src.x, src.y); c.fillText("Star", a, b + 1.7 * u + 12); c.textAlign = "left"; c.fillText("Lamp", tall ? e + 14 : e - 10, tall ? f + 5 : f + 30); }
  }

  const loop = now => {
    raf = 0;
    if (flying) {
      flying.n = Math.min(flying.shot.path.length, flying.n + flying.speed);
      if (flying.n >= flying.shot.path.length) land(now);
    }
    paint(now);
    if (seen && !still || flying) raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(loop); };

  /* ---- playing ---- */
  const setAim = (d, quiet) => { angle = Math.max(-SPAN, Math.min(SPAN, Math.round(d * 10) / 10)); if (!quiet) aim.value = angle; aim.setAttribute("aria-valuetext", `${Math.abs(angle).toFixed(1)} degrees ${angle > 0 === !tall ? "down or right" : "up or left"}`); run(); };
  const shoot = deg => { const path = [board.src.x, board.src.y], s = trace(board, deg, path); s.path = path; return s; };
  const status = () => {
    dots.innerHTML = Array.from({ length: TRIES }, (_, i) => `<i class="${shots[i] && shots[i] !== flying?.shot ? kind(shots[i]) : ""}"></i>`).join("");
    dots.setAttribute("aria-label", `${shots.length} of ${TRIES} tries used`);
    const off = !board || over || !!flying;
    fire.disabled = aim.disabled = $("less").disabled = $("plus").disabled = off;
  };
  const said = s => ({
    hole: "The black hole swallowed it. Aim a little wider.",
    moon: "It hit a moon.",
    near: "So close. It just slipped past the star.",
    out: "It missed and left the board.",
  })[kind(s)];

  function land(now) {
    const s = flying.shot; flying = null;
    const won = s.end === "star", left = TRIES - shots.length;
    if (won) burst = now;
    if (won || !left) finish(true); else { msg.textContent = `${said(s)} ${left} ${left === 1 ? "try" : "tries"} left.`; status(); }
    if (daily) save();
  }
  fire.addEventListener("click", () => {
    if (!board || over || flying) return;
    const shot = shoot(angle); shots.push(shot);
    flying = { shot, n: 2, speed: still ? 1e9 : Math.max(6, 2 * Math.round(shot.path.length / 2 / 85)) };
    msg.textContent = "…"; status(); run();
  });

  const save = () => { const v = store.get(); v.day = day; v.aims = shots.map(s => s.deg); store.set(v); };
  const score = () => shots.some(s => s.end === "star") ? shots.length : "X";
  function finish(fresh) {
    over = true;
    const won = score() !== "X", last = shots[shots.length - 1];
    if (!won) board.way = shoot((board.answer[0] + board.answer[1]) / 2).path;
    if (daily && fresh) {
      const v = store.get();
      if (v.scored !== day) { v.streak = won ? (v.won === day - 1 ? (v.streak || 0) + 1 : 1) : 0; if (won) v.won = day; v.best = Math.max(v.best || 0, v.streak); v.scored = day; store.set(v); }
    }
    const v = store.get();
    msg.textContent = won
      ? `${["", "First try. Extraordinary.", "Brilliant.", "Beautiful shot.", "Nicely done.", "Got there.", "Just in time."][shots.length]} Gravity bent your light by ${Math.round(last.turn)}°, and it passed ${last.skim.toFixed(1)} horizon radii from the centre.`
      : "Out of tries. The red line shows one way to do it.";
    $("play-streak").textContent = daily && v.streak > 1 ? `${v.streak} days in a row. Your best is ${v.best}.` : "";
    $("copy").hidden = !daily; done.hidden = false; status(); clock(); run();
  }
  const clock = () => {
    const n = new Date(), mins = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4);
    $("next").textContent = `The next daily puzzle arrives in ${Math.floor(mins / 60)} h ${mins % 60} min.`;
  };
  setInterval(() => { if (!done.hidden) clock(); if (daily && dayNumber() !== day && !flying) start(true); }, 30000);

  $("copy").addEventListener("click", async e => {
    const text = `Bend the light #${day}  ${score()}/${TRIES}\n${shots.map(s => MARK[kind(s)]).join("")}\nhttps://shivv4m.github.io/#play`, b = e.currentTarget;
    let ok = true;
    try {
      if (matchMedia("(pointer: coarse)").matches && navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
    } catch (err) { if (err?.name === "AbortError") return; ok = false; }
    b.textContent = ok ? "Copied" : "Couldn't copy";
    setTimeout(() => { b.textContent = "Share result"; }, 1800);
  });
  $("again").addEventListener("click", () => start(false));

  /* ---- getting a board ---- */
  const build = seed => new Promise(ok => {
    const here = () => setTimeout(() => ok(make(seed)), 30);
    try { const w = new Worker("play.js"); w.onmessage = e => { w.terminate(); ok(e.data); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage(seed); } catch { here(); }
  });
  let job = 0;
  async function start(isDaily) {
    const mine = ++job;
    daily = isDaily; day = dayNumber(); board = null; shots = []; over = false; flying = null; burst = 0; done.hidden = true;
    $("play-title").textContent = daily ? `Puzzle ${day}` : "Practice puzzle";
    msg.textContent = "Setting up the board…"; status(); run();
    const b = await build(daily ? day * 7919 : 1 + Math.floor(Math.random() * 2e9));
    if (mine !== job) return;
    board = b;
    setAim(Math.atan2(b.star.y - b.src.y, b.star.x - b.src.x) * 180 / Math.PI);
    const v = store.get();
    if (daily && v.day === day && v.aims?.length) { shots = v.aims.slice(0, TRIES).map(shoot); setAim(shots[shots.length - 1].deg); }
    if (shots.some(s => s.end === "star") || shots.length >= TRIES) finish(false);
    else { msg.textContent = shots.length ? `Welcome back. ${TRIES - shots.length} tries left.` : "Drag the handle to aim, then fire."; status(); run(); }
  }

  /* ---- controls: slider, nudge buttons, or drag the handle ---- */
  aim.addEventListener("input", () => setAim(+aim.value, true));
  aim.addEventListener("keydown", e => { if (e.key === "Enter") fire.click(); });
  $("less").addEventListener("click", () => setAim(angle - 0.3)); $("plus").addEventListener("click", () => setAim(angle + 0.3));
  let drag = false;
  const toBoard = e => { const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / u, b = (e.clientY - r.top) / u; return tall ? [W - b, a] : [a, b]; };
  const point = e => { const [x, y] = toBoard(e); setAim(Math.atan2(y - board.src.y, x - board.src.x) * 180 / Math.PI); };
  const grabs = e => { if (!board || over || flying) return false; const [x, y] = toBoard(e), reach = 44 / u, hx = board.src.x + Math.cos(rad(angle)) * 5.2, hy = board.src.y + Math.sin(rad(angle)) * 5.2; return Math.hypot(x - hx, y - hy) < reach || Math.hypot(x - board.src.x, y - board.src.y) < reach; };
  cv.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" ? board && !over && !flying : grabs(e)) { drag = true; cv.setPointerCapture(e.pointerId); if (e.pointerType === "mouse") point(e); } });
  cv.addEventListener("pointermove", e => { if (drag && board && !over) point(e); });
  ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { drag = false; }));
  cv.addEventListener("touchstart", e => { if (grabs(e.touches[0])) e.preventDefault(); }, { passive: false });   // elsewhere a swipe still scrolls

  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) run(); }).observe(cv);
  addEventListener("resize", fit); document.fonts?.ready.then(() => run());
  fit(); start(true);
}
