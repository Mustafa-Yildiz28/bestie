// Bestie sahnesi: tüm ekranı kaplayan dağ, patikada yürüyen yolcu ve değişen hava modları.
// Dağ ve patika her modda aynıdır; yalnızca renkler, ışık ve hava değişir.

export const MODES = {
  sis:    { name: 'Sisli sırtlar' },
  safak:  { name: 'Şafak' },
  gece:   { name: 'Gece kampı' },
  yagmur: { name: 'Yağmur' },
  kar:    { name: 'Kar' },
};

/* ---------- Saat planı ----------
   05–08 Şafak · 08–20 her 3 saatte Sis → Yağmur → Kar → Sis · 20–05 Gece */
export function slotFor(d = new Date()) {
  const h = d.getHours();
  const start = new Date(d); start.setMinutes(0, 0, 0);
  let mode;
  if (h >= 20 || h < 5) { mode = 'gece'; if (h < 5) start.setDate(start.getDate() - 1); start.setHours(20); }
  else if (h < 8) { mode = 'safak'; start.setHours(5); }
  else { const i = Math.floor((h - 8) / 3); mode = ['sis', 'yagmur', 'kar', 'sis'][i]; start.setHours(8 + i * 3); }
  return { mode, id: `${start.getFullYear()}-${start.getMonth() + 1}-${start.getDate()}T${start.getHours()}` };
}

/* ---------- Ortak geometri (viewBox 1200×844; telefonda ortadaki 390 piksel görünür) ---------- */
const O = 405; // telefon çiziminin yatay kaydırması
const sh = pts => pts.map(([x, y]) => `${x + O} ${y}`).join(' L');
const FAR = `M0 330 L80 300 L160 322 L250 288 L330 318 L${sh([[0, 340], [70, 304], [120, 318], [176, 262], [204, 276], [232, 248], [270, 286], [320, 270], [390, 300]])} L870 280 L950 310 L1040 284 L1120 312 L1200 296 V2400 H0Z`;
const MID = `M0 384 L90 356 L180 378 L270 350 L350 372 L${sh([[0, 392], [66, 360], [130, 378], [196, 340], [262, 370], [320, 350], [390, 372]])} L870 360 L960 380 L1050 352 L1130 376 L1200 364 V2400 H0Z`;
const FG = `M0 430 L100 410 L200 426 L300 404 L${sh([[0, 436], [60, 414], [120, 422], [170, 404], [230, 412], [290, 396], [390, 414]])} L880 404 L980 420 L1080 400 L1200 416 V2400 H0Z`;
const CAP = `M${sh([[232, 248], [210, 270], [219, 266], [227, 273], [237, 263], [246, 269], [254, 270]])}Z`;
const CAP2 = `M${sh([[176, 262], [166, 272], [172, 270], [178, 275], [184, 268], [190, 269]])}Z`;
const RIM = `M${sh([[204, 276], [232, 248], [270, 286]])}`;
const TRAIL = `M${sh([[30, 438], [110, 424], [88, 410], [160, 396], [140, 380], [206, 360], [196, 342], [222, 300], [232, 250]])}`;
const FX = 232 + O, FY = 248;

const STARS = [[22, 150, 1], [64, 196, .8], [98, 140, 1.1], [140, 214, .7], [176, 160, .9], [210, 198, .8], [240, 140, 1], [36, 240, .7], [352, 222, .9], [372, 160, .7], [120, 250, .8], [330, 250, .7], [60, 286, .6],
  [-180, 120, 1], [-260, 220, .8], [-90, 260, .7], [-330, 170, .9], [460, 130, 1], [540, 230, .8], [640, 170, .9], [720, 260, .7], [600, 300, .6], [-380, 280, .6]];

function sceneSVG() {
  const stars = STARS.map(([x, y, r], i) => `<circle class="star" style="animation-delay:${(i * .37) % 3}s" cx="${x + O}" cy="${y}" r="${r}"/>`).join('');
  return `
<svg class="scene-svg" aria-hidden="true">
  <defs><linearGradient id="bsky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="844"><stop class="sky1" offset="0"/><stop class="sky2" offset=".42"/></linearGradient><linearGradient id="bfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0ee" stop-opacity="0"/><stop offset=".5" stop-color="#eef0ee" stop-opacity="1"/><stop offset="1" stop-color="#eef0ee" stop-opacity="0"/></linearGradient><radialGradient id="bpuff"><stop offset="0" stop-color="#eef0ee" stop-opacity=".9"/><stop offset=".6" stop-color="#eef0ee" stop-opacity=".35"/><stop offset="1" stop-color="#eef0ee" stop-opacity="0"/></radialGradient><radialGradient id="bglow"><stop offset="0" stop-color="#dfe8f0" stop-opacity=".5"/><stop offset="1" stop-color="#dfe8f0" stop-opacity="0"/></radialGradient></defs>
  <g class="world">
  <rect x="-3000" y="-2000" width="7200" height="4400" fill="url(#bsky)"/>
  <g class="l-stars">${stars}</g>
  <g class="l-moon"><path transform="rotate(-20 ${338 + O} 236)" d="M${338 + O} 219 A17 17 0 0 0 ${338 + O} 253 A22 22 0 0 1 ${338 + O} 219Z" fill="#efe9d6"/></g>
  <g class="l-sunpale"><circle cx="${330 + O}" cy="236" r="24" fill="#f4efe2" opacity=".8"/></g>
  <g class="l-sunrise"><circle cx="${104 + O}" cy="292" r="80" fill="#fbe9c9" opacity=".3"/><circle cx="${104 + O}" cy="292" r="46" fill="#fbe9c9"/></g>
  <g class="l-sunwinter"><circle cx="${70 + O}" cy="252" r="20" fill="#f6f8fa" opacity=".8"/></g>
  <g class="l-glow"><ellipse cx="${250 + O}" cy="244" rx="260" ry="120" fill="url(#bglow)" opacity=".5"/><ellipse class="flash" cx="${250 + O}" cy="240" rx="220" ry="110" fill="url(#bglow)"/></g>
  <path class="far" d="${FAR}"/>
  <path class="rim" d="${RIM}" fill="none" stroke-width="1.4" stroke-linejoin="round"/>
  <path class="cap" d="${CAP}"/><path class="cap" d="${CAP2}" opacity=".85"/>
  <g class="flag-g">
    <rect class="pole" x="${FX}" y="${FY - 16}" width="1.2" height="16"/>
    <path class="cloth" d="M${FX + 1.2} ${FY - 16} l10 3.2 -10 3.2z"/>
  </g>
  <g class="l-fog">
    <rect class="fog f1" x="-1600" y="262" width="4400" height="110" fill="url(#bfog)"/>
    <g class="fog f3"><ellipse cx="${120 + O}" cy="300" rx="150" ry="26" fill="url(#bpuff)"/><ellipse cx="${330 + O}" cy="318" rx="180" ry="30" fill="url(#bpuff)"/><ellipse cx="${-160 + O}" cy="310" rx="200" ry="28" fill="url(#bpuff)"/><ellipse cx="${600 + O}" cy="300" rx="190" ry="26" fill="url(#bpuff)"/></g>
  </g>
  <path class="mid" d="${MID}"/>
  <g class="l-fog"><rect class="fog f2" x="-1600" y="338" width="4400" height="90" fill="url(#bfog)"/>
    <g class="fog f4"><ellipse cx="${40 + O}" cy="384" rx="170" ry="22" fill="url(#bpuff)"/><ellipse cx="${280 + O}" cy="372" rx="150" ry="20" fill="url(#bpuff)"/><ellipse cx="${520 + O}" cy="380" rx="200" ry="24" fill="url(#bpuff)"/></g>
  </g>
  <path class="fg" d="${FG}"/>
  <g class="l-trees"><path d="M${70 + O} 414 l6 -14 6 14z"/><path d="M${300 + O} 398 l7 -16 7 16z"/><path d="M${318 + O} 400 l5 -12 5 12z"/><path d="M${-150 + O} 420 l6 -14 6 14z"/></g>
  <g class="l-puddle"><ellipse cx="${236 + O}" cy="430" rx="34" ry="2.5"/><ellipse cx="${96 + O}" cy="440" rx="22" ry="2"/></g>
  <path class="trail" d="${TRAIL}" fill="none" stroke-width="1.2" stroke-dasharray="2 4" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="trail-done" d="${TRAIL}" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 9999"/>
  <g class="prints"></g>
  <g class="trav" transform="translate(${30 + O} 438)">
    <path class="v-shadow" d="M0 0 L38 5 L38 7 L0 1.5Z"/>
    <g class="tv">
      <g class="v-walk">
        <line class="leg leg1" x1="-1" y1="-9" x2="-2.6" y2="0"/>
        <line class="leg leg2" x1="1" y1="-9" x2="2.6" y2="0"/>
        <path d="M-3.2 -18 h6.4 l.9 9.6 h-8.2z"/>
        <path d="M-3.4 -17.2 l-3 -1 v7.6 h3z" opacity=".85"/>
        <circle cx="0" cy="-21" r="3.2"/>
        <rect class="staff" x="5" y="-20" width="1.1" height="20" rx=".5"/>
      </g>
      <g class="v-cloak">
        <line class="leg leg1" x1="-1.4" y1="-6" x2="-2.4" y2="0"/>
        <line class="leg leg2" x1="1.4" y1="-6" x2="2.4" y2="0"/>
        <path d="M0 -26 Q-5 -25 -5 -19 L-6 -8 Q-6.5 -4 -4.5 -3.5 h9 Q6.5 -4 6 -8 L5 -19 Q5 -25 0 -26z"/>
        <rect class="staff" x="7" y="-24" width="1.1" height="24" rx=".5"/>
      </g>
      <g class="v-lantern"><circle cx="-7" cy="-9" r="9" fill="#f7c66a" opacity=".22"/><rect x="-8.6" y="-11" width="3.2" height="4" rx=".8" fill="#f7c66a"/><line x1="-7" y1="-11" x2="-4" y2="-15" stroke="#06080d" stroke-width=".9"/></g>
      <g class="v-camp">
        <circle cx="12" cy="-4" r="22" fill="#e8a04a" opacity=".14"/>
        <g class="fire"><path d="M6 0 L12 -15 L18 0Z" fill="#e8a04a"/><path d="M9 0 L12 -9 L15 0Z" fill="#f7d38a"/></g>
        <rect x="3" y="-1" width="18" height="2.2" rx="1" fill="#4a3424"/>
        <g class="sitter"><circle cx="-6" cy="-17" r="3.2"/><path d="M-10 -13 h8 l2 10 h-13z"/><path d="M-13 -3 h14 v3 h-14z"/></g>
      </g>
      <g class="v-arms"><line x1="-2" y1="-16" x2="-6" y2="-25"/><line x1="2" y1="-16" x2="6" y2="-25"/></g>
    </g>
  </g>
  </g>
</svg>`;
}

/* ---------- Hava efektleri: yağmur ve kar (canvas) ---------- */
function weather(canvas) {
  const ctx = canvas.getContext('2d');
  let kind = null, parts = [], raf = 0, w = 0, h = 0, dpr = 1;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  };
  const seed = () => {
    const n = kind === 'rain' ? Math.round(w * h / 2600) : kind === 'snow' ? Math.round(w * h / 3600) : 0;
    parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, s: Math.random(), r: Math.random() * 6.28 }));
  };
  const draw = (dt) => {
    ctx.clearRect(0, 0, w, h);
    if (kind === 'rain') {
      ctx.strokeStyle = 'rgba(201,214,226,.38)'; ctx.lineWidth = 1; ctx.beginPath();
      for (const p of parts) {
        const len = 14 + p.s * 12, v = (700 + p.s * 500) * dt;
        p.y += v; p.x -= v * .22;
        if (p.y > h) { p.y = -len; p.x = Math.random() * (w + 60); }
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - len * .22, p.y + len);
      }
      ctx.stroke();
    } else if (kind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (const p of parts) {
        const rad = .8 + p.s * 1.6;
        p.y += (18 + p.s * 30) * dt; p.r += dt * (.6 + p.s); p.x += Math.sin(p.r) * 12 * dt;
        if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
        ctx.globalAlpha = .45 + p.s * .5;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.29); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };
  let last = 0;
  const loop = t => {
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    draw(dt);
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf); last = 0;
    if (!kind) { ctx.clearRect(0, 0, w, h); return; }
    if (still.matches || document.hidden) { draw(0); return; }   // hareketi azalt: tek kare
    raf = requestAnimationFrame(loop);
  };
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', run);
  resize();
  return { set(k) { if (k === kind) return; kind = k; seed(); run(); } };
}

/* ---------- Sahne nesnesi ---------- */
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

export function createScene(host) {
  host.innerHTML = `${sceneSVG()}<canvas class="weather"></canvas><div class="scene-dim"></div>`;
  host.classList.add('no-anim');                       // ilk açılışta renk geçişi olmasın
  setTimeout(() => host.classList.remove('no-anim'), 300);
  const svg = host.querySelector('svg');
  const trail = svg.querySelector('.trail');
  const done = svg.querySelector('.trail-done');
  const trav = svg.querySelector('.trav');
  const prints = svg.querySelector('.prints');
  const L = trail.getTotalLength();
  const wx = weather(host.querySelector('canvas'));
  let cur = 0, target = 0, raf = 0, mode = null, lastPrintN = -1;

  function paint(p) {
    const at = L * p;
    const pt = trail.getPointAtLength(at);
    const a = trail.getPointAtLength(Math.min(L, at + 1)), b = trail.getPointAtLength(Math.max(0, at - 1));
    const face = a.x - b.x >= 0 ? 1 : -1;                    // virajda yön değiştir
    trav.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) scale(${1.25 * face} 1.25)`);
    done.setAttribute('stroke-dasharray', `${at} ${L}`);
    if (mode === 'kar') footprints(at);
  }

  function footprints(at) {
    const n = Math.floor(Math.max(0, at - 6) / 7);
    if (n === lastPrintN) return;
    lastPrintN = n;
    let s = '';
    for (let i = 0; i < n; i++) {
      const d = i * 7 + 3, q = trail.getPointAtLength(d), q2 = trail.getPointAtLength(d + 1);
      const dx = q2.x - q.x, dy = q2.y - q.y, k = Math.hypot(dx, dy) || 1, o = i % 2 ? 1.6 : -1.6;
      s += `<ellipse cx="${(q.x - dy / k * o).toFixed(1)}" cy="${(q.y + dx / k * o).toFixed(1)}" rx="1.3" ry=".8"/>`;
    }
    prints.innerHTML = s;
  }

  function confetti() {
    const f = svg.querySelector('.flag-g').getBoundingClientRect();
    const colors = ['#8ab4f8', '#f6c343', '#81c995', '#f28b82', '#c58af9'];
    for (let i = 0; i < 28; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = f.left + f.width / 2 + 'px'; c.style.top = f.top + 6 + 'px';
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', (Math.random() * 180 - 90) + 'px');
      c.style.setProperty('--dy', (Math.random() * -90 - 30) + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1300);
    }
  }

  const world = svg.querySelector('.world');
  return {
    // T: sahnenin bayrak ucunun ekranda başlayacağı y (sözün hemen altı). Ön sırtın ekrandaki y'sini döndürür.
    layout(T) {
      const W = innerWidth, H = innerHeight;
      const s = Math.max(W / 1200, H / 844);
      const tx = (W - 1200 * s) / 2;
      let ty = T - 226 * s;
      const maxFg = H * .7;                      // görev kartlarına yer kalsın
      if (436 * s + ty > maxFg) ty = maxFg - 436 * s;
      world.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`);
      return { fgY: 436 * s + ty, s };
    },
    setMode(m) {
      if (m === mode) return;
      mode = m;
      host.dataset.mode = m; document.body.dataset.mode = m;
      wx.set(m === 'yagmur' ? 'rain' : m === 'kar' ? 'snow' : null);
      lastPrintN = -1; prints.innerHTML = '';
      paint(cur);
    },
    setDim(on) { host.classList.toggle('dim', !!on); },
    // Yolcuyu kaldığı yerden hedefe yürüt. Görev sayısına göre eşit parçalar.
    setProgress(p, win, instant = false) {
      p = Math.max(0, Math.min(1, p || 0));
      if (p < 1) host.classList.remove('win');
      if (instant || Math.abs(p - cur) < 1e-4) {
        cancelAnimationFrame(raf); cur = target = p; host.classList.remove('walking'); paint(p);
        if (win) host.classList.add('win');
        return;
      }
      if (Math.abs(p - target) < 1e-4) return;   // zaten oraya yürüyor
      target = p;
      cancelAnimationFrame(raf);
      const from = cur, dur = 700 + 1900 * Math.abs(p - from), t0 = performance.now();
      host.classList.add('walking');
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        cur = from + (p - from) * ease(k);
        paint(cur);
        if (k < 1) { raf = requestAnimationFrame(step); return; }
        host.classList.remove('walking');
        if (win) { host.classList.add('win'); if (from < 1) confetti(); }
      };
      raf = requestAnimationFrame(step);
    },
  };
}
