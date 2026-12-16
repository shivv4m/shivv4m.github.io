/* A ray-traced black hole.
   For every pixel a photon is followed backwards through Schwarzschild space-time
   (units: the event horizon is at r = 1). Light that falls in is the shadow, light that
   crosses the disk picks up its glow, and the rest lands on the bent star field.
   The same sky, mist and stars, carries on behind the whole page.
   At load it opens like an eye; at the foot of the page it is seen from above, as an iris. */
(() => {
  const canvas = document.getElementById("sky");
  const hero = document.getElementById("top");
  const end = document.getElementById("contact");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const fail = () => document.documentElement.classList.add("no-gl");
  if (!gl) return fail();

  const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";
  const FRAG = `
precision highp float;
uniform vec2 uRes, uCenter;      // px, centre from bottom-left
uniform float uUnit;             // px per horizon radius
uniform float uTime, uTilt, uRoll, uOpen, uIris, uGain;
uniform float uPx, uScroll, uSky;    // device px per css px, sky offset, sky brightness
const float RIN = 2.7, ROUT = 10.5, FAR = 24.0, SPHERE = 13.0;

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
// value noise, periodic in x so the disk has no seam
float noise(vec2 p, float per){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float x0 = mod(i.x, per), x1 = mod(i.x + 1., per);
  return mix(mix(hash(vec2(x0, i.y)), hash(vec2(x1, i.y)), f.x),
             mix(hash(vec2(x0, i.y + 1.)), hash(vec2(x1, i.y + 1.)), f.x), f.y);
}
float gas(float a, float r){
  float u = a / 6.28318 + .5;
  return noise(vec2(u * 9., r * 2.1), 9.) * .45
       + noise(vec2(u * 22., r * 5.3 + 7.), 22.) * .33
       + noise(vec2(u * 46., r * 13. + 3.), 46.) * .22;
}
vec3 heat(float t){            // 0 inner edge, 1 outer edge
  vec3 c = mix(vec3(.90, .95, 1.), vec3(.46, .66, 1.), smoothstep(0., .36, t));
  return mix(c, vec3(.11, .20, .50), smoothstep(.25, 1., t));
}
vec4 disk(vec3 q, vec3 dir){
  float r = length(q.xz);
  if (r < RIN || r > ROUT) return vec4(0.);
  float a = atan(q.z, q.x), t = (r - RIN) / (ROUT - RIN);
  // gas nearer the hole orbits faster; two cross-faded phases keep it from winding up
  float w = 2.6 / pow(r, 1.5), T = 14., f1 = fract(uTime / T), f2 = fract(uTime / T + .5);
  float n = mix(gas(mod(a + w * f1 * T + 3.14159, 6.28318) - 3.14159, r),
                gas(mod(a + w * f2 * T + 3.14159, 6.28318) - 3.14159, r + 4.7), abs(2. * f1 - 1.));
  float fib = noise(vec2((a / 6.28318 + .5) * 150., r * .55), 150.);
  n = mix(n, n * .45 + fib * .6, uIris);
  float edge = smoothstep(0., .035, t) * (1. - smoothstep(.45, 1., t));
  float dens = edge * smoothstep(.16, .82, n);
  // Doppler beaming: the side turning toward the viewer is brighter
  vec3 vel = normalize(vec3(q.z, 0., -q.x)) * sqrt(.5 / r);
  float g = sqrt(1. - .5 / r) / (1. + dot(vel, dir));
  float lum = pow(RIN / r, 1.75) * pow(g, 2.6) * 2.7;
  return vec4(heat(t) * lum * (dens * 1.15 + edge * .10), clamp(dens * 1.05, 0., .94));
}
// one layer of stars: a grid of cells, some holding a star of fixed pixel size
vec3 layer(vec2 p, float cell, float odds, float size, float seed){
  vec2 q = p / cell, i = floor(q); float h = hash(i + seed);
  if (h > odds) return vec3(0.);
  vec2 o = .2 + .6 * vec2(hash(i + seed + 11.), hash(i + seed + 23.));
  float d = length(fract(q) - o) * cell, k = h / odds;
  float tw = .72 + .28 * sin(uTime * (.5 + 1.6 * hash(i + seed + 5.)) + k * 40.);
  float core = smoothstep(size, 0., d), halo = exp(-d * d / (size * size * 9.)) * .20;
  return mix(vec3(.60, .76, 1.), vec3(1., .99, .97), hash(i + seed + 31.)) * (core + halo) * tw * (.35 + .65 * k);
}
vec3 heavens(vec2 p){
  vec2 m = p / 620.; float mist = 0., amp = .5;
  m += vec2(uTime * .003, 0.);
  for (int k = 0; k < 4; k++) { mist += amp * noise(m, 4096.); m = m * 2.03 + 7.7; amp *= .5; }
  mist = smoothstep(.36, .86, mist);
  vec3 c = mix(vec3(.05, .09, .20), vec3(.20, .30, .48), mist) * mist * .62;
  c += layer(p, 24., .20, 1.0, 1.) * .75 * (.55 + mist);
  c += layer(p, 64., .34, 1.55, 71.) * 1.35;
  c += layer(p, 190., .38, 2.5, 137.) * 1.7;
  return c;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - uCenter) / uUnit;
  float cr = cos(uRoll), sr = sin(uRoll); vec2 lid = uv; uv = mat2(cr, -sr, sr, cr) * uv;
  float ct = cos(uTilt), st = sin(uTilt);
  vec3 ro = vec3(0., st, ct) * FAR, f = -vec3(0., st, ct), rt = vec3(1., 0., 0.), up = vec3(0., ct, -st);
  vec3 rd = normalize(uv.x * rt + uv.y * up + FAR * f);
  vec3 col = vec3(0.); float alpha = 1.;
  float b = dot(ro, rd), disc = b * b - (FAR * FAR - SPHERE * SPHERE);
  vec3 p = ro, v = rd; bool fell = false; float glow = 0.;
  if (disc > 0.) {
    p = ro + rd * (-b - sqrt(disc));
    vec3 L = cross(p, v); float h2 = dot(L, L);
    for (int i = 0; i < 120; i++) {
      float r2 = dot(p, p), r = sqrt(r2);
      if (r < 1.02) { fell = true; break; }
      if (r > SPHERE + .3 || alpha < .03) break;
      float h = clamp(.105 * r, .05, .9);
      vec3 a = -1.5 * h2 * p / (r2 * r2 * r);
      vec3 q = p + v * h + .5 * a * h * h;
      float n2 = dot(q, q);
      v += .5 * (a - 1.5 * h2 * q / (n2 * n2 * sqrt(n2))) * h;
      if (p.y * q.y < 0.) {
        vec4 d = disk(mix(p, q, p.y / (p.y - q.y)), normalize(v));
        col += d.rgb * alpha; alpha *= 1. - d.a;
      }
      glow += h * exp(-abs(q.y) * 2.6) * alpha / (1. + n2 * .22);
      p = q;
    }
  }                       // rays that miss the sphere go straight on, which joins up at its edge
  col += vec3(.30, .52, 1.) * glow * .085;
  col *= uGain;
  vec3 sky = vec3(0.);
  if (!fell) {
    // where the bent ray lands on the sky, in screen space, so the stars run on below the hero
    v = normalize(v);
    vec2 bend = vec2(dot(v, rt), dot(v, up)) / max(.2, dot(v, f)) - vec2(dot(rd, rt), dot(rd, up)) / dot(rd, f);
    vec2 s = uv + bend * 9.;
    s = mat2(cr, sr, -sr, cr) * s;
    sky = heavens((uCenter + s * uUnit) / uPx + vec2(0., -uScroll)) * alpha * uSky;
  }
  // eyelids
  float lx = lid.x / 17., H = uOpen * uOpen * 34. * max(0., 1. - lx * lx * (1. - uOpen)) + .02;
  col *= smoothstep(H, H * .55, abs(lid.y));
  col = 1. - exp(-col * 1.25);
  col = pow(col, vec3(.86)) + sky * mix(.35, 1., uOpen) + vec3(.018, .025, .046);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 200.;
  gl_FragColor = vec4(col, 1.);
}`;

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return fail(); }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ["Res", "Center", "Unit", "Time", "Tilt", "Roll", "Open", "Iris", "Gain", "Px", "Scroll", "Sky"]) U[n] = gl.getUniformLocation(prog, "u" + n);

  let W = 0, H = 0, scale = Math.min(devicePixelRatio || 1, 1.5), px = 0, py = 0, sx = 0, sy = 0;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(W * scale)); canvas.height = Math.max(1, Math.round(H * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const t0 = performance.now();

  const render = now => {
    const t = (now - t0) / 1000;
    const rEnd = end.getBoundingClientRect();
    const atEnd = rEnd.top < H && hero.getBoundingClientRect().bottom < 0;
    const wide = W > 900;
    let cx, cy, unit, tilt, roll, open, iris = 0, gain = 1;
    if (atEnd) {
      // seen from above: pupil, iris
      const seen = Math.min(1, (H - rEnd.top) / Math.min(H, rEnd.height));
      cx = W / 2; cy = rEnd.top + rEnd.height / 2;
      unit = W > 700 ? Math.min(W * .115, H * .115) : Math.min(W * .172, H * .115);
      tilt = 1.2 + .27 * ease(seen); roll = 0; open = still ? 1 : .25 + .75 * ease(seen * 1.1); iris = 1; gain = .55;
    } else {
      const s = Math.min(1, Math.max(0, scrollY / H)), intro = still ? 1 : ease(t / 2.6);
      cx = W * (wide ? .735 : .5); cy = H * (wide ? .46 : .25) - scrollY;
      unit = wide ? Math.min(W * .0285, H * .05) : Math.min(W * .05, H * .03);
      tilt = .012 + .125 * intro + s * .3 + sy * .03; roll = -.16 * intro + sx * .02;
      open = still ? 1 : .03 + .97 * ease((t - .15) / 2.2); gain = 1;
    }
    gl.uniform2f(U.Res, canvas.width, canvas.height);
    gl.uniform2f(U.Center, cx * scale, (H - cy) * scale);
    gl.uniform1f(U.Unit, unit * scale); gl.uniform1f(U.Time, still ? 6 : t + 6);
    gl.uniform1f(U.Tilt, tilt); gl.uniform1f(U.Roll, roll); gl.uniform1f(U.Open, open);
    gl.uniform1f(U.Iris, iris); gl.uniform1f(U.Gain, gain);
    gl.uniform1f(U.Px, scale); gl.uniform1f(U.Scroll, still ? 0 : scrollY * .12);
    gl.uniform1f(U.Sky, atEnd ? 1 : 1 - .58 * Math.min(1, Math.max(0, scrollY / H)));   // quieter behind text
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // full frame rate while the hole is on screen or the page is moving; a calm 20 fps for the stars otherwise
  let raf = 0, last = 0, drawn = 0, at = -1, slow = 0, frames = 0, frozen = still;
  const tick = now => {
    raf = 0;
    if (document.hidden) return;
    const hole = scrollY < H || end.getBoundingClientRect().top < H;
    if (hole || scrollY !== at || now - drawn > 50) {
      sx += (px - sx) * .05; sy += (py - sy) * .05;
      render(now); drawn = now; at = scrollY;
    }
    // lower the resolution on machines that cannot keep up, and stop animating as a last resort
    if (hole && last && now - last < 400) { slow += now - last; frames++; }
    last = now;
    if (frames === 24) {
      const avg = slow / frames; slow = frames = 0;
      if (avg > 24 && scale > .45) { scale = Math.max(.45, scale * .72); size(); }
      else if (avg > 70 && now - t0 > 4000) frozen = true;
    }
    if (!frozen) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  addEventListener("resize", () => { size(); wake(); });
  addEventListener("scroll", () => { if (frozen) wake(); }, { passive: true });
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); frozen = true; fail(); });
  if (!still) addEventListener("pointermove", e => { px = e.clientX / W - .5; py = e.clientY / H - .5; }, { passive: true });
  size(); wake();
})();
