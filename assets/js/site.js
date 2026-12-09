"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const root = document.documentElement;
const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const theme = () => root.getAttribute("data-theme") === "light" ? "light" : "dark";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- the feedstock library (stills in media/img/, loops in media/vid/; a card without a picture falls back to a labeled tile) */
const PIC = {"img": {"piperack": "/assets/images/inline-15977b357ba13966.webp", "flare": "/assets/images/inline-d7889a2b2fdbcd3d.webp", "wellpad": "/assets/images/inline-65631ceea1f56eea.webp", "pyrolysis_plant": "/assets/images/inline-b0f09cbebe2223e7.webp", "pyoil": "/assets/images/inline-eccf60bb5f351069.webp", "used_oil": "/assets/images/inline-1b5f9b0866cd8a81.webp", "solvents": "/assets/images/inline-1abaf964168b757b.webp", "plastics": "/assets/images/inline-b14d552516db3240.webp", "tires": "/assets/images/inline-345b310fd2f6ac2e.webp", "foam": "/assets/images/inline-636021695ae31f7a.webp", "clarifier": "/assets/images/inline-973dc54db5688e99.webp", "leachate": "/assets/images/inline-72de6c39b0d4732b.webp", "hydrogen": "/assets/images/inline-b22be5c2e399b95f.webp"}, "vid": {"piperack": "/assets/media/inline-9580b9f58c9d5bf7.mp4", "flare": "/assets/media/inline-df882638bd9518ba.mp4", "wellpad": "/assets/media/inline-9a029fb99eb832fd.mp4", "pyrolysis_plant": "/assets/media/inline-7d9684aca35a0947.mp4", "foam": "/assets/media/inline-56f6f79f71ee6670.mp4"}};
const src = (kind, name) => (PIC[kind] && PIC[kind][name]) || ('media/' + (kind === 'vid' ? 'vid/' : 'img/') + name + (kind === 'vid' ? '.mp4' : '.jpg'));
const FEEDS = [
  { img: "piperack", v: "piperack", h: "Refinery and petrochemical off-gas", p: "Process off-gas, relief and purge gas, and tank-farm vapors that a plant currently scrubs, flares or sends to the fuel-gas header. Quarium 7 converts them to a hydrogen-rich syngas inside the fence line, where a refinery has an immediate use for both the hydrogen and the fuel value.", li: ["Flare, vent and relief-header gas", "Process off-gas and tank-farm vapors", "Hydrogen to the hydrotreaters; syngas to the fuel-gas header"] },
  { img: "flare", v: "flare", h: "Flare gas", p: "Flare gas is the purge, relief and off-spec gas a plant routes to the flare header when it has no outlet for it: typically methane and light hydrocarbons (ethane through butane) with some hydrogen, inert gas and, in sour service, hydrogen sulfide. Quarium 7 takes a slipstream from the header and converts it to syngas on site, so the fuel value and the hydrogen are recovered instead of combusted at the tip, and routine flaring comes off the emissions inventory.", li: ["Routine and purge flaring", "Off-spec and upset gas", "Sour and contaminated streams, with upstream treating"] },
  { img: "wellpad", v: "wellpad", h: "Associated gas at the well pad", p: "Associated gas is the gas that comes up with the oil. Where there is no gathering line it is flared at the pad. Quarium 7 converts it on the pad to syngas for power generation, with hydrogen as a product where there is an offtake, so stranded gas becomes site power instead of a flaring volume on the permit.", li: ["Associated and casinghead gas", "Remote and marginal wells with no gathering system", "Pad power from the pad's own gas"] },
  { img: "pyrolysis_plant", v: "pyrolysis_plant", h: "Pyrolysis and gasification off-gas", p: "The off-gas from plastics, tire and biomass pyrolysis, the fraction that does not condense into oil, is tar-laden, variable in composition and carries the halogens that came in with the feed: hydrogen chloride from PVC, hydrogen bromide from flame retardants. That is what makes thermal recycling hard to permit and its off-gas hard to sell. Quarium 7 converts it to clean syngas and captures the halogens downstream as acid gases and salts.", li: ["Plastics, tire and biomass pyrolysis", "Thermal desorption and e-waste processing", "Halogen-bearing gas: fluorine, chlorine and bromine"] },
  { img: "pyoil", v: "", h: "Pyrolysis oil", p: "Pyrolysis oil from plastics and tires is unstable, aromatic and, from tires, high in sulfur; much of it is off-spec against any fuel standard and ends up blended down or burned. Quarium 7 converts it to syngas instead, which is a product with an offtake.", li: ["Plastic pyrolysis oil", "Tire-derived oil", "Tars and heavy fractions"] },
  { img: "used_oil", v: "", h: "Used oils, slop oil and tank bottoms", p: "Used motor and industrial oils, slop oil, oily sludges and tank bottoms are the liquids a site accumulates and pays a hauler to remove. Quarium 7 converts them to syngas where they are collected, so the truck and the disposal fee go away and the fuel value stays on site.", li: ["Used motor, hydraulic and gear oils", "Slop oil and oily sludges", "Tank bottoms and interface emulsions"] },
  { img: "solvents", v: "", h: "Spent solvents and mixed organics", p: "Spent solvent blends, still bottoms and off-spec product are expensive to ship, store or send to a commercial incinerator, and are often regulated as hazardous waste. They are converted on site to a product gas, which turns a disposal stream into a fuel-value stream.", li: ["Spent and mixed solvents", "Still bottoms and distillation residues", "Off-spec and contaminated product"] },
  { img: "plastics", v: "", h: "Waste plastics and tires, through a pyrolysis front end", p: "Mixed plastics, scrap tire rubber and the organic fraction of e-waste are turned to vapor by a pyrolysis front end and converted to syngas in Quarium 7, which takes the off-gas and the off-spec oil that a stand-alone pyrolysis unit struggles to sell.", li: ["Mixed and contaminated plastics", "End-of-life tires", "The organic fraction of e-waste"] },
  { img: "foam", v: "foam", h: "AFFF and PFAS concentrates", p: "Legacy aqueous film-forming foam concentrate, and the concentrates that PFAS treatment systems produce, are the streams that currently go to long-term storage, deep-well injection or long-haul incineration. In Quarium 7 they are destroyed, and the fluorine is captured as a fluoride salt.", li: ["AFFF concentrate and rinsate", "RO reject and ion-exchange regenerant", "Foam-fractionation concentrate"] },
  { img: "clarifier", v: "", h: "PFAS-impacted industrial wastewater", p: "Process water that cannot be discharged because of the PFAS it carries, from manufacturing, airports, fire-training areas and remediation sites. It is treated on site: the PFAS is destroyed, and the fluorine balance is closed by measurement.", li: ["Industrial and manufacturing wastewater", "Airport and fire-training-area water", "Remediation pump-and-treat water"] },
  { img: "leachate", v: "", h: "Landfill leachate", p: "Landfill leachate carries PFAS and a broad slate of organics, and the municipal treatment plants that used to accept it increasingly will not. Leachate and leachate concentrate are treated where they are collected, with the PFAS destroyed rather than passed on to the next treatment works.", li: ["Raw leachate", "Leachate RO concentrate", "Closed-site legacy ponds"] },
  { img: "solvents", v: "", h: "Halogenated and hazardous organics", p: "Chlorinated, brominated and fluorinated organics, refrigerants and similar inventories that must be destroyed and documented rather than moved are broken down in the same reaction zone, with the halogens captured downstream as acid gases and salts.", li: ["Halogenated solvents and refrigerants", "Hazardous organic inventories", "On site, inside the perimeter"] }
];
const SOLS = [
  { n: "Refineries and petrochemical sites", h: "Your flare is a feed", img: "piperack", p: "Off-gas, vent gas and vapors that are flared, scrubbed or paid away today are converted to a hydrogen-rich syngas inside your fence line: hydrogen for the hydrotreaters, syngas to the fuel-gas header, and routine flaring off the emissions inventory.", li: ["Flare, vent and relief-header gas", "Process off-gas and tank-farm vapors", "Hydrogen to the hydrotreaters; syngas to the fuel-gas header"], chain: ["waste gas", "Quarium 7", "hydrogen-rich syngas"] },
  { n: "Waste haulers and processors", h: "Stop hauling the hard streams", img: "used_oil", p: "Used oil, slop oil, spent solvents and mixed organics are the loads that cost the most to move, store and dispose of. A unit at the transfer station or processing yard converts them to product gas instead, so the yard sells a processing service on the way in and fuel value on the way out.", li: ["Used oil, slop oil and tank bottoms", "Spent solvents and still bottoms", "A processing fee on the way in, product gas on the way out"], chain: ["liquid waste", "Quarium 7", "syngas · heat and power"] },
  { n: "Pyrolysis and recycling operators", h: "Finish what the pyrolysis unit starts", img: "tires", p: "The off-gas and the off-spec oil are the two streams that make a plastics or tire pyrolysis plant hard to permit and hard to make money on. Quarium 7 is built to take both, which closes the loop on the plant's own by-products.", li: ["Pyrolysis and gasification off-gas", "Off-spec pyrolysis oil", "The organic fraction of e-waste"], chain: ["pyrolysis off-gas · oil", "Quarium 7", "clean syngas"] },
  { n: "Owners of PFAS water", h: "Destroy it where it is", img: "foam", p: "For utilities, airports, manufacturers and remediation sites with PFAS-impacted water, leachate or foam concentrate, Quarium 7 is built to break the molecule down on site rather than concentrate it and ship it on, with a fluorine balance a regulator can follow.", li: ["AFFF concentrate and rinsate", "Industrial wastewater and landfill leachate", "Treatment concentrates: RO reject, ion-exchange regenerant, foam fractionate"], chain: ["PFAS water", "Quarium 7", "HF neutralized to fluoride salt"] },
  { n: "Oil and gas producers", h: "Turn the pad flare into power", img: "wellpad", p: "Associated gas with no gathering line is converted on the pad to syngas for power generation and, where there is an offtake, to hydrogen, so that routine flaring can go to zero and the pad runs on its own gas.", li: ["Associated and casinghead gas", "Remote and marginal wells with no gathering system", "Pad power from the pad's own gas"], chain: ["associated gas", "Quarium 7", "power · hydrogen-rich syngas"] },
  { n: "Government and defense", h: "Secure destruction, documented", img: "leachate", p: "Inventories that must be destroyed, verified and recorded rather than moved, AFFF stockpiles above all, are treated by a compact unit placed inside the secured perimeter, with chain of custody intact and the fluorine balance closed on every run.", li: ["AFFF stockpiles", "Halogenated and hazardous organics", "On site, inside the perimeter"], chain: ["hazardous inventory", "Quarium 7", "verified destruction"] }
];

/* ---------- theme */
function setTheme(t, store) {
  root.setAttribute("data-theme", t);
  if (store) { try { localStorage.setItem("q7-theme", t); } catch (e) {} }
  $$("[data-set-theme]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.setTheme === t)));
}
$$("[data-set-theme]").forEach(b => b.addEventListener("click", () => setTheme(b.dataset.setTheme, true)));

/* ---------- navigation */
(() => {
  const menu = $("#menu"), nav = $("#nav");
  menu.addEventListener("click", () => { const o = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(o)); });
  nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); } });
  const links = $$("a", nav), map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting && map.has(e.target.id) && $("#investors").hidden) { links.forEach(a => a.removeAttribute("aria-current")); map.get(e.target.id).setAttribute("aria-current", "true"); } });
  }, { rootMargin: "-40% 0px -55% 0px" });
  map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

/* ---------- the feedstock library and the solutions tabs */
(() => {
  const box = $("#feeds");
  box.innerHTML = FEEDS.map(f => '<article class="feed">' +
    '<div class="ph' + (f.img ? '' : ' nopic') + '" data-label="' + esc(f.h) + '">' +
    (f.img ? '<img src="' + src('img', f.img) + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'nopic\'); this.remove()">' : '') +
    (f.v ? '<video src="' + src('vid', f.v) + '" muted loop playsinline preload="none" aria-hidden="true" onerror="this.remove()"></video>' : '') +
    '</div>' +
    '<div class="tx"><h3>' + esc(f.h) + '</h3><p>' + esc(f.p) + '</p><ul>' + f.li.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div></article>').join('');
  // the ambient loops run only while on screen, and not for people who asked for less motion
  if ("IntersectionObserver" in window && !REDUCE) {
    const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { rootMargin: "120px" });
    $$("video", box).forEach(v => io.observe(v));
  } else $$("video", box).forEach(v => v.remove());
})();
(() => {
  const nav = $("#sol-nav"), box = $("#sol");
  nav.innerHTML = SOLS.map((f, i) => '<button type="button" role="tab" aria-selected="' + (i === 0) + '">' + esc(f.n) + '</button>').join("");
  const btns = $$("button", nav);
  function show(i) {
    btns.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
    const f = SOLS[i];
    box.innerHTML = '<div><h3>' + esc(f.h) + '</h3><p class="body">' + esc(f.p) + '</p><ul>' + f.li.map(x => '<li>' + esc(x) + '</li>').join("") +
      '</ul><div class="chain"><span>' + f.chain.map(esc).join('</span><i></i><span>') + '</span></div></div>' +
      '<div class="ph" data-label="' + esc(f.n) + '"><img src="' + src('img', f.img) + '" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(\'nopic\'); this.remove()"><span class="cap2">' + esc(f.n) + '</span></div>';
  }
  btns.forEach((b, i) => b.addEventListener("click", () => show(i)));
  nav.addEventListener("keydown", e => { const i = btns.indexOf(document.activeElement); if (i < 0) return; if (e.key === "ArrowRight") { const k = (i + 1) % btns.length; btns[k].focus(); show(k); } if (e.key === "ArrowLeft") { const k = (i + btns.length - 1) % btns.length; btns[k].focus(); show(k); } });
  show(0);
})();

/* ---------- reveal on scroll */
(() => {
  const els = $$(".sec > .wrap > *, .beats li, .vec li, .plain li, .ledger li, .horizon > div, .terms > div, .feed, .partner, .path li, .faq details, .versus .vr");
  els.forEach(el => el.classList.add("rv"));
  if (REDUCE || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach(el => io.observe(el));
})();

/* ---------- the films */
(() => {
  const modal = $("#modal"), film = $("#film");
  const open = () => { if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", ""); film.currentTime = 0; film.play().catch(() => {}); };
  const close = () => { film.pause(); if (modal.open) modal.close(); };
  $$("[data-play]").forEach(b => b.addEventListener("click", open));
  $("[data-close]").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  modal.addEventListener("close", () => film.pause());
  // the test loop downloads and plays only once it is on screen
  const loop = $("#loop");
  if (loop && !REDUCE && "IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loop.play().catch(() => {}); else loop.pause(); }), { rootMargin: "200px" }).observe(loop);
  }
  const yt = $("#yt");
  if (yt) $("button", yt).addEventListener("click", () => {
    if (location.protocol === "file:") { window.open("https://www.youtube.com/watch?v=" + yt.dataset.id, "_blank", "noopener"); return; }
    const f = document.createElement("iframe"); f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = "https://www.youtube-nocookie.com/embed/" + yt.dataset.id + "?autoplay=1&rel=0&modestbranding=1";
    f.title = "Renewable Hydrogen & PFAS: Meet Quarium 7"; f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"; f.allowFullscreen = true;
    yt.innerHTML = ""; yt.appendChild(f);
  });
})();


/* ---------- Fig. 1: the reaction field.
   An illustration: chain molecules drift in on a slow stream, the Quarium 7 core (where the emblem sits) takes them apart,
   bright product fragments stream out. Drag to stir; click to pulse. No process physics is modelled here. */
const Field = (() => {
  const cv = $("#field"), host = $("#top"), emblem = $("#core");
  const ctx = cv.getContext("2d", { alpha: true });
  let W = 0, H = 0, DPR = 1, raf = 0, last = 0, t = 0;
  const chains = [], frags = [], pulses = [];
  const bcv = $("#beam"), bctx = bcv.getContext("2d");
  const E = { x: 0, y: 0, w: 0, h: 0 }, beam = { packets: [], ripples: [], motes: [], tP: 1.2, tR: 0.8 }; let TARGET = 72;
  const core = { x: 0, y: 0, r: 80 };
  const pointer = { x: -1e4, y: -1e4, down: false, vx: 0, vy: 0 };
  let sprites = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function makeSprites() {
    const mk = (col, size) => { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); const r = size / 2;
      const gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, col + "1)"); gr.addColorStop(.35, col + ".55)"); gr.addColorStop(1, col + "0)"); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; };
    sprites = { ion: mk("rgba(53,214,255,", 32), hot: mk("rgba(255,122,24,", 32), white: mk("rgba(240,248,255,", 24), coreGlow: mk("rgba(53,214,255,", 512) };
  }
  function resize() {
    const r = host.getBoundingClientRect(); DPR = Math.min(1.5, window.devicePixelRatio || 1);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const e = emblem.getBoundingClientRect(); core.x = e.left - r.left + e.width * 0.5; core.y = e.top - r.top + e.height * 0.52; core.r = Math.max(60, Math.min(e.width, e.height) * 0.34);
    E.x = e.left - r.left; E.y = e.top - r.top; E.w = e.width; E.h = e.height;
    bcv.width = cv.width; bcv.height = cv.height; bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    TARGET = Math.min(150, Math.max(36, Math.round(W * H / 15000)));
  }
  function spawn(fromAnywhere) {
    const n = 5 + (Math.random() * 7 | 0), pf = Math.random() < 0.3;
    const x0 = fromAnywhere ? rnd(-20, W * 0.62) : rnd(-140, -20), y0 = Math.random() < 0.6 ? core.y + rnd(-H * 0.32, H * 0.32) : rnd(H * 0.06, H * 0.94);
    const ang = rnd(-0.5, 0.5), beads = [];
    for (let i = 0; i < n; i++) { const x = x0 + Math.cos(ang) * i * 7.5, y = y0 + Math.sin(ang) * i * 7.5 + (i % 2 ? 2.2 : -2.2); beads.push({ x, y, px: x - 0.4, py: y, alive: true }); }
    chains.push({ b: beads, pf, heat: 0, age: 0 });
  }
  function flowAt(x, y, out) {   // the stream: left to right, bending toward the core, swirling past it
    const dx = x - core.x, dy = y - core.y, d = Math.hypot(dx, dy) + 1e-3;
    let vx = 26 + 10 * Math.sin(y * 0.012 + t * 0.6), vy = 7 * Math.sin(x * 0.01 - t * 0.5) * Math.cos(y * 0.007 + t * 0.3);
    const pull = Math.max(0, 1 - d / (core.r * 4.2));
    vx += (-dx / d) * pull * 46 * (x < core.x ? 1 : -0.4); vy += (-dy / d) * pull * 46;
    if (d < core.r * 1.15) { vx += (dx / d) * 40 + 30; vy += (dy / d) * 40; }
    out[0] = vx; out[1] = vy;
  }
  const tmp = [0, 0];
  function step(dt) {
    t += dt;
    while (chains.length < 72) spawn(false);
    for (let c = chains.length - 1; c >= 0; c--) {
      const ch = chains[c]; ch.age += dt;
      let near = 0;
      for (const p of ch.b) {
        flowAt(p.x, p.y, tmp);
        const vx = (p.x - p.px) / dt, vy = (p.y - p.py) / dt;
        let ax = (tmp[0] - vx) * 2.4, ay = (tmp[1] - vy) * 2.4;
        if (pointer.down) { const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy; if (d2 < 120 * 120) { const w = 1 - Math.sqrt(d2) / 120; ax += pointer.vx * 9 * w; ay += pointer.vy * 9 * w; } }
        const nx = p.x + (p.x - p.px) * 0.96 + ax * dt * dt, ny = p.y + (p.y - p.py) * 0.96 + ay * dt * dt;
        p.px = p.x; p.py = p.y; p.x = nx; p.y = ny;
        const d = Math.hypot(p.x - core.x, p.y - core.y); if (d < core.r * 1.45) near++;
      }
      for (let it = 0; it < 2; it++) for (let i = 1; i < ch.b.length; i++) {
        const a = ch.b[i - 1], b = ch.b[i]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3, k = (d - 7.5) / d * 0.5;
        a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k;
      }
      ch.heat += ((near > 0 ? 1 : 0) - ch.heat) * Math.min(1, dt * 3);
      // inside the core the chain comes apart, one bond at a time
      if (ch.heat > 0.6 && Math.random() < dt * (3.5 + ch.heat * 4)) {
        const i = Math.random() * ch.b.length | 0, p = ch.b[i]; ch.b.splice(i, 1);
        const ang = Math.atan2(p.y - core.y, p.x - core.x) + rnd(-0.9, 0.9), sp = rnd(60, 170);
        frags.push({ x: p.x, y: p.y, vx: Math.cos(ang) * sp + 70, vy: Math.sin(ang) * sp, life: 1, kind: ch.pf ? (Math.random() < 0.5 ? "white" : "ion") : (Math.random() < 0.35 ? "hot" : "ion") });
        if (ch.b.length < 2) chains.splice(c, 1);
        continue;
      }
      if (ch.b[0].x > W + 60 || ch.age > 60) chains.splice(c, 1);
    }
    for (let i = frags.length - 1; i >= 0; i--) {
      const f = frags[i]; flowAt(f.x, f.y, tmp);
      f.vx += (tmp[0] + 60 - f.vx) * dt * 1.4 + Math.sin(t * 7 + f.y * 0.05) * 30 * dt; f.vy += (tmp[1] - f.vy) * dt * 1.4 + Math.cos(t * 5 + f.x * 0.04) * 30 * dt;
      f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt * 0.26;
      if (f.life <= 0 || f.x > W + 40) frags.splice(i, 1);
    }
    for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.r += 520 * dt; p.a -= dt * 1.4; if (p.a <= 0) pulses.splice(i, 1); }
    // the beam inside the Q, alive: slow packets of light climbing the column, a ring easing out across the disc, a few motes
    beam.tP += dt; beam.tR += dt;
    if (beam.tP > 1.9) { beam.tP = 0; beam.packets.push({ p: 0, a: rnd(0.09, 0.15), s: rnd(0.05, 0.075) }); }
    for (let i = beam.packets.length - 1; i >= 0; i--) { const k = beam.packets[i]; k.p += dt * 0.14; if (k.p > 1) beam.packets.splice(i, 1); }
    if (beam.tR > 3.1) { beam.tR = 0; beam.ripples.push({ r: 0.045, a: 0.13 }); }
    for (let i = beam.ripples.length - 1; i >= 0; i--) { const q = beam.ripples[i]; q.r += dt * 0.05; q.a -= dt * 0.045; if (q.a <= 0) beam.ripples.splice(i, 1); }
    while (beam.motes.length < 8) beam.motes.push({ p: Math.random(), x: rnd(-0.012, 0.012), v: rnd(0.045, 0.09), ph: rnd(0, 6.28) });
    for (const m of beam.motes) { m.p += dt * m.v; if (m.p > 1) { m.p = 0; m.x = rnd(-0.012, 0.012); } }
  }
  function render() {
    const light = theme() === "light";
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    // the core's halo
    const g = sprites.coreGlow, gs = core.r * 5.2 * (1 + 0.04 * Math.sin(t * 1.7));
    ctx.globalAlpha = light ? 0.35 : 0.55; ctx.drawImage(g, core.x - gs / 2, core.y - gs / 2, gs, gs);
    // the beam, drawn over the emblem so the column in the Q breathes: all of it quiet, slow and low-alpha
    bctx.clearRect(0, 0, W, H);
    if (E.w > 0) {
      const ax = E.x + E.w * 0.305, top = E.y + E.h * 0.03, base = E.y + E.h * 0.60, len = base - top;
      bctx.globalCompositeOperation = light ? "source-over" : "lighter";
      const breathe = 0.5 + 0.5 * (0.55 * Math.sin(t * 1.37) + 0.3 * Math.sin(t * 0.83 + 1.2) + 0.15 * Math.sin(t * 2.1 + 2.5));
      const bw = E.w * 0.085, g = bctx.createLinearGradient(ax - bw / 2, 0, ax + bw / 2, 0), ca = (light ? 0.04 : 0.05) + 0.06 * breathe;
      g.addColorStop(0, "rgba(90,200,255,0)"); g.addColorStop(0.5, "rgba(190,240,255," + ca.toFixed(3) + ")"); g.addColorStop(1, "rgba(90,200,255,0)");
      bctx.globalAlpha = 1; bctx.fillStyle = g; bctx.fillRect(ax - bw / 2, top, bw, len);
      for (const k of beam.packets) { const y = base - k.p * len, s = E.w * k.s * (1 + 0.5 * k.p), a = k.a * Math.sin(Math.PI * Math.min(1, k.p * 1.1)); bctx.globalAlpha = Math.max(0, a); bctx.drawImage(sprites.white, ax - s / 2, y - s / 2, s, s); }
      const ds = E.w * 0.2; bctx.globalAlpha = (light ? 0.05 : 0.06) + 0.05 * breathe; bctx.drawImage(sprites.ion, ax - ds / 2, base - ds / 2, ds, ds);
      bctx.lineWidth = 1; bctx.strokeStyle = light ? "rgba(0,140,210,1)" : "rgba(140,225,255,1)";
      for (const q of beam.ripples) { bctx.globalAlpha = q.a; bctx.beginPath(); bctx.ellipse(ax, base + E.h * 0.012, E.w * q.r, E.w * q.r * 0.3, 0, 0, 6.283); bctx.stroke(); }
      bctx.fillStyle = light ? "#2a8cff" : "#eaf8ff";
      for (const m of beam.motes) { const y = base - m.p * len, x = ax + m.x * E.w + Math.sin(t * 1.3 + m.ph) * E.w * 0.004, a = 0.45 * Math.sin(Math.PI * m.p) * (0.6 + 0.4 * Math.sin(t * 5 + m.ph)); bctx.globalAlpha = Math.max(0, a); bctx.beginPath(); bctx.arc(x, y, 1 + 0.5 * Math.abs(Math.sin(m.ph)), 0, 6.283); bctx.fill(); }
      bctx.globalAlpha = 1; bctx.globalCompositeOperation = "source-over";
    }
    // chains
    ctx.globalAlpha = 1; ctx.lineWidth = 1.1;
    for (const ch of chains) {
      const b = ch.b; const h = ch.heat;
      ctx.strokeStyle = light ? "rgba(40,60,80," + (0.55 + h * 0.4) + ")" : "rgba(170,200,230," + (0.42 + h * 0.55) + ")";
      ctx.beginPath(); ctx.moveTo(b[0].x, b[0].y); for (let i = 1; i < b.length; i++) ctx.lineTo(b[i].x, b[i].y); ctx.stroke();
      for (const p of b) {
        if (h > 0.05) { const s = 10 + h * 14; ctx.globalAlpha = h * 0.9; ctx.drawImage(ch.pf ? sprites.white : sprites.hot, p.x - s / 2, p.y - s / 2, s, s); ctx.globalAlpha = 1; }
        ctx.fillStyle = light ? (ch.pf ? "#0b5bd3" : "#2b3440") : (ch.pf ? "#cfeeff" : "#9fb3c8");
        ctx.beginPath(); ctx.arc(p.x, p.y, ch.pf ? 2.7 : 2.3, 0, 6.283); ctx.fill();
      }
    }
    // fragments
    for (const f of frags) { const s = 10 + f.life * 22; ctx.globalAlpha = Math.min(1, f.life * 1.6); ctx.drawImage(sprites[f.kind], f.x - s / 2, f.y - s / 2, s, s); }
    // pulses
    ctx.globalAlpha = 1;
    for (const p of pulses) { ctx.strokeStyle = (light ? "rgba(0,119,168," : "rgba(53,214,255,") + p.a.toFixed(3) + ")"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke(); }
    ctx.globalCompositeOperation = "source-over";
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000) || 0.016; last = now;
    step(dt); render(); raf = requestAnimationFrame(tick);
  }
  function pulse(x, y) {
    pulses.push({ x, y, r: 10, a: 0.9 });
    for (let c = chains.length - 1; c >= 0; c--) { const ch = chains[c]; const p = ch.b[ch.b.length >> 1]; if (Math.hypot(p.x - x, p.y - y) < 150) { for (const q of ch.b) { const ang = Math.atan2(q.y - y, q.x - x), sp = rnd(80, 200); frags.push({ x: q.x, y: q.y, vx: Math.cos(ang) * sp + 60, vy: Math.sin(ang) * sp, life: 1, kind: ch.pf ? "white" : "ion" }); } chains.splice(c, 1); } }
  }
  function boot() {
    makeSprites(); resize();
    for (let i = 0; i < 40; i++) spawn(true);
    host.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; pointer.vx = (x - pointer.x); pointer.vy = (y - pointer.y); if (Math.abs(pointer.vx) > 200) pointer.vx = 0; if (Math.abs(pointer.vy) > 200) pointer.vy = 0; pointer.x = x; pointer.y = y; pointer.down = !!(e.buttons & 1); });
    host.addEventListener("pointerdown", e => { if (e.target.closest("a, button")) return; const r = host.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.down = true; pulse(pointer.x, pointer.y); });
    window.addEventListener("pointerup", () => { pointer.down = false; });
    window.addEventListener("resize", resize);
    if (REDUCE) { for (let i = 0; i < 90; i++) step(1 / 30); render(); return; }
    document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(tick); } });
    raf = requestAnimationFrame(tick);
  }
  return { boot, resize };
})();


/* ---------- the Investors view */
(() => {
  const site = $("#main"), inv = $("#investors"), link = $('.nav a[href="#investors"]');
  function route(first) {
    const h = location.hash || "", on = h === "#investors" || h.indexOf("#inv-") === 0, was = !inv.hidden;
    site.hidden = on; inv.hidden = !on;
    if (on) { $$(".nav a").forEach(a => a.removeAttribute("aria-current")); link.setAttribute("aria-current", "true"); } else link.removeAttribute("aria-current");
    document.title = on ? "Investors | Quarium 7" : "Quarium 7 | Next generation reactivity. Superior results.";
    if (on !== was) window.dispatchEvent(new Event("resize"));
    if (!on) $$(".rv", site).forEach(el => el.classList.add("in"));
    if (on) $$(".rv", inv).forEach(el => el.classList.add("in"));
    if (first && !h) return;
    const tgt = h.length > 1 ? document.getElementById(h.slice(1)) : null;
    if (tgt && tgt !== inv && tgt.id !== "top") tgt.scrollIntoView(); else window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", () => route(false));
  route(true);
})();

/* ---------- start */
setTheme(theme(), false);
const emblemImg = $("#core");
if (emblemImg.complete) Field.boot(); else emblemImg.addEventListener("load", Field.boot, { once: true });
