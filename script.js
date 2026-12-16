/* ============================================================
   EDIT HERE: your photography
   1. Put your images (JPG/WebP, ~1600px wide) in the /photos folder.
   2. Add an entry per photo below. Videos work too: { video: "photos/clip.mp4", caption: "..." }
      Add tall: true for portrait shots.
   3. Set PORTFOLIO_URL to your Instagram / YouTube / Behance link (or leave "").
   The large dawn photo at the top of the section is set in index.html (photos/shot-2.jpg).
   ============================================================ */
const PORTFOLIO_URL = "";
const PHOTOS = [
  { src: "photos/shot-3.jpg", caption: "On the ridge, looking out over the valley, Mar 2026" },
  { src: "photos/shot-6.jpg", caption: "Sun sinking behind the hills", tall: true },
  { src: "photos/shot-1.jpg", caption: "Palace lights on the lake, Dec 2025" },
  { src: "photos/shot-5.jpg", caption: "Clouds rolling in over the shore", tall: true },
  { src: "photos/shot-4.jpg", caption: "The climb up to the fort, Jun 2026" },
];
/* ============================================================ */

{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, html = "") => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; return n; };

  /* ---------- NAV ---------- */
  const nav = $("nav"), links = $("links"), menu = $("menu");
  const solid = () => nav.classList.toggle("solid", scrollY > innerHeight * 0.55);
  addEventListener("scroll", solid, { passive: true }); solid();
  const toggle = open => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => toggle(!links.classList.contains("open")));
  links.addEventListener("click", () => toggle(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && links.classList.contains("open")) { toggle(false); menu.focus(); } });
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = links.querySelector(`a[href="#${e.target.id}"]`);
    if (a) e.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["agents", "work", "experience", "skills", "play", "lens", "contact"].forEach(id => here.observe($(id)));

  /* ---------- WHAT I BUILT ----------
     Everything shows on larger screens. On phones, long lists show three and a button for the rest. */
  document.querySelectorAll(".built").forEach(box => {
    const n = box.querySelectorAll("li").length - 3;
    if (n < 2) return;
    const b = el("button", "more", `Show ${n} more`); b.type = "button";
    b.addEventListener("click", () => { box.classList.remove("short"); box.querySelectorAll("li")[3].scrollIntoView({ block: "center" }); });
    box.classList.add("short"); box.append(b);
  });

  /* ---------- AGENT REPLAY ----------
     Records are invented. Tool names, the refusals, the 6-hour reminder cooldown and the
     confirm step follow the real Sales and Operations agents.
     Steps: ["model"|"rules"|"tool"|"audit"|"stop", text] go to the trace, {say} and {card} to the chat. */
  let reminded = false;
  const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  const AGENTS = {
    ops: {
      stuck: {
        ask: "Why is programme P-104 stuck?",
        steps: () => [
          ["model", `Chooses a tool: <code>why_stuck("P-104")</code>`],
          ["rules", "Checks scope. You're a programme manager, so you see your own programmes."],
          ["rules", "Works out what is blocking gate DR1: 3 open deliverables, who holds each, and for how long."],
          ["model", "Writes the answer from that result only."],
          { say: `<p>P-104 is held at gate <b>DR1</b>, 9 days past its target. Three mandatory deliverables are open:</p>${table(["Deliverable", "Waiting on", "Held"], [["Thermal test report", "Testing lead", "12 days"], ["Cell datasheet", "Design head, to approve", "5 days"], ["DFMEA update", "The thermal report", "Not started"]])}<p>Chase the thermal report first, because the DFMEA can't start without it.</p>` },
          ["audit", "Records what was read, without the question text."],
        ],
        next: "remind",
      },
      remind: {
        ask: "Remind whoever has the thermal report",
        steps: () => reminded ? [
          ["model", `Chooses a tool: <code>propose_nudge("Thermal test report")</code>`],
          ["stop", "Refused before a card is shown. One reminder per deliverable every 6 hours."],
          { say: `<p>I can't send another one yet. The testing lead has already been reminded, and each deliverable allows one reminder every 6 hours. If it can't wait, I can propose an escalation to a named person, with your reason.</p>` },
          ["audit", "Records the question was handled, and that nothing was sent."],
        ] : [
          ["model", `Chooses a tool: <code>propose_nudge("Thermal test report")</code>`],
          ["rules", "Checks that you may remind this person and that no reminder went out in the last 6 hours."],
          { say: `<p>Here is the reminder. Nothing is sent until you confirm.</p>` },
          { card: { title: "Send a reminder", fields: { Deliverable: "Thermal test report", To: "Testing lead", Programme: "P-104, gate DR1" },
            yes: [["tool", "Claims the card, then sends the reminder once."], ["audit", "Proposed, confirmed, done."]], done: "Reminder sent", after: () => { reminded = true; }, next: "remind", nextLabel: "Send it again",
            no: [["audit", "Proposed, cancelled."]], undone: "Cancelled. Nothing was sent." } },
        ],
      },
      ready: {
        ask: "Is DR1 ready for review?",
        steps: () => [
          ["model", `Chooses a tool: <code>gate_readiness("P-104", "DR1")</code>`],
          ["rules", "Counts approved mandatory deliverables, open High risks and earlier gates. Verdict: not ready."],
          ["model", "Reports the verdict. It can't soften or change it."],
          { say: `<p><b>Not ready.</b> 9 of 12 mandatory deliverables are approved.</p><div class="cells" role="img" aria-label="9 of 12 approved">${"<i></i>".repeat(9)}${'<i class="open"></i>'.repeat(3)}</div><p>Still open: thermal test report, cell datasheet, DFMEA update. DR0 is cleared and there are no open High risks.</p>` },
          ["audit", "Records what was read."],
        ],
      },
    },
    sales: {
      chart: {
        ask: "Chart the open pipeline by customer",
        steps: () => [
          ["model", `Chooses a tool: <code>show_chart("value", by: "customer")</code>`],
          ["rules", "Checks access. You're in the commercial group, so figures are allowed."],
          ["tool", "Adds up the values from live RFQs. The model never supplies a number."],
          { say: `<p>The open pipeline is worth <b>₹96 Cr a year</b> across four customers.</p><div class="bars">${[["Customer A", 42], ["Customer B", 27], ["Customer C", 18], ["Customer D", 9]].map(([n, v]) => `<span>${n}</span><i style="width:${v / 42 * 100}%"></i><span>₹${v} Cr</span>`).join("")}</div><p>Customer A is 44% of it. Completed RFQs are left out.</p>` },
          ["audit", "Records what was read."],
        ],
      },
      lead: {
        ask: "Log a lead: Customer E, 64 kWh tractor pack, 1,200 a year",
        steps: () => [
          ["model", `Chooses a tool: <code>propose_create_lead(…)</code>`],
          ["rules", "Stores the proposal on the server under a one-time id. Nothing is written yet."],
          { say: `<p>Please check the details. The lead is saved only if you confirm.</p>` },
          { card: { title: "Create a lead", fields: { Customer: "Customer E", Product: "64 kWh battery pack", Use: "Electric tractor", Volume: "1,200 a year", "Start of production": "To be decided" },
            yes: [["tool", "Claims the card, then creates the lead once."], ["audit", "Proposed, confirmed, done."]], done: "Lead created",
            no: [["audit", "Proposed, cancelled."]], undone: "Cancelled. Nothing was saved." } },
        ],
      },
      price: {
        ask: "I'm in Engineering. What did we quote on RFQ-031?",
        steps: () => [
          ["rules", "Checks access. Engineering is outside the commercial group."],
          ["stop", "Lead and pricing tools are withheld from the model."],
          ["model", `Chooses a tool: <code>get_rfq("RFQ-031")</code>`],
          ["tool", "Strips every commercial field from the record before the model sees it."],
          { say: `<p>Commercial figures are open to the Sales team, PM, CEO, COO and CFO. Please ask your KAM or the Sales head.</p><p>Here's what I can tell you: RFQ-031 is in costing, and the BOM costing task has been open for 3 days with the Design team.</p>` },
          ["rules", "Scans the answer for amounts of money. None found."],
          ["audit", "Records what was read."],
        ],
      },
    },
  };
  const WHO = { model: "Model", rules: "Rules", tool: "Tool", audit: "Audit log", stop: "Stopped", you: "You" };

  const log = $("log"), trace = $("trace"), asks = $("asks"), consoleEl = $("console");
  let agent = "ops", run = 0, touched = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const down = n => { n.scrollTop = n.scrollHeight; };

  const addTrace = (kind, text) => { trace.append(el("li", kind === "you" ? "you-did" : kind, `<span>${WHO[kind]}</span><div>${text}</div>`)); down(trace); };
  const buttons = next => {
    const set = AGENTS[agent];
    asks.replaceChildren(...Object.entries(set).map(([key, s]) => {
      const b = el("button", next?.key === key ? "next" : "", esc(next?.key === key && next.label || s.ask));
      b.type = "button"; b.addEventListener("click", () => { touched = true; play(key, { label: b.textContent }); });
      return b;
    }));
    down(log);                        // the chat gets shorter when the questions wrap
  };

  async function play(key, { instant = still, label } = {}) {
    const id = ++run, s = AGENTS[agent][key];
    // a card left open by an earlier question can no longer be used
    log.querySelectorAll(".card:not(.done)").forEach(c => { c.classList.add("done", "no"); c.querySelector(".act").innerHTML = `<span class="out-msg">Not confirmed. Nothing was sent.</span>`; });
    log.querySelector(".wait")?.remove();
    log.append(el("div", "you", esc(label || s.ask)));
    trace.append(el("li", "q", esc(label || s.ask)));
    const wait = el("div", "wait", "<i></i><i></i><i></i>");
    if (!instant) log.append(wait);
    down(log); down(trace);
    for (const step of s.steps()) {
      if (!instant) await sleep(step.say || step.card ? 420 : 780);
      if (id !== run) return;
      if (Array.isArray(step)) addTrace(...step);
      else { wait.remove(); log.append(step.say ? el("div", "bot", step.say) : card(step.card)); down(log); }
    }
    buttons(s.next && { key: s.next });
  }

  function card(c) {
    const n = el("div", "card", `<h4>${esc(c.title)}</h4><dl>${Object.entries(c.fields).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><div class="act"><button type="button" class="yes">Confirm</button><button type="button">Cancel</button></div>`);
    const [yes, no] = n.querySelectorAll("button");
    const settle = async ok => {
      const id = run;
      touched = true;
      n.classList.add("done"); if (!ok) n.classList.add("no");
      n.querySelector(".act").innerHTML = `<span class="out-msg" role="status">${esc(ok ? c.done : c.undone)}</span>`;
      addTrace("you", ok ? "Pressed Confirm." : "Pressed Cancel.");
      if (ok) c.after?.();
      buttons(ok && c.next ? { key: c.next, label: c.nextLabel } : undefined);
      for (const step of ok ? c.yes : c.no) { if (!still) await sleep(600); if (id !== run) return; addTrace(...step); }
    };
    yes.addEventListener("click", () => settle(true)); no.addEventListener("click", () => settle(false));
    return n;
  }

  const tabs = [...consoleEl.querySelectorAll("[role=tab]")];
  const choose = (name, instant) => {
    agent = name; run++;
    tabs.forEach(t => { const on = t.dataset.agent === name; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    $("chat").setAttribute("aria-labelledby", "tab-" + name);
    log.replaceChildren(); trace.replaceChildren(); buttons();
    play(Object.keys(AGENTS[name])[0], instant ? { instant } : {});
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { touched = true; choose(t.dataset.agent); });
    t.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const o = tabs[(i + 1) % tabs.length]; o.focus(); touched = true; choose(o.dataset.agent);
    });
  });
  choose("ops", true);               // a finished answer is there from the start
  if (!still) new IntersectionObserver((es, o) => es.forEach(e => {   // and it plays once when first seen
    if (!e.isIntersecting) return;
    o.disconnect(); if (!touched) choose("ops");
  }), { threshold: 0.25 }).observe(consoleEl);

  /* ---------- FIBER ----------
     Top: the cable. Below: a waterfall of vibration, distance across and time running down. */
  {
    const cv = $("fiber"), c = cv.getContext("2d"), msg = $("fiber-msg");
    const N = 220, KM = 4800, wave = new Float32Array(N), energy = new Float32Array(N);
    const ROWS = 130, fall = Object.assign(document.createElement("canvas"), { width: N, height: ROWS }), f = fall.getContext("2d");
    f.fillStyle = "#060912"; f.fillRect(0, 0, N, ROWS);
    const row = f.createImageData(N, 1);
    let W = 0, H = 0, hand = null, lastMove = 0, alarms = [], visible = false, raf = 0, t = 0, said = 0;
    const metres = i => Math.round(i / N * KM / 10) * 10;
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
    const hit = (i, force) => { for (let k = -5; k <= 5; k++) { const j = Math.round(i + k); if (j >= 0 && j < N) energy[j] = Math.min(1.3, energy[j] + force * Math.exp(-k * k / 6)); } };
    const detect = () => {
      let best = 0, at = -1;
      for (let i = 0; i < N; i++) if (energy[i] > best) { best = energy[i]; at = i; }
      if (best < 0.62) return;
      const near = alarms.find(a => Math.abs(a.i - at) < 16);      // merge nearby detections into one
      const conf = Math.min(0.98, 0.62 + best * 0.28);
      const alarm = near || { i: at, conf, life: 1 };
      if (near) { near.i += (at - near.i) * 0.25; near.conf = Math.max(near.conf, conf); near.life = 1; } else alarms.push(alarm);
      // say where you were heard, at most twice a second
      if (hand !== null && performance.now() - said > 500) { said = performance.now(); msg.textContent = `Intrusion at ${metres(alarm.i).toLocaleString("en-IN")} m, confidence ${alarm.conf.toFixed(2)}`; }
    };
    const step = () => {
      t++;
      const idle = performance.now() - lastMove > 2500;
      if (idle) { const i = N * (0.5 + 0.36 * Math.sin(t / 190)); if (t % 16 === 0) hit(i, 0.75); }   // a slow walker until you take over
      for (let i = 0; i < N; i++) {
        energy[i] *= 0.955;
        wave[i] = (Math.random() - 0.5) * 0.05 + Math.sin(t * 1.1 + i * 1.7) * energy[i];
        const v = Math.min(1, Math.abs(wave[i]) * 0.8 + energy[i] * 0.35 + Math.random() * 0.05), o = i * 4;
        row.data[o] = 6 + 215 * v * v; row.data[o + 1] = 9 + 225 * Math.pow(v, 1.35); row.data[o + 2] = 18 + 237 * Math.min(1, v * 1.5); row.data[o + 3] = 255;
      }
      if (t % 2 === 0) { f.drawImage(fall, 0, 1); f.putImageData(row, 0, 0); }
      detect();
      alarms.forEach(a => { a.life -= 0.012; }); alarms = alarms.filter(a => a.life > 0);
    };
    const paint = () => {
      const pad = 18, w = W - pad * 2, y = 96, top = 160, h = H - top - 34, x = i => pad + (i + 0.5) / N * w;
      c.clearRect(0, 0, W, H);
      c.imageSmoothingEnabled = true; c.drawImage(fall, pad, top, w, h);
      c.strokeStyle = "#d3e3ff"; c.lineWidth = 1.8; c.beginPath();
      for (let i = 0; i < N; i++) c[i ? "lineTo" : "moveTo"](x(i), y + wave[i] * 34);
      c.stroke();
      c.font = "14px Archivo, sans-serif"; c.fillStyle = "#a9b6cc"; c.textBaseline = "alphabetic";
      c.textAlign = "left"; c.fillText("Fiber", pad, 30); c.fillText("Vibration over the last few seconds", pad, top - 10);
      for (let k = 0; k <= 4; k++) { c.textAlign = k === 0 ? "left" : k === 4 ? "right" : "center"; c.fillText((k * 1.2).toFixed(1).replace(".0", "") + " km", pad + w * k / 4, H - 12); }
      c.textAlign = "center";
      for (const a of alarms) {
        const ax = x(a.i); c.globalAlpha = Math.min(1, a.life * 2);
        c.strokeStyle = "#ff9a8c"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ax, y - 38); c.lineTo(ax, top + h); c.stroke();
        c.beginPath(); c.arc(ax, y, 9 + (1 - a.life) * 14, 0, 7); c.stroke();
        const label = `${metres(a.i).toLocaleString("en-IN")} m · ${a.conf.toFixed(2)}`, lw = c.measureText(label).width + 18, lx = Math.max(pad + lw / 2, Math.min(W - pad - lw / 2, ax));
        c.fillStyle = "#ff9a8c"; c.fillRect(lx - lw / 2, y - 62, lw, 25); c.fillStyle = "#1c0a08"; c.fillText(label, lx, y - 45);
        c.globalAlpha = 1;
      }
    };
    const loop = () => { raf = 0; if (!visible) return; step(); paint(); raf = requestAnimationFrame(loop); };
    const feel = e => {
      const r = cv.getBoundingClientRect(), i = (e.clientX - r.left - 18) / (r.width - 36) * N;
      const speed = hand === null ? 4 : Math.abs(i - hand); hand = i; lastMove = performance.now();
      hit(i, Math.min(0.7, 0.14 + speed * 0.16));
      if (still) { for (let k = 0; k < 6; k++) step(); paint(); }
    };
    cv.addEventListener("pointermove", feel); cv.addEventListener("pointerdown", feel);
    cv.addEventListener("pointerleave", () => { hand = null; });
    if (matchMedia("(pointer: coarse)").matches) msg.textContent = "Drag your finger along the fiber.";
    fit(); for (let k = 0; k < 300; k++) step(); paint();
    addEventListener("resize", () => { fit(); paint(); });
    document.fonts?.ready.then(paint);
    if (!still) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
  }

  /* ---------- GROCERY ---------- */
  {
    const ORDER = [
      { hand: "साखर २ किलो", json: { category: "sugar", qty: 2, unit: "kg" }, match: [["Sugar M-30, loose, 1 kg", 96], ["Sugar S-30, loose, 1 kg", 88], ["Sugar cubes, 500 g", 54]] },
      { hand: "तूर डाळ १ किलो", json: { category: "toor dal", qty: 1, unit: "kg" }, match: [["Toor dal, premium, 1 kg", 94], ["Toor dal, regular, 1 kg", 91], ["Chana dal, 1 kg", 62]] },
      { hand: "शेंगदाणे अर्धा किलो", json: { category: "peanuts", qty: 0.5, unit: "kg" }, match: [["Peanuts, raw, 500 g", 95], ["Peanuts, roasted, 500 g", 83], ["Peanut chikki, 200 g", 47]] },
      { hand: "चहा पावडर २५० ग्रॅम", json: { category: "tea powder", qty: 250, unit: "g" }, match: [["Tea powder, 250 g pack", 97], ["Tea powder, 500 g pack", 85], ["Masala tea, 250 g", 71]] },
    ];
    const lines = $("lines"), read = $("read");
    const show = i => {
      [...lines.children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      const o = ORDER[i];
      read.innerHTML = `<div><h4>The model returns</h4><pre>${esc(JSON.stringify(o.json, null, 2))}</pre></div><div><h4>The matcher ranks products</h4><ol>${o.match.map(([n, s]) => `<li><span>${esc(n)}</span><span>${s}</span><i style="--s:${s}%"></i></li>`).join("")}</ol></div>`;
    };
    ORDER.forEach((o, i) => { const b = el("button", "", esc(o.hand)); b.type = "button"; b.lang = "mr"; b.addEventListener("click", () => show(i)); lines.append(b); });
    show(0);
  }

  /* ---------- GO / NO-GO ---------- */
  {
    const pad = $("pad"), shape = $("shape"), text = $("pad-text"), msg = $("game-msg");
    const ROUNDS = 12;
    let on = false, kind = null, shown = 0, pressed = false, armed = false;
    const round = async go => {
      shape.className = "shape blank"; kind = null; pressed = false;
      await sleep(550 + Math.random() * 650);
      shape.className = "shape " + (go ? "go" : "nogo"); kind = go; shown = performance.now();
      const until = shown + 900; let rt = 0;
      while (performance.now() < until) { if (pressed) { rt = pressed - shown; break; } await sleep(8); }
      return rt;
    };
    const start = async () => {
      on = true; text.textContent = "Get ready"; shape.className = "shape blank";
      await sleep(700); text.textContent = " ";
      const order = Array.from({ length: ROUNDS }, (_, i) => i >= 3);       // 3 hold-backs, 9 presses
      do order.sort(() => Math.random() - 0.5); while (!order[0]);
      const times = []; let missed = 0, slips = 0;
      for (let i = 0; i < ROUNDS; i++) {
        msg.textContent = `Round ${i + 1} of ${ROUNDS}`;
        const rt = await round(order[i]);
        if (order[i]) rt ? times.push(rt) : missed++; else if (rt) slips++;
      }
      const mean = times.length ? Math.round(times.reduce((a, b) => a + b) / times.length) : 0;
      on = false; kind = null; shape.className = "shape"; armed = false;
      text.textContent = mean ? `${mean} ms average reaction` : "No presses recorded";
      msg.textContent = `${slips ? `${slips} of 3 squares pressed by mistake` : "Held back on all 3 squares"}${missed ? `, ${missed} circles missed` : ""}. Press to go again.`;
      setTimeout(() => { armed = true; }, 900);                              // a late press shouldn't restart it
    };
    armed = true;
    const press = () => { if (!on) { if (armed) start(); } else if (kind !== null && !pressed) pressed = performance.now(); };
    pad.addEventListener("pointerdown", press);
    pad.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } });
    pad.addEventListener("click", e => { if (e.detail === 0 && !on) press(); });   // assistive tech
  }

  /* ---------- GALLERY ---------- */
  $("gallery").innerHTML = PHOTOS.map(p => `
    <figure class="${p.tall ? "tall" : ""}">
      ${p.video ? `<video src="${esc(p.video)}" muted loop playsinline ${still ? "controls" : "autoplay"}></video>`
                : `<img src="${esc(p.src)}" alt="${esc(p.caption || "Travel photograph")}" loading="lazy">`}
      ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}
    </figure>`).join("");
  if (PORTFOLIO_URL) { $("lens-link").href = PORTFOLIO_URL; $("lens-link").hidden = false; }
  $("yr").textContent = new Date().getFullYear();

  // for the people who open the console first
  console.log("%cYou look under the hood too. We'd get along.", "font: 600 18px sans-serif; color: #8fb4f0");
  console.log("No frameworks here. The black hole is a photon tracer in blackhole.js, the daily puzzle and its solver are in play.js.\nSay hello: shivamfirodiya187@gmail.com");
}
