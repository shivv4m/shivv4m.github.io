/* ============================================================
   EDIT HERE — your photography
   1. Put your images (JPG/WebP, ~1600px wide) in the /photos folder.
   2. Add an entry per photo below. Videos work too: { video: "photos/clip.mp4", caption: "..." }
   3. Set PORTFOLIO_URL to your Instagram / YouTube / Behance link (or leave "").
   The gallery stays hidden until PHOTOS has at least one entry.
   ============================================================ */
const PORTFOLIO_URL = "";
const PHOTOS = [
  { src: "photos/shot-3.jpg", caption: "On the ridge, looking out over the valley · Mar 2026" },
  { src: "photos/shot-6.jpg", caption: "Sun sinking behind the hills" },
  { src: "photos/shot-1.jpg", caption: "Palace lights on the lake · Dec 2025" },
  { src: "photos/shot-2.jpg", caption: "That thin orange line before dawn · Mar 2026" },
  { src: "photos/shot-4.jpg", caption: "The climb up to the fort · Jun 2026" },
  { src: "photos/shot-5.jpg", caption: "Clouds rolling in over the shore" },
];

/* ============================================================ */
document.documentElement.classList.add("js");
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const chips = arr => arr.map(t => `<span>${esc(t)}</span>`).join("");

  /* ---------- EXPERIENCE ---------- */
  const JOBS = [
    {
      role: "Associate Software Engineer", org: "iauro Systems", when: "Jul 2026 – Present · Pune",
      projects: [
        {
          name: "ElectraEV (iSETU) — Enterprise APQP & Programme Management",
          link: "https://gateway.iauro.co/demo",
          tech: ["NestJS", "React", "MongoDB", "Keycloak", "BPMN (ioFlow)", "ExcelJS", "Docker", "Nginx", "LLM agent"],
          points: [
            "Co-built the full platform for an EV manufacturer's <b>Lead → RFQ → Costing → PO → CFT → APQP gate (DR0–DR6)</b> lifecycle: <b>about 169 REST endpoints, 15 NestJS modules, 32 Mongoose schemas</b> and a React app of 29 pages and 105 components.",
            "Modelled the processes as <b>BPMN workflows</b>: RFQ (v3–v7) with parallel BOM, part, design and homologation costing and pricing approvals, and a DR-gate workflow (v2–v9, 600+ stages), with build-and-validate scripts and webhook auto-deployment.",
            "Built the workflow task engine (approvals, batch decisions, delegation and recall, send-back paths) and a <b>reconciliation loop</b> that restarts missed instances, re-syncs lost webhooks and detects engine deadlocks.",
            "Built programme management: risk/issue/deviation registers with escalation and overdue reminders, gate-date change requests and plan versions, Gantt timelines, review meetings with MoM and .ics invites, and <b>38 email templates</b> with in-app notifications.",
            "Built <b>finance and billing</b>: payment milestones tied to DR gates, invoicing blocked until a gate clears (with audited Finance override), and cost booking with margin, budget, forecast and aging analysis.",
            "Built reporting (CXO dashboard and one-pager, gate-review PDF dossiers, CSV/XLSX and Excel Gantt exports) and a <b>PTC Codebeamer integration</b> that syncs risks and issues to engineering trackers.",
            "Implemented Keycloak SSO (PKCE, JWKS) with user provisioning, role mappings and access tiers, plus <b>Active Directory (LDAPS) sign-in</b> with certificate pinning.",
            "Built document preview for 10 MB+ files via HTTP Range and ETag; after a load test showed <b>13 s p95 at 150 concurrent users</b>, offloaded file serving to Nginx X-Accel-Redirect.",
            "Built an <b>LLM Sales Agent</b> (Groq gpt-oss-120b) with 11 tools over leads, RFQs and pipeline, confirm-before-write actions, access-tier guardrails and an evaluation suite.",
            "Shipped the public read-only demo and owned client deployments: Docker Compose (MongoDB, PostgreSQL, Keycloak), Nginx, registry releases, SSO fixes and runbooks."
          ]
        },
        {
          name: "FOS — Fiber-Optic Sensing & Intrusion Monitoring Platform",
          tech: ["Node.js", "Express", "PostgreSQL", "Angular 19", "Kafka", "Socket.IO", "WebRTC (WHEP)", "FastAPI", "Mapbox GL", "OpenStreetMap", "NVIDIA Jetson"],
          points: [
            "Full-stack engineer on a real-time perimeter-security platform that turns <b>distributed acoustic sensing (DAS)</b> on fiber cables into located intrusion alarms, with about <b>440 RBAC-guarded REST routes</b> over 39 PostgreSQL models.",
            "Worked on the <b>event pipeline</b>: Kafka consumers for ML predictions, fiber-cut and leak events, processed in a worker with zone/alarm confidence thresholds, proximity merging across frames and region lifecycle (live → past), then pushed per user over Socket.IO.",
            "Built <b>offline maps</b> for sites without internet: OpenStreetMap (.osm.pbf) extracts converted with tilemaker and served by a self-hosted TileServer GL, with a region picker and live job progress; proxied online Mapbox through the backend so no token reaches the browser.",
            "Integrated <b>cameras</b>: WebRTC (WHEP) live feeds on the app's own HTTPS origin with one shared media path for every viewer, ONVIF PTZ cameras with write-only credentials, and a LAN-restricted connection test.",
            "Built <b>live fiber-audio monitoring</b> streamed from the Jetson over Socket.IO, with recording state, DSP filter validation and cleanup when a viewer closes the window.",
            "Built <b>ML model management</b> on the edge device: model presets and uploads, per-channel configuration presets, versioned saves and a time-zone-aware inference scheduler.",
            "Built the DAS Modbus Register feature end to end: permission-checked route, hex/range validation, single-flight locking, audit logging, read-back verification and <b>32 unit tests</b>.",
            "Hardened security: fixed <b>3 credential-exposure vulnerabilities</b>, least-privilege sudoers, single active session per account, activity-based idle timeout and CSV formula-injection protection.",
            "Closed <b>188 UAT tickets</b> across backend and frontend in Oct–Dec 2026 (alarm masks, rule engine, Kafka and DAS configuration, system health, accessibility), validating fixes on deployed edge devices."
          ]
        },
        {
          name: "Adient — Seat-Engineering & Costing Platform",
          tech: ["Python", "FastAPI", "React 19", "TypeScript"],
          points: [
            "Delivered internationalisation across <b>247 frontend and 86 backend files</b> and pinned the API response/error envelope with contract tests."
          ]
        }
      ]
    },
    {
      role: "Alpha Tester — Clinical QA & Mobile Security", org: "Yantir", orgUrl: "https://yantir.com/", when: "Oct 2026 – Present · Remote",
      sub: "Previously QA Intern, May – Jul 2026",
      projects: [
        {
          name: "AI health companion — clinician portal & Android app",
          tech: ["OWASP MASVS", "MobSF", "ADB", "Test planning"],
          points: [
            "Executed a structured <b>50-check alpha test</b> (consent, linking, triage, notes, notifications), documenting 3 failures and 10 partial passes with evidence.",
            "Ran condition-specific patient scenarios (type 2 diabetes, heart failure, orthopaedic) to validate AI lab-report analysis and triage escalation; flagged clinical-safety defects.",
            "Performed an OWASP MASVS-aligned static security assessment of the APK with MobSF, triaging output into <b>6 actionable findings</b>.",
            "As QA Intern, ran functional, feature and regression testing across releases."
          ]
        }
      ]
    },
    {
      role: "AI/ML Intern", org: "Tata Motors (Digital.ai)", when: "Sep 2025 – Dec 2025 · Pune",
      projects: [
        {
          name: "MOST VLM — Automated Time-and-Motion Study",
          tech: ["Python", "Hugging Face", "Moondream2", "InternVL2", "LoRA/PEFT"],
          points: [
            "Co-developed a vision-language pipeline, fine-tuning Moondream2 and InternVL2 with LoRA, to extract operator motion elements from assembly-line video.",
            "Automated a time-and-motion study that previously required <b>frame-by-frame human observation</b>."
          ]
        }
      ]
    }
  ];

  document.getElementById("timeline").innerHTML = JOBS.map(j => `
    <article class="job">
      <div class="job-head">
        <h3>${esc(j.role)} <span>· ${j.orgUrl ? `<a href="${esc(j.orgUrl)}" target="_blank" rel="noopener">${esc(j.org)} ↗</a>` : esc(j.org)}</span></h3>
        <span class="when">${esc(j.when)}</span>
      </div>
      ${j.sub ? `<p class="sub" style="margin:4px 0 0;font-size:15px">${esc(j.sub)}</p>` : ""}
      ${j.projects.map(p => `
        <div class="proj">
          <h4>${esc(p.name)}${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}</h4>
          <div class="tech">${chips(p.tech)}</div>
          <ul>${p.points.map(x => `<li>${x}</li>`).join("")}</ul>
        </div>`).join("")}
    </article>`).join("");

  /* ---------- PROJECTS ---------- */
  const PROJECTS = [
    {
      name: "NeuroFuture",
      blurb: "Cognitive health assessment & training platform for executive function, grounded in clinical research on cognition in perimenopause.",
      link: "https://cognitiveaaaa-262194771875.europe-west1.run.app/auth",
      linkText: "Open live demo ↗",
      tech: ["Flutter", "Dart", "React", "Kotlin", "Spring Boot", "PostgreSQL", "Supabase", "Docker", "Cloud Run"],
      points: [
        "Single-handedly built the Flutter app — <b>~10k lines of Dart across 12 screens</b>: auth, adaptive assessment, radar-chart results, streaks and insights.",
        "Built a full-stack Go/No-Go inhibitory-control task (React, Spring Boot, 5 locales) and ported it to Flutter with tests.",
        "Built the MindHer AI health-assistant chat UI and wrote the 460-line API contract shared by web and mobile."
      ]
    },
    {
      name: "Grocery AI",
      blurb: "Production order-to-bill system that turns WhatsApp orders — even photos of handwritten Marathi lists — into draft bills.",
      link: "https://grocery-ai-ohlo.onrender.com",
      tech: ["FastAPI", "React 19", "Claude API", "Gemini API", "Supabase", "Docker", "Render"],
      points: [
        "Hybrid AI pipeline: Claude/Gemini maps lines to categories with <b>structured JSON + prompt caching</b>; a RapidFuzz matcher picks the exact product using learned corrections.",
        "<b>24 REST endpoints, 8 React pages</b>, role-based logins and 80 mm thermal receipt printing; synced a 4,500-item catalogue from MS Access.",
        "LLM evaluation harness and accuracy dashboard with multi-model fallback."
      ]
    }
  ];

  document.getElementById("cards").innerHTML = PROJECTS.map(p => `
    <article class="card">
      <h3>${esc(p.name)}</h3>
      <p class="blurb">${esc(p.blurb)}</p>
      <div class="tech">${chips(p.tech)}</div>
      <ul>${p.points.map(x => `<li>${x}</li>`).join("")}</ul>
      ${p.link ? `<a class="live" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.linkText || "Launch live app ↗")}</a>` : ""}
    </article>`).join("");

  /* ---------- SKILLS ---------- */
  const SKILLS = {
    "Languages": ["JavaScript", "TypeScript", "Python", "Dart", "Kotlin", "Java", "SQL", "C++"],
    "Frontend & mobile": ["React 18/19", "Angular 19", "Vite", "Flutter", "Mapbox GL", "Plotly", "Recharts", "Web Workers"],
    "Backend & APIs": ["Node.js", "NestJS", "Express", "FastAPI", "Flask", "Django", "Spring Boot", "Socket.IO", "WebRTC", "BPMN"],
    "AI / ML": ["Claude & Gemini APIs", "Tool calling", "Structured output", "Prompt caching", "LLM evals", "RAG · Pinecone", "LoRA/PEFT", "Jetson edge inference", "TensorFlow", "OpenCV"],
    "Data & messaging": ["MongoDB", "PostgreSQL", "Apache Kafka", "Supabase", "MySQL", "SQLite"],
    "Auth & security": ["Keycloak", "OAuth 2.0 / OIDC", "JWT", "TOTP 2FA", "LDAPS", "RBAC", "OWASP MASVS", "MobSF", "SonarQube"],
    "Cloud & DevOps": ["Docker", "Compose", "Nginx", "Cloud Run", "Render", "Azure (AZ-900)", "Linux", "systemd"],
    "Practices": ["Git", "Agile/Scrum", "Code review", "UAT", "Contract tests", "Tech docs"]
  };
  document.getElementById("skills-grid").innerHTML = Object.entries(SKILLS).map(([k, v]) =>
    `<div class="sk"><h3>${esc(k)}</h3><div class="chips">${chips(v)}</div></div>`).join("");

  /* ---------- GALLERY ---------- */
  document.getElementById("gallery").innerHTML = PHOTOS.map(p => `
    <figure>
      ${p.video
        ? `<video src="${esc(p.video)}" muted loop playsinline autoplay></video>`
        : `<img src="${esc(p.src)}" alt="${esc(p.caption || "Travel photograph")}" loading="lazy">`}
      ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}
    </figure>`).join("");
  const gal = document.getElementById("gallery");
  const nav = document.getElementById("gal-nav");
  if (PHOTOS.length > 1) nav.hidden = false;
  const step = dir => gal.scrollBy({ left: dir * gal.clientWidth * 0.8, behavior: "smooth" });
  document.getElementById("gal-prev").addEventListener("click", () => step(-1));
  document.getElementById("gal-next").addEventListener("click", () => step(1));
  gal.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  if (PORTFOLIO_URL) {
    const l = document.getElementById("lens-link");
    l.href = PORTFOLIO_URL; l.hidden = false;
  }

  document.getElementById("yr").textContent = new Date().getFullYear();

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  /* ---------- STARFIELD + BLACK HOLE ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.getElementById("sky"), ctx = cv.getContext("2d");
  const voidEl = document.querySelector(".void");
  let W = 0, H = 0, dpr = 1, stars = [], shots = [], disk = [], mx = 0, my = 0, tx = 0, ty = 0;
  let bx = 0, by = 0, rs = 50;  // black-hole centre and shadow radius

  // colour bins: hot white-gold near the hole → deep orange at the rim
  const BINS = 10;
  const binColor = Array.from({ length: BINS }, (_, i) => {
    const t = i / (BINS - 1);
    return `hsl(${38 - t * 20}, 100%, ${88 - t * 38}%)`;
  });

  const place = () => {
    // centre the hole in the hero's empty column (measured at the top of the page)
    const r = voidEl.getBoundingClientRect();
    bx = r.left + r.width / 2;
    by = r.top + scrollY + r.height / 2;
    rs = Math.max(30, Math.min(r.width * 0.125, (r.height || r.width) * 0.15, 78));
  };

  const buildDisk = () => {
    const n = W < 700 ? 900 : 1800;
    disk = Array.from({ length: n }, () => {
      const t = Math.random() ** 1.6;            // denser toward the inner edge
      const r = 1.55 + t * 2.9;                  // in units of rs
      return {
        r, th: Math.random() * Math.PI * 2,
        w: 0.9 / r ** 1.5,                       // Kepler-ish angular speed
        bin: Math.min(BINS - 1, (t * BINS) | 0),
        a: 0.35 + Math.random() * 0.65,
        len: 1 + Math.random() * 2.6
      };
    }).sort((p, q) => p.bin - q.bin);
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 2600);
    const tints = ["#ffffff", "#cfe9ff", "#ffe6d6", "#d9dcff", "#fff1d6"];
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() ** 3 * 1.6 + 0.25,
      z: Math.random() * 0.9 + 0.1,
      tw: Math.random() * Math.PI * 2,
      sp: Math.random() * 0.02 + 0.005,
      c: tints[(Math.random() * tints.length) | 0]
    }));
    place();
    buildDisk();
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", e => { tx = (e.clientX / W - 0.5) * 30; ty = (e.clientY / H - 0.5) * 30; });

  const spawnShot = () => {
    const a = Math.PI / 5 + Math.random() * 0.3;
    shots.push({ x: Math.random() * W * 0.8, y: Math.random() * H * 0.4, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, life: 1 });
  };

  const TILT = 0.13;   // how edge-on the disk is seen

  const RINGS = 34, RIN = 1.55, ROUT = 4.45;
  // horizontal gradient: approaching (left) side brighter — relativistic beaming
  const beam = (cx, r, a, col) => {
    const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
    g.addColorStop(0, col(a * 1.6)); g.addColorStop(0.5, col(a * 0.9)); g.addColorStop(1, col(a * 0.35));
    return g;
  };
  const ringCol = t => a => `hsla(${38 - t * 20},100%,${86 - t * 36}%,${Math.min(1, a)})`;
  const smooth = (cx, cy, fade, part) => {
    for (let i = 0; i < RINGS; i++) {
      const t = i / (RINGS - 1), r = RIN + t * (ROUT - RIN);
      const a = (0.42 * (1 - t) ** 1.3 + 0.03) * fade;
      const col = ringCol(t);
      if (part === "back" || part === "front") {
        ctx.strokeStyle = beam(cx, r * rs, a * (part === "front" ? 1.45 : 0.8), col);
        ctx.lineWidth = (part === "front" ? 1.4 : 1) + rs * 0.02 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * rs, r * rs * TILT, 0, part === "back" ? Math.PI : 0, part === "back" ? 2 * Math.PI : Math.PI);
        ctx.stroke();
      } else {
        // far side of the disk, bent over the top of the shadow and (faintly) under it
        const R = rs * (1.12 + (r - RIN) * 0.34);
        ctx.strokeStyle = beam(cx, R, a * 1.1, col);
        ctx.lineWidth = rs * 0.34 * (ROUT - RIN) / RINGS + 0.6;
        ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI); ctx.stroke();
        if (t < 0.45) {
          const R2 = rs * (1.05 + (r - RIN) * 0.09);
          ctx.strokeStyle = beam(cx, R2, a * 0.4, col);
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.arc(cx, cy, R2, 0, Math.PI); ctx.stroke();
        }
      }
    }
  };

  const drawHole = (cx, cy, fade) => {
    // outer glow
    let g = ctx.createRadialGradient(cx, cy, rs * 0.9, cx, cy, rs * 6);
    g.addColorStop(0, `rgba(255,170,90,${0.22 * fade})`);
    g.addColorStop(0.35, `rgba(255,120,60,${0.07 * fade})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - rs * 6, cy - rs * 6, rs * 12, rs * 12);

    ctx.globalCompositeOperation = "lighter";
    smooth(cx, cy, fade, "back");
    smooth(cx, cy, fade, "lens");
    let bin = -1;
    // pass 0: far half of the disk (behind the hole)
    // pass 1: far half again, lensed up and over the top / under the bottom
    for (let pass = 0; pass < 2; pass++) {
      bin = -1;
      for (const p of disk) {
        const s = Math.sin(p.th), c = Math.cos(p.th);
        if (s > 0) continue;
        if (p.bin !== bin) { bin = p.bin; ctx.fillStyle = binColor[bin]; }
        const dop = 1 + 0.75 * -c;                         // approaching side brighter
        if (pass === 0) {
          ctx.globalAlpha = Math.min(1, p.a * dop * 0.3 * fade);
          ctx.fillRect(cx + c * p.r * rs, cy + s * p.r * rs * TILT, p.len, 1.1);
        } else {
          const R = rs * (1.13 + (p.r - 1.55) * 0.36);
          ctx.globalAlpha = Math.min(1, p.a * dop * 0.22 * fade);
          ctx.fillRect(cx + c * R, cy + s * R, 1.3, 1.3);  // top arc
          ctx.globalAlpha = Math.min(1, p.a * dop * 0.16 * fade);
          const R2 = rs * (1.06 + (p.r - 1.55) * 0.1);
          ctx.fillRect(cx + c * R2, cy - s * R2, 1.1, 1.1); // thin bottom arc
        }
      }
    }

    // shadow
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.arc(cx, cy, rs, 0, 6.283); ctx.fill();

    // photon ring
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(255,225,180,${0.85 * fade})`;
    ctx.lineWidth = Math.max(1, rs * 0.035);
    ctx.beginPath(); ctx.arc(cx, cy, rs * 1.03, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = `rgba(255,190,120,${0.25 * fade})`;
    ctx.lineWidth = rs * 0.12;
    ctx.beginPath(); ctx.arc(cx, cy, rs * 1.08, 0, 6.283); ctx.stroke();

    // pass 2: near half of the disk, in front of the hole
    smooth(cx, cy, fade, "front");
    bin = -1;
    for (const p of disk) {
      const s = Math.sin(p.th), c = Math.cos(p.th);
      if (s <= 0) continue;
      if (p.bin !== bin) { bin = p.bin; ctx.fillStyle = binColor[bin]; }
      ctx.globalAlpha = Math.min(1, p.a * (1 + 0.75 * -c) * 0.4 * fade);
      ctx.fillRect(cx + c * p.r * rs, cy + s * p.r * rs * TILT, p.len, 1.2);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  };

  const draw = (animate) => {
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const sc = scrollY * 0.15;
    // the hole drifts up slowly as you scroll and stays faintly in view
    const cx = bx, cy = by - Math.min(scrollY * 0.35, by - H * 0.3);
    const fade = Math.max(0.3, 1 - scrollY / (H * 1.3));
    const rs2 = rs * rs * 1.4;

    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (animate) s.tw += s.sp;
      let x = s.x + mx * s.z;
      let y = (s.y - sc * s.z) % H; if (y < 0) y += H;
      y += my * s.z;
      // gravitational lensing: push stars outward around the hole
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 < rs * rs * 1.1) continue;
      const k = 1 + rs2 / d2;
      x = cx + dx * k; y = cy + dy * k;
      ctx.globalAlpha = Math.max(0.05, 0.45 + Math.sin(s.tw) * 0.4);
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (animate) for (const p of disk) p.th += p.w * 0.012;
    drawHole(cx, cy, fade);

    if (!animate) return;
    if (Math.random() < 0.005) spawnShot();
    shots = shots.filter(s => s.life > 0);
    for (const s of shots) {
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      g.addColorStop(0, `rgba(255,255,255,${s.life})`);
      g.addColorStop(1, "rgba(255,190,120,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
      s.x += s.vx; s.y += s.vy; s.life -= 0.018;
    }
  };

  if (still) {
    draw(false);
    addEventListener("resize", () => draw(false));
    addEventListener("scroll", () => draw(false), { passive: true });
  } else {
    const loop = () => { draw(true); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
