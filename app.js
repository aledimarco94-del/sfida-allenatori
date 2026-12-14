'use strict';
/* Sfida Allenatori — app amatoriale per giocare in famiglia. Dati e immagini: PokeAPI. */

/* ================= utilità ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const mroot = $('#modal-root');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, k) => shuffle(a).slice(0, k);
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/♀/g, 'f').replace(/♂/g, 'm').toLowerCase().replace(/[^a-z0-9]/g, '');
const fmt = (x, d = 1) => Number(x).toLocaleString('it-IT', { maximumFractionDigits: d });
const kg = w => `${fmt(w)} kg`;
const mt = a => `${fmt(a)} m`;
const pad3 = n => String(n).padStart(3, '0');
const round1 = x => Math.round(x * 10) / 10;

const TYPES = { Normale: '#A8A77A', Fuoco: '#EE8130', Acqua: '#6390F0', Elettro: '#F7D02C', Erba: '#7AC74C', Ghiaccio: '#96D9D6', Lotta: '#C22E28', Veleno: '#A33EA1', Terra: '#E2BF65', Volante: '#A98FF3', Psico: '#F95587', Coleottero: '#A6B91A', Roccia: '#B6A136', Spettro: '#735797', Drago: '#6F35FC', Buio: '#705746', Acciaio: '#B7B7CE', Folletto: '#D685AD' };
const DARK = new Set(['Lotta', 'Veleno', 'Spettro', 'Drago', 'Buio']);
const COLORS = { Rosso: '#E8453C', Blu: '#4A7BE0', Giallo: '#F7D02C', Verde: '#5BBF4A', Nero: '#2A2A2A', Marrone: '#A0703C', Viola: '#9A5BC8', Grigio: '#9AA0A8', Bianco: '#F5F5F5', Rosa: '#F59ACB' };
const PCOL = ['#FFD23F', '#FF8FB1', '#6EC6FF', '#8BE36B', '#B79CFF', '#FFA552'];

function mix(hex, t) {
  const a = parseInt(hex.slice(1), 16);
  const c = s => Math.round(((a >> s) & 255) * (1 - t) + 255 * t);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
const halo = p => mix(TYPES[p.t[0]] || '#9AA6D0', 0.62);

/* ================= icone ================= */
const ic = (d, w = 20, sw = 2.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#1E2A55" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  back: ic('<path d="M15 5l-7 7 7 7"/>'),
  install: ic('<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>'),
  gear: ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  search: ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),
  bulb: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', 20, 2.6),
  link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 20, 2.6),
  chat: ic('<path d="M4 5h16v11H9l-5 4z"/>', 20, 2.6),
  tag: ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>', 20, 2.6),
  bars: ic('<path d="M5 20V10M12 20V4M19 20v-7"/>'),
  grid: ic('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="3.5" fill="#1E2A55"/>', 20, 2.4),
  lie: ic('<path d="M3 7l2 2 4-4M3 15l2 2 4-4M14 13l6 6M20 13l-6 6M13 6h8"/>', 20, 2.6),
  target: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>', 20, 2.6),
  shuffle: ic('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', 20, 2.6),
  eyeoff: ic('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>', 16, 2.6),
  check: ic('<path d="M5 12l5 5 9-10"/>', 16, 3.4),
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>', 16, 3.4),
};
const HEART = on => `<svg width="18" height="16" viewBox="0 0 24 21" aria-hidden="true"><path d="M12 20s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="${on ? '#FF5A6E' : '#FFFFFF'}" stroke="#1E2A55" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
const CROWN = `<svg width="40" height="32" viewBox="0 0 40 32" aria-hidden="true"><path d="M4 26L2 8l10 8 8-13 8 13 10-8-2 18z" fill="#FFD23F" stroke="#1E2A55" stroke-width="3" stroke-linejoin="round"/></svg>`;
const MEDAL = `<svg width="92" height="92" viewBox="0 0 84 84" aria-hidden="true"><path d="M42 4l32 18v40L42 80 10 62V22z" fill="#FFD23F" stroke="#1E2A55" stroke-width="4" stroke-linejoin="round"/><path d="M42 16l22 12.5v27L42 68 20 55.5v-27z" fill="#FFFFFF" stroke="#1E2A55" stroke-width="3" stroke-linejoin="round"/><path d="M42 27l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L42 50.6l-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" fill="#FFD23F" stroke="#1E2A55" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

/* ================= mascotte ================= */
function mascot(w = 62) {
  const h = Math.round(w * 1.1);
  return `<svg class="mascot" width="${w}" height="${h}" viewBox="0 0 100 110" role="img" aria-label="Scintilla, la guida"><ellipse cx="36" cy="103" rx="10" ry="5" fill="#3DD6C6" stroke="#1E2A55" stroke-width="3"/><ellipse cx="64" cy="103" rx="10" ry="5" fill="#3DD6C6" stroke="#1E2A55" stroke-width="3"/><ellipse cx="89" cy="76" rx="5" ry="9" transform="rotate(20 89 76)" fill="#3DD6C6" stroke="#1E2A55" stroke-width="3"/><path d="M50 22C72 22 88 44 88 70C88 92 72 102 50 102C28 102 12 92 12 70C12 44 28 22 50 22Z" fill="#3DD6C6" stroke="#1E2A55" stroke-width="3"/><ellipse cx="50" cy="87" rx="20" ry="11" fill="#B8F5EC"/><ellipse cx="38" cy="59" rx="6" ry="8" fill="#1E2A55"/><circle cx="40" cy="56" r="2.2" fill="#fff"/><ellipse cx="62" cy="59" rx="6" ry="8" fill="#1E2A55"/><circle cx="64" cy="56" r="2.2" fill="#fff"/><ellipse cx="29" cy="71" rx="5" ry="3" fill="#FF8FB1"/><ellipse cx="71" cy="71" rx="5" ry="3" fill="#FF8FB1"/><path d="M42 70Q50 82 58 70Z" fill="#1E2A55" stroke="#1E2A55" stroke-width="2" stroke-linejoin="round"/><ellipse cx="11" cy="52" rx="6" ry="10" transform="rotate(-30 11 52)" fill="#3DD6C6" stroke="#1E2A55" stroke-width="3"/><path d="M50 23Q47 10 60 9" fill="none" stroke="#1E2A55" stroke-width="3" stroke-linecap="round"/><path d="M64 1L66.5 6L72 8L66.5 10L64 15L61.5 10L56 8L61.5 6Z" fill="#FFD23F" stroke="#1E2A55" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
const say = (html, w = 56) => `<div class="say">${mascot(w)}<p class="bubble">${html}</p></div>`;

/* ================= impostazioni ================= */
const DEF = { players: ['Allenatore 1', 'Allenatore 2'], gens: [1, 2, 3, 4, 5, 6, 7, 8, 9], legend: true, rounds: 10, sound: true };
let SET = loadSet();
function loadSet() {
  try {
    const s = JSON.parse(localStorage.getItem('sfida-set'));
    if (s && Array.isArray(s.players) && s.players.length >= 2) return { ...DEF, ...s };
  } catch (e) { /* niente */ }
  return JSON.parse(JSON.stringify(DEF));
}
function saveSet() { try { localStorage.setItem('sfida-set', JSON.stringify(SET)); } catch (e) { /* niente */ } }
const N = () => SET.players.length;
const pname = i => (SET.players[i] || '').trim() || `Allenatore ${i + 1}`;
const initial = i => {
  const ini = SET.players.map((_, k) => pname(k)[0].toUpperCase());
  return ini.filter(x => x === ini[i]).length > 1 ? String(i + 1) : ini[i];
};
const avatar = (i, cls = '') => `<span class="av ${cls}" style="background:${PCOL[i % PCOL.length]}">${esc(initial(i))}</span>`;

/* ================= dati ================= */
let DEX = [], BYN = {}, BYNORM = {}, NAMES = [], FORMS = [], EGGS = [];
async function loadData() {
  const r = await fetch('data/pokedex.json');
  if (!r.ok) throw new Error('dati');
  DEX = await r.json();
  for (const p of DEX) { p.k = norm(p.nm); BYN[p.n] = p; BYNORM[p.k] = p; }
  NAMES = [...DEX].sort((a, b) => a.nm.localeCompare(b.nm, 'it'));
  FORMS = [...new Set(DEX.map(p => p.f))];
  EGGS = [...new Set(DEX.flatMap(p => p.eg))].filter(e => e !== 'Non ancora scoperto' && e !== 'Ditto');
}
function pool() {
  const g = new Set(SET.gens);
  const pl = DEX.filter(p => g.has(p.g) && (SET.legend || !p.L));
  return pl.length >= 12 ? pl : DEX;
}
const IMG = n => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${n}.png`;
function preload(p) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = IMG(p.n); }
function pk(p, size = 'm', sil = false) {
  return `<div class="pk ${size}${sil ? ' sil' : ''}" style="--halo:${halo(p)}"><span class="halo"></span><span class="shadow"></span><img src="${IMG(p.n)}" alt="${sil ? 'Sagoma misteriosa' : esc(p.nm)}" crossorigin="anonymous" draggable="false" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'miss',textContent:'?'}))"></div>`;
}
const chip = t => `<span class="chip" style="background:${TYPES[t] || '#ccc'};color:${DARK.has(t) ? '#fff' : '#1E2A55'}">${esc(t)}</span>`;
const chips = p => `<span class="chips">${p.t.map(chip).join('')}</span>`;
const colorDot = c => `<span class="dot" style="background:${COLORS[c] || '#ccc'}"></span>${esc(c)}`;
function findPoke(txt) {
  const q = norm(txt);
  if (!q) return null;
  if (BYNORM[q]) return BYNORM[q];
  const st = NAMES.filter(p => p.k.startsWith(q));
  return st.length === 1 ? st[0] : null;
}

/* ================= categorie ================= */
function catCandidates() {
  const c = [];
  const T = Object.keys(TYPES);
  for (const t of T) c.push({ label: `Pokémon di tipo ${t}`, test: p => p.t.includes(t) });
  for (const t of T) c.push({ label: `Pokémon di tipo ${t} puro (un solo tipo)`, test: p => p.t.length === 1 && p.t[0] === t });
  for (const col of Object.keys(COLORS)) c.push({ label: `Pokémon di colore ${col.toLowerCase()} (colore del Pokédex)`, test: p => p.c === col });
  for (const f of FORMS) c.push({ label: `Pokémon con forma del corpo «${f.toLowerCase()}»`, test: p => p.f === f });
  for (let g = 1; g <= 9; g++) c.push({ label: `Pokémon della ${g}ª generazione`, test: p => p.g === g });
  for (const e of EGGS) c.push({ label: `Pokémon del gruppo uova ${e}`, test: p => p.eg.includes(e) });
  c.push({ label: 'Pokémon che pesano più di 100 kg', test: p => p.w > 100 });
  c.push({ label: 'Pokémon che pesano meno di 5 kg', test: p => p.w < 5 });
  c.push({ label: 'Pokémon più alti di 2 metri', test: p => p.a > 2 });
  c.push({ label: 'Pokémon alti meno di 40 cm', test: p => p.a < 0.4 });
  c.push({ label: 'Pokémon leggendari o misteriosi', test: p => p.L > 0 });
  c.push({ label: 'Pokémon che non si evolvono e non derivano da nessuno', test: p => !p.ev && !p.evi });
  c.push({ label: 'Pokémon al primo stadio di un’evoluzione', test: p => !p.ev && p.evi });
  for (const L of 'ABCDEFGHKLMNPRSTVZ') c.push({ label: `Pokémon il cui nome inizia per ${L}`, test: p => p.k[0] === L.toLowerCase() });
  return c;
}

/* ================= rendering ================= */
let H = {}, MH = {}, timers = [], atHome = false;
function clearTimers() { timers.forEach(t => clearInterval(t)); timers = []; }
function view(html, handlers = {}, keep = false) {
  clearTimers();
  closeModal();
  H = handlers;
  atHome = false;
  const y = window.scrollY;
  app.innerHTML = `<div class="screen${keep ? ' still' : ''}">${html}</div>`;
  window.scrollTo(0, keep ? y : 0);
}
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !app.contains(el)) return;
  const f = H[el.dataset.act];
  if (f) { e.preventDefault(); f(el.dataset.arg, el, e); }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.i != null) { SET.players[+t.dataset.i] = t.value; saveSet(); }
  if (H._input) H._input(e);
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.set) { SET[t.dataset.set] = t.checked; saveSet(); if (H._change) H._change(e); }
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && H._enter && e.target.tagName === 'INPUT') { e.preventDefault(); H._enter(e); }
});

function modal(html, handlers = {}) {
  MH = handlers;
  mroot.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="card">${html}</div></div>`;
}
function closeModal() { mroot.innerHTML = ''; MH = {}; }
mroot.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) { const f = MH[el.dataset.act]; if (f) f(el.dataset.arg, el, e); return; }
  if (e.target.classList.contains('modal') && MH._dismiss) MH._dismiss();
});
const paused = () => mroot.innerHTML !== '' || document.hidden;

function toast(msg, kind = '') {
  $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2700);
}

/* ================= suoni ================= */
let AC = null;
function sfx(kind) {
  if (!SET.sound) return;
  const seq = { ok: [[523, .09], [659, .09], [784, .16]], ko: [[330, .13], [247, .22]], tick: [[880, .05]], win: [[523, .11], [659, .11], [784, .11], [1047, .32]] }[kind];
  if (!seq) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    let t = AC.currentTime;
    for (const [f, d] of seq) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
      t += d * 0.85;
    }
  } catch (e) { /* audio non disponibile */ }
}

/* ================= coriandoli ================= */
const cv = $('#confetti'), cx = cv.getContext('2d');
let parts = [], raf = 0;
function confetti(n = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = window.devicePixelRatio || 1;
  cv.width = innerWidth * d; cv.height = innerHeight * d;
  const cols = ['#FFD23F', '#FF8FB1', '#6EC6FF', '#8BE36B', '#B79CFF', '#FF7A6B'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .32, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: 4 + Math.random() * 5, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .4, life: 0 });
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  const d = window.devicePixelRatio || 1;
  cx.setTransform(d, 0, 0, d, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life < 150 && p.y < innerHeight + 30);
  for (const p of parts) {
    p.life++; p.vy += .34; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a);
    cx.fillStyle = p.c; cx.strokeStyle = '#1E2A55'; cx.lineWidth = 1.5;
    cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.strokeRect(-p.r, -p.r / 2, p.r * 2, p.r);
    cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(tick);
  else { cx.clearRect(0, 0, innerWidth, innerHeight); raf = 0; }
}

/* ================= schermo sempre acceso ================= */
let wake = null;
async function keepAwake() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { /* non supportato */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && G && !G.done) keepAwake(); });

/* ================= modalità ================= */
const MODES = {
  chie: { name: 'Chi è?', short: 'Domande sì/no per scoprire il Pokémon segreto', color: '#FF8FB1', icon: ICON.search, start: chieStart,
    rules: 'A turno uno di voi vede un <b>Pokémon segreto</b> e risponde solo sì o no. Gli altri fanno domande: meno ne servono, più punti!' },
  indizi: { name: 'Indizi progressivi', short: 'Meno indizi usate, più punti fate', color: '#6EC6FF', icon: ICON.bulb, start: indiziStart,
    rules: 'Svelo un <b>indizio alla volta</b>. Chi dice per primo il Pokémon giusto vince i punti: meno indizi, più punti!' },
  catena: { name: 'Catena di categorie', short: 'A turno un Pokémon valido, o perdi una vita', color: '#FFA552', icon: ICON.link, start: catenaStart, total: () => Math.max(2, Math.ceil(SET.rounds / 3)),
    rules: 'Pesco una <b>categoria</b>: a turno dite un Pokémon che ci rientra. Chi sbaglia, ripete o finisce il tempo perde una vita. Ogni round è una categoria.' },
  descrivilo: { name: 'Descrivilo a tempo', short: '60 secondi, niente parole vietate', color: '#8BE36B', icon: ICON.chat, start: descStart,
    rules: 'A turno descrivi agli altri <b>più Pokémon che puoi in 60 secondi</b>, senza dire le parole vietate. Ogni Pokémon indovinato vale un punto!' },
  categoria: { name: 'Categoria segreta', short: 'Scoprila provando dei Pokémon', color: '#B79CFF', icon: ICON.tag, start: catStart,
    rules: 'A turno uno pensa a una <b>categoria segreta</b> (o la sceglie l’app). Gli altri provano dei Pokémon e scoprono se ci rientrano. Indovinatela con meno prove possibili!' },
  sorpresa: { name: 'A sorpresa!', short: 'Scelgo io il gioco', color: '#FFFFFF', icon: ICON.shuffle,
    rules: 'Scelgo io <b>un gioco a caso</b> tra tutti quelli disponibili. Pronti a tutto?' },
  duello: { name: 'Duello di statistiche', short: 'Chi pesa di più? Chi è più veloce?', color: '#FF7A6B', icon: ICON.bars, start: duelloStart,
    rules: 'Due Pokémon a confronto: <b>chi pesa di più? Chi è più veloce?</b> Ditelo o indicatelo, poi svelo la risposta. Un punto a chi indovina!' },
  intruso: { name: 'L’intruso', short: '4 Pokémon, uno non c’entra', color: '#5FE0C8', icon: ICON.grid, start: intrusoStart,
    rules: 'Tre Pokémon hanno qualcosa in comune, <b>uno no</b>. Trovate l’intruso: un punto a chi ci azzecca!' },
  bugia: { name: 'Due verità e una bugia', short: 'Scovate l’informazione falsa', color: '#E58BE0', icon: ICON.lie, start: bugiaStart,
    rules: 'Tre frasi su un Pokémon: <b>due vere e una falsa</b>. Scovate la bugia: un punto a chi la trova!' },
  vicino: { name: 'Più vicino vince', short: 'Indovina peso, altezza o numero', color: '#FFD23F', icon: ICON.target, start: vicinoStart,
    rules: 'Ognuno scrive <b>di nascosto</b> la sua stima: peso, altezza o numero del Pokédex. Chi ci va più vicino vince 3 punti, chi fa centro 5!' },
};
const SECTIONS = [['Sfide lunghe', ['chie', 'indizi', 'catena', 'descrivilo', 'categoria', 'sorpresa']], ['Sfide lampo', ['duello', 'intruso', 'bugia', 'vicino']]];

/* ================= home ================= */
let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (atHome) home(); });
addEventListener('appinstalled', () => { deferredPrompt = null; if (atHome) home(); });
async function doInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  try { await deferredPrompt.userChoice; } catch (e) { /* niente */ }
  deferredPrompt = null;
  home();
}
function home() {
  G = null;
  let k = 0;
  const tiles = keys => keys.map(key => {
    const M = MODES[key], s = key === 'sorpresa';
    return `<button class="tile${s ? ' dashed' : ''}" style="background:${M.color};animation-delay:${(k++) * 45}ms" data-act="mode" data-arg="${key}"><span class="badge" style="${s ? 'background:var(--yellow)' : ''}">${M.icon}</span><b>${esc(M.name)}</b><span class="d">${esc(M.short)}</span></button>`;
  }).join('');
  view(`<div class="row" style="align-items:flex-start;padding-top:2px"><h1 class="otitle logo grow" style="font-size:clamp(30px,9.5vw,40px);white-space:normal;padding-bottom:6px">Sfida Allenatori</h1>${deferredPrompt ? `<button class="iconbtn" data-act="install" aria-label="Installa l’app">${ICON.install}</button>` : ''}<button class="iconbtn" data-act="settings" aria-label="Impostazioni">${ICON.gear}</button></div>
  ${say(`Ciao ${esc(pname(0))}! Che sfida facciamo oggi?`, 78)}
  ${SECTIONS.map(([t, keys]) => `<h2 class="h2">${t}</h2><div class="tiles">${tiles(keys)}</div>`).join('')}
  <p class="foot">App amatoriale non ufficiale, fatta per giocare in famiglia.<br>Pokémon e i nomi dei Pokémon sono marchi di Nintendo, Creatures e GAME FREAK.<br>Dati e immagini: PokeAPI.</p>`,
  { mode: key => setup(key), settings: () => setup(null), install: doInstall });
  atHome = true;
}

/* ================= nuova partita / impostazioni ================= */
function setup(mode, keep = false) {
  const M = mode ? MODES[mode] : null;
  if (!history.state) history.pushState({ s: 1 }, '');
  const cnt = pool().length;
  view(`<div class="topbar"><button class="iconbtn" data-act="back" aria-label="Indietro">${ICON.back}</button><h1 class="otitle">${M ? esc(M.name) : 'Impostazioni'}</h1></div>
  ${M ? say(M.rules) : say('Qui scegli gli allenatori e quali Pokémon usare. Le scelte restano salvate.')}
  <div class="card flat" style="display:flex;flex-direction:column;gap:10px">
    <p class="h2" style="font-size:18px">Allenatori</p>
    ${SET.players.map((n, i) => `<div class="player">${avatar(i)}<input class="field" data-i="${i}" value="${esc(n)}" maxlength="14" aria-label="Nome allenatore ${i + 1}">${N() > 2 ? `<button class="x" data-act="rm" data-arg="${i}" aria-label="Rimuovi ${esc(pname(i))}">✕</button>` : ''}</div>`).join('')}
    ${N() < 6 ? '<button class="btn white small" data-act="addp">+ Aggiungi allenatore</button>' : ''}
  </div>
  <div class="card flat" style="display:flex;flex-direction:column;gap:10px">
    <div class="row"><p class="h2 grow" style="font-size:18px">Pokémon in gioco</p><span class="pill" style="background:var(--yellow)">${cnt}</span></div>
    <p class="small">Generazioni</p>
    <div class="gens">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(g => `<button class="${SET.gens.includes(g) ? 'on' : ''}" data-act="gen" data-arg="${g}" aria-pressed="${SET.gens.includes(g)}" aria-label="Generazione ${g}">${g}</button>`).join('')}</div>
    <div class="row"><button class="btn white small grow" data-act="allg">Tutte</button><button class="btn white small grow" data-act="classic">Solo 1ª–4ª</button></div>
    <label class="switch"><span class="grow">Leggendari e misteriosi</span><input type="checkbox" data-set="legend" ${SET.legend ? 'checked' : ''}></label>
  </div>
  <div class="card flat" style="display:flex;flex-direction:column;gap:10px">
    <p class="h2" style="font-size:18px">Round per partita</p>
    <div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[5, 10, 15].map(r => `<button class="${SET.rounds === r ? 'on' : ''}" data-act="rounds" data-arg="${r}">${r}</button>`).join('')}</div>
    <label class="switch"><span class="grow">Suoni</span><input type="checkbox" data-set="sound" ${SET.sound ? 'checked' : ''}></label>
  </div>
  ${M ? '<button class="btn green wide" data-act="start" style="font-size:21px">Inizia la sfida!</button>' : '<button class="btn wide" data-act="back">Fatto</button>'}`,
  {
    back: () => home(),
    rm: a => { SET.players.splice(+a, 1); saveSet(); setup(mode, true); },
    addp: () => { SET.players.push(`Allenatore ${N() + 1}`); saveSet(); setup(mode, true); },
    gen: a => { const g = +a; if (SET.gens.includes(g)) { if (SET.gens.length > 1) SET.gens = SET.gens.filter(x => x !== g); } else SET.gens = [...SET.gens, g].sort(); saveSet(); setup(mode, true); },
    allg: () => { SET.gens = [1, 2, 3, 4, 5, 6, 7, 8, 9]; saveSet(); setup(mode, true); },
    classic: () => { SET.gens = [1, 2, 3, 4]; saveSet(); setup(mode, true); },
    rounds: a => { SET.rounds = +a; saveSet(); setup(mode, true); },
    _change: () => setup(mode, true),
    start: () => { SET.players = SET.players.map((n, i) => pname(i)); saveSet(); startGame(mode); },
  }, keep);
}

/* ================= motore di gioco ================= */
let G = null;
function startGame(mode) {
  if (mode === 'sorpresa') mode = pick(Object.keys(MODES).filter(k => k !== 'sorpresa'));
  const M = MODES[mode];
  G = { mode, round: 1, total: M.total ? M.total() : SET.rounds, scores: SET.players.map(() => 0), d: {}, done: false };
  if (!history.state) history.pushState({ s: 1 }, '');
  keepAwake();
  M.start();
}
function add(i, pts) { G.scores[i] += pts; }
function nextRound() {
  G.round++;
  if (G.round > G.total) return results();
  MODES[G.mode].start();
}
function scoreStrip(turn = -1, out = []) {
  return `<div class="scores">${SET.players.map((_, i) => `<span class="sc${i === turn ? ' turn' : ''}${out.includes(i) ? ' out' : ''}">${avatar(i)}<span class="nm">${esc(pname(i))}</span> ${G.scores[i]}</span>`).join('')}</div>`;
}
function gtop(turn = -1, out = []) {
  return `<div class="topbar"><button class="iconbtn" data-act="quit" aria-label="Interrompi la partita">${ICON.back}</button><h1 class="otitle" style="font-size:${MODES[G.mode].name.length > 16 ? 19 : MODES[G.mode].name.length > 11 ? 23 : 27}px">${esc(MODES[G.mode].name)}</h1><span class="pill">${Math.min(G.round, G.total)}/${G.total}</span></div>${scoreStrip(turn, out)}`;
}
function gview(html, handlers = {}, keep = false) { view(html, { quit: askQuit, ...handlers }, keep); }
function askQuit() {
  modal(`<p class="h2">Vuoi interrompere la partita?</p>
  <button class="btn wide" data-act="stay">Continua a giocare</button>
  <button class="btn white wide" data-act="res">Vai alla classifica</button>
  <button class="btn red wide" data-act="out">Esci senza classifica</button>`,
  { stay: closeModal, res: () => { closeModal(); results(); }, out: () => { closeModal(); home(); }, _dismiss: closeModal });
}
addEventListener('popstate', () => {
  if (G && !G.done) { history.pushState({ s: 1 }, ''); askQuit(); }
  else if (!atHome) home();
});

function passTo(i, text, go) {
  gview(`${gtop(i)}<div class="card center reveal" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:26px 16px">${avatar(i, 'xl')}<p class="h2" style="font-size:24px">Tocca a ${esc(pname(i))}</p><p style="font-size:16px;line-height:1.4">${text}</p><button class="btn wide" data-act="go">Sono ${esc(pname(i))}: via!</button></div>`, { go });
}
function whoModal({ title, head = '', exclude = [], none = 'Nessuno', onPick }) {
  const btns = SET.players.map((_, i) => exclude.includes(i) ? '' : `<button class="pbtn" data-act="p" data-arg="${i}">${avatar(i)}<span>${esc(pname(i))}</span></button>`).join('');
  modal(`${head}<p class="h2">${title}</p><div class="pgrid">${btns}</div>${none ? `<button class="btn white wide" data-act="p" data-arg="-1">${none}</button>` : ''}`,
    { p: a => { closeModal(); onPick(+a); } });
}
function rightPicker(sel) {
  return `<p class="h2" style="font-size:18px;margin-bottom:8px">Chi ha indovinato?</p><div class="pgrid">${SET.players.map((_, i) => `<button class="pbtn${sel.has(i) ? ' on' : ''}" data-act="tog" data-arg="${i}" aria-pressed="${sel.has(i)}">${avatar(i)}<span>${esc(pname(i))}</span></button>`).join('')}</div>`;
}
function toggleRight(a, el) {
  const i = +a, s = G.d.right;
  if (s.has(i)) s.delete(i); else s.add(i);
  el.classList.toggle('on', s.has(i));
  el.setAttribute('aria-pressed', s.has(i));
}
function quickNext() {
  const s = [...G.d.right];
  s.forEach(i => add(i, 1));
  if (s.length) { toast(`+1 a ${s.map(pname).join(', ')}`, 'ok'); confetti(50); }
  nextRound();
}
function roundEnd({ title, p = null, lines = [], extra = '', good = true }) {
  clearTimers();
  if (good) { confetti(); sfx('ok'); } else sfx('ko');
  const last = G.round >= G.total;
  gview(`${gtop()}<div class="card center reveal" style="display:flex;flex-direction:column;align-items:center;gap:6px">${p ? `${pk(p, 'l')}<p class="pname">${esc(p.nm)}</p><p class="pcat">${esc(p.cat)} · N.${pad3(p.n)}</p>` : ''}<p class="h2" style="margin-top:6px">${title}</p>${lines.map(l => `<p class="gain">${l}</p>`).join('')}</div>${extra}<button class="btn wide" data-act="next">${last ? 'Vedi la classifica' : 'Prossimo round'}</button>`, { next: nextRound });
}
function results() {
  clearTimers();
  G.done = true;
  if (wake) { wake.release().catch(() => {}); wake = null; }
  const order = SET.players.map((_, i) => i).sort((a, b) => G.scores[b] - G.scores[a]);
  const best = G.scores[order[0]];
  const winners = order.filter(i => G.scores[i] === best);
  const title = winners.length > 1 ? 'Pareggio!' : `Vince ${esc(pname(winners[0]))}!`;
  const mode = G.mode;
  confetti(170); sfx('win');
  view(`<div class="center reveal" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:8px">${MEDAL}<span class="pill">Partita finita · ${esc(MODES[mode].name)}</span><h1 class="otitle" style="font-size:36px;padding-bottom:6px">${title}</h1></div>
  ${say(winners.length > 1 ? 'Che sfida equilibrata! Serve proprio una rivincita.' : `Complimenti ${esc(pname(winners[0]))}, sei un vero maestro di Pokémon!`)}
  <div class="card" style="display:flex;flex-direction:column;gap:8px">${order.map((i, k) => `<div class="rank${G.scores[i] === best ? ' first' : ''}"><span class="medal" style="background:${['#FFD23F', '#D6DDF2', '#F2B68A'][k] || '#fff'}">${k + 1}</span>${avatar(i)}<b>${esc(pname(i))}</b><span class="pts">${G.scores[i]} pt</span></div>`).join('')}</div>
  <button class="btn green wide" data-act="again">Rivincita</button><button class="btn white wide" data-act="home">Cambia gioco</button>`,
  { again: () => startGame(mode), home: () => home() });
}

/* ---------- Chi è? ---------- */
function chieStart() {
  const h = (G.round - 1) % N();
  G.d = { h, p: pick(pool()), q: 0 };
  preload(G.d.p);
  passTo(h, 'Gli altri non devono vedere lo schermo: ti mostro il Pokémon segreto.', chieView);
}
function chieFacts(p) {
  const leg = p.L === 2 ? 'Sì, misterioso' : p.L === 1 ? 'Sì, leggendario' : 'No';
  const f = [['Colore', colorDot(p.c)], ['Generazione', `${p.g}ª`], ['Peso', kg(p.w)], ['Altezza', mt(p.a)], ['Forma', esc(p.f)], ['Si evolve da', esc(p.ev ? BYN[p.ev].nm : 'nessuno')], ['Si evolve ancora?', p.evi ? 'Sì' : 'No'], ['Leggendario', leg]];
  if (p.h) f.push(['Habitat', esc(p.h)]);
  f.push(['Gruppo uova', esc(p.eg.join(', '))]);
  return f.map(([k, v]) => `<div class="fact"><i>${k}</i>${v}</div>`).join('');
}
function chieView() {
  const { h, p } = G.d;
  gview(`${gtop(h)}${say('Gli altri fanno domande, tu rispondi solo <b>sì</b> o <b>no</b>.')}
  <div class="card cover" id="pcard">
    <div class="card-head" style="background:${halo(p)}">${chips(p)}<span class="grow"></span><span class="num">N.${pad3(p.n)}</span><button class="btn white small" style="min-height:34px;font-size:14px" data-act="cover">${ICON.eyeoff} Copri</button></div>
    <div class="row">${pk(p, 'm')}<div class="grow"><p class="pname">${esc(p.nm)}</p><p class="pcat">${esc(p.cat)}</p></div></div>
    <div class="facts" style="margin-top:10px">${chieFacts(p)}</div>
    <button class="veil" data-act="cover">Scheda coperta · tocca per vederla</button>
  </div>
  <div class="card flat row"><span class="h2 grow" style="font-size:18px">Domande fatte</span><button class="btn white small" data-act="minus" aria-label="Una domanda in meno">−</button><b id="qn" style="font:700 28px Fredoka,sans-serif;min-width:36px;text-align:center">${G.d.q}</b><button class="btn small" data-act="plus" aria-label="Una domanda in più">+</button></div>
  <div class="row"><button class="btn white" data-act="giveup">Si arrende</button><button class="btn green grow" data-act="got">Ha indovinato!</button></div>
  <button class="linkbtn" data-act="reroll">Non lo conosco bene: cambia Pokémon</button>`, {
    cover: () => $('#pcard').classList.toggle('covered'),
    plus: () => { G.d.q++; $('#qn').textContent = G.d.q; },
    minus: () => { G.d.q = Math.max(0, G.d.q - 1); $('#qn').textContent = G.d.q; },
    reroll: () => { G.d.p = pick(pool()); G.d.q = 0; chieView(); },
    giveup: () => { add(h, 3); roundEnd({ title: 'Nessuno l’ha indovinato!', p, lines: [`+3 a ${esc(pname(h))}`], good: false }); },
    got: () => {
      const award = g => { const pts = Math.max(1, 10 - G.d.q); add(g, pts); roundEnd({ title: `${esc(pname(g))} l’ha indovinato con ${G.d.q} domande!`, p, lines: [`+${pts} ${pts === 1 ? 'punto' : 'punti'}`] }); };
      if (N() === 2) award(1 - h);
      else whoModal({ title: 'Chi l’ha indovinato?', exclude: [h], none: '', onPick: award });
    },
  });
}

/* ---------- Indizi progressivi ---------- */
function indiziStart() {
  const p = pick(pool());
  preload(p);
  G.d = { p, shown: 1 };
  indiziView(false);
}
function maskName(txt, nm) {
  const re = new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return txt.replace(re, '???');
}
function clueList(p) {
  return [
    ['Generazione', `${p.g}ª generazione`],
    ['Tipi', chips(p)],
    ['Colore e forma', `${colorDot(p.c)} · ${esc(p.f)}`],
    ['Categoria', esc(p.cat)],
    ['Dal Pokédex', `«${esc(maskName(p.dx || 'Nessuna voce disponibile.', p.nm))}»`],
    ['Sagoma', pk(p, 's', true)],
  ];
}
function indiziView(keep) {
  const { p, shown } = G.d;
  const pts = 7 - shown;
  const cl = clueList(p);
  gview(`${gtop()}${say('Dite il nome ad alta voce: chi lo indovina <b>per primo</b> vince i punti!')}
  <div class="card flat row"><span class="grow" style="font-size:16px">In palio: <b style="font:700 24px Fredoka,sans-serif">${pts}</b> ${pts === 1 ? 'punto' : 'punti'}</span><span class="pips">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= pts ? '' : 'off'}"></i>`).join('')}</span></div>
  <div style="display:flex;flex-direction:column;gap:8px">${cl.map(([k, v], i) => i < shown
    ? `<div class="clue${i === shown - 1 ? ' fresh' : ''}"><span class="n">${i + 1}</span><div class="grow"><div class="k">${k}</div><div class="v">${v}</div></div></div>`
    : `<div class="clue locked"><span class="n">${i + 1}</span><div class="grow k">${k}</div>${i === shown ? '<button class="btn small" data-act="more">Svela · −1</button>' : ''}</div>`).join('')}</div>
  <button class="btn violet wide" data-act="sol">Rivela la soluzione</button>`, {
    more: () => { G.d.shown = Math.min(6, G.d.shown + 1); indiziView(true); },
    sol: () => whoModal({
      title: 'Chi l’ha detto per primo?',
      head: `<div class="center reveal" style="display:flex;flex-direction:column;align-items:center;gap:4px">${pk(p, 'm')}<p class="pname">${esc(p.nm)}</p></div>`,
      onPick: g => {
        if (g < 0) roundEnd({ title: 'Nessuno l’ha indovinato!', p, good: false });
        else { add(g, pts); roundEnd({ title: `Bravo ${esc(pname(g))}!`, p, lines: [`+${pts} ${pts === 1 ? 'punto' : 'punti'}`] }); }
      },
    }),
  }, keep);
}

/* ---------- Catena di categorie ---------- */
const TURN_S = 25;
function catenaStart() {
  const pl = pool();
  const cands = catCandidates().map(c => ({ ...c, valid: pl.filter(c.test) })).filter(c => c.valid.length >= 8 && c.valid.length <= 220);
  const cat = pick(cands);
  G.d = { cat, valid: new Set(cat.valid.map(p => p.n)), used: [], lives: SET.players.map(() => 3), turn: (G.round - 1) % N(), left: TURN_S };
  catenaView();
}
const alive = () => G.d.lives.map((l, i) => (l > 0 ? i : -1)).filter(i => i >= 0);
const dead = () => G.d.lives.map((l, i) => (l > 0 ? -1 : i)).filter(i => i >= 0);
const livesLine = () => SET.players.map((_, i) => `<span style="white-space:nowrap">${esc(pname(i))} <span class="hearts">${[0, 1, 2].map(k => HEART(k < G.d.lives[i])).join('')}</span></span>`).join(' &nbsp; ');
const usedChips = () => G.d.used.map(u => `<span>${avatar(u.by)}${esc(BYN[u.n].nm)}</span>`).join('');
function timerSvg(total) {
  return `<div class="timer" id="timer"><svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="21" fill="#fff" stroke="#D6DDF2" stroke-width="6"/><circle id="tring" cx="26" cy="26" r="21" fill="none" stroke="#FFD23F" stroke-width="6" stroke-linecap="round" stroke-dasharray="132" stroke-dashoffset="0"/></svg><b id="tnum">${total}</b></div>`;
}
function catenaView() {
  const d = G.d;
  gview(`${gtop(d.turn, dead())}
  <div class="card"><div class="card-head" style="background:#FFA552">Categoria del round</div><p class="h2" style="font-size:23px;line-height:1.2">${esc(d.cat.label)}</p><p class="small" id="cnt" style="margin-top:4px">${d.used.length} detti · ${d.valid.size} risposte valide</p></div>
  <div class="card flat row"><span id="turnav">${avatar(d.turn)}</span><div class="grow"><b id="turnname" style="font:700 19px Fredoka,sans-serif">Tocca a ${esc(pname(d.turn))}</b><div class="small" id="livesline" style="margin-top:3px;line-height:1.6">${livesLine()}</div></div>${timerSvg(TURN_S)}</div>
  <div style="display:flex;flex-direction:column;gap:10px"><input class="field" id="ans" placeholder="Scrivi un Pokémon…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Nome del Pokémon"><div class="sugg hidden" id="sugg"></div></div>
  <div class="row"><button class="btn white" data-act="pass">Passo</button><button class="btn green grow" data-act="ok">Conferma</button></div>
  <div class="used" id="used">${usedChips()}</div>`, {
    ok: catenaSubmit,
    pass: () => catenaLose('Passo! Una vita in meno.'),
    s: a => { $('#ans').value = BYN[a].nm; catenaSubmit(); },
    _input: suggest,
    _enter: catenaSubmit,
  });
  startTurnTimer();
}
function startTurnTimer() {
  clearTimers();
  G.d.left = TURN_S;
  drawTimer();
  timers.push(setInterval(() => {
    if (paused()) return;
    G.d.left--;
    drawTimer();
    if (G.d.left > 0 && G.d.left <= 5) sfx('tick');
    if (G.d.left <= 0) catenaLose('Tempo scaduto!');
  }, 1000));
}
function drawTimer() {
  const r = $('#tring'), n = $('#tnum'), t = $('#timer');
  if (!r) return;
  r.style.strokeDashoffset = 132 * (1 - Math.max(0, G.d.left) / TURN_S);
  n.textContent = Math.max(0, G.d.left);
  t.classList.toggle('low', G.d.left <= 5);
}
function suggest() {
  const inp = $('#ans'), box = $('#sugg');
  if (!inp || !box) return;
  const q = norm(inp.value);
  if (q.length < 2) { box.classList.add('hidden'); return; }
  const starts = NAMES.filter(p => p.k.startsWith(q));
  const inc = starts.length < 5 ? NAMES.filter(p => !p.k.startsWith(q) && p.k.includes(q)) : [];
  const list = [...starts, ...inc].slice(0, 5);
  box.innerHTML = list.map(p => `<button type="button" data-act="s" data-arg="${p.n}">${esc(p.nm)}</button>`).join('');
  box.classList.toggle('hidden', !list.length);
}
function catenaSubmit() {
  const d = G.d, inp = $('#ans');
  if (!inp) return;
  const p = findPoke(inp.value);
  if (!p) { toast('Non trovo questo Pokémon: controlla il nome', 'ko'); return; }
  if (d.used.some(u => u.n === p.n)) return catenaLose(`${p.nm} è già stato detto!`);
  if (!d.cat.test(p)) return catenaLose(`${p.nm} non rientra nella categoria!`);
  if (!d.valid.has(p.n)) { toast(`${p.nm} è fuori dalle generazioni scelte: riprova`); inp.value = ''; suggest(); return; }
  d.used.push({ n: p.n, by: d.turn });
  sfx('ok');
  toast(`${p.nm}: giusto!`, 'ok');
  catenaNext();
}
function catenaLose(msg) {
  const d = G.d;
  d.lives[d.turn]--;
  sfx('ko');
  toast(d.lives[d.turn] <= 0 ? `${msg} ${pname(d.turn)} è fuori!` : msg, 'ko');
  catenaNext();
}
function catenaNext() {
  const d = G.d, al = alive();
  if (d.used.length >= d.valid.size) { al.forEach(i => add(i, 2)); return catenaEnd(al, true); }
  if (al.length <= 1) { if (al.length === 1) add(al[0], 3); return catenaEnd(al, false); }
  let t = d.turn;
  do { t = (t + 1) % N(); } while (d.lives[t] <= 0);
  d.turn = t;
  $('#turnav').innerHTML = avatar(t);
  $('#turnname').textContent = `Tocca a ${pname(t)}`;
  $('#livesline').innerHTML = livesLine();
  $('#used').innerHTML = usedChips();
  $('#cnt').textContent = `${d.used.length} detti · ${d.valid.size} risposte valide`;
  const s = $('.scores'); if (s) s.outerHTML = scoreStrip(t, dead());
  const inp = $('#ans'); inp.value = ''; $('#sugg').classList.add('hidden'); inp.focus();
  startTurnTimer();
}
function catenaEnd(al, exhausted) {
  clearTimers();
  const d = G.d;
  const usedSet = new Set(d.used.map(u => u.n));
  const restAll = [...d.valid].filter(n => !usedSet.has(n));
  const rest = sample(restAll, 18).map(n => BYN[n].nm).sort((a, b) => a.localeCompare(b, 'it'));
  const title = exhausted ? 'Avete detto tutte le risposte possibili!' : al.length === 1 ? `${esc(pname(al[0]))} vince il round!` : 'Round finito';
  const lines = exhausted ? ['+2 a chi è rimasto in gioco'] : al.length === 1 ? ['+3 punti'] : [];
  roundEnd({ title, lines, extra: rest.length ? `<div class="card flat"><p class="h2" style="font-size:17px">Si poteva dire anche…</p><p style="margin-top:6px;line-height:1.55">${rest.map(esc).join(', ')}${restAll.length > rest.length ? ` e altri ${restAll.length - rest.length}` : ''}</p></div>` : '' });
}

/* ---------- Descrivilo a tempo ---------- */
const DESC_S = 60;
function descStart() {
  const t = (G.round - 1) % N();
  G.d = { t, list: [], left: DESC_S, p: null };
  descNew();
  passTo(t, 'Descrivi agli altri più Pokémon che puoi in 60 secondi, <b>senza usare le parole vietate</b>. Gli altri non devono vedere lo schermo!', descView);
}
function descNew() {
  const pl = pool(), seen = new Set(G.d.list.map(x => x.p.n));
  let p, k = 0;
  do { p = pick(pl); k++; } while (seen.has(p.n) && k < 50);
  G.d.p = p;
  preload(p);
}
const banned = p => [...new Set([p.nm, ...p.t, p.cat.replace(/^Pokémon\s+/i, ''), p.c])];
const descScore = () => G.d.list.reduce((s, x) => s + x.v, 0);
function descCard(p) {
  return `<div class="card reveal" id="dcard" style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center"><div class="card-head" style="background:${halo(p)};align-self:stretch;justify-content:center">${chips(p)}</div>${pk(p, 'l')}<p class="pname">${esc(p.nm)}</p><p class="pcat">${esc(p.cat)}</p><p style="font:900 12px Nunito,sans-serif;color:#C2352B;margin-top:6px;letter-spacing:.5px">PAROLE VIETATE</p><div class="chips" style="justify-content:center">${banned(p).map(w => `<span class="chip" style="background:#FFE1DD;text-decoration:line-through;font-size:14px">${esc(w)}</span>`).join('')}</div></div>`;
}
function descView() {
  const d = G.d;
  gview(`${gtop(d.t)}
  <div class="card flat row"><div class="grow"><div class="big-timer" id="dt">${d.left}</div><div class="small">secondi</div></div><div class="center"><div class="big-timer" id="dn" style="color:#1F8A44">${descScore()}</div><div class="small">punti</div></div></div>
  <div class="bar"><i id="dbar" style="width:100%"></i></div>
  ${descCard(d.p)}
  <div class="row"><button class="btn white" data-act="skip">Passo</button><button class="btn green grow" data-act="hit">Indovinato!</button></div>
  <button class="btn red wide small" data-act="foul">Ho detto una parola vietata (−1)</button>`, {
    hit: () => descMark(1), skip: () => descMark(0), foul: () => descMark(-1),
  });
  timers.push(setInterval(() => {
    if (paused()) return;
    d.left--;
    $('#dt').textContent = Math.max(0, d.left);
    $('#dbar').style.width = `${Math.max(0, d.left) / DESC_S * 100}%`;
    if (d.left > 0 && d.left <= 5) sfx('tick');
    if (d.left <= 0) descEnd();
  }, 1000));
}
function descMark(v) {
  const d = G.d;
  d.list.push({ p: d.p, v });
  if (v > 0) sfx('ok'); else if (v < 0) sfx('ko');
  descNew();
  $('#dn').textContent = descScore();
  $('#dcard').outerHTML = descCard(d.p);
}
function descEnd() {
  clearTimers();
  const d = G.d, sc = Math.max(0, descScore());
  add(d.t, sc);
  const rows = d.list.map(x => `<div class="row" style="gap:8px">${x.v > 0 ? ICON.check : x.v < 0 ? ICON.x : '<span style="width:16px"></span>'}<b class="grow">${esc(x.p.nm)}</b><span class="small">${x.v > 0 ? '+1' : x.v < 0 ? '−1' : 'passato'}</span></div>`).join('');
  roundEnd({ title: `Tempo scaduto! ${esc(pname(d.t))} fa ${sc} ${sc === 1 ? 'punto' : 'punti'}`, good: sc > 0, extra: `<div class="card flat" style="display:flex;flex-direction:column;gap:6px">${rows || '<p>Nessun Pokémon descritto.</p>'}</div>` });
}

/* ---------- Categoria segreta ---------- */
function catStart() {
  const c = (G.round - 1) % N();
  G.d = { c, auto: null, cat: null, own: '', yes: [], no: [], tries: 0, pending: null };
  passTo(c, 'Scegli la categoria segreta: gli altri non devono guardare lo schermo.', catChoose);
}
function catChoose() {
  const d = G.d;
  gview(`${gtop(d.c)}${say('Vuoi che la categoria la scelga io, o la inventi tu?')}
  <button class="tile" style="background:var(--violet);min-height:0" data-act="auto"><span class="badge">${ICON.shuffle}</span><b>La sceglie l’app</b><span class="d">E rispondo io agli altri, sì o no</span></button>
  <div class="card flat" style="display:flex;flex-direction:column;gap:10px"><p class="h2" style="font-size:18px">La invento io</p><textarea class="field" id="own" maxlength="80" placeholder="Scrivila qui se vuoi: la vedrai solo tu, la svelo alla fine"></textarea><button class="btn white wide" data-act="own">Ho deciso: rispondo io</button></div>`, {
    auto: () => {
      const cands = catCandidates().filter(x => { const n = DEX.filter(x.test).length; return n >= 12 && n <= 260; });
      d.auto = true; d.cat = pick(cands);
      gview(`${gtop(d.c)}<div class="card center reveal" style="display:flex;flex-direction:column;gap:10px;padding:24px 16px"><p class="small" style="font-size:15px">La categoria segreta è</p><p class="h2" style="font-size:26px;line-height:1.2">${esc(d.cat.label)}</p><p class="small" style="font-size:15px">Tienila per te: agli altri rispondo io.</p></div><button class="btn wide" data-act="go">Pronti: passa il telefono</button>`, { go: catPlay });
    },
    own: () => { d.auto = false; d.own = ($('#own').value || '').trim(); catPlay(); },
  });
}
const lis = a => a.map(p => `<li>${esc(p.nm)}</li>`).join('');
function catPlay() {
  const d = G.d;
  const guessers = SET.players.map((_, i) => i).filter(i => i !== d.c);
  gview(`${gtop(d.c)}${say(`${guessers.map(i => `<b>${esc(pname(i))}</b>`).join(' e ')}: provate dei Pokémon per scoprire la categoria segreta${d.auto ? '. Rispondo io!' : ` di ${esc(pname(d.c))}!`}`)}
  <div id="pend"></div>
  <div style="display:flex;flex-direction:column;gap:10px"><input class="field" id="ans" placeholder="Prova un Pokémon…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Nome del Pokémon"><div class="sugg hidden" id="sugg"></div></div>
  <div class="row"><span class="pill">Prove: <b id="tries">${d.tries}</b></span><button class="btn white grow" data-act="try">Prova</button></div>
  <div class="cols"><div class="col yes"><h3>${ICON.check} Rientrano</h3><ul id="yes">${lis(d.yes)}</ul></div><div class="col no"><h3>${ICON.x} Non rientrano</h3><ul id="no">${lis(d.no)}</ul></div></div>
  <div class="row"><button class="btn white" data-act="give">Ci rinuncio</button><button class="btn grow" data-act="know">So la categoria!</button></div>`, {
    try: catTry,
    s: a => { $('#ans').value = BYN[a].nm; catTry(); },
    _input: suggest,
    _enter: catTry,
    yes: () => catVerdict(true),
    no: () => catVerdict(false),
    know: catKnow,
    give: () => { add(d.c, 3); catReveal('Nessuno l’ha scoperta!', [`+3 a ${esc(pname(d.c))}`], false); },
  });
}
function catTry() {
  const d = G.d;
  if (d.pending) { toast(`Prima ${pname(d.c)} deve rispondere su ${d.pending.nm}`); return; }
  const p = findPoke($('#ans').value);
  if (!p) { toast('Non trovo questo Pokémon: controlla il nome', 'ko'); return; }
  if ([...d.yes, ...d.no].some(x => x.n === p.n)) { toast(`${p.nm} è già stato provato`); return; }
  $('#ans').value = '';
  $('#sugg').classList.add('hidden');
  d.pending = p;
  if (d.auto) { catVerdict(d.cat.test(p)); return; }
  $('#pend').innerHTML = `<div class="card reveal" style="display:flex;flex-direction:column;gap:10px"><div class="card-head" style="background:var(--violet)">${esc(pname(d.c))}, rispondi tu</div><div class="row">${pk(p, 's')}<div class="grow"><p class="pname" style="font-size:25px">${esc(p.nm)}</p><p class="pcat">Rientra nella tua categoria?</p></div></div><div class="grid2"><button class="btn green" data-act="yes">Sì</button><button class="btn red" data-act="no">No</button></div></div>`;
  $('#pend').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function catVerdict(ok) {
  const d = G.d, p = d.pending;
  if (!p) return;
  d.pending = null;
  d.tries++;
  (ok ? d.yes : d.no).unshift(p);
  sfx(ok ? 'ok' : 'ko');
  toast(`${p.nm}: ${ok ? 'rientra!' : 'non rientra'}`, ok ? 'ok' : 'ko');
  $('#pend').innerHTML = '';
  $('#yes').innerHTML = lis(d.yes);
  $('#no').innerHTML = lis(d.no);
  $('#tries').textContent = d.tries;
}
function catKnow() {
  const d = G.d;
  modal(`<p class="h2">Dite la categoria ad alta voce!</p><p style="font-size:16px;line-height:1.4"><b>${esc(pname(d.c))}</b>, è giusta?</p><div class="grid2"><button class="btn green" data-act="y">Sì, giusta!</button><button class="btn red" data-act="n">No</button></div>`, {
    y: () => {
      closeModal();
      const pts = Math.max(2, 12 - d.tries);
      const award = g => { add(g, pts); catReveal(`${esc(pname(g))} l’ha scoperta con ${d.tries} prove!`, [`+${pts} punti`], true); };
      const guessers = SET.players.map((_, i) => i).filter(i => i !== d.c);
      if (guessers.length === 1) award(guessers[0]);
      else whoModal({ title: 'Chi l’ha indovinata?', exclude: [d.c], none: '', onPick: award });
    },
    n: () => { closeModal(); d.tries += 2; $('#tries').textContent = d.tries; sfx('ko'); toast('Sbagliata! +2 prove di penalità', 'ko'); },
    _dismiss: closeModal,
  });
}
function catReveal(title, lines, good) {
  const d = G.d;
  const secret = d.auto ? esc(d.cat.label) : d.own ? `«${esc(d.own)}»` : `quella pensata da ${esc(pname(d.c))}`;
  let extra = `<div class="card flat center"><p class="small">La categoria segreta era</p><p class="h2" style="font-size:22px;margin-top:4px">${secret}</p></div>`;
  if (d.auto) {
    const ex = sample(DEX.filter(d.cat.test).filter(p => !d.yes.some(y => y.n === p.n)), 10).map(p => p.nm).sort((a, b) => a.localeCompare(b, 'it'));
    if (ex.length) extra += `<div class="card flat"><p class="h2" style="font-size:17px">Altri che rientravano</p><p style="margin-top:6px;line-height:1.55">${ex.map(esc).join(', ')}</p></div>`;
  }
  roundEnd({ title, lines, good, extra });
}

/* ---------- Duello di statistiche ---------- */
const tot = p => p.s.reduce((a, b) => a + b, 0);
const DUEL_Q = [
  { q: 'Chi pesa di più?', val: p => p.w, show: p => kg(p.w) },
  { q: 'Chi è più leggero?', val: p => -p.w, show: p => kg(p.w) },
  { q: 'Chi è più alto?', val: p => p.a, show: p => mt(p.a) },
  { q: 'Chi è più basso?', val: p => -p.a, show: p => mt(p.a) },
  { q: 'Chi è più veloce?', val: p => p.s[5], show: p => `Velocità ${p.s[5]}` },
  { q: 'Chi ha più Attacco?', val: p => p.s[1], show: p => `Attacco ${p.s[1]}` },
  { q: 'Chi ha più PS?', val: p => p.s[0], show: p => `PS ${p.s[0]}` },
  { q: 'Chi ha più Difesa?', val: p => p.s[2], show: p => `Difesa ${p.s[2]}` },
  { q: 'Chi è più forte in totale?', val: tot, show: p => `Totale ${tot(p)}` },
  { q: 'Chi viene prima nel Pokédex?', val: p => -p.n, show: p => `N.${pad3(p.n)}` },
];
function duelloStart() {
  const Q = pick(DUEL_Q), pl = pool();
  let a, b, k = 0;
  do { [a, b] = sample(pl, 2); k++; } while ((Q.val(a) === Q.val(b) || Math.abs(Q.val(a) - Q.val(b)) / Math.max(Math.abs(Q.val(a)), Math.abs(Q.val(b)), 1) < 0.06) && k < 80);
  preload(a); preload(b);
  G.d = { Q, c: [a, b], sel: -1, rev: false, right: new Set() };
  duelloView(false);
}
function duelloView(keep) {
  const d = G.d;
  const win = d.Q.val(d.c[0]) > d.Q.val(d.c[1]) ? 0 : 1;
  const card = (p, i) => `<button class="pickable${d.sel === i ? ' sel' : ''}${d.rev ? (i === win ? ' win' : ' lose') : ''}" data-act="sel" data-arg="${i}">${d.rev && i === win ? `<span class="crown">${CROWN}</span>` : ''}${pk(p, 'd')}<span class="nm">${esc(p.nm)}</span>${chips(p)}${d.rev ? `<span class="val">${d.Q.show(p)}</span>` : ''}</button>`;
  gview(`${gtop()}<h2 class="otitle center" style="font-size:30px;white-space:normal;padding:2px 0 8px">${d.Q.q}</h2>
  <div class="duel">${card(d.c[0], 0)}<span class="vs">VS</span>${card(d.c[1], 1)}</div>
  ${d.rev
    ? `<div class="card flat">${rightPicker(d.right)}</div><button class="btn wide" data-act="next">${G.round >= G.total ? 'Vedi la classifica' : 'Avanti'}</button>`
    : `${say('Ditelo ad alta voce o indicatelo, poi svelo la risposta!', 48)}<button class="btn violet wide" data-act="rev">Svela</button>`}`, {
    sel: a => { if (d.rev) return; d.sel = +a; $$('.pickable').forEach((e, i) => e.classList.toggle('sel', i === d.sel)); },
    rev: () => { d.rev = true; sfx('ok'); duelloView(true); },
    tog: toggleRight,
    next: quickNext,
  }, keep);
}

/* ---------- L'intruso ---------- */
function intrusoStart() {
  const pl = pool();
  const CR = [
    { vals: Object.keys(TYPES), has: (p, v) => p.t.includes(v), lab: v => `sono di tipo ${v}` },
    { vals: Object.keys(COLORS), has: (p, v) => p.c === v, lab: v => `nel Pokédex sono di colore ${v.toLowerCase()}` },
    { vals: [1, 2, 3, 4, 5, 6, 7, 8, 9], has: (p, v) => p.g === v, lab: v => `sono della ${v}ª generazione` },
    { vals: FORMS, has: (p, v) => p.f === v, lab: v => `hanno la forma del corpo «${v.toLowerCase()}»` },
    { vals: EGGS, has: (p, v) => p.eg.includes(v), lab: v => `sono del gruppo uova ${v}` },
  ];
  let res = null;
  for (let k = 0; k < 300 && !res; k++) {
    const c = pick(CR), v = pick(c.vals);
    const inn = pl.filter(p => c.has(p, v)), out = pl.filter(p => !c.has(p, v));
    if (inn.length < 3 || !out.length) continue;
    const three = sample(inn, 3), odd = pick(out);
    res = { c, v, cards: shuffle([...three, odd]), odd: odd.n };
  }
  res.cards.forEach(preload);
  G.d = { ...res, sel: -1, rev: false, right: new Set() };
  intrusoView(false);
}
function intrusoView(keep) {
  const d = G.d, odd = BYN[d.odd];
  const card = (p, i) => `<button class="pickable${d.sel === i ? ' sel' : ''}${d.rev ? (p.n === d.odd ? ' win' : '') : ''}" data-act="sel" data-arg="${i}">${d.rev && p.n === d.odd ? `<span class="crown">${CROWN}</span>` : ''}${pk(p, 'd')}<span class="nm">${esc(p.nm)}</span>${chips(p)}</button>`;
  gview(`${gtop()}<h2 class="otitle center" style="font-size:28px;white-space:normal;padding:2px 0 8px">Chi è l’intruso?</h2>
  <div class="grid2">${d.cards.map(card).join('')}</div>
  ${d.rev
    ? `<div class="card flat center reveal"><p style="font-size:16px;line-height:1.4">Gli altri tre <b>${esc(d.c.lab(d.v))}</b>: ${esc(odd.nm)} no!</p></div><div class="card flat">${rightPicker(d.right)}</div><button class="btn wide" data-act="next">${G.round >= G.total ? 'Vedi la classifica' : 'Avanti'}</button>`
    : `${say('Tre hanno qualcosa in comune: tipo, colore, generazione, forma o gruppo uova. Uno no!', 48)}<button class="btn violet wide" data-act="rev">Svela</button>`}`, {
    sel: a => { if (d.rev) return; d.sel = +a; $$('.pickable').forEach((e, i) => e.classList.toggle('sel', i === d.sel)); },
    rev: () => { d.rev = true; sfx('ok'); intrusoView(true); },
    tog: toggleRight,
    next: quickNext,
  }, keep);
}

/* ---------- Due verità e una bugia ---------- */
function fakeNum(x) {
  const f = pick([0.25, 0.4, 0.5, 2, 2.5, 4]);
  let y = round1(x * f);
  if (y === x || y <= 0) y = round1(x + 1.5);
  return y;
}
function bugiaStart() {
  const pl = pool(), p = pick(pl);
  const others = pl.filter(q => q.n !== p.n);
  const F = [
    { say: x => (x.t.length === 2 ? `È di tipo ${x.t[0]} e ${x.t[1]}` : `È di tipo ${x.t[0]} puro`), fake: () => { const q = pick(others.filter(o => o.t.join() !== p.t.join())); return F[0].say(q); } },
    { say: x => `È comparso nella ${x.g}ª generazione`, fake: () => { let g; do { g = 1 + rnd(9); } while (g === p.g); return `È comparso nella ${g}ª generazione`; } },
    { say: x => `Pesa ${kg(x.w)}`, fake: () => `Pesa ${kg(fakeNum(p.w))}` },
    { say: x => `È alto ${mt(x.a)}`, fake: () => `È alto ${mt(fakeNum(p.a))}` },
    { say: x => `Nel Pokédex il suo colore è ${x.c.toLowerCase()}`, fake: () => `Nel Pokédex il suo colore è ${pick(Object.keys(COLORS).filter(c => c !== p.c)).toLowerCase()}` },
    { say: x => `È il «${x.cat}»`, fake: () => `È il «${pick(others.filter(o => o.cat !== p.cat)).cat}»` },
    { say: x => (x.ev ? `Si evolve da ${BYN[x.ev].nm}` : 'Non si evolve da nessun altro Pokémon'), fake: () => {
      const cand = others.filter(o => o.evi && o.n !== p.ev);
      if (p.ev && Math.random() < 0.5) return 'Non si evolve da nessun altro Pokémon';
      return `Si evolve da ${pick(cand).nm}`;
    } },
  ];
  let st = null;
  for (let k = 0; k < 20 && !st; k++) {
    try {
      const kinds = sample(F, 3), lie = rnd(3);
      st = kinds.map((f, i) => ({ text: i === lie ? f.fake() : f.say(p), lie: i === lie, truth: f.say(p) }));
      if (st.some(s => !s.text || s.text.includes('undefined') || (s.lie && s.text === s.truth))) st = null;
    } catch (e) { st = null; }
  }
  preload(p);
  G.d = { p, st, sel: -1, rev: false, right: new Set() };
  bugiaView(false);
}
function bugiaView(keep) {
  const d = G.d, p = d.p;
  gview(`${gtop()}<div class="card row">${pk(p, 'm')}<div class="grow"><p class="num">N.${pad3(p.n)}</p><p class="pname">${esc(p.nm)}</p></div></div>
  <p class="otitle" style="font-size:24px;white-space:normal;padding-bottom:6px">Qual è la bugia?</p>
  <div style="display:flex;flex-direction:column;gap:10px">${d.st.map((s, i) => `<button class="stmt${d.sel === i ? ' sel' : ''}${d.rev ? (s.lie ? ' false' : ' true') : ''}" data-act="sel" data-arg="${i}"><span class="n">${d.rev ? (s.lie ? ICON.x : ICON.check) : i + 1}</span><span class="grow">${esc(s.text)}${d.rev && s.lie ? `<span class="truth">Falso! In realtà: ${esc(s.truth)}</span>` : ''}</span></button>`).join('')}</div>
  ${d.rev
    ? `<div class="card flat">${rightPicker(d.right)}</div><button class="btn wide" data-act="next">${G.round >= G.total ? 'Vedi la classifica' : 'Avanti'}</button>`
    : `${say('Ognuno dica quale pensa sia falsa, poi svelo!', 48)}<button class="btn violet wide" data-act="rev">Svela la bugia</button>`}`, {
    sel: a => { if (d.rev) return; d.sel = +a; $$('.stmt').forEach((e, i) => e.classList.toggle('sel', i === d.sel)); },
    rev: () => { d.rev = true; sfx('ko'); bugiaView(true); },
    tog: toggleRight,
    next: quickNext,
  }, keep);
}

/* ---------- Più vicino vince ---------- */
const VQ = [
  { q: 'Quanto pesa?', val: p => p.w, unit: 'kg', show: v => kg(v), diff: v => kg(round1(v)), dec: true },
  { q: 'Quanto è alto?', val: p => p.a, unit: 'm', show: v => mt(v), diff: v => mt(round1(v)), dec: true },
  { q: 'Che numero ha nel Pokédex?', val: p => p.n, unit: '', show: v => `N.${fmt(v, 0)}`, diff: v => fmt(v, 0), dec: false },
];
function vicinoStart() {
  const p = pick(pool());
  preload(p);
  G.d = { p, Q: pick(VQ), g: [], cur: 0 };
  vicinoAsk();
}
function vicinoAsk() {
  const d = G.d, i = d.cur;
  gview(`${gtop(i)}<div class="card" style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center"><p class="h2" style="font-size:24px">${d.Q.q}</p>${pk(d.p, 'l')}<p class="pname">${esc(d.p.nm)}</p>${chips(d.p)}</div>
  ${say(`Tocca a <b>${esc(pname(i))}</b>: scrivi la tua stima senza farla vedere agli altri.`, 48)}
  <div class="row"><input class="field grow" id="num" type="text" inputmode="${d.Q.dec ? 'decimal' : 'numeric'}" placeholder="La stima di ${esc(pname(i))}" autocomplete="off" enterkeyhint="done" aria-label="La tua stima">${d.Q.unit ? `<span class="h2">${d.Q.unit}</span>` : ''}</div>
  <button class="btn green wide" data-act="ok">Conferma la stima</button>`, { ok: vicinoSave, _enter: vicinoSave }, i > 0);
}
function vicinoSave() {
  const d = G.d, raw = ($('#num').value || '').replace(/\s/g, '').replace(',', '.');
  const v = parseFloat(raw);
  if (!isFinite(v) || v < 0) { toast('Scrivi un numero', 'ko'); return; }
  d.g[d.cur] = d.Q.dec ? v : Math.round(v);
  d.cur++;
  if (d.cur < N()) { toast(`Stima salvata! Ora tocca a ${pname(d.cur)}`); vicinoAsk(); }
  else vicinoReveal();
}
function vicinoReveal() {
  const d = G.d, T = d.Q.val(d.p);
  const dist = d.g.map(v => Math.abs(v - T));
  const order = SET.players.map((_, i) => i).sort((a, b) => dist[a] - dist[b]);
  const best = dist[order[0]];
  const pts = SET.players.map(() => 0);
  order.forEach(i => { if (dist[i] === best) pts[i] = best < 1e-9 ? 5 : 3; });
  if (N() >= 3) {
    const sec = order.find(i => dist[i] > best);
    if (sec != null) order.forEach(i => { if (dist[i] === dist[sec]) pts[i] = 1; });
  }
  pts.forEach((x, i) => add(i, x));
  const max = Math.max(T, ...d.g) * 1.12 || 1;
  const pos = v => Math.min(100, (v / max) * 100);
  const line = `<div class="nline"><div class="track"></div><div class="truth" style="left:${pos(T)}%"></div>${d.g.map((v, i) => `<div class="mk" style="left:${pos(v)}%;animation-delay:${i * 150}ms">${avatar(i)}<i></i></div>`).join('')}</div><div class="row small" style="justify-content:space-between;margin:0 4px"><span>0</span><span>Barra gialla = risposta giusta</span><span>${d.Q.diff(max)}</span></div>`;
  const ranks = order.map(i => `<div class="rank${pts[i] >= 3 ? ' first' : ''}">${avatar(i)}<div class="grow"><b>${esc(pname(i))}: ${d.Q.show(d.g[i])}</b><div class="small">${dist[i] < 1e-9 ? 'Centro perfetto!' : `sbagliato di ${d.Q.diff(dist[i])}`}</div></div><span class="pts">+${pts[i]}</span></div>`).join('');
  roundEnd({ title: `${d.Q.q} ${d.Q.show(T)}`, p: d.p, extra: `<div class="card flat" style="display:flex;flex-direction:column;gap:8px">${line}${ranks}</div>` });
}

/* ================= avvio ================= */
(async () => {
  try {
    await loadData();
    home();
  } catch (e) {
    app.innerHTML = '<div class="card center" style="margin-top:40px"><p class="h2">Non riesco a caricare i dati</p><p style="margin-top:8px">Controlla la connessione e riapri l’app.</p></div>';
  }
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
