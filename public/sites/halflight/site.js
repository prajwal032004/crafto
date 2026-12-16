/* Halflight. A liquid sky in WebGL, real sun times, and movements that take their time. */
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const RAD = Math.PI / 180;

/** Colour folding through colour, like oil on water. `warm` runs from deep night (0) to full light (1). */
function liquid(canvas, signal, still) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) { canvas.remove(); return { set() {} }; }
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t,w;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.42;}return v;}
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/r.y;vec2 q=u*1.15+vec2(3.,7.);q+=.35*(u-m)*exp(-5.*dot(u-m,u-m));
vec2 a=vec2(b(q+t*.05),b(q+vec2(5.2,1.3)-t*.04));vec2 c=vec2(b(q+2.6*a+vec2(1.7,9.2)+t*.06),b(q+2.6*a+vec2(8.3,2.8)-t*.05));
float f=b(q+2.4*c);float e=b(q*1.3+3.2*a-t*.03);
vec3 g=vec3(.627,.878,.671),o=vec3(1.,.675,.18),x=vec3(.647,.176,.145),k=vec3(.03,.012,.02);
vec3 col=mix(x,o,smoothstep(.32,.62,f));col=mix(col,g,smoothstep(.4,.6,c.x-.1*u.x+.06*u.y));col=mix(k,col,smoothstep(.22,.66,e+.22*(w-.5)));
float s=pow(smoothstep(.1,.0,abs(fract(f*3.2+a.x)-.5)),3.);col+=s*.09*(g+o);col*=mix(.16,1.12,w);col=mix(col,col*vec3(.55,.72,1.35),(1.-w)*.7);
col*=1.-.35*dot(u,u);col+=(h(gl_FragCoord.xy+t)-.5)*.028;gl_FragColor=vec4(col,1.);}`));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { canvas.remove(); return { set() {} }; }
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(p, n);
  const [ur, ut, uw, um] = ["r", "t", "w", "m"].map(u);
  let frame, seen = true, warm = 0.86, goal = 0.86, mx = 0.4, my = 0, tx = 0.4, ty = 0;
  const draw = (now) => {
    warm += (goal - warm) * (still ? 1 : 0.04); mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    gl.uniform2f(ur, canvas.width, canvas.height); gl.uniform1f(ut, 12 + now / 1000); gl.uniform1f(uw, warm); gl.uniform2f(um, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => { if (signal.aborted || !seen) return; draw(now); frame = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => { const b = canvas.getBoundingClientRect(); const d = Math.min(1, 1100 / b.width); canvas.width = b.width * d; canvas.height = b.height * d; gl.viewport(0, 0, canvas.width, canvas.height); draw(0); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen && !still) frame = requestAnimationFrame(loop); });
  io.observe(canvas);
  canvas.parentElement.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); tx = (e.clientX - b.left - b.width / 2) / b.height; ty = -(e.clientY - b.top - b.height / 2) / b.height; }, { signal });
  signal.addEventListener("abort", () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(frame); });
  return { set(v) { goal = v; if (still) draw(0); } };
}

/** Sun height in degrees for a moment in UTC, from the usual low-precision formula. */
function height(ms, lat, lon) {
  const d = ms / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const H = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * RAD - ra;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(H)) / RAD;
}

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clock = () => { $("[data-clock]").textContent = `Fort Kochi, ${new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })}`; };
  clock(); const every = setInterval(clock, 20000); signal.addEventListener("abort", () => clearInterval(every));
  const head = $(".hl-nav"), menu = $("[data-menu]");
  const toggle = (yes) => { head.classList.toggle("open", yes); menu.setAttribute("aria-expanded", yes); menu.textContent = yes ? "Close" : "Menu"; };
  on(menu, "click", () => toggle(!head.classList.contains("open")));
  on(root, "keydown", (e) => { if (e.key === "Escape") toggle(false); });

  // The bar steps aside on the way down and comes back, on white, on the way up
  let last = scrollY;
  on(window, "scroll", () => { const y = scrollY; if (Math.abs(y - last) < 6) return; head.classList.toggle("away", y > last && y > 200 && !head.classList.contains("open")); head.classList.toggle("lit", y < last && y > 400); last = y; });

  const canvas = $("[data-liquid]");
  const sky = canvas && liquid(canvas, signal, still);

  if (page === "home") {
    const v = $("[data-film] video"), b = $("[data-play]");
    const tell = () => { b.textContent = v.paused ? "Play the film" : "Pause"; };
    on(b, "click", () => (v.paused ? v.play() : v.pause())); on(v, "play", tell); on(v, "pause", tell);
    if (!still) { const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 }); io.observe(v); signal.addEventListener("abort", () => io.disconnect()); }
    const box = $("[data-peekbox]");
    all("[data-peek]").forEach((a) => on(a, "pointerenter", () => { box.style.backgroundImage = `url(/sites/halflight/${a.dataset.peek}.webp)`; }));
  }

  if (page === "work") {
    const rows = $("[data-rows]");
    all("[data-filter]").forEach((b) => on(b, "click", () => {
      all("[data-filter]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      const k = b.dataset.filter; let n = 0;
      all(".hl-row").forEach((r) => { r.hidden = k !== "All" && r.dataset.kind !== k; n += !r.hidden; });
      rows.classList.toggle("plain", k !== "All");
      $("[data-count]").textContent = `${n} series`;
    }));
    all("[data-view]").forEach((b) => on(b, "click", () => { all("[data-view]").forEach((o) => o.setAttribute("aria-pressed", o === b)); rows.classList.toggle("lines", b.dataset.view === "list"); }));
  }

  if (page === "series") {
    const want = new URLSearchParams(location.search).get("s");
    const art = all("[data-ser]"), now = art.find((a) => a.dataset.ser === want) || art[0];
    art.forEach((a) => (a.hidden = a !== now));
    const box = $("[data-box]"), imgs = [...now.querySelectorAll(".wall img")], notes = [...now.querySelectorAll("figcaption")];
    let k = 0;
    const show = (n) => { k = (n + imgs.length) % imgs.length; const i = box.querySelector("img"); i.src = imgs[k].src; i.alt = imgs[k].alt; box.querySelector("p").textContent = notes[k].textContent; $("[data-num]").textContent = `${k + 1} / ${imgs.length}`; };
    now.querySelectorAll("[data-open]").forEach((b) => on(b, "click", () => { show(+b.dataset.open); box.showModal(); }));
    all("[data-step]").forEach((b) => on(b, "click", () => show(k + +b.dataset.step)));
    on($("[data-shut]"), "click", () => box.close());
    on(box, "keydown", (e) => { if (e.key === "ArrowRight") show(k + 1); if (e.key === "ArrowLeft") show(k - 1); });
  }

  if (page === "light") {
    const city = $("[data-city]"), date = $("[data-date]"), time = $("[data-time]");
    const t = new Date(), pad = (n) => String(n).padStart(2, "0");
    date.value = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
    const hm = (m) => (m == null ? "None" : `${pad(Math.floor(m / 60) % 24)}:${pad(Math.round(m % 60) % 60)}`);
    let day = [], base = 0;
    const move = () => {
      const m = +time.value, a = day[Math.round(m / 2)] ?? 0;
      $("[data-now]").textContent = hm(m); time.setAttribute("aria-valuetext", `${hm(m)}, sun ${Math.round(a)} degrees`);
      const c = $("[data-sun]"); c.setAttribute("cx", (m / 1440) * 1000); c.setAttribute("cy", 170 - a * 1.75);
      sky.set(Math.max(0.05, Math.min(1, 0.66 + a / 16)));
    };
    const work = (jump) => {
      const o = city.selectedOptions[0].dataset; if (!date.value) return;
      base = Date.parse(`${date.value}T00:00:00Z`) - o.z * 36e5; day = [];
      for (let i = 0; i <= 720; i++) day.push(height(base + i * 12e4, +o.lat, +o.lon));
      const cross = (h, up) => { for (let i = 1; i <= 720; i++) if (up ? day[i - 1] < h && day[i] >= h : day[i - 1] >= h && day[i] < h) return (i - 1 + (h - day[i - 1]) / (day[i] - day[i - 1])) * 2; return null; };
      const rise = cross(-0.833, true), set = cross(-0.833, false), dawn = cross(-6, true), dusk = cross(-6, false);
      const put = (k, v) => { $(`[data-t="${k}"]`).textContent = v; };
      put("rise", hm(rise)); put("set", hm(set)); put("dawn", dawn == null ? "All night" : `${hm(dawn)} to ${hm(rise)}`); put("dusk", dusk == null ? "All night" : `${hm(set)} to ${hm(dusk)}`);
      $("[data-window]").textContent = set == null ? "Not today" : dusk == null ? `From ${hm(set)}` : `${hm(set)} to ${hm(dusk)}`;
      const len = dusk != null && set != null ? Math.round(dusk - set) : 0;
      $("[data-say]").textContent = set == null ? "The sun does not cross the horizon here on this date." : !len ? "It never gets properly dark here on this date. Bring a chair." : `${len} minutes. ${len < 24 ? "Near the equator the sun drops straight down, so be ready." : len < 34 ? "A normal evening. Enough for two pictures if nothing goes wrong." : "The sun leaves at a slant this far from the equator, and takes its time."}`;
      $("[data-path]").setAttribute("d", day.filter((_, i) => i % 6 === 0).map((a, i) => `${i ? "L" : "M"}${(i * 1000) / 120} ${(170 - a * 1.75).toFixed(1)}`).join(""));
      $("[data-bands]").innerHTML = [[dawn, rise], [set, dusk]].filter(([a, b]) => a != null && b != null && b > a).map(([a, b]) => `<rect x="${a / 1.44}" y="0" width="${(b - a) / 1.44}" height="320"/>`).join("");
      if (jump && set != null) time.value = Math.round(set + (len || 20) * 0.35);
      move();
    };
    on(city, "change", () => work(true)); on(date, "change", () => work(true)); on(time, "input", move); work(true);
  }

  if (page === "prints") {
    const f = $("[data-print]"), fr = $("[data-frame]"), colours = { none: "transparent", black: "#111", white: "#fff", oak: "#b48a5a" };
    const draw = () => {
      const p = f.querySelector("[name=pic]:checked"), s = f.querySelector("[name=size]:checked"), e = f.querySelector("[name=frame]:checked");
      const img = fr.querySelector("img"), tall = p.dataset.shape === "tall", short = Math.round(+s.value * (tall ? 0.75 : 0.667));
      img.src = `/sites/halflight/${p.value}.webp`; img.alt = p.dataset.name; fr.classList.toggle("tall", tall);
      fr.style.width = `${(tall ? short : +s.value) * 0.56}%`; fr.style.borderWidth = e.value === "none" ? "0" : ".45rem"; fr.style.borderColor = colours[e.value]; fr.style.padding = e.value === "none" ? "0" : "3%";
      $("[data-scale]").textContent = `${tall ? short : s.value} by ${tall ? s.value : short} cm, above a two-metre bench`;
      $("[data-sum]").textContent = inr(+s.dataset.price + +e.dataset.price);
    };
    on(f, "change", draw); draw();
    on(f, "submit", (e) => { e.preventDefault(); f.querySelector("[role=status]").textContent = "Thank you. This is a concept website, so nothing was sent or charged."; });
  }

  if (page === "commission") {
    const f = $("[data-comm]"), words = ["", "One evening", "Two evenings", "Three evenings", "Four evenings", "Five evenings", "Six evenings", "Seven evenings", "Eight evenings"];
    const draw = () => {
      const w = f.querySelector("[name=what]:checked"), d = +f.days.value, also = [...f.querySelectorAll("[name=also]:checked")];
      $("[data-ev]").textContent = d;
      const sum = w.dataset.price * d * (d > 4 ? 0.9 : 1) + also.reduce((n, a) => n + +a.dataset.price, 0);
      $("[data-est]").textContent = inr(Math.round(sum / 500) * 500);
      $("[data-line]").textContent = `${words[d]}, ${w.value.toLowerCase()}${also.length ? `, plus ${also.map((a) => a.value.toLowerCase()).join(" and ")}` : ""}. ${d * 5} finished pictures, yours to use for five years.`;
    };
    on(f, "input", draw); draw();
    on(f, "submit", (e) => { e.preventDefault(); f.querySelector("[role=status]").textContent = "Thank you. This is a concept website, so nothing was sent."; });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText, signal }) {
  const all = gsap.utils.selector(root);
  const ease = "expo.out";
  all("[data-line]").forEach((l, i) => gsap.fromTo(l, { opacity: 0, xPercent: i ? 22 : -22 }, { opacity: 1, xPercent: 0, duration: 2.4, ease, delay: 0.15 + i * 0.12 }));
  all(".hl-hero h1 span").forEach((l, i) => gsap.to(l, { x: () => innerWidth * (i ? 0.16 : -0.16), ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hl-hero", start: "top top", end: "bottom top", scrub: true } }));
  all("[data-in]").forEach((h) => {
    const s = SplitText.create(h, { type: "lines", mask: "lines", linesClass: "ln" });
    gsap.set(h, { opacity: 1 });
    gsap.from(s.lines, { yPercent: 105, duration: 1.6, stagger: 0.12, ease, scrollTrigger: { trigger: h, start: "top 92%" }, onComplete: () => s.revert() });
  });
  all("[data-read]").forEach((h) => { const s = SplitText.create(h, { type: "words" }); gsap.from(s.words, { opacity: 0.12, stagger: 0.1, ease: "none", scrollTrigger: { trigger: h, start: "top 82%", end: "top 28%", scrub: 0.8 } }); });
  all("[data-pull]").forEach((f) => {
    gsap.fromTo(f, { clipPath: "inset(18% 0% 18% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease, scrollTrigger: { trigger: f, start: "top 88%" } });
  });
  all(".steps li, .index li").forEach((l) => gsap.from(l, { opacity: 0, y: 40, duration: 1.25, ease, clearProps: "opacity,transform", scrollTrigger: { trigger: l, start: "top 94%" } }));
  all(".wall figure").forEach((f) => gsap.from(f, { opacity: 0, y: 80, duration: 1.4, ease, clearProps: "opacity,transform", scrollTrigger: { trigger: f, start: "top 92%" } }));
  if (page === "home") {
    const box = all("[data-peekbox]")[0], x = gsap.quickTo(box, "x", { duration: 0.9, ease: "power3" }), y = gsap.quickTo(box, "y", { duration: 0.9, ease: "power3" });
    all("[data-index]")[0].addEventListener("pointermove", (e) => { x(Math.min(innerWidth - 330, e.clientX + 40)); y(Math.max(60, Math.min(innerHeight - 400, e.clientY - 190))); }, { signal });
    gsap.fromTo(".reel video", { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".reel", start: "top bottom", end: "top 10%", scrub: 1 } });
  }
  ScrollTrigger.refresh();
}
