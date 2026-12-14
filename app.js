/* Loadout — daily log for diet, training and wellbeing. Everything is stored on this device (localStorage). */
(() => {
'use strict';

/* =========================================================================
   Utilities
   ========================================================================= */
const DEF = window.RS_DEFAULTS;
const root = document.documentElement;
const P = new URLSearchParams(location.search);
const DEMO = P.has('demo');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const fmt = (n, d = 1) => (n == null || !Number.isFinite(n)) ? '–' : n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmt0 = n => fmt(n, 0);
const vin = n => n == null ? '' : String(n).replace('.', ',');
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const uid = () => Math.random().toString(36).slice(2, 9);
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'x';
const avg = a => { const v = a.filter(x => x != null && Number.isFinite(x)); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const sum = a => a.reduce((s, x) => s + (x || 0), 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* dates: local ISO strings, noon to dodge DST */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const ddiff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const todayIso = () => iso(new Date());
const wd = s => (pd(s).getDay() + 6) % 7;
const weekStart = s => add(s, -wd(s));
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MESI3 = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
const GG = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
const dLabel = s => { const d = pd(s); return `${d.getDate()} ${MESI[d.getMonth()]}`; };
const dShort = s => { const d = pd(s); return `${d.getDate()} ${MESI3[d.getMonth()]}`; };
const dFull = s => { const d = pd(s); return `${GIORNI[wd(s)]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`; };
const hm = h => { if (h == null) return '–'; const m = Math.round(h * 60); return `${Math.floor(m / 60)}h ${pad(m % 60)}`; };

/* seeded random for the demo */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* =========================================================================
   Icons
   ========================================================================= */
const ICONS = {
  today: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12.5l2 2 4-4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  chart: '<path d="M3.5 3.5v17h17"/><path d="M7.5 15l4-4.5 3 3 5-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  half: '<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/>',
  swap: '<path d="M6 8h12l-3-3M18 16H6l3 3"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  moon: '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 10a5 5 0 0 1 7 0M12 10.5l1.2-1.8"/>',
  run: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2.5V21M6 12l3-3.5 4 1 2.5 3 3 1M11 15l-1.5-5"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="M7.5 9.5l7 7"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  note: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11"/>',
  timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.5h4"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.8 0-1 .8-1.6 1.8-1.6h2.2a3.8 3.8 0 0 0 3.8-3.8C20.5 6.6 16.7 3.5 12 3.5z"/><circle cx="7.5" cy="11" r=".8"/><circle cx="10" cy="7.5" r=".8"/><circle cx="14.5" cy="7.5" r=".8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.6-2.4 2-2.4 3.6M12 16.8h.01"/>',
  report: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  flame: '<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-9-1 2-2 3-3.5 3.5C9 8 9 6 9 5c-2 2-3 5-3 10a6 6 0 0 0 6 6z"/>'
};
const I = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* =========================================================================
   Constants
   ========================================================================= */
const THEMES = [
  { id: 'ferro', name: 'Ferro', desc: 'Predefinito · sala pesi: grafite, rosso, maiuscole alte', sw: ['#f3f3f4', '#ffffff', '#c8102e', '#141417'], swd: ['#0e0f11', '#17181b', '#ff3347', '#f0f0f2'] },
  { id: 'log', name: 'Log', desc: 'Come l’MTG Match Log: pulito, blu', sw: ['#f2f4f7', '#ffffff', '#2a59c9', '#131a25'], swd: ['#0e131a', '#161d27', '#83a8ff', '#e3e8ef'] },
  { id: 'carbon', name: 'Carbon', desc: 'Palestra: nero e lime, titoli condensati', sw: ['#f3f4f1', '#ffffff', '#4d7c0f', '#121410'], swd: ['#0a0b0d', '#141619', '#c6f135', '#eef0f2'] },
  { id: 'diario', name: 'Diario', desc: 'Carta calda e titoli serif', sw: ['#f4efe6', '#fffcf6', '#b4532a', '#2a241d'], swd: ['#1a1612', '#231e18', '#e98a5f', '#efe6d8'] },
  { id: 'clinica', name: 'Clinica', desc: 'App salute: verde acqua, card morbide', sw: ['#f2f6f7', '#ffffff', '#0f766e', '#0f1f24'], swd: ['#0b1416', '#12201f', '#3cc7b5', '#e2eeee'] },
  { id: 'sport', name: 'Sport', desc: 'Energico: gradiente arancio-magenta', sw: ['#f6f6f8', '#ffffff', '#e8501a', '#111118'], swd: ['#0d0d14', '#17171f', '#ff7a45', '#f1f1f5'] },
  { id: 'aurora', name: 'Aurora', desc: 'Notte, vetro e gradiente viola-azzurro', sw: ['#eef0fb', '#ffffff', '#6d4bea', '#17163a'], swd: ['#0b0a1a', '#16142e', '#a78bfa', '#ecebff'] },
  { id: 'swiss', name: 'Swiss', desc: 'Bianco e nero, un rosso, numeri grandi', sw: ['#f4f3ef', '#ffffff', '#e0241b', '#0d0d0d'], swd: ['#0b0b0b', '#151515', '#ff3b30', '#f2f2ee'] },
  { id: 'pastello', name: 'Pastello', desc: 'Lilla e pesca, tutto arrotondato', sw: ['#f6f2fb', '#ffffff', '#7b5cd6', '#2b2340'], swd: ['#16131e', '#1f1a2b', '#c4b0ff', '#f0ebfa'] },
  { id: 'bosco', name: 'Bosco', desc: 'Sabbia, verde oliva e senape', sw: ['#efeee6', '#fbfaf4', '#4a6a2e', '#1d2417'], swd: ['#11140e', '#1a1e15', '#a8c97f', '#e9ecdf'] },
  { id: 'terminale', name: 'Terminale', desc: 'Da smanettoni: numeri monospace, ambra', sw: ['#f3f1e9', '#fbfaf6', '#9a5700', '#1d1f1a'], swd: ['#0b0d0b', '#111511', '#ffb000', '#d8e6d2'] }
];
const FONTS = {
  log: 'family=Archivo:wght@600;800&family=Inter:wght@400;500;600;700',
  carbon: 'family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600;700',
  diario: 'family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700',
  clinica: 'family=Manrope:wght@400;500;600;700;800',
  sport: 'family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600;700',
  aurora: 'family=Outfit:wght@500;700&family=Inter:wght@400;500;600;700',
  swiss: 'family=Inter+Tight:wght@700;800&family=Inter:wght@400;500;600;700',
  pastello: 'family=Nunito:wght@400;500;600;700;800',
  bosco: 'family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600;700',
  ferro: 'family=Oswald:wght@500;600&family=Inter:wght@400;500;600;700',
  terminale: 'family=JetBrains+Mono:wght@500;700&family=IBM+Plex+Sans:wght@400;500;600;700'
};
const MSTAT = [
  { id: 'ok', icon: 'check', label: 'Come da piano', score: 1 },
  { id: 'part', icon: 'half', label: 'Parziale (sazio)', score: 1 },
  { id: 'var', icon: 'swap', label: 'Con modifiche', score: 0.5 },
  { id: 'skip', icon: 'x', label: 'Saltato', score: 0 }
];
const MSCORE = Object.fromEntries(MSTAT.map(m => [m.id, m.score]));
const MFACTOR = { ok: 1, part: 0.5, var: 1, skip: 0 };
const CARDIO = [
  { id: 'fasted', name: 'A digiuno', long: 'A digiuno (prima di colazione)' },
  { id: 'prelunch', name: 'Prima di pranzo', long: 'Prima di pranzo' },
  { id: 'postwo', name: 'Post-WO', long: 'Dopo l’allenamento' },
  { id: 'walk', name: 'Passeggiata', long: 'Passeggiata' },
  { id: 'other', name: 'Altro', long: 'Altro momento' }
];
const BIO = [
  { id: 'mood', name: 'Umore', lo: 'giù', hi: 'ottimo', pol: 1 },
  { id: 'energy', name: 'Energia', lo: 'scarico', hi: 'carico', pol: 1 },
  { id: 'hunger', name: 'Fame', lo: 'nessuna', hi: 'tanta', pol: 0 },
  { id: 'digest', name: 'Digestione', lo: 'pesante', hi: 'perfetta', pol: 1 },
  { id: 'stress', name: 'Stress', lo: 'basso', hi: 'alto', pol: -1 },
  { id: 'recov', name: 'Recupero', lo: 'a pezzi', hi: 'fresco', pol: 1 }
];
/* chart series slots follow the entity, never the rank */
const BIO_COL = { mood: 'var(--s1)', energy: 'var(--s2)', hunger: 'var(--s3)', digest: 'var(--s4)', stress: 'var(--s5)', recov: 'var(--s6)' };
const CARDIO_COL = { fasted: 'var(--s1)', prelunch: 'var(--s2)', postwo: 'var(--s3)', walk: 'var(--s4)', other: 'var(--s5)' };
const SESS_COL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)'];
const RANGES = [{ v: 30, l: '30 g' }, { v: 90, l: '3 mesi' }, { v: 180, l: '6 mesi' }, { v: 365, l: '1 anno' }, { v: 0, l: 'Tutto' }];

/* =========================================================================
   Storage
   ========================================================================= */
const PFX = 'restart.v1.';
const MEM = new Map();
let lsOK = !DEMO;
try { if (lsOK) { localStorage.setItem(PFX + '_t', '1'); localStorage.removeItem(PFX + '_t'); } } catch (e) { lsOK = false; }
const db = {
  get(k) { if (!lsOK) return MEM.has(k) ? clone(MEM.get(k)) : null; try { const v = localStorage.getItem(PFX + k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } },
  set(k, v) { if (!lsOK) { MEM.set(k, clone(v)); return true; } try { localStorage.setItem(PFX + k, JSON.stringify(v)); return true; } catch (e) { toast('Memoria del telefono piena: esporta un backup'); return false; } },
  del(k) { if (!lsOK) { MEM.delete(k); return; } try { localStorage.removeItem(PFX + k); } catch (e) {} },
  keys() { if (!lsOK) return [...MEM.keys()]; const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PFX)) out.push(k.slice(PFX.length)); } return out; },
  bytes() { if (!lsOK) { let m = 0; for (const [k, v] of MEM) m += JSON.stringify(v).length + k.length; return m * 2; } let n = 0; for (const k of this.keys()) n += (localStorage.getItem(PFX + k) || '').length + k.length; return n * 2; }
};

const DEFAULT_CFG = {
  theme: 'ferro', mode: 'dark', pattern: 'program', start: null, startSession: 'd1', restSec: 150, name: '',
  show: { bp: true, rhr: true, steps: true, waist: true }, lastBackup: null, created: null
};
let CFG, PROGRAMS, DIETS, QUESTIONS, DAYS = {};

function load() {
  CFG = Object.assign(clone(DEFAULT_CFG), db.get('cfg') || {});
  CFG.show = Object.assign({}, DEFAULT_CFG.show, CFG.show || {});
  PROGRAMS = db.get('programs') || { [DEF.program.id]: Object.assign(clone(DEF.program), { from: null }) };
  DIETS = db.get('diets') || { [DEF.diet.id]: Object.assign(clone(DEF.diet), { from: null }) };
  QUESTIONS = db.get('questions') || [];
  DAYS = {};
  for (const k of db.keys()) if (k.startsWith('d.')) { const v = db.get(k); if (v) DAYS[k.slice(2)] = v; }
  if (!CFG.start) { CFG.start = todayIso(); CFG.created = Date.now(); saveCfg(); }
}
const saveCfg = () => db.set('cfg', CFG);
const savePrograms = () => { db.set('programs', PROGRAMS); invalidate(); };
const saveDiets = () => db.set('diets', DIETS);
const saveQuestions = () => db.set('questions', QUESTIONS);

function prune(o) {
  if (Array.isArray(o)) {
    const a = o.map(x => { const p = prune(x); return p === undefined ? null : p; });
    while (a.length && a[a.length - 1] == null) a.pop();
    return a.length ? a : undefined;
  }
  if (o && typeof o === 'object') {
    const r = {};
    for (const [k, v] of Object.entries(o)) { const p = prune(v); if (p !== undefined && p !== null && p !== '') r[k] = p; }
    return Object.keys(r).length ? r : undefined;
  }
  return o;
}
const isEmptyDay = d => !prune(Object.assign({}, d, { date: undefined, u: undefined }));

const day = date => DAYS[date] || null;
const dayW = date => DAYS[date] || (DAYS[date] = { date });
const pending = new Set();
let saveTimer = null;
function touch(date) {
  const d = DAYS[date]; if (d) d.u = Date.now();
  pending.add(date); invalidate();
  clearTimeout(saveTimer); saveTimer = setTimeout(flush, 300);
}
function flush() {
  clearTimeout(saveTimer);
  for (const date of pending) {
    const d = DAYS[date];
    if (!d || isEmptyDay(d)) db.del('d.' + date);
    else db.set('d.' + date, Object.assign(prune(d) || {}, { date, u: d.u }));
  }
  pending.clear();
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else if (S.date !== todayIso() && S.lastToday !== todayIso()) { S.lastToday = todayIso(); S.date = todayIso(); render(); } });

function getPath(o, path) { return path.split('.').reduce((a, k) => a == null ? undefined : a[k], o); }
function setPath(o, path, v) {
  const ks = path.split('.');
  let cur = o;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i], nextIsIdx = /^\d+$/.test(ks[i + 1]);
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = nextIsIdx ? [] : {};
    cur = cur[k];
  }
  const last = ks[ks.length - 1];
  if (v == null || v === '') { if (Array.isArray(cur)) cur[last] = null; else delete cur[last]; }
  else cur[last] = v;
}

/* =========================================================================
   Plans: program / diet in force on a date, rotation projection
   ========================================================================= */
function inForce(map, date) {
  let best = null;
  for (const p of Object.values(map)) if (!p.from || p.from <= date) if (!best || (p.from || '') > (best.from || '')) best = p;
  return best || Object.values(map)[0];
}
const programAt = date => inForce(PROGRAMS, date);
const dietAt = date => inForce(DIETS, date);
function progFor(date) { const d = day(date); return (d && d.w && d.w.prog && PROGRAMS[d.w.prog]) || programAt(date); }
const sessionOf = (prog, id) => prog.sessions.find(s => s.id === id) || null;
function nextSession(prog, id) {
  const s = prog.sessions; if (!s.length) return null;
  const i = s.findIndex(x => x.id === id);
  if (i < 0) return (s.find(x => x.id === CFG.startSession) || s[0]).id;
  return s[(i + 1) % s.length].id;
}

let typedCache = null, wDatesCache = null;
const planCache = new Map(), memo = new Map();
function invalidate() { typedCache = null; wDatesCache = null; planCache.clear(); memo.clear(); }
const typed = date => { const d = DAYS[date]; return d && (d.type === 'on' || d.type === 'off') ? d : null; };
function typedDates() { return typedCache || (typedCache = Object.keys(DAYS).filter(typed).sort()); }
function lastSessionBefore(date) {
  const list = typedDates();
  for (let i = list.length - 1; i >= 0; i--) { if (list[i] >= date) continue; const d = DAYS[list[i]]; if (d.type === 'on' && d.session) return d.session; }
  return null;
}
function suggestSession(date) { const prog = programAt(date); const last = lastSessionBefore(date); return last ? nextSession(prog, last) : (sessionOf(prog, CFG.startSession) ? CFG.startSession : prog.sessions[0]?.id); }

function plan(date) {
  if (planCache.has(date)) return planCache.get(date);
  const r = computePlan(date); planCache.set(date, r); return r;
}
function stepPlan(st, prog) {
  const next = st.last ? nextSession(prog, st.last) : (sessionOf(prog, CFG.startSession) ? CFG.startSession : prog.sessions[0]?.id);
  if (CFG.pattern === 'free') return { type: null, session: next, last: st.last };
  if (CFG.pattern === 'alt') return st.type === 'on' ? { type: 'off', session: null, last: st.last } : { type: 'on', session: next, last: next };
  if (st.type === 'on') {
    const pat = prog.pattern || [];
    const i = st.session ? pat.indexOf(st.session) : -1;
    if (i >= 0 && pat[(i + 1) % pat.length] === 'rest') return { type: 'off', session: null, last: st.last };
  }
  return { type: 'on', session: next, last: next };
}
function computePlan(date) {
  const t = typed(date);
  if (t) return { type: t.type, session: t.type === 'on' ? (t.session || null) : null, actual: true };
  const list = typedDates();
  let lo = 0, hi = list.length - 1, idx = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] < date) { idx = m; lo = m + 1; } else hi = m - 1; }
  /* anchor: the last day you actually marked, unless the program start date comes after it */
  const anchor = idx >= 0 ? list[idx] : null, startOk = CFG.start <= date;
  let st, cur;
  if (anchor && (!startOk || anchor >= CFG.start)) {
    const ad = DAYS[anchor];
    st = { type: ad.type, session: ad.type === 'on' ? ad.session : null, last: ad.type === 'on' && ad.session ? ad.session : lastSessionBefore(anchor) };
    cur = anchor;
  } else if (startOk) {
    const p0 = programAt(CFG.start);
    const first = sessionOf(p0, CFG.startSession) ? CFG.startSession : (p0.sessions[0] && p0.sessions[0].id);
    st = CFG.pattern === 'free' ? { type: null, session: first, last: null } : { type: 'on', session: first, last: first };
    cur = CFG.start;
    if (date === CFG.start) return { type: st.type, session: first, actual: false };
  } else return { type: null, session: null, actual: false };
  let guard = 0;
  while (cur < date && guard++ < 3000) { cur = add(cur, 1); st = stepPlan(st, programAt(cur)); }
  return { type: st.type, session: st.session, actual: false };
}
function effType(date) { const d = day(date); return (d && d.type) || plan(date).type; }

/* =========================================================================
   Metrics
   ========================================================================= */
const mealsFor = (diet, type) => diet.meals.filter(m => m.days === 'both' || m.days === type);
const slotsFor = (diet, type) => diet.supplements.filter(s => s.days === 'both' || s.days === type);
const typeKey = date => effType(date) === 'on' ? 'on' : 'off';

function dietStats(date) {
  const d = day(date); const diet = dietAt(date); const tk = typeKey(date);
  const meals = mealsFor(diet, tk); const tg = diet.targets[tk];
  let n = 0, s = 0, skip = 0, vr = 0; const est = { c: 0, p: 0, f: 0 };
  for (const m of meals) {
    const st = d && d.meals && d.meals[m.id] && d.meals[m.id].s;
    if (!st) continue;
    n++; s += MSCORE[st]; if (st === 'skip') skip++; if (st === 'var') vr++;
    const k = MFACTOR[st]; est.c += m.macro.c * k; est.p += m.macro.p * k; est.f += m.macro.f * k;
  }
  est.kcal = est.c * 4 + est.p * 4 + est.f * 9;
  const extra = !!(d && d.extra && d.extra.on);
  return { logged: n, total: meals.length, score: n ? s / n : null, skip, vr, est, tg, extra, meals, tk };
}
function suppStats(date) {
  const d = day(date); const diet = dietAt(date); const slots = slotsFor(diet, typeKey(date));
  let tot = 0, got = 0;
  for (const sl of slots) {
    const any = sl.items.some(it => d && d.supps && d.supps[it.id]);
    if (sl.conditional && !any) continue;
    for (const it of sl.items) { tot++; if (d && d.supps && d.supps[it.id]) got++; }
  }
  return { tot, got, pct: tot ? got / tot : null };
}
function sleepHours(sl) {
  if (!sl) return null;
  if (sl.h != null) return sl.h;
  if (!sl.bed || !sl.wake) return null;
  const [a, b] = sl.bed.split(':').map(Number), [c, e] = sl.wake.split(':').map(Number);
  let m = (c * 60 + e) - (a * 60 + b); if (m <= 0) m += 1440;
  return m / 60;
}
function cardioOf(d) {
  if (!d || !d.cardio) return [];
  return CARDIO.filter(m => d.cardio[m.id]).map(m => ({ id: m.id, name: m.name, min: d.cardio[m.id].min || null, bpm: d.cardio[m.id].bpm || null }));
}
const e1rm = (kg, r) => (kg > 0 && r > 0) ? kg * (1 + r / 30) : null;
function setsOf(d, exId) { const e = d && d.w && d.w.ex && d.w.ex[exId]; return (e && e.s) ? e.s.map(s => s || {}) : []; }
const hasSet = s => s && (s.kg != null || s.r != null);
function wDates() { return wDatesCache || (wDatesCache = Object.keys(DAYS).filter(k => DAYS[k].w && DAYS[k].w.ex && Object.values(DAYS[k].w.ex).some(e => e && e.s && e.s.some(hasSet))).sort()); }
function lastEx(exId, before) {
  const key = 'last|' + exId + '|' + before; if (memo.has(key)) return memo.get(key);
  const list = wDates(); let r = null;
  for (let i = list.length - 1; i >= 0; i--) { if (list[i] >= before) continue; const s = setsOf(DAYS[list[i]], exId).filter(hasSet); if (s.length) { r = { date: list[i], sets: setsOf(DAYS[list[i]], exId) }; break; } }
  memo.set(key, r); return r;
}
function bestE1(exId, before) {
  const key = 'best|' + exId + '|' + before; if (memo.has(key)) return memo.get(key);
  let b = null;
  for (const k of wDates()) { if (k >= before) break; for (const s of setsOf(DAYS[k], exId)) { const v = e1rm(s.kg, s.r); if (v && (b == null || v > b)) b = v; } }
  memo.set(key, b); return b;
}
function topSet(sets) { let t = null; for (const s of sets) if (s.kg != null && (t == null || s.kg > t.kg || (s.kg === t.kg && (s.r || 0) > (t.r || 0)))) t = s; return t; }
const setTxt = s => `${s.kg != null ? fmt(s.kg, s.kg % 1 ? 1 : 0) : '–'}×${s.r != null ? s.r : '–'}`;
function weightSeries() {
  const key = 'wser'; if (memo.has(key)) return memo.get(key);
  const ds = Object.keys(DAYS).filter(k => DAYS[k].wt != null).sort();
  let t = null, prev = null;
  const out = ds.map(k => { const w = DAYS[k].wt; if (t == null) t = w; else { const a = 1 - Math.pow(0.9, Math.max(1, ddiff(prev, k))); t += a * (w - t); } prev = k; return { date: k, w, t }; });
  memo.set(key, out); return out;
}
function trendAt(date) { const s = weightSeries(); let r = null; for (const p of s) { if (p.date > date) break; r = p; } return r; }
function completion(date) {
  const d = day(date) || {}; const eff = effType(date);
  const ds = dietStats(date); const water = dietAt(date).water;
  const items = [
    !!d.type,
    ds.total > 0 && ds.logged === ds.total,
    suppStats(date).got > 0,
    (d.water || 0) >= water.min,
    d.wt != null,
    sleepHours(d.sleep) != null,
    !!(d.bio && Object.keys(d.bio).length >= 3),
    !!(d.cardio && Object.keys(d.cardio).length)
  ];
  if (eff === 'on') items.push(!!(d.w && (d.w.done || (d.w.ex && Object.values(d.w.ex).some(e => e && e.s && e.s.some(hasSet))))));
  return { done: items.filter(Boolean).length, total: items.length };
}
function bpClass(s, d) {
  if (!s || !d) return null;
  if (s >= 135 || d >= 85) return { cls: 'bad', label: 'Sopra 135/85' };
  if (s >= 120 || d >= 70) return { cls: 'warn', label: 'Elevata' };
  return { cls: 'good', label: 'Non elevata' };
}
function adhBadge(score) {
  if (score == null) return '<span class="badge">da compilare</span>';
  const p = Math.round(score * 100);
  const cls = p >= 90 ? 'good' : p >= 70 ? 'warn' : 'bad';
  const icon = p >= 90 ? '✓' : p >= 70 ? '!' : '✕';
  return `<span class="badge ${cls}">${icon} ${p}%</span>`;
}
const adhColor = s => s == null ? null : s >= 0.9 ? 'var(--good)' : s >= 0.7 ? 'var(--warning)' : 'var(--critical)';

/* =========================================================================
   UI state & generic helpers
   ========================================================================= */
const S = {
  tab: P.get('tab') || 'oggi', date: todayIso(), lastToday: todayIso(), month: todayIso().slice(0, 7),
  range: 90, open: new Set(), bioOn: new Set(['mood', 'energy', 'digest']), exPick: null, pixMetric: 'diet',
  timer: null, reportWeek: null, sheet: null, bp2: false
};
try { const u = JSON.parse(sessionStorage.getItem('restart.ui') || 'null'); if (u && u.day === todayIso() && !P.get('tab')) { S.tab = u.tab || S.tab; S.date = u.date || S.date; } } catch (e) {}
function saveUi() { try { sessionStorage.setItem('restart.ui', JSON.stringify({ tab: S.tab, date: S.date, day: todayIso() })); } catch (e) {} }

let toastT;
function toast(msg) { const t = $('#toast'); t.innerHTML = `<div class="toast">${esc(msg)}</div>`; clearTimeout(toastT); toastT = setTimeout(() => { t.innerHTML = ''; }, 2200); }

function applyTheme() {
  const th = P.get('theme') || CFG.theme;
  const md = P.get('mode') || CFG.mode;
  const dark = md === 'dark' || (md === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = FONTS[th] ? th : 'ferro';
  root.dataset.mode = dark ? 'dark' : 'light';
  const href = `https://fonts.googleapis.com/css2?${FONTS[root.dataset.theme]}&display=swap`;
  const l = $('#fontlink'); if (l && l.getAttribute('href') !== href) l.setAttribute('href', href);
  requestAnimationFrame(() => { const bg = getComputedStyle(root).getPropertyValue('--bg').trim(); $$('meta[name="theme-color"]').forEach(m => m.setAttribute('content', bg)); });
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { applyTheme(); render(); });

function ring(done, total) {
  const r = 19, c = 2 * Math.PI * r, f = total ? done / total : 0;
  return `<svg class="ring" viewBox="0 0 46 46" aria-label="${done} su ${total} completati"><circle class="bg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5"/><circle class="fg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 23 23)"/><text x="23" y="27" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${done}/${total}</text></svg>`;
}
function scaleRow(b, val, path, extra = '') {
  const btns = [1, 2, 3, 4, 5].map(n => {
    const cls = val === n ? 'sel ' + (b.pol === 0 ? '' : 'v' + (b.pol > 0 ? n : 6 - n)) : '';
    return `<button class="${cls}" data-act="scale" data-f="${path}" data-v="${n}" ${extra} aria-label="${esc(b.name)} ${n}">${n}</button>`;
  }).join('');
  return `<div class="scale-row"><div class="nm">${esc(b.name)}<small>1 ${esc(b.lo)} · 5 ${esc(b.hi)}</small></div><div class="scale ${b.pol === 0 ? 'neutral' : ''}">${btns}</div></div>`;
}
const field = (label, path, val, o = {}) => `<label class="field"><span>${esc(label)}</span>${o.unit ? '<div class="unit">' : ''}<input class="inp ${o.cls || ''}" ${o.type === 'time' ? 'type="time"' : `inputmode="${o.mode || 'decimal'}"`} data-f="${path}" data-t="${o.t || 'num'}" value="${esc(o.type === 'time' ? (val || '') : vin(val))}" placeholder="${esc(o.ph || '')}" autocomplete="off">${o.unit ? `<em>${o.unit}</em></div>` : ''}</label>`;
function tagFor(date, cls = 't') {
  const p = plan(date);
  if (p.type === 'on') { const s = p.session && sessionOf(progFor(date), p.session); return `<span class="${cls} on ${p.actual ? '' : 'plan'}">${esc(s ? s.code : 'ON')}</span>`; }
  if (p.type === 'off') return `<span class="${cls} off ${p.actual ? '' : 'plan'}">OFF</span>`;
  return `<span class="${cls}"></span>`;
}

/* =========================================================================
   Top bars
   ========================================================================= */
function topDate(label) {
  const date = S.date, t = todayIso();
  const rel = date === t ? 'Oggi' : date === add(t, -1) ? 'Ieri' : date === add(t, 1) ? 'Domani' : cap(GIORNI[wd(date)]);
  const ws = weekStart(date);
  const strip = [...Array(7)].map((_, i) => {
    const x = add(ws, i);
    return `<button class="wd ${x === date ? 'sel' : ''} ${x === t ? 'today' : ''}" data-act="go-date" data-d="${x}" aria-label="${dFull(x)}"><span class="l">${GG[i]}</span><span class="n">${pd(x).getDate()}</span>${tagFor(x)}</button>`;
  }).join('');
  const back = date !== t ? ` · <button class="linkbtn" data-act="go-date" data-d="${t}">torna a oggi</button>` : '';
  return `<div class="top-row">
    <button class="iconbtn" data-act="day-shift" data-n="-1" aria-label="Giorno precedente">${I('chevL')}</button>
    <div class="top-title"><div class="eyebrow">${esc(label)} · ${rel}${back}</div><h1>${dLabel(date)} <span class="muted" style="font-weight:600;font-size:15px">${pd(date).getFullYear() !== pd(t).getFullYear() ? pd(date).getFullYear() : ''}</span></h1></div>
    <button class="iconbtn" data-act="day-shift" data-n="1" aria-label="Giorno successivo">${I('chevR')}</button>
  </div><div class="weekstrip">${strip}</div>`;
}
const topSimple = (title, eyebrow, right = '') => `<div class="top-row"><div class="top-title" style="text-align:left"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1></div>${right}</div>`;

/* =========================================================================
   View: Oggi
   ========================================================================= */
function vToday() {
  const date = S.date, d = day(date) || {}, pl = plan(date);
  return [backupBanner(), cardDay(date, d, pl), cardCardio(date, d), cardDiet(date, d), cardSupps(date, d), cardWater(date, d), cardBody(date, d), cardSleep(date, d), cardBio(date, d), cardNotes(date, d)].join('');
}
function backupBanner() {
  if (DEMO) return '';
  const n = Object.keys(DAYS).length; if (n < 5) return '';
  const last = CFG.lastBackup ? ddiff(CFG.lastBackup.slice(0, 10), todayIso()) : 999;
  if (last < 14) return '';
  return `<div class="banner">${I('download')}<div class="grow">${CFG.lastBackup ? `Ultimo backup ${last} giorni fa.` : 'Non hai ancora fatto un backup.'} I dati sono solo su questo telefono.</div><button class="btn sm" data-act="export">Backup</button></div>`;
}
function cardDay(date, d, pl) {
  const prog = progFor(date);
  const actual = d.type || null, eff = actual || pl.type;
  const sid = d.session || (eff === 'on' ? (pl.session || suggestSession(date)) : null);
  const sess = sid ? sessionOf(prog, sid) : null;
  const title = eff === 'on' ? (sess ? `${sess.code} · ${sess.name}` : 'Allenamento') : eff === 'off' ? 'Giorno off' : 'Che giornata è?';
  const sub = actual ? (eff === 'on' ? 'Giorno di allenamento' : 'Riposo: mezz’ora di cardio o una passeggiata, se hai voglia')
    : pl.type ? 'Previsto dal programma · tocca per confermare' : 'Scegli il tipo di giornata';
  const cmp = completion(date);
  let body = '';
  if (eff === 'on') {
    const chips = prog.sessions.map(s => `<button class="chip ${s.id === sid ? 'sel' : ''}" data-act="set-session" data-v="${s.id}"><span class="k">${esc(s.code)}</span> ${esc(s.name)}</button>`).join('');
    const ex = d.w && d.w.ex ? Object.values(d.w.ex).filter(e => e && e.s && e.s.some(hasSet)).length : 0;
    const nsets = d.w && d.w.ex ? sum(Object.values(d.w.ex).map(e => e && e.s ? e.s.filter(hasSet).length : 0)) : 0;
    const status = d.w && d.w.done ? `✓ Completato · ${ex} esercizi · ${nsets} serie` : ex ? `In corso · ${ex}/${sess ? sess.exercises.length : '?'} esercizi · ${nsets} serie` : '';
    body = `<div class="chips" style="margin-top:10px">${chips}</div>
      <button class="btn block" style="margin-top:10px" data-act="tab" data-v="allena">${I('dumbbell')} Apri la scheda ${sess ? esc(sess.code) : ''}</button>
      <div class="hint">${sess && sess.prewo ? `Pre-WO ${esc(sess.prewo)}. ` : ''}${status}</div>`;
  } else if (eff === 'off') {
    const nx = suggestSession(add(date, 1));
    const ns = nx && sessionOf(programAt(add(date, 1)), nx);
    body = `<div class="hint">${ns ? `Prossimo allenamento: <b>${esc(ns.code)} · ${esc(ns.name)}</b>` : ''}</div>`;
  }
  const tm = plan(add(date, 1));
  const tmS = tm.type === 'on' && tm.session ? sessionOf(programAt(add(date, 1)), tm.session) : null;
  const tomorrow = tm.type ? `<div class="hint">Domani: ${tm.type === 'on' ? `${tmS ? esc(tmS.code + ' · ' + tmS.name) : 'allenamento'}` : 'off'}${tm.actual ? '' : ' (previsto)'}</div>` : '';
  return `<div class="card hero">
    <div class="row"><div class="grow"><div class="eyebrow muted">Giornata</div><h2 class="hero-title">${esc(title)}</h2><div class="small muted">${esc(sub)}</div></div><span data-live="ring">${ring(cmp.done, cmp.total)}</span></div>
    <div class="seg" style="margin-top:12px">
      <button class="${actual === 'on' ? 'sel on' : ''} ${!actual && pl.type === 'on' ? 'sugg' : ''}" data-act="set-type" data-v="on">${I('dumbbell')} Allenamento</button>
      <button class="${actual === 'off' ? 'sel off' : ''} ${!actual && pl.type === 'off' ? 'sugg' : ''}" data-act="set-type" data-v="off">${I('moon')} Off</button>
    </div>${body}${tomorrow}</div>`;
}
function cardCardio(date, d) {
  const c = d.cardio || {};
  const eff = effType(date);
  const chips = CARDIO.map(m => `<button class="chip ${c[m.id] ? 'sel' : ''}" data-act="cardio" data-v="${m.id}">${esc(m.name)}</button>`).join('')
    + `<button class="chip dashed ${c.none ? 'sel' : ''}" data-act="cardio" data-v="none">Niente</button>`;
  const rows = CARDIO.filter(m => c[m.id]).map(m => `<div class="grid3" style="align-items:end;margin-top:10px"><div class="small" style="padding-bottom:10px"><b>${esc(m.long)}</b></div>
      ${field('Minuti', `cardio.${m.id}.min`, c[m.id].min, { unit: 'min', mode: 'numeric', t: 'int', ph: m.id === 'walk' ? '30' : '20' })}
      ${field('FC media', `cardio.${m.id}.bpm`, c[m.id].bpm, { unit: 'bpm', mode: 'numeric', t: 'int', ph: '115' })}</div>`).join('');
  const hint = eff === 'off' ? 'Day off: mezz’oretta di cardio o una passeggiata, se hai voglia. Non uscire apposta.' : 'LISS 20′ a 110–120 bpm, ideale a digiuno, altrimenti prima di pranzo. Post-WO 10–20′.';
  return `<div class="card"><div class="card-h"><span class="ico">${I('run')}</span><h2>Cardio</h2><span class="badge">${cardioOf(d).length ? sum(cardioOf(d).map(x => x.min || 0)) + ' min' : c.none ? 'niente' : '–'}</span></div>
    <div class="chips">${chips}</div>${rows}<div class="hint">${hint}</div></div>`;
}
function cardDiet(date, d) {
  const ds = dietStats(date);
  const eff = effType(date);
  const meals = ds.meals.map(m => {
    const md = (d.meals && d.meals[m.id]) || {};
    const open = S.open.has('meal:' + m.id);
    let bodyH = '';
    if (open) {
      const parts = m.parts.map((p, i) => {
        if (p.options.length === 1) return `<div class="part-l">${esc(p.label)}</div><div class="small">${esc(p.options[0])}</div>`;
        const sel = md.o ? md.o[i] : null;
        return `<div class="part-l">${esc(p.label)}</div><div class="chips">${p.options.map((o, j) => `<button class="chip soft ${sel === j ? 'sel' : ''}" data-act="meal-opt" data-m="${m.id}" data-p="${i}" data-o="${j}">${esc(o)}</button>`).join('')}</div>`;
      }).join('');
      bodyH = `<div class="meal-body">${parts}${m.note ? `<div class="hint">${esc(m.note)}</div>` : ''}
        <input class="inp" style="margin-top:8px" data-f="meals.${m.id}.note" data-t="str" value="${esc(md.note || '')}" placeholder="Nota: cosa hai cambiato, sensazioni, digestione…"></div>`;
    }
    const opts = m.parts.map((p, i) => md.o && md.o[i] != null && p.options.length > 1 ? p.options[md.o[i]] : null).filter(Boolean);
    return `<div class="meal"><div class="meal-h">
      <button class="meal-name" data-act="toggle-open" data-k="meal:${m.id}"><b>${esc(m.name)} <span class="muted" style="font-weight:400">${open ? '▾' : '▸'}</span></b><small>${m.when ? esc(m.when) + ' · ' : ''}C ${m.macro.c} · P ${m.macro.p} · G ${m.macro.f}${opts.length ? ' · ' + esc(opts.join(', ')) : ''}${md.note ? ' · 📝' : ''}</small></button>
      <div class="mstat">${MSTAT.map(s => `<button class="${md.s === s.id ? 'sel ' + s.id : ''}" data-act="meal-st" data-m="${m.id}" data-v="${s.id}" aria-label="${esc(m.name)}: ${s.label}" title="${s.label}">${I(s.icon)}</button>`).join('')}</div>
    </div>${bodyH}</div>`;
  }).join('');
  const ex = d.extra || {};
  return `<div class="card"><div class="card-h"><span class="ico">${I('food')}</span><h2>Dieta</h2><span data-live="adh">${adhBadge(ds.score)}</span></div>
    <div data-live="macros">${macroBars(date)}</div>
    <div class="row wrap" style="margin:10px 0 4px"><button class="chip soft" data-act="meals-all">${I('check')} Tutto come da piano</button><span class="tiny muted">${eff ? `Giornata ${eff === 'on' ? 'ON' : 'OFF'}` : 'Tipo di giornata non scelto: mostro i pasti OFF'}</span></div>
    ${meals}
    <div class="tiny muted" style="margin-top:6px">✓ come da piano · ◐ parziale (sazio) · ⇄ con modifiche · ✕ saltato. Tocca il nome per alternative e note.</div>
    <div class="sep"></div>
    <div class="row"><button class="chip ${ex.on ? 'sel' : ''}" data-act="extra">Fuori piano / extra</button><span class="tiny muted grow">cibi non previsti</span></div>
    ${ex.on ? `<input class="inp" style="margin-top:8px" data-f="extra.text" data-t="str" value="${esc(ex.text || '')}" placeholder="Cosa e quanto (es. 2 fette di pizza a cena)">` : ''}
  </div>`;
}
function macroBars(date) {
  const ds = dietStats(date);
  const b = (k, l, cls) => { const v = ds.est[k], t = ds.tg[k]; return `<div class="macro"><div class="lab"><span>${l}</span><span><b>${fmt0(v)}</b>/${t} g</span></div><div class="track ${cls}"><i style="width:${t ? clamp(v / t * 100, 0, 100) : 0}%"></i></div></div>`; };
  return `<div class="macros">${b('c', 'Carbo', 'c')}${b('p', 'Proteine', 'p')}${b('f', 'Grassi', 'f')}</div><div class="tiny muted" style="margin-top:4px">Stima dai pasti spuntati: ~${fmt0(ds.est.kcal)} kcal su ~${fmt0(ds.tg.c * 4 + ds.tg.p * 4 + ds.tg.f * 9)}</div>`;
}
function cardSupps(date, d) {
  const diet = dietAt(date); const slots = slotsFor(diet, typeKey(date)); const st = suppStats(date);
  const sp = d.supps || {};
  const rows = slots.map(sl => {
    const all = sl.items.every(it => sp[it.id]);
    return `<div style="margin-top:10px"><div class="row"><b class="grow small">${esc(sl.name)}</b><button class="chip soft ${all ? 'sel' : ''}" data-act="supp-all" data-s="${sl.id}">${all ? '✓ Presi' : 'Tutti'}</button></div>
      ${sl.when ? `<div class="tiny muted" style="margin:2px 0 4px">${esc(sl.when)}</div>` : ''}
      <div class="chips" style="margin-top:6px">${sl.items.map(it => `<button class="chip ${sp[it.id] ? 'sel' : ''}" data-act="supp" data-v="${it.id}">${esc(it.name)} <small>${esc(it.dose)}</small></button>`).join('')}</div></div>`;
  }).join('');
  return `<div class="card"><div class="card-h"><span class="ico">${I('pill')}</span><h2>Integratori</h2><span class="badge ${st.pct === 1 ? 'good' : ''}">${st.got}/${st.tot}</span></div>${rows}</div>`;
}
function cardWater(date, d) {
  const w = dietAt(date).water; const v = d.water || 0;
  return `<div class="card"><div class="card-h"><span class="ico">${I('drop')}</span><h2>Acqua e sale</h2><span class="badge ${v >= w.min ? 'good' : ''}">${v >= w.min ? '✓ ' : ''}obiettivo ${vin(w.min)}–${vin(w.max)} L</span></div>
    <div class="water"><button class="iconbtn" data-act="water" data-v="-0.25" aria-label="Togli un quarto di litro">${I('minus')}</button>
      <div class="v">${fmt(v, Math.round(v * 100) % 10 ? 2 : Math.round(v * 10) % 10 ? 1 : 0)}<small> L</small></div>
      <button class="btn sm" data-act="water" data-v="0.25">+¼ L</button><button class="btn sm" data-act="water" data-v="0.5">+½ L</button><button class="btn sm" data-act="water" data-v="1">+1 L</button></div>
    <div class="track" style="margin-top:10px"><i style="width:${clamp(v / w.max * 100, 0, 100)}%;background:var(--s1)"></i></div>
    <div class="row" style="margin-top:10px"><button class="chip ${d.salt ? 'sel' : ''}" data-act="flag" data-f="salt">${d.salt ? '✓ ' : ''}Sale messo</button><span class="tiny muted">a sensazione, ma mettilo</span></div></div>`;
}
function cardBody(date, d) {
  const sh = CFG.show;
  const bp = d.bp || {}, bp2 = d.bp2 || {};
  const extra = [sh.rhr ? field('FC a riposo', 'rhr', d.rhr, { unit: 'bpm', mode: 'numeric', t: 'int' }) : '', sh.steps ? field('Passi', 'steps', d.steps, { mode: 'numeric', t: 'int' }) : '', sh.waist ? field('Vita', 'waist', d.waist, { unit: 'cm' }) : ''].filter(Boolean);
  const bpRow = (key, o, lab) => `<div class="part-l" style="margin-top:12px">${lab} <span data-live="bp-${key}">${bpBadge(o)}</span></div><div class="grid3">
      ${field('Massima', key + '.s', o.s, { mode: 'numeric', t: 'int', ph: '120' })}${field('Minima', key + '.d', o.d, { mode: 'numeric', t: 'int', ph: '80' })}${field('Battiti', key + '.hr', o.hr, { mode: 'numeric', t: 'int', ph: '65' })}</div>`;
  return `<div class="card"><div class="card-h"><span class="ico">${I('scale')}</span><h2>Corpo</h2></div>
    <div class="grid2" style="align-items:end">${field('Peso a digiuno', 'wt', d.wt, { unit: 'kg', cls: 'big', ph: lastWeightPh(date) })}<div class="field"><span>Trend (media pesata)</span><div data-live="wtrend">${trendHtml(date)}</div></div></div>
    ${sh.bp ? bpRow('bp', bp, 'Pressione · mattina') + (S.bp2 || d.bp2 ? bpRow('bp2', bp2, 'Pressione · sera') : `<button class="linkbtn tiny" style="margin-top:6px" data-act="bp2">+ misura serale</button>`) : ''}
    ${extra.length ? `<div class="grid3" style="margin-top:12px">${extra.join('')}</div>` : ''}
  </div>`;
}
const bpBadge = o => { const c = bpClass(o && o.s, o && o.d); return c ? `<span class="badge ${c.cls}">${c.label}</span>` : ''; };
function lastWeightPh(date) { const s = weightSeries().filter(p => p.date < date); return s.length ? vin(s[s.length - 1].w) : ''; }
function trendHtml(date) {
  const t = trendAt(date); if (!t) return '<div class="muted small" style="padding:10px 0">Pesati per vedere il trend</div>';
  const t7 = trendAt(add(date, -7));
  const dl = t7 ? t.t - t7.t : null;
  return `<div style="font-size:22px;font-weight:700;line-height:1.2">${fmt(t.t, 1)} <small class="muted" style="font-size:13px">kg</small></div><div class="tiny ${dl == null ? 'muted' : ''}" style="font-weight:600;color:${dl == null ? '' : dl <= 0 ? 'var(--good-ink)' : 'var(--bad-ink)'}">${dl == null ? 'servono 7 giorni' : `${dl > 0 ? '▲ +' : '▼ '}${fmt(dl, 1)} kg in 7 giorni`}</div>`;
}
function cardSleep(date, d) {
  const sl = d.sleep || {};
  const wk = [0, 1, 2, 3].map(n => `<button class="chip ${sl.wk === n ? 'sel' : ''}" data-act="set" data-f="sleep.wk" data-v="${n}">${n === 3 ? '3+' : n}</button>`).join('');
  return `<div class="card"><div class="card-h"><span class="ico">${I('moon')}</span><h2>Sonno</h2><span class="tiny muted">notte scorsa</span></div>
    <div class="grid3" style="align-items:end">${field('A letto', 'sleep.bed', sl.bed, { type: 'time', t: 'str' })}${field('Sveglia', 'sleep.wake', sl.wake, { type: 'time', t: 'str' })}<div class="field"><span>Durata</span><div class="inp" style="display:flex;align-items:center;justify-content:center;font-weight:700" data-live="sleepdur">${hm(sleepHours(sl))}</div></div></div>
    ${scaleRow({ name: 'Qualità', lo: 'pessima', hi: 'ottima', pol: 1 }, sl.q, 'sleep.q')}
    <div class="row" style="margin-top:6px"><span class="small" style="font-weight:600;width:96px">Risvegli</span><div class="chips">${wk}</div></div></div>`;
}
function cardBio(date, d) {
  const b = d.bio || {};
  return `<div class="card"><div class="card-h"><span class="ico">${I('smile')}</span><h2>Come stai</h2><span class="tiny muted">1–5</span></div>${BIO.map(x => scaleRow(x, b[x.id], 'bio.' + x.id)).join('')}</div>`;
}
function cardNotes(date, d) {
  const open = QUESTIONS.filter(q => !q.done).length;
  return `<div class="card"><div class="card-h"><span class="ico">${I('note')}</span><h2>Note</h2></div>
    <textarea class="inp" data-f="note" data-t="str" placeholder="Com’è andata oggi? Sensazioni, imprevisti, digestione…">${esc(d.note || '')}</textarea>
    <div class="row" style="margin-top:10px"><input class="inp grow" id="q-new" placeholder="Domanda per il coach…" autocomplete="off"><button class="btn" data-act="q-add">${I('plus')}</button></div>
    <div class="hint">${open ? `${open} domand${open === 1 ? 'a aperta' : 'e aperte'} · ` : ''}<button class="linkbtn" data-act="open" data-v="questions">vedi tutte</button></div></div>`;
}

/* =========================================================================
   View: Allenamento
   ========================================================================= */
function vWorkout() {
  const date = S.date, d = day(date) || {}, pl = plan(date);
  const prog = progFor(date);
  const actual = d.type || null, eff = actual || pl.type;
  const preview = eff !== 'on';
  let sid = preview && S.previewSess ? S.previewSess : (d.w && d.w.session) || d.session || (eff === 'on' ? pl.session : null);
  if (!sid) sid = suggestSession(date);
  const sess = sessionOf(prog, sid) || prog.sessions[0];
  if (!sess) return '<div class="card empty">Nessun programma di allenamento. Aggiungine uno da Altro → Programma.</div>';
  const chips = prog.sessions.map(s => `<button class="chip ${s.id === sess.id ? 'sel' : ''}" data-act="set-session" data-v="${s.id}" data-keep="1"><span class="k">${esc(s.code)}</span> ${esc(s.name)}</button>`).join('');
  let head = '';
  if (preview) {
    head = `<div class="card hero"><div class="eyebrow muted">${eff === 'off' ? 'Giorno off' : 'Giornata non impostata'}</div><h2 class="hero-title">${eff === 'off' ? 'Oggi si recupera' : 'Ti alleni oggi?'}</h2>
      <div class="small muted">Sotto vedi in anteprima ${esc(sess.code)} · ${esc(sess.name)}. Per registrare i carichi segna la giornata come allenamento.</div>
      <button class="btn block" style="margin-top:10px" data-act="train" data-v="${sess.id}">${I('dumbbell')} Mi alleno: ${esc(sess.code)}</button></div>`;
  }
  const prios = (prog.priorities || []).filter(p => (sess.prio || []).includes(p.id));
  const prioCard = `<div class="card"><details class="fold" ${S.open.has('prio') ? 'open' : ''} data-fold="prio"><summary>Indicazioni del coach per oggi</summary>
    <div class="prose small" style="margin-top:8px">${(prog.general || []).map(g => `<p>${esc(g)}</p>`).join('')}${prios.map(p => `<p><b>${esc(p.area)}:</b> ${esc(p.text)}</p>`).join('')}</div></details></div>`;
  const exCards = sess.exercises.map((ex, i) => exCard(date, d, ex, i, preview)).join('');
  const w = d.w || {};
  const nsets = sum(sess.exercises.map(ex => setsOf(d, ex.id).filter(hasSet).length));
  const pc = (d.cardio && d.cardio.postwo) || {};
  const foot = preview ? '' : `<div class="card"><div class="card-h"><span class="ico">${I('timer')}</span><h2>Seduta</h2><span class="badge" data-live="nsets">${nsets} serie</span></div>
    <div class="grid2" style="align-items:end">
      <div class="row" style="align-items:end">${field('Inizio', 'w.start', w.start, { type: 'time', t: 'str' })}<button class="btn sm" data-act="now" data-f="w.start">ora</button></div>
      <div class="row" style="align-items:end">${field('Fine', 'w.end', w.end, { type: 'time', t: 'str' })}<button class="btn sm" data-act="now" data-f="w.end">ora</button></div>
    </div>
    ${scaleRow({ name: 'Sensazioni', lo: 'pessime', hi: 'ottime', pol: 1 }, w.feel, 'w.feel')}
    ${scaleRow({ name: 'Pump', lo: 'nullo', hi: 'enorme', pol: 1 }, w.pump, 'w.pump')}
    <div class="part-l" style="margin-top:12px">Cardio post-WO</div>
    <div class="grid2">${field('Minuti', 'cardio.postwo.min', pc.min, { unit: 'min', mode: 'numeric', t: 'int', ph: '10–20' })}${field('FC media', 'cardio.postwo.bpm', pc.bpm, { unit: 'bpm', mode: 'numeric', t: 'int', ph: '110–120' })}</div>
    <label class="field" style="margin-top:10px"><span>Note sulla seduta</span><textarea class="inp" data-f="w.note" data-t="str" placeholder="Energia, dolori, cosa chiedere al coach…">${esc(w.note || '')}</textarea></label>
    <button class="btn block ${w.done ? '' : 'primary'}" style="margin-top:12px" data-act="w-done">${w.done ? '✓ Allenamento completato · tocca per riaprire' : I('check') + ' Segna come completato'}</button>
    <div class="hint">Il coach indica max 10–14 serie allenanti per seduta.</div></div>`;
  return `${head}<div class="chips" style="margin-top:12px">${chips}</div>${prioCard}${exCards}${foot}`;
}
function exCard(date, d, ex, i, preview) {
  const sets = setsOf(d, ex.id);
  const last = lastEx(ex.id, date);
  const lastSets = last ? last.sets : [];
  const best = bestE1(ex.id, date);
  const curBest = Math.max(0, ...sets.map(s => e1rm(s.kg, s.r) || 0));
  const pr = best != null && curBest > best + 1e-9;
  const n = Math.max(ex.sets.length, sets.length);
  const open = S.open.has('coach:' + ex.id);
  const lab = j => ex.sets[j] ? ex.sets[j] : { l: ex.ramp ? `Ramp ${j + 1}` : 'Extra', r: ex.ramp ? (ex.sets[0] ? ex.sets[0].r : '') : '' };
  const rows = preview ? '' : [...Array(n)].map((_, j) => {
    const s = sets[j] || {}, L = lab(j), ls = lastSets[j] || {};
    return `<div class="set"><div class="set-l">${esc(L.l)}<small>${esc(L.r)}${L.r && L.r !== 'max' ? ' rip' : ''}</small></div>
      <input class="inp" inputmode="decimal" data-f="w.ex.${ex.id}.s.${j}.kg" data-t="num" value="${vin(s.kg)}" placeholder="${ls.kg != null ? vin(ls.kg) : 'kg'}" aria-label="${esc(ex.name)} ${esc(L.l)} kg" autocomplete="off">
      <input class="inp" inputmode="numeric" data-f="w.ex.${ex.id}.s.${j}.r" data-t="int" value="${vin(s.r)}" placeholder="${ls.r != null ? ls.r : esc(L.r || 'rip')}" aria-label="${esc(ex.name)} ${esc(L.l)} ripetizioni" autocomplete="off">
      <button class="set-ok ${s.ok ? 'sel' : ''}" data-act="set-ok" data-ex="${ex.id}" data-i="${j}" aria-label="Serie fatta">${I('check')}</button></div>`;
  }).join('');
  const e = d.w && d.w.ex && d.w.ex[ex.id];
  return `<div class="card ex">
    <div class="ex-h"><div class="ex-n">${i + 1}</div><div class="ex-t"><h3>${esc(ex.name)}</h3><div class="ex-meta"><span class="scheme">${esc(ex.scheme)}</span>${pr ? '<span class="badge pr">★ Record</span>' : ''}</div></div>
      <button class="iconbtn" data-act="ex-hist" data-ex="${ex.id}" aria-label="Storico ${esc(ex.name)}">${I('chart')}</button></div>
    ${ex.technique ? `<div class="ex-tech">${esc(ex.technique)}</div>` : ''}
    ${ex.notes ? (open || preview ? `<div class="coach">${esc(ex.notes)}${preview ? '' : ` <button class="linkbtn tiny" data-act="toggle-open" data-k="coach:${ex.id}">nascondi</button>`}</div>` :`<div style="padding:6px 14px 0"><button class="linkbtn small" data-act="toggle-open" data-k="coach:${ex.id}">Note del coach ▸</button></div>`) : ''}
    <div class="last">${last ? `Ultima volta · ${dShort(last.date)}: <b>${last.sets.filter(hasSet).map(setTxt).join(' · ')}</b>` : 'Prima volta: nessun dato precedente'}${best ? ` · 1RM stimato ${fmt(best, 1)} kg` : ''}</div>
    ${preview ? '<div style="height:12px"></div>' : `<div class="sets"><div class="set-head"><span>Serie</span><span>kg</span><span>Rip.</span><span></span></div>${rows}</div>
    <div class="ex-foot"><button class="btn sm" data-act="set-add" data-ex="${ex.id}">${I('plus')} Serie</button>${sets.length > ex.sets.length ? `<button class="btn sm ghost" data-act="set-del" data-ex="${ex.id}">${I('minus')} Serie</button>` : ''}</div>
    <div class="ex-note"><input class="inp" data-f="w.ex.${ex.id}.note" data-t="str" value="${esc((e && e.note) || '')}" placeholder="Nota: regolazioni, sensazioni, tecnica…"></div>`}
  </div>`;
}

/* =========================================================================
   View: Calendario
   ========================================================================= */
function vCal() {
  const [y, m] = S.month.split('-').map(Number);
  const first = `${y}-${pad(m)}-01`; const dim = new Date(y, m, 0).getDate();
  const start = add(first, -wd(first)); const rows = Math.ceil((wd(first) + dim) / 7);
  const t = todayIso();
  const cells = [...Array(rows * 7)].map((_, i) => {
    const x = add(start, i), d = day(x), out = x.slice(0, 7) !== S.month;
    const ds = d ? dietStats(x) : null; const col = ds ? adhColor(ds.score) : null;
    const dots = d ? `${d.wt != null ? '<i title="peso"></i>' : ''}${cardioOf(d).length ? '<i title="cardio"></i>' : ''}` : '';
    return `<button class="cd ${out ? 'out' : ''} ${x === t ? 'today' : ''}" data-act="open-day" data-d="${x}" aria-label="${dFull(x)}"><span class="dn">${pd(x).getDate()}</span>${tagFor(x, 'tg')}<span class="dots">${dots}</span>${col ? `<span class="bar" style="background:${col}"></span>` : ''}</button>`;
  }).join('');
  const days = [...Array(dim)].map((_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
  const on = days.filter(x => typed(x) && typed(x).type === 'on');
  const off = days.filter(x => typed(x) && typed(x).type === 'off');
  const sc = avg(days.map(x => day(x) ? dietStats(x).score : null));
  const wts = days.map(x => day(x) && day(x).wt).filter(v => v != null);
  const sl = avg(days.map(x => day(x) ? sleepHours(day(x).sleep) : null));
  const card = days.filter(x => cardioOf(day(x)).length).length;
  const bySess = {}; for (const x of on) { const s = DAYS[x].session; bySess[s] = (bySess[s] || 0) + 1; }
  const prog = programAt(first);
  const next = [...Array(10)].map((_, i) => add(t, i)).map(x => { const p = plan(x); const s = p.session && sessionOf(programAt(x), p.session); return `<div class="row" style="padding:7px 0;border-top:1px solid var(--line)"><span class="small" style="width:118px">${cap(GIORNI[wd(x)]).slice(0, 3)} ${dShort(x)}</span>${tagFor(x, 'badge')}<span class="small grow">${p.type === 'on' ? esc(s ? s.name : '') : p.type === 'off' ? 'Riposo' : ''}</span>${p.actual ? '<span class="tiny muted">confermato</span>' : ''}</div>`; }).join('');
  return `<div class="card"><div class="cal">${GG.map(g => `<div class="dh">${g}</div>`).join('')}${cells}</div>
    <div class="legend"><span><i style="background:var(--on)"></i>Allenamento</span><span><i style="background:var(--off-soft);border:1px solid var(--line)"></i>Off</span><span><i style="outline:1px dashed var(--on);outline-offset:-1px"></i>Previsto</span><span><i style="background:var(--good)"></i>Dieta ≥90%</span><span><i style="background:var(--warning)"></i>70–89%</span><span><i style="background:var(--critical)"></i>&lt;70%</span></div></div>
    <div class="card"><div class="card-h"><span class="ico">${I('report')}</span><h2>${cap(MESI[m - 1])} in sintesi</h2></div>
      <div class="kpis" style="margin-top:0">
        <div class="kpi"><div class="l">Allenamenti</div><div class="v">${on.length}</div><div class="d">${prog.sessions.map(s => `${s.code} ${bySess[s.id] || 0}`).join(' · ')}</div></div>
        <div class="kpi"><div class="l">Aderenza dieta</div><div class="v">${sc == null ? '–' : Math.round(sc * 100) + '%'}</div><div class="d">${off.length} giorni off</div></div>
        <div class="kpi"><div class="l">Peso</div><div class="v">${wts.length ? fmt(wts[wts.length - 1], 1) : '–'} <small>kg</small></div><div class="d">${wts.length > 1 ? `${wts[wts.length - 1] - wts[0] > 0 ? '+' : ''}${fmt(wts[wts.length - 1] - wts[0], 1)} kg nel mese` : ''}</div></div>
        <div class="kpi"><div class="l">Sonno medio</div><div class="v">${hm(sl)}</div><div class="d">${card} giorni con cardio</div></div>
      </div></div>
    <div class="card"><div class="card-h"><span class="ico">${I('cal')}</span><h2>Prossimi giorni</h2></div>${next}
      <div class="hint">La rotazione si aggiorna da sola: se salti o sposti un allenamento, i giorni successivi si ricalcolano. Schema: ${patternLabel()}.</div></div>`;
}
const patternLabel = () => ({ program: '2 on / 1 off come da programma', alt: '1 on / 1 off', free: 'libero (decidi tu ogni giorno)' })[CFG.pattern];

/* =========================================================================
   Charts (SVG, hand-drawn)
   ========================================================================= */
const CH = {};
function niceTicks(min, max, n = 4) {
  if (min === max) { min -= 1; max += 1; }
  const step0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), e = step0 / mag;
  const step = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, t = [];
  for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(8));
  return { lo, hi, t };
}
function barPath(x0, x1, yb, yt, r) {
  const h = yb - yt; if (h <= 0.5) return '';
  r = Math.min(r, (x1 - x0) / 2, h);
  return `M${x0},${yb}V${yt + r}Q${x0},${yt} ${x0 + r},${yt}H${x1 - r}Q${x1},${yt} ${x1},${yt + r}V${yb}Z`;
}
/* o: {from,to,bin,series:[{id,name,color,type:'line'|'dot'|'bar',pts:[[date,val]],w,op}],stack,yMin,yMax,zero,refs:[{y,label}],band:[lo,hi],fmt,height} */
function timeChart(id, o) {
  const W = 340, H = o.height || 170, L = 34, R = 10, T = 10, B = 22, IW = W - L - R, IH = H - T - B;
  const bin = o.bin || 1, span = Math.max(1, ddiff(o.from, o.to) + bin);
  const X = d => L + (ddiff(o.from, d) + bin / 2) / span * IW;
  const fmtV = o.fmt || (v => fmt(v, 1));
  const stackTot = {};
  let vals = [];
  for (const s of o.series) for (const [d, v] of s.pts) if (v != null) { if (o.stack && s.type === 'bar') stackTot[d] = (stackTot[d] || 0) + v; else vals.push(v); }
  vals = vals.concat(Object.values(stackTot));
  if (!vals.length) return `<div class="empty">Ancora nessun dato in questo periodo</div>`;
  let mn = Math.min(...vals), mx = Math.max(...vals);
  if (o.refs) for (const r of o.refs) { mn = Math.min(mn, r.y); mx = Math.max(mx, r.y); }
  if (o.band) { mn = Math.min(mn, o.band[0]); mx = Math.max(mx, o.band[1]); }
  if (o.zero) mn = Math.min(0, mn);
  if (o.yMin != null) mn = o.yMin; if (o.yMax != null) mx = o.yMax;
  if (!o.zero && o.yMin == null) { const pd0 = (mx - mn) * 0.08 || 1; mn -= pd0; mx += pd0; }
  const nt = niceTicks(mn, mx, 4);
  const Y = v => T + (1 - (v - nt.lo) / (nt.hi - nt.lo)) * IH;
  let g = '';
  for (const t of nt.t) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end">${o.tick ? o.tick(t) : fmt(t, Number.isInteger(t) ? 0 : 1)}</text>`;
  if (o.band) g += `<rect x="${L}" y="${Y(o.band[1])}" width="${IW}" height="${Math.max(0, Y(o.band[0]) - Y(o.band[1]))}" fill="var(--good)" opacity=".10"/>`;
  /* x ticks */
  const days = ddiff(o.from, o.to);
  const xt = [];
  if (days <= 40) { let x = weekStart(o.from); if (x < o.from) x = add(x, 7); for (; x <= o.to; x = add(x, 7)) xt.push([x, dShort(x)]); }
  else { const stepM = days <= 200 ? 1 : days <= 400 ? 2 : 3; let [yy, mm] = o.from.split('-').map(Number); mm++; if (mm > 12) { mm = 1; yy++; } for (let k = 0; k < 60; k++) { const x = `${yy}-${pad(mm)}-01`; if (x > o.to) break; if ((mm - 1) % stepM === 0) xt.push([x, mm === 1 ? String(yy) : MESI3[mm - 1]]); mm++; if (mm > 12) { mm = 1; yy++; } } }
  for (const [x, l] of xt) g += `<text x="${X(x)}" y="${H - 6}" text-anchor="middle">${l}</text>`;
  g += `<line class="ax" x1="${L}" x2="${W - R}" y1="${Y(Math.max(nt.lo, Math.min(nt.hi, o.zero ? 0 : nt.lo)))}" y2="${Y(Math.max(nt.lo, Math.min(nt.hi, o.zero ? 0 : nt.lo)))}"/>`;
  /* marks */
  const pxDay = IW / span, bw = clamp(pxDay * bin * 0.7, 2, 24);
  const base = {};
  let marks = '';
  for (const s of o.series) {
    const pts = s.pts.filter(p => p[1] != null && p[0] >= o.from && p[0] <= o.to).sort((a, b) => a[0] < b[0] ? -1 : 1);
    if (s.type === 'bar') {
      for (const [d, v] of pts) {
        const b0 = o.stack ? (base[d] || 0) : 0, x = X(d);
        const isTop = !o.stack || o.series.slice(o.series.indexOf(s) + 1).every(s2 => !s2.pts.some(p => p[0] === d && p[1]));
        const yb = Y(b0) - (b0 > 0 ? 2 : 0), yt = Y(b0 + v);
        const col = typeof s.color === 'function' ? s.color(v, d) : s.color;
        marks += isTop ? `<path d="${barPath(x - bw / 2, x + bw / 2, yb, yt, 4)}" fill="${col}"/>` : (yb - yt > 0.5 ? `<rect x="${x - bw / 2}" y="${yt}" width="${bw}" height="${yb - yt}" fill="${col}"/>` : '');
        if (o.stack) base[d] = b0 + v;
      }
    } else {
      if (s.type !== 'dot' && pts.length > 1) {
        let path = '', prev = null;
        for (const [d, v] of pts) { const gapBreak = prev && s.gap && ddiff(prev, d) > s.gap; path += `${!prev || gapBreak ? 'M' : 'L'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`; prev = d; }
        marks += `<path d="${path}" fill="none" stroke="${s.color}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-linecap="round" ${s.op ? `opacity="${s.op}"` : ''}/>`;
      }
      if (s.type === 'dot' || s.dots || pts.length === 1) for (const [d, v] of pts) marks += `<circle cx="${X(d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${s.r || 3.5}" fill="${s.color}" stroke="var(--surface)" stroke-width="2" ${s.op ? `opacity="${s.op}"` : ''}/>`;
      if (s.endLabel && pts.length) { const [d, v] = pts[pts.length - 1]; marks += `<text x="${Math.min(W - R, X(d) + 4)}" y="${Y(v) - 7}" text-anchor="end" style="fill:var(--fg);font-weight:700">${esc(fmtV(v))}</text>`; }
    }
  }
  /* reference lines go on top of the marks, labels with a surface halo */
  if (o.refs) for (const r of o.refs) marks += `<line x1="${L}" x2="${W - R}" y1="${Y(r.y)}" y2="${Y(r.y)}" stroke="var(--fg)" stroke-width="1" stroke-dasharray="3 3" opacity=".55"/><text x="${L + 4}" y="${Y(r.y) - 4}" style="fill:var(--fg);paint-order:stroke;stroke:var(--surface);stroke-width:3px;font-weight:600">${esc(r.label)}</text>`;
  /* hover registry */
  const dates = new Set(); for (const s of o.series) for (const [d, v] of s.pts) if (v != null && d >= o.from && d <= o.to) dates.add(d);
  CH[id] = { W, L, IW, T, IH, H, from: o.from, span, bin, dates: [...dates].sort(), series: o.series.map(s => ({ name: s.name, color: typeof s.color === 'function' ? null : s.color, colorFn: typeof s.color === 'function' ? s.color : null, map: Object.fromEntries(s.pts), fmt: s.fmt || fmtV, hide: s.noTip })), dateFmt: o.dateFmt || (d => bin === 7 ? `sett. ${dShort(d)}` : `${cap(GIORNI[wd(d)]).slice(0, 3)} ${dShort(d)}`), extra: o.tipExtra };
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '')}">${g}${marks}<line class="xh" x1="0" x2="0" y1="${T}" y2="${T + IH}" visibility="hidden"/></svg><div class="tip" hidden></div></div>`;
}
function bindCharts() {
  for (const el of $$('.chart[data-chart]')) {
    const c = CH[el.dataset.chart]; if (!c || !c.dates.length) continue;
    const svg = el.querySelector('svg'), xh = svg.querySelector('.xh'), tip = el.querySelector('.tip');
    const X = d => c.L + (ddiff(c.from, d) + c.bin / 2) / c.span * c.IW;
    const show = ev => {
      const r = svg.getBoundingClientRect(); const sx = (ev.clientX - r.left) * c.W / r.width;
      let best = null, bd = 1e9; for (const d of c.dates) { const dx = Math.abs(X(d) - sx); if (dx < bd) { bd = dx; best = d; } }
      if (!best) return;
      const x = X(best); xh.setAttribute('x1', x); xh.setAttribute('x2', x); xh.setAttribute('visibility', 'visible');
      const lines = c.series.filter(s => !s.hide && s.map[best] != null).map(s => `<div><i style="background:${s.colorFn ? s.colorFn(s.map[best], best) : s.color}"></i>${esc(s.name)}: <b>${esc(s.fmt(s.map[best]))}</b></div>`).join('');
      tip.innerHTML = `<div style="opacity:.8">${esc(c.dateFmt(best))}</div>${lines}${c.extra ? c.extra(best) : ''}`;
      tip.hidden = false;
      const px = x * r.width / c.W; const tw = tip.offsetWidth;
      tip.style.left = clamp(px, tw / 2 + 2, r.width - tw / 2 - 2) + 'px'; tip.style.top = (c.T * r.width / c.W) + 'px';
    };
    const hide = () => { xh.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    el.addEventListener('pointermove', show); el.addEventListener('pointerdown', show); el.addEventListener('pointerleave', hide);
  }
}
const lgd = items => `<div class="lg">${items.map(([c, l, dot]) => `<span><i class="${dot ? 'dot' : ''}" style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`;

/* =========================================================================
   View: Grafici
   ========================================================================= */
function rangeDates() {
  const t = todayIso();
  if (S.range) return { from: add(t, -S.range + 1), to: t };
  const ks = Object.keys(DAYS).sort();
  return { from: ks.length ? (ks[0] < t ? ks[0] : add(t, -29)) : add(t, -29), to: t };
}
function datesBetween(a, b) { const out = []; for (let x = a; x <= b; x = add(x, 1)) out.push(x); return out; }
function vCharts() {
  const { from, to } = rangeDates();
  const ds = datesBetween(from, to);
  const long = ds.length > 45;
  const t = todayIso();
  /* KPI */
  const tr = trendAt(t), tr7 = trendAt(add(t, -7));
  const last7 = datesBetween(add(t, -6), t);
  const adh7 = avg(last7.map(x => day(x) ? dietStats(x).score : null));
  const sl7 = avg(last7.map(x => day(x) ? sleepHours(day(x).sleep) : null));
  const wk = datesBetween(weekStart(t), t);
  const onW = wk.filter(x => typed(x) && typed(x).type === 'on').length;
  const cardW = sum(wk.map(x => sum(cardioOf(day(x)).map(c => c.min || 0))));
  const wat7 = avg(last7.map(x => day(x) && day(x).water));
  const dl = tr && tr7 ? tr.t - tr7.t : null;
  const kpi = `<div class="kpis">
    <div class="kpi"><div class="l">Peso (trend)</div><div class="v">${tr ? fmt(tr.t, 1) : '–'} <small>kg</small></div><div class="d ${dl == null ? '' : dl <= 0 ? 'good' : 'bad'}">${dl == null ? 'pesati ogni mattina' : `${dl > 0 ? '▲ +' : '▼ '}${fmt(dl, 1)} kg in 7 giorni`}</div></div>
    <div class="kpi"><div class="l">Aderenza dieta · 7 g</div><div class="v">${adh7 == null ? '–' : Math.round(adh7 * 100) + '%'}</div><div class="d">${adh7 == null ? '' : adh7 >= 0.9 ? '✓ ottima' : adh7 >= 0.7 ? '! migliorabile' : '✕ bassa'}</div></div>
    <div class="kpi"><div class="l">Sonno medio · 7 g</div><div class="v">${hm(sl7)}</div><div class="d">qualità ${fmt(avg(last7.map(x => day(x) && day(x).sleep && day(x).sleep.q)), 1)}/5</div></div>
    <div class="kpi"><div class="l">Questa settimana</div><div class="v">${onW} <small>${onW === 1 ? 'allenamento' : 'allenamenti'}</small></div><div class="d">${cardW} min di cardio · acqua ${wat7 == null ? '–' : fmt(wat7, 1) + ' L'}</div></div>
  </div>`;
  const ranges = `<div class="chips" style="margin-top:10px">${RANGES.map(r => `<button class="chip soft ${S.range === r.v ? 'sel' : ''}" data-act="range" data-v="${r.v}">${r.l}</button>`).join('')}</div>`;
  const out = [ranges, kpi, `<button class="btn block" style="margin-top:12px" data-act="report">${I('report')} Check-in settimanale per il coach</button>`];

  /* weight */
  const ws = weightSeries().filter(p => p.date >= from && p.date <= to);
  out.push(chartCard('Peso', 'scale', timeChart('wt', { from, to, label: 'Peso e trend', fmt: v => fmt(v, 1) + ' kg', series: [
    { name: 'Peso', color: 'var(--s1)', type: 'dot', r: 3, op: 0.45, pts: ws.map(p => [p.date, p.w]) },
    { name: 'Trend', color: 'var(--s1)', type: 'line', pts: ws.map(p => [p.date, +p.t.toFixed(2)]), endLabel: true }
  ] }) + lgd([['var(--s1)', 'Pesata', true], ['var(--s1)', 'Trend (media pesata, filtra acqua e sale)']]), 'Il trend smussa le oscillazioni giornaliere: guarda quello, non la singola pesata.'));

  /* diet adherence */
  const dietPts = long ? weekly(ds, x => day(x) ? dietStats(x).score : null) : ds.map(x => [x, day(x) ? dietStats(x).score : null]);
  const extras = ds.filter(x => day(x) && day(x).extra && day(x).extra.on).length;
  out.push(chartCard('Aderenza alla dieta', 'food', timeChart('diet', { from: long ? weekStart(from) : from, to: long ? weekStart(to) : to, bin: long ? 7 : 1, zero: true, yMax: 1, label: 'Aderenza dieta', tick: v => Math.round(v * 100) + '%', fmt: v => Math.round(v * 100) + '%', series: [
    { name: 'Aderenza', type: 'bar', color: v => adhColor(v), pts: dietPts }
  ], tipExtra: d => { const x = day(d); return !long && x && x.extra && x.extra.on ? `<div>Fuori piano: ${esc(x.extra.text || 'sì')}</div>` : ''; } }) + lgd([['var(--good)', '✓ ≥90%'], ['var(--warning)', '! 70–89%'], ['var(--critical)', '✕ <70%']]), `${long ? 'Media settimanale. ' : ''}Giorni con extra fuori piano nel periodo: ${extras}.`));

  /* sleep */
  const slPts = long ? weekly(ds, x => day(x) ? sleepHours(day(x).sleep) : null) : ds.map(x => [x, day(x) ? sleepHours(day(x).sleep) : null]);
  out.push(chartCard('Sonno', 'moon', timeChart('sleep', { from: long ? weekStart(from) : from, to: long ? weekStart(to) : to, bin: long ? 7 : 1, zero: true, label: 'Ore di sonno', fmt: v => hm(v), tick: v => v + 'h', refs: [{ y: 7, label: '7 h' }], series: [
    { name: 'Sonno', type: 'bar', color: 'var(--s7)', pts: slPts }
  ], tipExtra: d => { const x = day(d); return !long && x && x.sleep && x.sleep.q ? `<div>Qualità: ${x.sleep.q}/5</div>` : ''; } }), 'Il coach mette sonno e digestione al primo posto.'));

  /* biofeedback */
  const bioSeries = BIO.filter(b => S.bioOn.has(b.id)).map(b => ({ name: b.name, color: BIO_COL[b.id], type: 'line', gap: 10, fmt: v => fmt(v, 1), pts: rolling(ds, x => day(x) && day(x).bio ? day(x).bio[b.id] : null, 7) }));
  const bioLeg = `<div class="lg">${BIO.map(b => `<button class="${S.bioOn.has(b.id) ? '' : 'offl'}" data-act="bio-tog" data-v="${b.id}"><i style="background:${BIO_COL[b.id]}"></i>${b.name}</button>`).join('')}</div>`;
  out.push(chartCard('Come stai', 'smile', (bioSeries.length ? timeChart('bio', { from, to, yMin: 1, yMax: 5, label: 'Biofeedback', fmt: v => fmt(v, 1), series: bioSeries }) : '<div class="empty">Scegli almeno una voce</div>') + bioLeg, 'Media mobile di 7 giorni, scala 1–5. Tocca le voci per mostrarle o nasconderle.'));

  /* blood pressure */
  if (CFG.show.bp) {
    const bpd = ds.filter(x => day(x) && day(x).bp && day(x).bp.s);
    out.push(chartCard('Pressione', 'gauge', timeChart('bp', { from, to, label: 'Pressione', fmt: v => fmt0(v) + ' mmHg', refs: [{ y: 135, label: '135' }, { y: 85, label: '85' }], series: [
      { name: 'Massima', color: 'var(--s1)', type: 'line', dots: true, gap: 14, pts: bpd.map(x => [x, day(x).bp.s]) },
      { name: 'Minima', color: 'var(--s2)', type: 'line', dots: true, gap: 14, pts: bpd.map(x => [x, day(x).bp.d]) }
    ], tipExtra: d => { const x = day(d); return x && x.bp && x.bp.hr ? `<div>Battiti: ${x.bp.hr}</div>` : ''; } }) + lgd([['var(--s1)', 'Massima'], ['var(--s2)', 'Minima']]), 'Misure del mattino. Linee guida per misure a casa: soglia 135/85. Solo indicativo: per dubbi parlane col medico.'));
  }

  /* cardio */
  const wks = [...new Set(ds.map(weekStart))];
  const cardSeries = CARDIO.map(m => ({ name: m.name, color: CARDIO_COL[m.id], type: 'bar', fmt: v => v + ' min', pts: wks.map(w => [w, sum(datesBetween(w, add(w, 6)).filter(x => x >= from && x <= to).map(x => { const c = day(x) && day(x).cardio && day(x).cardio[m.id]; return c ? (c.min || 0) : 0; })) || null]) }));
  out.push(chartCard('Cardio per settimana', 'run', timeChart('cardio', { from: wks[0], to: wks[wks.length - 1], bin: 7, zero: true, stack: true, label: 'Minuti di cardio', fmt: v => v + ' min', series: cardSeries }) + lgd(CARDIO.map(m => [CARDIO_COL[m.id], m.name])), 'Minuti per momento della giornata. Obiettivo: 20′ al giorno a 110–120 bpm.'));

  /* training sessions per week */
  const prog = programAt(t);
  const sessSeries = prog.sessions.map((s, i) => ({ name: s.code + ' · ' + s.name, color: SESS_COL[i % 8], type: 'bar', fmt: v => String(v), pts: wks.map(w => [w, datesBetween(w, add(w, 6)).filter(x => x >= from && x <= to && typed(x) && typed(x).type === 'on' && typed(x).session === s.id).length || null]) }));
  out.push(chartCard('Allenamenti per settimana', 'dumbbell', timeChart('sess', { from: wks[0], to: wks[wks.length - 1], bin: 7, zero: true, stack: true, label: 'Allenamenti', fmt: v => String(v), tick: v => String(v), series: sessSeries }) + lgd(prog.sessions.map((s, i) => [SESS_COL[i % 8], s.code])), ''));

  /* strength */
  out.push(strengthCard(from, to));

  /* water */
  const watPts = long ? weekly(ds, x => day(x) && day(x).water) : ds.map(x => [x, day(x) && day(x).water]);
  const w = dietAt(t).water;
  out.push(chartCard('Acqua', 'drop', timeChart('water', { from: long ? weekStart(from) : from, to: long ? weekStart(to) : to, bin: long ? 7 : 1, zero: true, band: [w.min, w.max], label: 'Litri di acqua', fmt: v => fmt(v, 2) + ' L', series: [{ name: 'Acqua', type: 'bar', color: 'var(--s1)', pts: watPts }] }), `Fascia verde: obiettivo ${vin(w.min)}–${vin(w.max)} L.`));

  /* other */
  const other = [];
  if (CFG.show.rhr) other.push(['rhr', 'FC a riposo', 'bpm', 0]);
  if (CFG.show.steps) other.push(['steps', 'Passi', '', 0]);
  if (CFG.show.waist) other.push(['waist', 'Vita', 'cm', 1]);
  for (const [k, n, u, dec] of other) {
    const pts = ds.filter(x => day(x) && day(x)[k] != null).map(x => [x, day(x)[k]]);
    if (!pts.length) continue;
    const daily = k !== 'waist';
    const series = daily
      ? [{ name: n, color: 'var(--s1)', type: 'dot', r: 2.5, op: 0.4, pts }, { name: 'Media 7 giorni', color: 'var(--s1)', type: 'line', gap: 14, fmt: v => fmt(v, 0) + (u ? ' ' + u : ''), pts: rolling(ds, x => day(x) ? day(x)[k] : null, 7).map(([d, v]) => [d, Math.round(v)]), endLabel: true }]
      : [{ name: n, color: 'var(--s1)', type: 'line', dots: true, gap: 14, pts }];
    out.push(chartCard(n, 'trend', timeChart('o_' + k, { from, to, label: n, fmt: v => fmt(v, dec) + (u ? ' ' + u : ''), tick: v => k === 'steps' ? (v >= 1000 ? fmt(v / 1000, 0) + 'k' : String(v)) : fmt(v, 0), series }) + (daily ? lgd([['var(--s1)', 'Giorno', true], ['var(--s1)', 'Media 7 giorni']]) : ''), k === 'rhr' ? 'Misurala appena sveglio. Se sale di 5+ bpm per più giorni, di solito è stanchezza o poco sonno.' : ''));
  }

  /* pixels */
  out.push(pixelsCard());
  return out.join('');
}
function chartCard(title, icon, inner, note) { return `<div class="card"><div class="card-h"><span class="ico">${I(icon)}</span><h2>${esc(title)}</h2></div>${inner}${note ? `<div class="hint">${note}</div>` : ''}</div>`; }
function weekly(ds, f) { const m = new Map(); for (const x of ds) { const v = f(x); if (v == null) continue; const w = weekStart(x); if (!m.has(w)) m.set(w, []); m.get(w).push(v); } return [...m.entries()].map(([w, a]) => [w, avg(a)]); }
function rolling(ds, f, n) { const out = []; for (let i = 0; i < ds.length; i++) { const win = []; for (let k = Math.max(0, i - n + 1); k <= i; k++) { const v = f(ds[k]); if (v != null) win.push(v); } const own = f(ds[i]); if (own != null && win.length) out.push([ds[i], +avg(win).toFixed(2)]); } return out; }
function allExercises() {
  const m = new Map();
  for (const p of Object.values(PROGRAMS)) for (const s of p.sessions) for (const e of s.exercises) if (!m.has(e.id)) m.set(e.id, { id: e.id, name: e.name, sess: s.code });
  return [...m.values()];
}
function exHistory(exId) {
  return wDates().map(k => ({ date: k, sets: setsOf(DAYS[k], exId).filter(hasSet) })).filter(x => x.sets.length).map(x => ({ ...x, top: topSet(x.sets), e1: Math.max(0, ...x.sets.map(s => e1rm(s.kg, s.r) || 0)) || null, vol: sum(x.sets.map(s => (s.kg || 0) * (s.r || 0))) }));
}
function strengthCard(from, to) {
  const exs = allExercises();
  if (!S.exPick || !exs.find(e => e.id === S.exPick)) { const withData = exs.find(e => exHistory(e.id).length); S.exPick = (withData || exs[0] || {}).id; }
  const sel = `<select class="inp" data-ctl="ex-pick">${exs.map(e => `<option value="${e.id}" ${e.id === S.exPick ? 'selected' : ''}>${esc(e.sess)} · ${esc(e.name)}</option>`).join('')}</select>`;
  const h = exHistory(S.exPick).filter(x => x.date >= from && x.date <= to);
  const chart = timeChart('str', { from, to, label: 'Progressione', fmt: v => fmt(v, 1) + ' kg', series: [
    { name: 'Carico più alto', color: 'var(--s1)', type: 'line', dots: true, pts: h.filter(x => x.top).map(x => [x.date, x.top.kg]) },
    { name: '1RM stimato', color: 'var(--s2)', type: 'line', dots: true, pts: h.filter(x => x.e1).map(x => [x.date, +x.e1.toFixed(1)]) }
  ], tipExtra: d => { const x = h.find(y => y.date === d); return x ? `<div>Serie: ${x.sets.map(setTxt).join(' · ')}</div>` : ''; } });
  return chartCard('Forza', 'dumbbell', sel + chart + lgd([['var(--s1)', 'Carico più alto'], ['var(--s2)', '1RM stimato (Epley)']]), 'Il 1RM stimato confronta serie con ripetizioni diverse: kg × (1 + rip/30).');
}
function pixelsCard() {
  const y = pd(todayIso()).getFullYear();
  const metric = S.pixMetric;
  const val = x => {
    const d = day(x); if (!d) return null;
    if (metric === 'diet') { const s = dietStats(x).score; return s == null ? null : adhColor(s); }
    if (metric === 'mood') { const v = d.bio && d.bio.mood; return v ? ['', '#c94a4a', '#d9822b', '#8a8f99', '#3f9b5c', '#1f7a44'][v] : null; }
    if (metric === 'train') return d.type === 'on' ? 'var(--on)' : d.type === 'off' ? 'var(--off)' : null;
    return null;
  };
  let g = '';
  for (let m = 1; m <= 12; m++) {
    g += `<span class="m">${MESI3[m - 1]}</span>`;
    const dim = new Date(y, m, 0).getDate();
    for (let dd = 1; dd <= 31; dd++) { if (dd > dim) { g += '<i class="na"></i>'; continue; } const x = `${y}-${pad(m)}-${pad(dd)}`; const c = val(x); g += `<i title="${dShort(x)}" ${c ? `style="background:${c}"` : ''}></i>`; }
  }
  const opts = [['diet', 'Dieta'], ['mood', 'Umore'], ['train', 'Allenamento']];
  const leg = metric === 'diet' ? lgd([['var(--good)', '✓ ≥90%'], ['var(--warning)', '! 70–89%'], ['var(--critical)', '✕ <70%']]) : metric === 'mood' ? lgd([['#c94a4a', '1'], ['#d9822b', '2'], ['#8a8f99', '3'], ['#3f9b5c', '4'], ['#1f7a44', '5']]) : lgd([['var(--on)', 'Allenamento'], ['var(--off)', 'Off']]);
  return `<div class="card"><div class="card-h"><span class="ico">${I('cal')}</span><h2>Il tuo ${y} in pixel</h2></div><div class="chips" style="margin-bottom:10px">${opts.map(([k, l]) => `<button class="chip soft ${metric === k ? 'sel' : ''}" data-act="pix" data-v="${k}">${l}</button>`).join('')}</div><div class="pixels">${g}</div>${leg}</div>`;
}

/* =========================================================================
   Weekly check-in report
   ========================================================================= */
function weekReport(ws) {
  const dates = datesBetween(ws, add(ws, 6)), prev = datesBetween(add(ws, -7), add(ws, -1));
  const we = add(ws, 6);
  const L = [];
  const dd = x => day(x);
  L.push(`CHECK-IN SETTIMANALE${CFG.name ? ' – ' + CFG.name : ''}`);
  L.push(`${dShort(ws)} – ${dShort(we)} ${pd(we).getFullYear()}`);
  L.push('');
  const wts = dates.map(x => dd(x) && dd(x).wt).filter(v => v != null), pw = prev.map(x => dd(x) && dd(x).wt).filter(v => v != null);
  const tr = trendAt(we), trp = trendAt(add(ws, -1));
  if (wts.length) L.push(`⚖️ Peso: media ${fmt(avg(wts), 1)} kg (${wts.length} pesate, min ${fmt(Math.min(...wts), 1)} – max ${fmt(Math.max(...wts), 1)})${pw.length ? ` · ${avg(wts) - avg(pw) > 0 ? '+' : ''}${fmt(avg(wts) - avg(pw), 1)} kg vs settimana prima` : ''}${tr ? ` · trend ${fmt(tr.t, 1)} kg${trp ? ` (${tr.t - trp.t > 0 ? '+' : ''}${fmt(tr.t - trp.t, 1)})` : ''}` : ''}`);
  else L.push('⚖️ Peso: nessuna pesata');
  const on = dates.filter(x => typed(x) && typed(x).type === 'on');
  const codes = on.map(x => { const s = sessionOf(progFor(x), DAYS[x].session); return s ? s.code : '?'; });
  L.push(`🏋️ Allenamenti: ${on.length}${codes.length ? ` (${codes.join(', ')})` : ''} · giorni off: ${dates.filter(x => typed(x) && typed(x).type === 'off').length}`);
  const feel = avg(on.map(x => DAYS[x].w && DAYS[x].w.feel));
  if (feel != null) L.push(`   Sensazioni medie in allenamento: ${fmt(feel, 1)}/5`);
  const allC = dates.flatMap(x => cardioOf(dd(x)));
  if (allC.length) {
    const byM = CARDIO.map(m => { const c = allC.filter(x => x.id === m.id); return c.length ? `${m.name.toLowerCase()} ${c.length}` : null; }).filter(Boolean).join(', ');
    L.push(`🏃 Cardio: ${allC.length} sessioni, ${sum(allC.map(c => c.min || 0))} min (${byM})${avg(allC.map(c => c.bpm)) ? ` · FC media ${fmt0(avg(allC.map(c => c.bpm)))} bpm` : ''}`);
  } else L.push('🏃 Cardio: nessuna sessione registrata');
  const st = dates.map(x => dd(x) ? dietStats(x) : null).filter(s => s && s.logged);
  if (st.length) {
    L.push(`🍽️ Dieta: aderenza ${Math.round(avg(st.map(s => s.score)) * 100)}% (${st.length}/7 giorni registrati) · pasti saltati ${sum(st.map(s => s.skip))} · con modifiche ${sum(st.map(s => s.vr))}`);
    L.push(`   Macro stimati medi: C ${fmt0(avg(st.map(s => s.est.c)))} · P ${fmt0(avg(st.map(s => s.est.p)))} · G ${fmt0(avg(st.map(s => s.est.f)))} g`);
  } else L.push('🍽️ Dieta: non registrata');
  const ex = dates.filter(x => dd(x) && dd(x).extra && dd(x).extra.on);
  if (ex.length) L.push(`   Fuori piano: ${ex.map(x => `${cap(GIORNI[wd(x)]).slice(0, 3)} ${dd(x).extra.text || '(sì)'}`).join('; ')}`);
  /* pre-WO comparison: crema di mais vs crema di riso */
  const pre = dates.map(x => dd(x) && dd(x).meals && dd(x).meals.prewo && dd(x).meals.prewo.o && dd(x).meals.prewo.o[0]).filter(v => v != null);
  if (pre.length) { const diet = dietAt(ws); const m = diet.meals.find(z => z.id === 'prewo'); if (m && m.parts[0]) L.push(`   Pre-WO: ${m.parts[0].options.map((o, i) => `${o.replace(/^\d+\s*g\s*/, '')} ${pre.filter(v => v === i).length}`).join(' · ')}`); }
  const notes = dates.flatMap(x => { const d = dd(x); return d && d.meals ? Object.entries(d.meals).filter(([, v]) => v && v.note).map(([k, v]) => `${cap(GIORNI[wd(x)]).slice(0, 3)} ${(dietAt(x).meals.find(m => m.id === k) || { name: k }).name}: ${v.note}`) : []; });
  if (notes.length) L.push(`   Note pasti: ${notes.join(' | ')}`);
  const sp = dates.map(x => dd(x) ? suppStats(x) : null).filter(s => s && s.got);
  if (sp.length) L.push(`💊 Integratori: ${Math.round(sum(sp.map(s => s.got)) / sum(sp.map(s => s.tot)) * 100)}% presi`);
  const wat = dates.map(x => dd(x) && dd(x).water).filter(v => v != null);
  if (wat.length) L.push(`💧 Acqua: media ${fmt(avg(wat), 1)} L (obiettivo ${vin(dietAt(ws).water.min)}–${vin(dietAt(ws).water.max)}) · sale messo ${dates.filter(x => dd(x) && dd(x).salt).length}/7`);
  const sl = dates.map(x => dd(x) ? sleepHours(dd(x).sleep) : null).filter(v => v != null);
  if (sl.length) L.push(`😴 Sonno: media ${hm(avg(sl))} (${sl.length} notti) · qualità ${fmt(avg(dates.map(x => dd(x) && dd(x).sleep && dd(x).sleep.q)), 1)}/5 · risvegli medi ${fmt(avg(dates.map(x => dd(x) && dd(x).sleep && dd(x).sleep.wk)), 1)}`);
  const bio = BIO.map(b => { const v = avg(dates.map(x => dd(x) && dd(x).bio && dd(x).bio[b.id])); return v == null ? null : `${b.name} ${fmt(v, 1)}`; }).filter(Boolean);
  if (bio.length) L.push(`🙂 ${bio.join(' · ')} (scala 1–5)`);
  const bp = dates.map(x => dd(x) && dd(x).bp).filter(b => b && b.s && b.d);
  if (bp.length) L.push(`❤️ Pressione media: ${fmt0(avg(bp.map(b => b.s)))}/${fmt0(avg(bp.map(b => b.d)))} mmHg (${bp.length} misure)${avg(bp.map(b => b.hr)) ? ` · battiti ${fmt0(avg(bp.map(b => b.hr)))}` : ''}`);
  const rhr = avg(dates.map(x => dd(x) && dd(x).rhr)); if (rhr) L.push(`   FC a riposo media: ${fmt0(rhr)} bpm`);
  const stp = avg(dates.map(x => dd(x) && dd(x).steps)); if (stp) L.push(`👣 Passi medi: ${fmt0(stp)}`);
  const wa = dates.map(x => dd(x) && dd(x).waist).filter(v => v != null); if (wa.length) L.push(`📏 Vita: ${fmt(wa[wa.length - 1], 1)} cm`);
  /* strength */
  const lines = [];
  for (const x of on) {
    const prog = progFor(x); const s = sessionOf(prog, DAYS[x].session); if (!s) continue;
    const exl = s.exercises.map(e => { const sets = setsOf(DAYS[x], e.id).filter(hasSet); if (!sets.length) return null; const tp = topSet(sets); const lp = lastEx(e.id, x); const ltp = lp ? topSet(lp.sets.filter(hasSet)) : null; return `   • ${e.name}: ${sets.map(setTxt).join(' · ')}${ltp ? ` (prima: ${setTxt(ltp)})` : ''}${e.id && setsOf(DAYS[x], e.id).length && DAYS[x].w.ex[e.id].note ? ` – ${DAYS[x].w.ex[e.id].note}` : ''}`; }).filter(Boolean);
    if (exl.length) { lines.push(`${s.code} ${s.name} (${cap(GIORNI[wd(x)]).slice(0, 3)} ${dShort(x)})${DAYS[x].w && DAYS[x].w.note ? ' – ' + DAYS[x].w.note : ''}`); lines.push(...exl); }
  }
  if (lines.length) { L.push(''); L.push('CARICHI'); L.push(...lines); }
  const dn = dates.filter(x => dd(x) && dd(x).note).map(x => `${cap(GIORNI[wd(x)]).slice(0, 3)}: ${dd(x).note}`);
  if (dn.length) { L.push(''); L.push('NOTE'); L.push(...dn); }
  const q = QUESTIONS.filter(z => !z.done);
  if (q.length) { L.push(''); L.push('DOMANDE'); L.push(...q.map(z => `• ${z.text}`)); }
  return L.join('\n');
}

/* =========================================================================
   View: Altro
   ========================================================================= */
function vMore() {
  const open = QUESTIONS.filter(q => !q.done).length;
  const prog = programAt(todayIso()), diet = dietAt(todayIso());
  const li = (act, v, icon, t, s) => `<button class="li" data-act="${act}" data-v="${v}"><span class="ico">${I(icon)}</span><span class="tx"><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="chev">${I('chevR')}</span></button>`;
  return `${backupBanner()}
    <div class="section-t">Coach</div>
    <div class="list">
      ${li('report', '', 'report', 'Check-in settimanale', 'Riepilogo da mandare al coach')}
      ${li('open', 'questions', 'help', 'Domande per il coach', open ? `${open} aperte` : 'Nessuna domanda aperta')}
      ${li('open', 'diet', 'food', 'Piano alimentare', `${diet.name} · ON ${diet.targets.on.c}/${diet.targets.on.p}/${diet.targets.on.f} · OFF ${diet.targets.off.c}/${diet.targets.off.p}/${diet.targets.off.f}`)}
      ${li('open', 'program', 'dumbbell', 'Programma di allenamento', `${prog.name} · ${prog.sessions.map(s => s.code).join(' ')}`)}
    </div>
    <div class="section-t">App</div>
    <div class="list">
      ${li('open', 'theme', 'palette', 'Aspetto', `Tema ${(THEMES.find(t => t.id === CFG.theme) || THEMES[0]).name} · ${({ auto: 'automatico', light: 'chiaro', dark: 'scuro' })[CFG.mode]}`)}
      ${li('open', 'settings', 'gear', 'Impostazioni', `Rotazione: ${patternLabel()}`)}
      ${li('open', 'backup', 'download', 'Backup e ripristino', CFG.lastBackup ? `Ultimo backup ${dShort(CFG.lastBackup.slice(0, 10))}` : 'Mai fatto')}
      ${li('open', 'info', 'info', 'Come funziona', 'Guida rapida e installazione')}
    </div>
    <div class="hint" style="text-align:center;margin-top:16px">Loadout · i dati restano su questo dispositivo${DEMO ? ' · modalità demo (dati finti, non salvati)' : ''}</div>`;
}

/* =========================================================================
   Sheets
   ========================================================================= */
function openSheet(title, body, opts = {}) {
  S.sheet = { title, body, opts };
  $('#overlay').innerHTML = `<div class="scrim" data-act="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-h"><h2>${esc(title)}</h2>${opts.head || ''}<button class="iconbtn" data-act="sheet-close" aria-label="Chiudi">${I('x')}</button></div><div class="sheet-b">${typeof body === 'function' ? body() : body}</div></div>`;
  root.classList.add('locked');
  bindCharts();
}
function refreshSheet() { if (!S.sheet) return; const b = $('.sheet-b'); if (!b) return; const st = b.scrollTop; b.innerHTML = typeof S.sheet.body === 'function' ? S.sheet.body() : S.sheet.body; b.scrollTop = st; bindCharts(); }
function closeSheet() { S.sheet = null; $('#overlay').innerHTML = ''; root.classList.remove('locked'); render(); }

function sheetReport() {
  if (!S.reportWeek) { const t = todayIso(); S.reportWeek = wd(t) <= 1 ? weekStart(add(t, -7)) : weekStart(t); }
  openSheet('Check-in settimanale', () => {
    const txt = weekReport(S.reportWeek);
    return `<div class="row" style="margin-top:10px"><button class="iconbtn" data-act="rep-week" data-n="-7">${I('chevL')}</button><div class="grow" style="text-align:center;font-weight:700">Settimana dal ${dShort(S.reportWeek)}</div><button class="iconbtn" data-act="rep-week" data-n="7">${I('chevR')}</button></div>
      <pre class="report" id="rep-txt">${esc(txt)}</pre>
      <div class="grid2"><button class="btn" data-act="rep-copy">${I('copy')} Copia</button><button class="btn primary" data-act="rep-share">${I('share')} Condividi</button></div>
      <div class="hint">Condividi apre WhatsApp, Mail e le altre app. Le domande aperte vengono aggiunte in fondo.</div>`;
  });
}
function sheetQuestions() {
  openSheet('Domande per il coach', () => {
    const items = QUESTIONS.slice().sort((a, b) => (a.done - b.done) || (b.at > a.at ? 1 : -1)).map(q => `<div class="row" style="padding:10px 0;border-top:1px solid var(--line)"><button class="set-ok ${q.done ? 'sel' : ''}" data-act="q-done" data-v="${q.id}" aria-label="Risposta ricevuta">${I('check')}</button><div class="grow"><div style="${q.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(q.text)}</div><div class="tiny muted">${dShort(q.at)}</div></div><button class="iconbtn" data-act="q-del" data-v="${q.id}" aria-label="Elimina">${I('trash')}</button></div>`).join('');
    return `<div class="row" style="margin:12px 0"><input class="inp grow" id="q-new2" placeholder="Nuova domanda…" autocomplete="off"><button class="btn primary" data-act="q-add" data-src="q-new2">${I('plus')}</button></div>${items || '<div class="empty">Nessuna domanda. Scrivile qui quando ti vengono in mente: finiscono nel check-in settimanale.</div>'}`;
  });
}
function sheetDiet() {
  const diet = dietAt(todayIso());
  openSheet('Piano alimentare', () => {
    const tg = diet.targets;
    const kc = t => fmt0(t.c * 4 + t.p * 4 + t.f * 9);
    const meals = diet.meals.map(m => `<div class="card" style="margin-top:10px"><div class="row"><h3 class="grow">${esc(m.name)}</h3><span class="badge ${m.days === 'on' ? 'on' : m.days === 'off' ? 'off' : ''}">${m.days === 'both' ? 'ON + OFF' : m.days.toUpperCase()}</span></div>${m.when ? `<div class="tiny muted">${esc(m.when)}</div>` : ''}
      <ul class="small" style="margin:8px 0 0;padding-left:18px">${m.parts.map(p => `<li><b>${esc(p.label)}:</b> ${p.options.map(esc).join(' <i class="muted">oppure</i> ')}</li>`).join('')}</ul>
      <div class="macro-line" style="margin-top:6px">Macro netti: C ${m.macro.c} · P ${m.macro.p} · G ${m.macro.f}</div>${m.note ? `<div class="hint">${esc(m.note)}</div>` : ''}</div>`).join('');
    const sup = diet.supplements.map(s => `<div style="margin-top:8px"><b class="small">${esc(s.name)}</b>${s.when ? ` <span class="tiny muted">· ${esc(s.when)}</span>` : ''}<div class="small">${s.items.map(i => `${esc(i.name)} (${esc(i.dose)})`).join(' · ')}</div></div>`).join('');
    return `<div class="card"><table class="tbl"><tr><th></th><th class="n">Carbo</th><th class="n">Proteine</th><th class="n">Grassi</th><th class="n">kcal</th></tr>
      <tr><td><span class="badge on">ON</span></td><td class="n">${tg.on.c}</td><td class="n">${tg.on.p}</td><td class="n">${tg.on.f}</td><td class="n">~${kc(tg.on)}</td></tr>
      <tr><td><span class="badge off">OFF</span></td><td class="n">${tg.off.c}</td><td class="n">${tg.off.p}</td><td class="n">${tg.off.f}</td><td class="n">~${kc(tg.off)}</td></tr></table>
      <div class="hint">Acqua ${vin(diet.water.min)}–${vin(diet.water.max)} L al giorno. Le kcal sono calcolate (4/4/9).</div></div>
      <div class="card"><details class="fold"><summary>Indicazioni del coach</summary><ul class="prose small" style="margin-top:8px">${diet.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details></div>
      ${meals}
      <div class="card"><h3>Integrazione</h3>${sup}</div>
      <div class="grid2" style="margin-top:12px"><button class="btn" data-act="diet-edit">${I('edit')} Modifica</button><button class="btn" data-act="diet-new">${I('plus')} Nuovo piano</button></div>
      <div class="hint">“Nuovo piano” copia questo e lo mette in vigore da una data: i giorni passati restano legati al piano vecchio.${Object.keys(DIETS).length > 1 ? ` Piani salvati: ${Object.values(DIETS).map(x => `${x.name}${x.from ? ' (dal ' + dShort(x.from) + ')' : ''}`).join(', ')}.` : ''}</div>`;
  });
}
function sheetProgram() {
  const prog = programAt(todayIso());
  openSheet('Programma', () => {
    const pat = (prog.pattern || []).map(p => p === 'rest' ? 'REST' : (sessionOf(prog, p) || { code: p }).code).join(' → ');
    const sess = prog.sessions.map(s => `<div class="card"><div class="row"><span class="badge on">${esc(s.code)}</span><h3 class="grow">${esc(s.name)}</h3></div>${s.prewo ? `<div class="tiny muted" style="margin-top:4px">Pre-WO ${esc(s.prewo)}</div>` : ''}
      ${s.exercises.map((e, i) => `<details class="fold" style="border-top:1px solid var(--line);margin-top:8px;padding-top:4px"><summary><span style="color:var(--fg)">${i + 1}. ${esc(e.name)}</span> <span class="scheme">${esc(e.scheme)}</span></summary>
        <div class="small" style="margin:4px 0 6px">${e.technique ? `<div><b>Tecnica:</b> ${esc(e.technique)}</div>` : ''}${e.notes ? `<div class="coach" style="margin:6px 0 0">${esc(e.notes)}</div>` : ''}<div class="tiny muted" style="margin-top:4px">Serie: ${e.sets.map(x => `${esc(x.l)} ${esc(x.r)}`).join(' · ')}</div></div></details>`).join('')}</div>`).join('');
    return `<div class="card"><h3>${esc(prog.name)}</h3><div class="small muted">${prog.from ? 'In vigore dal ' + dShort(prog.from) : 'Programma iniziale'} · sequenza: ${esc(pat)}</div>
      <ul class="prose small" style="margin-top:8px">${(prog.general || []).map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      <div class="part-l" style="margin-top:10px">Priorità</div><ul class="prose small">${(prog.priorities || []).map(p => `<li><b>${esc(p.area)}:</b> ${esc(p.text)}</li>`).join('')}</ul></div>
      ${sess}
      <div class="grid2" style="margin-top:12px"><button class="btn" data-act="prog-edit">${I('edit')} Modifica</button><button class="btn" data-act="prog-new">${I('plus')} Nuovo programma</button></div>
      <div class="hint">Quando il coach ti manda la scheda nuova usa “Nuovo programma”: lo storico dei carichi resta collegato agli esercizi con lo stesso nome.${Object.keys(PROGRAMS).length > 1 ? ` Programmi salvati: ${Object.values(PROGRAMS).map(x => `${x.name}${x.from ? ' (dal ' + dShort(x.from) + ')' : ''}`).join(', ')}.` : ''}</div>`;
  });
}

/* ---- program editor ---- */
let DRAFT = null;
function progEditor(id, data) {
  DRAFT = { kind: 'prog', id, data: clone(data || PROGRAMS[id]), isNew: !PROGRAMS[id] };
  openSheet('Modifica programma', progEditorBody, { head: `<button class="btn sm primary" data-act="ed-save">Salva</button>` });
}
function progEditorBody() {
  const p = DRAFT.data;
  const pat = (p.pattern || []).map(x => x === 'rest' ? 'REST' : (sessionOf(p, x) || { code: x }).code).join(', ');
  const prio = (p.priorities || []).map(x => `${x.area}: ${x.text}`).join('\n');
  const ss = p.sessions.map((s, si) => `<div class="card"><div class="row"><input class="inp" style="width:74px" data-e="s.${si}.code" value="${esc(s.code)}" aria-label="Codice"><input class="inp grow" data-e="s.${si}.name" value="${esc(s.name)}" aria-label="Nome seduta"></div>
      <div class="grid2" style="margin-top:8px"><label class="field"><span>Pre-WO</span><input class="inp" data-e="s.${si}.prewo" value="${esc(s.prewo || '')}"></label><label class="field"><span>Priorità (aree)</span><input class="inp" data-e="s.${si}.prio" value="${esc((s.prio || []).map(id => ((p.priorities || []).find(x => x.id === id) || { area: id }).area).join(', '))}"></label></div>
      ${s.exercises.map((e, ei) => `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px">
        <div class="row"><b class="grow small">${ei + 1}.</b><button class="btn sm ghost" data-act="ed-ex-move" data-s="${si}" data-e="${ei}" data-n="-1" aria-label="Su">${I('up')}</button><button class="btn sm ghost" data-act="ed-ex-move" data-s="${si}" data-e="${ei}" data-n="1" aria-label="Giù">${I('down')}</button><button class="btn sm ghost danger" data-act="ed-ex-del" data-s="${si}" data-e="${ei}" aria-label="Elimina">${I('trash')}</button></div>
        <label class="field"><span>Esercizio</span><input class="inp" data-e="s.${si}.x.${ei}.name" value="${esc(e.name)}"></label>
        <div class="grid2" style="margin-top:6px"><label class="field"><span>Serie × rip</span><input class="inp" data-e="s.${si}.x.${ei}.scheme" value="${esc(e.scheme)}"></label><label class="field"><span>Ramp (serie a salire)</span><select class="inp" data-e="s.${si}.x.${ei}.ramp"><option value="0" ${e.ramp ? '' : 'selected'}>No</option><option value="1" ${e.ramp ? 'selected' : ''}>Sì</option></select></label></div>
        <label class="field" style="margin-top:6px"><span>Righe da compilare (separate da |, ultima parola = rip)</span><input class="inp" data-e="s.${si}.x.${ei}.sets" value="${esc(e.sets.map(x => `${x.l} ${x.r}`).join(' | '))}"></label>
        <label class="field" style="margin-top:6px"><span>Tecnica</span><input class="inp" data-e="s.${si}.x.${ei}.technique" value="${esc(e.technique || '')}"></label>
        <label class="field" style="margin-top:6px"><span>Note del coach</span><textarea class="inp" data-e="s.${si}.x.${ei}.notes">${esc(e.notes || '')}</textarea></label></div>`).join('')}
      <div class="row" style="margin-top:12px"><button class="btn sm" data-act="ed-ex-add" data-s="${si}">${I('plus')} Esercizio</button><button class="btn sm ghost danger right" data-act="ed-sess-del" data-s="${si}">${I('trash')} Elimina seduta</button></div></div>`).join('');
  return `<div class="stack" style="margin-top:12px">
    <label class="field"><span>Nome</span><input class="inp" data-e="name" value="${esc(p.name)}"></label>
    <label class="field"><span>In vigore dal (vuoto = da sempre)</span><input class="inp" type="date" data-e="from" value="${esc(p.from || '')}"></label>
    <label class="field"><span>Sequenza (codici e REST, separati da virgola)</span><input class="inp" data-e="pattern" value="${esc(pat)}"></label>
    <label class="field"><span>Note generali (una per riga)</span><textarea class="inp" data-e="general">${esc((p.general || []).join('\n'))}</textarea></label>
    <label class="field"><span>Priorità (una per riga, “Area: testo”)</span><textarea class="inp" style="min-height:120px" data-e="priorities">${esc(prio)}</textarea></label></div>
    ${ss}<button class="btn block" style="margin-top:12px" data-act="ed-sess-add">${I('plus')} Aggiungi seduta</button>
    <button class="btn block primary" style="margin-top:12px" data-act="ed-save">Salva programma</button>
    ${Object.keys(PROGRAMS).length > 1 ? `<button class="btn block ghost danger" style="margin-top:8px" data-act="ed-delete">${I('trash')} Elimina questo programma</button>` : ''}`;
}
function readProgForm() {
  const p = DRAFT.data, v = k => { const el = $(`.sheet [data-e="${k}"]`); return el ? el.value : null; };
  if (v('name') == null) return;
  p.name = v('name').trim() || p.name; p.from = v('from') || null;
  p.general = v('general').split('\n').map(x => x.trim()).filter(Boolean);
  p.priorities = v('priorities').split('\n').map(x => x.trim()).filter(Boolean).map(line => { const i = line.indexOf(':'); const area = i > 0 ? line.slice(0, i).trim() : line; const old = (p.priorities || []).find(q => q.area.toLowerCase() === area.toLowerCase()); return { id: old ? old.id : slug(area), area, text: i > 0 ? line.slice(i + 1).trim() : '' }; });
  p.sessions.forEach((s, si) => {
    s.code = (v(`s.${si}.code`) || s.code).trim(); s.name = (v(`s.${si}.name`) || '').trim() || s.name; s.prewo = (v(`s.${si}.prewo`) || '').trim();
    s.prio = (v(`s.${si}.prio`) || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).map(a => (p.priorities.find(q => q.area.toLowerCase() === a) || {}).id).filter(Boolean);
    s.exercises.forEach((e, ei) => {
      const k = `s.${si}.x.${ei}.`;
      e.name = (v(k + 'name') || '').trim() || e.name; e.scheme = (v(k + 'scheme') || '').trim(); e.ramp = v(k + 'ramp') === '1';
      e.technique = (v(k + 'technique') || '').trim(); e.notes = (v(k + 'notes') || '').trim();
      const sets = (v(k + 'sets') || '').split('|').map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(.*?)\s+(\S+)$/); return m && /^(\d+([–-]\d+)?|max)$/i.test(m[2]) ? { l: m[1], r: m[2] } : { l: x, r: '' }; });
      e.sets = sets.length ? sets : [{ l: 'Serie', r: '' }];
      if (!e.id) e.id = uniqueExId(e.name);
    });
  });
  const codes = Object.fromEntries(p.sessions.map(s => [s.code.toLowerCase(), s.id]));
  p.pattern = (v('pattern') || '').split(/[,→>]+/).map(x => x.trim().toLowerCase()).filter(Boolean).map(x => /^(rest|off|r)$/.test(x) ? 'rest' : codes[x]).filter(Boolean);
}
function uniqueExId(name) {
  const base = slug(name); const used = new Set(allExercises().map(e => e.id));
  if (DRAFT && DRAFT.kind === 'prog') for (const s of DRAFT.data.sessions) for (const e of s.exercises) if (e.id) used.add(e.id);
  if (!used.has(base)) return base; let i = 2; while (used.has(base + '_' + i)) i++; return base + '_' + i;
}

/* ---- diet editor ---- */
function dietEditor(id, data) {
  DRAFT = { kind: 'diet', id, data: clone(data || DIETS[id]), isNew: !DIETS[id] };
  openSheet('Modifica piano alimentare', dietEditorBody, { head: `<button class="btn sm primary" data-act="ed-save">Salva</button>` });
}
function dietEditorBody() {
  const d = DRAFT.data;
  const daySel = (k, v) => `<select class="inp" data-e="${k}"><option value="both" ${v === 'both' ? 'selected' : ''}>ON + OFF</option><option value="on" ${v === 'on' ? 'selected' : ''}>Solo ON</option><option value="off" ${v === 'off' ? 'selected' : ''}>Solo OFF</option></select>`;
  const meals = d.meals.map((m, i) => `<div class="card"><div class="row"><input class="inp grow" data-e="m.${i}.name" value="${esc(m.name)}" aria-label="Nome pasto"><button class="btn sm ghost" data-act="ed-meal-move" data-i="${i}" data-n="-1">${I('up')}</button><button class="btn sm ghost danger" data-act="ed-meal-del" data-i="${i}">${I('trash')}</button></div>
      <div class="grid2" style="margin-top:6px"><label class="field"><span>Giorni</span>${daySel(`m.${i}.days`, m.days)}</label><label class="field"><span>Quando</span><input class="inp" data-e="m.${i}.when" value="${esc(m.when || '')}"></label></div>
      <div class="grid3" style="margin-top:6px"><label class="field"><span>Carbo g</span><input class="inp" inputmode="decimal" data-e="m.${i}.c" value="${m.macro.c}"></label><label class="field"><span>Proteine g</span><input class="inp" inputmode="decimal" data-e="m.${i}.p" value="${m.macro.p}"></label><label class="field"><span>Grassi g</span><input class="inp" inputmode="decimal" data-e="m.${i}.f" value="${m.macro.f}"></label></div>
      <label class="field" style="margin-top:6px"><span>Alimenti (una riga per gruppo: “Gruppo: opzione | alternativa”)</span><textarea class="inp" data-e="m.${i}.parts">${esc(m.parts.map(p => `${p.label}: ${p.options.join(' | ')}`).join('\n'))}</textarea></label>
      <label class="field" style="margin-top:6px"><span>Nota</span><input class="inp" data-e="m.${i}.note" value="${esc(m.note || '')}"></label></div>`).join('');
  const sups = d.supplements.map((s, i) => `<div class="card"><div class="row"><input class="inp grow" data-e="u.${i}.name" value="${esc(s.name)}"><button class="btn sm ghost danger" data-act="ed-sup-del" data-i="${i}">${I('trash')}</button></div>
      <div class="grid2" style="margin-top:6px"><label class="field"><span>Giorni</span>${daySel(`u.${i}.days`, s.days)}</label><label class="field"><span>Solo a volte?</span><select class="inp" data-e="u.${i}.cond"><option value="0" ${s.conditional ? '' : 'selected'}>No, sempre</option><option value="1" ${s.conditional ? 'selected' : ''}>Sì, condizionale</option></select></label></div>
      <label class="field" style="margin-top:6px"><span>Quando / condizione</span><input class="inp" data-e="u.${i}.when" value="${esc(s.when || '')}"></label>
      <label class="field" style="margin-top:6px"><span>Prodotti (uno per riga: “Nome | dose”)</span><textarea class="inp" data-e="u.${i}.items">${esc(s.items.map(it => `${it.name} | ${it.dose}`).join('\n'))}</textarea></label></div>`).join('');
  return `<div class="stack" style="margin-top:12px">
    <label class="field"><span>Nome</span><input class="inp" data-e="name" value="${esc(d.name)}"></label>
    <label class="field"><span>In vigore dal (vuoto = da sempre)</span><input class="inp" type="date" data-e="from" value="${esc(d.from || '')}"></label>
    <div class="part-l">Totali giornata ON (C / P / G)</div><div class="grid3"><input class="inp" inputmode="decimal" data-e="on.c" value="${d.targets.on.c}"><input class="inp" inputmode="decimal" data-e="on.p" value="${d.targets.on.p}"><input class="inp" inputmode="decimal" data-e="on.f" value="${d.targets.on.f}"></div>
    <div class="part-l">Totali giornata OFF (C / P / G)</div><div class="grid3"><input class="inp" inputmode="decimal" data-e="off.c" value="${d.targets.off.c}"><input class="inp" inputmode="decimal" data-e="off.p" value="${d.targets.off.p}"><input class="inp" inputmode="decimal" data-e="off.f" value="${d.targets.off.f}"></div>
    <div class="grid2"><label class="field"><span>Acqua min (L)</span><input class="inp" inputmode="decimal" data-e="wmin" value="${vin(d.water.min)}"></label><label class="field"><span>Acqua max (L)</span><input class="inp" inputmode="decimal" data-e="wmax" value="${vin(d.water.max)}"></label></div>
    <label class="field"><span>Indicazioni (una per riga)</span><textarea class="inp" style="min-height:140px" data-e="rules">${esc(d.rules.join('\n'))}</textarea></label></div>
    <div class="section-t">Pasti</div>${meals}<button class="btn block" style="margin-top:10px" data-act="ed-meal-add">${I('plus')} Aggiungi pasto</button>
    <div class="section-t">Integrazione</div>${sups}<button class="btn block" style="margin-top:10px" data-act="ed-sup-add">${I('plus')} Aggiungi momento</button>
    <button class="btn block primary" style="margin-top:12px" data-act="ed-save">Salva piano</button>
    ${Object.keys(DIETS).length > 1 ? `<button class="btn block ghost danger" style="margin-top:8px" data-act="ed-delete">${I('trash')} Elimina questo piano</button>` : ''}`;
}
function readDietForm() {
  const d = DRAFT.data, v = k => { const el = $(`.sheet [data-e="${k}"]`); return el ? el.value : null; };
  if (v('name') == null) return;
  d.name = v('name').trim() || d.name; d.from = v('from') || null;
  for (const t of ['on', 'off']) for (const k of ['c', 'p', 'f']) d.targets[t][k] = num(v(`${t}.${k}`)) || 0;
  d.water = { min: num(v('wmin')) || 3, max: num(v('wmax')) || 3.5 };
  d.rules = v('rules').split('\n').map(x => x.trim()).filter(Boolean);
  d.meals.forEach((m, i) => {
    m.name = (v(`m.${i}.name`) || '').trim() || m.name; m.days = v(`m.${i}.days`); m.when = (v(`m.${i}.when`) || '').trim();
    m.macro = { c: num(v(`m.${i}.c`)) || 0, p: num(v(`m.${i}.p`)) || 0, f: num(v(`m.${i}.f`)) || 0 };
    m.parts = (v(`m.${i}.parts`) || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => { const j = line.indexOf(':'); return { label: j > 0 ? line.slice(0, j).trim() : 'Alimento', options: (j > 0 ? line.slice(j + 1) : line).split('|').map(x => x.trim()).filter(Boolean) }; });
    m.note = (v(`m.${i}.note`) || '').trim();
  });
  d.supplements.forEach((s, i) => {
    s.name = (v(`u.${i}.name`) || '').trim() || s.name; s.days = v(`u.${i}.days`); s.conditional = v(`u.${i}.cond`) === '1'; s.when = (v(`u.${i}.when`) || '').trim();
    const old = s.items;
    s.items = (v(`u.${i}.items`) || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => { const [n, ...r] = line.split('|'); const name = n.trim(); const ex = old.find(o => o.name.toLowerCase() === name.toLowerCase()); return { id: ex ? ex.id : slug(name) + '_' + uid().slice(0, 3), name, dose: r.join('|').trim() }; });
  });
}

/* ---- settings, theme, backup, info ---- */
function sheetTheme() {
  openSheet('Aspetto', () => {
    const dark = root.dataset.mode === 'dark';
    const cards = THEMES.map(t => { const c = dark ? t.swd : t.sw; return `<button class="tp ${CFG.theme === t.id ? 'sel' : ''}" data-act="theme" data-v="${t.id}"><div class="sw" style="background:${c[0]}"><div style="background:${c[1]};border-radius:8px;padding:6px 8px;color:${c[3]};font-weight:800;font-size:13px">Aa · ${t.name}</div><div class="bars"><i style="width:44%;background:${c[2]}"></i><i style="width:22%;background:${c[3]};opacity:.25"></i><i style="width:16%;background:${c[2]};opacity:.4"></i></div></div><div class="nm">${t.name}<small>${t.desc}</small></div></button>`; }).join('');
    return `<div class="seg" style="margin-top:12px">${[['auto', 'Automatico'], ['light', 'Chiaro'], ['dark', 'Scuro']].map(([k, l]) => `<button class="${CFG.mode === k ? 'sel' : ''}" data-act="mode" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="themes" style="margin-top:12px">${cards}</div><div class="hint">Automatico segue il tema chiaro/scuro del telefono.</div>`;
  });
}
function sheetSettings() {
  openSheet('Impostazioni', () => {
    const prog = programAt(todayIso());
    const tog = (k, l) => `<button class="chip ${CFG.show[k] ? 'sel' : ''}" data-act="show" data-v="${k}">${CFG.show[k] ? '✓ ' : ''}${l}</button>`;
    return `<div class="stack" style="margin-top:12px">
      <label class="field"><span>Il tuo nome (va nel check-in)</span><input class="inp" data-cfg="name" value="${esc(CFG.name || '')}" placeholder="Edo"></label>
      <div class="part-l">Rotazione allenamenti</div>
      <div class="seg">${[['program', '2 on / 1 off'], ['alt', '1 on / 1 off'], ['free', 'Libero']].map(([k, l]) => `<button class="${CFG.pattern === k ? 'sel' : ''}" data-act="cfg" data-k="pattern" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="hint">2 on / 1 off segue la scheda (REST dopo ${prog.sessions.filter((s, i) => (prog.pattern || [])[(prog.pattern || []).indexOf(s.id) + 1] === 'rest').map(s => s.code).join(' e ') || '–'}). 1 on / 1 off segue l’indicazione del piano dieta. Con Libero l’app ti propone solo il prossimo allenamento quando scegli “Allenamento”. In ogni caso conta quello che segni davvero: la rotazione riparte dall’ultimo allenamento fatto.</div>
      <div class="grid2"><label class="field"><span>Primo giorno</span><input class="inp" type="date" data-cfg="start" value="${esc(CFG.start)}"></label><label class="field"><span>Si parte con</span><select class="inp" data-cfg="startSession">${prog.sessions.map(s => `<option value="${s.id}" ${CFG.startSession === s.id ? 'selected' : ''}>${esc(s.code)} · ${esc(s.name)}</option>`).join('')}</select></label></div>
      <div class="part-l">Recupero tra le serie (timer)</div>
      <div class="chips">${[90, 120, 150, 180, 240].map(s => `<button class="chip ${CFG.restSec === s ? 'sel' : ''}" data-act="cfg" data-k="restSec" data-v="${s}">${Math.floor(s / 60)}:${pad(s % 60)}</button>`).join('')}</div>
      <div class="part-l">Dati da registrare</div>
      <div class="chips">${tog('bp', 'Pressione')}${tog('rhr', 'FC a riposo')}${tog('steps', 'Passi')}${tog('waist', 'Circonferenza vita')}</div>
    </div>`;
  });
}
function sheetBackup() {
  openSheet('Backup e ripristino', () => {
    const n = Object.keys(DAYS).length; const kb = Math.round(db.bytes() / 1024);
    return `<div class="card"><div class="small">Giorni registrati: <b>${n}</b> · spazio usato: <b>${kb} KB</b> su circa 5 000 KB</div>
      <div class="small muted" style="margin-top:4px">${CFG.lastBackup ? 'Ultimo backup: ' + dFull(CFG.lastBackup.slice(0, 10)) : 'Nessun backup ancora.'}</div></div>
      <button class="btn block primary" style="margin-top:12px" data-act="export">${I('download')} Esporta backup</button>
      <div class="hint">Su iPhone si apre la condivisione: scegli <b>Salva in File</b> (meglio iCloud Drive) o mandalo a te stesso.</div>
      <label class="btn block" style="margin-top:12px">${I('upload')} Importa un backup<input type="file" accept=".json,application/json" data-ctl="import" hidden></label>
      <div class="hint">Importa dall’icona sulla schermata Home, non da Safari: hanno memorie separate.</div>
      <div class="sep"></div>
      <button class="btn block ghost danger" data-act="wipe">${I('trash')} Cancella tutti i dati</button>`;
  });
}
function sheetInfo() {
  openSheet('Come funziona', `<div class="prose small" style="margin-top:12px">
    <p><b>Oggi</b> è il diario del giorno. In alto scegli il giorno (frecce o striscia della settimana). La card <b>Giornata</b> propone il tipo di giorno e l’allenamento secondo la rotazione: il bordo tratteggiato vuol dire “previsto”, un tocco lo conferma.</p>
    <p><b>Dieta</b>: per ogni pasto segna ✓ come da piano, ◐ parziale (ti sei fermato perché sazio), ⇄ con modifiche o ✕ saltato. Tocca il nome del pasto per scegliere l’alternativa usata e scrivere una nota. “Tutto come da piano” spunta tutto in un colpo.</p>
    <p><b>Allena</b> mostra la scheda del giorno con le note del coach, cosa hai fatto l’ultima volta e un timer di recupero che parte quando spunti una serie. ★ Record compare quando batti il tuo 1RM stimato.</p>
    <p><b>Calendario</b>: tutti i giorni, anche quelli futuri, con l’allenamento previsto. Se salti o sposti un allenamento, la rotazione si ricalcola da sola.</p>
    <p><b>Grafici</b>: peso con trend, aderenza, sonno, biofeedback, pressione, cardio, carichi per esercizio. Da qui prepari anche il <b>check-in settimanale</b> da mandare al coach.</p>
    <p><b>Dati</b>: tutto resta su questo telefono. Fai un backup ogni tanto da Altro → Backup. Se elimini l’icona dalla Home, elimini anche i dati.</p>
    <p><b>Installazione su iPhone</b>: apri il link in Safari → Condividi → Aggiungi alla schermata Home.</p></div>`);
}

/* =========================================================================
   Backup
   ========================================================================= */
function exportData() {
  flush();
  const data = { app: 'restart', version: 1, exportedAt: new Date().toISOString(), cfg: CFG, programs: PROGRAMS, diets: DIETS, questions: QUESTIONS, days: Object.fromEntries(Object.entries(DAYS).map(([k, v]) => [k, Object.assign(prune(v) || {}, { date: k, u: v.u })])) };
  const txt = JSON.stringify(data);
  const name = `loadout-backup-${todayIso()}.json`;
  const done = () => { CFG.lastBackup = new Date().toISOString(); saveCfg(); toast('Backup pronto'); if (S.sheet) refreshSheet(); render(); };
  try {
    const file = new File([txt], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).then(done).catch(() => {}); return; }
  } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); done();
}
let IMPORTED = null;
function importFile(file) {
  const r = new FileReader();
  r.onload = () => {
    try { const d = JSON.parse(r.result); if (d.app !== 'restart' || !d.days) throw new Error('x'); IMPORTED = d; }
    catch (e) { toast('File non valido: serve un backup di Loadout'); return; }
    openSheet('Importa backup', `<div class="card"><div class="small">File del ${IMPORTED.exportedAt ? dFull(IMPORTED.exportedAt.slice(0, 10)) : '?'} · ${Object.keys(IMPORTED.days).length} giorni · ${Object.keys(IMPORTED.programs || {}).length} programmi</div></div>
      <button class="btn block primary" style="margin-top:12px" data-act="import-go" data-v="merge">Aggiungi e aggiorna</button><div class="hint">Aggiunge i giorni nuovi e, per i giorni presenti in entrambi, tiene la versione modificata più di recente.</div>
      <button class="btn block" style="margin-top:12px" data-act="import-go" data-v="replace">Sostituisci tutto</button><div class="hint">Il telefono diventa una copia esatta del file.</div>`);
  };
  r.readAsText(file);
}
function importGo(mode) {
  const d = IMPORTED; if (!d) return;
  if (mode === 'replace') {
    for (const k of db.keys()) db.del(k);
    DAYS = {};
    CFG = Object.assign(clone(DEFAULT_CFG), d.cfg || {}); PROGRAMS = d.programs || PROGRAMS; DIETS = d.diets || DIETS; QUESTIONS = d.questions || [];
    for (const [k, v] of Object.entries(d.days)) DAYS[k] = v;
  } else {
    for (const [k, v] of Object.entries(d.days)) { const cur = DAYS[k]; if (!cur || (v.u || 0) >= (cur.u || 0)) DAYS[k] = v; }
    Object.assign(PROGRAMS, d.programs || {}); Object.assign(DIETS, d.diets || {});
    const ids = new Set(QUESTIONS.map(q => q.id)); for (const q of d.questions || []) if (!ids.has(q.id)) QUESTIONS.push(q);
  }
  saveCfg(); db.set('programs', PROGRAMS); saveDiets(); saveQuestions();
  for (const k of Object.keys(DAYS)) db.set('d.' + k, DAYS[k]);
  invalidate(); IMPORTED = null; toast('Backup importato'); closeSheet(); applyTheme();
}

/* =========================================================================
   Rest timer
   ========================================================================= */
let timerInt = null, audioCtx = null;
function startTimer(sec) {
  S.timer = { end: Date.now() + sec * 1000, beeped: false };
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  clearInterval(timerInt); timerInt = setInterval(drawTimer, 250); drawTimer();
}
function drawTimer() {
  const el = $('#timer');
  if (!S.timer) { el.innerHTML = ''; clearInterval(timerInt); return; }
  const left = Math.round((S.timer.end - Date.now()) / 1000);
  if (left <= 0 && !S.timer.beeped) { S.timer.beeped = true; beep(); }
  if (left < -8) { S.timer = null; el.innerHTML = ''; clearInterval(timerInt); return; }
  const a = Math.max(0, left);
  /* build the pill once and only update its text, so taps on the buttons are never lost */
  if (!el.firstElementChild) el.innerHTML = `<div class="timer" role="timer"><span class="tv"></span><button data-act="t-add" data-v="-30">−30</button><button data-act="t-add" data-v="30">+30</button><button data-act="t-stop" aria-label="Chiudi timer">✕</button></div>`;
  const box = el.firstElementChild;
  box.classList.toggle('done', left <= 0);
  const txt = left <= 0 ? 'Vai!' : `${Math.floor(a / 60)}:${pad(a % 60)}`;
  const tv = box.querySelector('.tv'); if (tv.textContent !== txt) tv.textContent = txt;
}
function beep() {
  try { if (!audioCtx) return; const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination); g.gain.setValueAtTime(0.0001, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6); o.start(); o.stop(audioCtx.currentTime + 0.65); } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
}

/* =========================================================================
   Render & events
   ========================================================================= */
const TABS = [
  { id: 'oggi', name: 'Oggi', icon: 'today' }, { id: 'cal', name: 'Calendario', icon: 'cal' }, { id: 'allena', name: 'Allena', icon: 'dumbbell' },
  { id: 'grafici', name: 'Grafici', icon: 'chart' }, { id: 'altro', name: 'Altro', icon: 'menu' }
];
function render() {
  const t = S.tab;
  let top, main;
  if (t === 'oggi') { top = topDate('Diario'); main = vToday(); }
  else if (t === 'allena') { top = topDate('Allenamento'); main = vWorkout(); }
  else if (t === 'cal') { const [y, m] = S.month.split('-').map(Number); top = `<div class="top-row"><button class="iconbtn" data-act="cal-shift" data-n="-1" aria-label="Mese precedente">${I('chevL')}</button><div class="top-title"><div class="eyebrow">Calendario${S.month !== todayIso().slice(0, 7) ? ` · <button class="linkbtn" data-act="cal-today">oggi</button>` : ''}</div><h1>${cap(MESI[m - 1])} ${y}</h1></div><button class="iconbtn" data-act="cal-shift" data-n="1" aria-label="Mese successivo">${I('chevR')}</button></div>`; main = vCal(); }
  else if (t === 'grafici') { top = topSimple('Grafici', 'Andamento'); main = vCharts(); }
  else { top = topSimple('Altro', 'Loadout'); main = vMore(); }
  $('#top').innerHTML = top; $('#main').innerHTML = main;
  $('#tabs').innerHTML = TABS.map(x => `<button class="tab ${x.id === t ? 'sel' : ''}" data-act="tab" data-v="${x.id}" aria-label="${x.name}">${I(x.icon)}<span>${x.name}</span></button>`).join('');
  bindCharts(); saveUi();
}
function live() {
  for (const el of $$('[data-live]')) {
    const k = el.dataset.live, date = S.date, d = day(date) || {};
    if (k === 'ring') { const c = completion(date); el.innerHTML = ring(c.done, c.total); }
    else if (k === 'adh') el.innerHTML = adhBadge(dietStats(date).score);
    else if (k === 'macros') el.innerHTML = macroBars(date);
    else if (k === 'wtrend') el.innerHTML = trendHtml(date);
    else if (k === 'sleepdur') el.innerHTML = hm(sleepHours(d.sleep));
    else if (k === 'bp-bp') el.innerHTML = bpBadge(d.bp);
    else if (k === 'bp-bp2') el.innerHTML = bpBadge(d.bp2);
    else if (k === 'nsets') { const s = sessionOf(progFor(date), (d.w && d.w.session) || d.session); el.innerHTML = (s ? sum(s.exercises.map(ex => setsOf(d, ex.id).filter(hasSet).length)) : 0) + ' serie'; }
  }
}
function setType(date, v, session) {
  const d = dayW(date);
  if (d.type === v && !session) { delete d.type; delete d.session; }
  else {
    d.type = v;
    if (v === 'on') d.session = session || d.session || plan(date).session || suggestSession(date);
    else delete d.session;
  }
  if (d.w && d.type === 'on') d.w.session = d.session;
  touch(date);
}
function ensureWorkout(date) {
  const d = dayW(date);
  if (d.type !== 'on') { d.type = 'on'; d.session = d.session || plan(date).session || suggestSession(date); }
  if (!d.w) d.w = {};
  d.w.prog = d.w.prog || programAt(date).id;
  d.w.session = d.w.session || d.session;
}
function onField(el) {
  const date = S.date, path = el.dataset.f, t = el.dataset.t || 'str';
  let v = el.value;
  if (t === 'num') v = num(v); else if (t === 'int') { v = num(v); if (v != null) v = Math.round(v); } else if (v === '') v = null;
  const d = dayW(date);
  if (path.startsWith('w.')) ensureWorkout(date);
  if (path.startsWith('cardio.') && path.split('.').length === 3) { const k = path.split('.')[1]; d.cardio = d.cardio || {}; d.cardio[k] = d.cardio[k] || { on: 1 }; delete d.cardio.none; }
  setPath(d, path, v);
  touch(date); live();
}

const ACT = {
  tab: b => { S.tab = b.dataset.v; scrollTo(0, 0); render(); },
  'go-date': b => { S.date = b.dataset.d; S.bp2 = false; S.previewSess = null; scrollTo(0, 0); render(); },
  'day-shift': b => { S.date = add(S.date, +b.dataset.n); S.bp2 = false; S.previewSess = null; scrollTo(0, 0); render(); },
  'set-type': b => { setType(S.date, b.dataset.v); render(); },
  'set-session': b => { if (b.dataset.keep && effType(S.date) !== 'on') { S.previewSess = b.dataset.v; render(); return; } const d = dayW(S.date); d.type = 'on'; d.session = b.dataset.v; if (d.w) { d.w.session = d.session; d.w.prog = d.w.prog || programAt(S.date).id; } touch(S.date); render(); },
  train: b => { setType(S.date, 'on', b.dataset.v); render(); },
  cardio: b => {
    const d = dayW(S.date), k = b.dataset.v; d.cardio = d.cardio || {};
    if (k === 'none') { d.cardio = d.cardio.none ? {} : { none: true }; }
    else { delete d.cardio.none; if (d.cardio[k]) delete d.cardio[k]; else d.cardio[k] = { on: 1 }; }
    touch(S.date); render();
  },
  'meal-st': b => { const d = dayW(S.date); d.meals = d.meals || {}; const m = d.meals[b.dataset.m] = d.meals[b.dataset.m] || {}; m.s = m.s === b.dataset.v ? undefined : b.dataset.v; if (!m.s) delete m.s; touch(S.date); render(); },
  'meals-all': () => { const d = dayW(S.date); d.meals = d.meals || {}; for (const m of dietStats(S.date).meals) { d.meals[m.id] = d.meals[m.id] || {}; d.meals[m.id].s = 'ok'; } touch(S.date); render(); toast('Tutti i pasti come da piano'); },
  'meal-opt': b => { const d = dayW(S.date); d.meals = d.meals || {}; const m = d.meals[b.dataset.m] = d.meals[b.dataset.m] || {}; m.o = m.o || {}; const p = b.dataset.p, o = +b.dataset.o; if (m.o[p] === o) delete m.o[p]; else m.o[p] = o; touch(S.date); render(); },
  'toggle-open': b => { const k = b.dataset.k; S.open.has(k) ? S.open.delete(k) : S.open.add(k); render(); },
  extra: () => { const d = dayW(S.date); d.extra = d.extra || {}; if (d.extra.on) delete d.extra.on; else d.extra.on = true; touch(S.date); render(); },
  supp: b => { const d = dayW(S.date); d.supps = d.supps || {}; const k = b.dataset.v; if (d.supps[k]) delete d.supps[k]; else d.supps[k] = true; touch(S.date); render(); },
  'supp-all': b => { const d = dayW(S.date); d.supps = d.supps || {}; const sl = dietAt(S.date).supplements.find(s => s.id === b.dataset.s); const all = sl.items.every(it => d.supps[it.id]); for (const it of sl.items) { if (all) delete d.supps[it.id]; else d.supps[it.id] = true; } touch(S.date); render(); },
  water: b => { const d = dayW(S.date); d.water = Math.max(0, Math.round(((d.water || 0) + +b.dataset.v) * 100) / 100) || null; if (!d.water) delete d.water; touch(S.date); render(); },
  flag: b => { const d = dayW(S.date); const k = b.dataset.f; if (d[k]) delete d[k]; else d[k] = true; touch(S.date); render(); },
  scale: b => { const d = dayW(S.date); const path = b.dataset.f, v = +b.dataset.v; if (path.startsWith('w.')) ensureWorkout(S.date); setPath(d, path, getPath(d, path) === v ? null : v); touch(S.date); render(); },
  set: b => { const d = dayW(S.date); const path = b.dataset.f, v = +b.dataset.v; setPath(d, path, getPath(d, path) === v ? null : v); touch(S.date); render(); },
  bp2: () => { S.bp2 = true; render(); },
  'q-add': b => { const inp = $('#' + (b.dataset.src || 'q-new')); const t = inp && inp.value.trim(); if (!t) { inp && inp.focus(); return; } QUESTIONS.push({ id: uid(), text: t, at: S.date, done: false }); saveQuestions(); inp.value = ''; toast('Domanda salvata'); S.sheet ? refreshSheet() : render(); },
  'q-done': b => { const q = QUESTIONS.find(x => x.id === b.dataset.v); if (q) { q.done = !q.done; saveQuestions(); refreshSheet(); } },
  'q-del': b => { QUESTIONS = QUESTIONS.filter(x => x.id !== b.dataset.v); saveQuestions(); refreshSheet(); },
  'set-ok': b => { ensureWorkout(S.date); const d = dayW(S.date); const path = `w.ex.${b.dataset.ex}.s.${b.dataset.i}.ok`; const nv = !getPath(d, path); setPath(d, path, nv || null); touch(S.date); render(); if (nv) startTimer(CFG.restSec); },
  'set-add': b => { ensureWorkout(S.date); const d = dayW(S.date); const ex = sessionOf(progFor(S.date), d.w.session).exercises.find(e => e.id === b.dataset.ex) || { sets: [] }; d.w.ex = d.w.ex || {}; const e = d.w.ex[b.dataset.ex] = d.w.ex[b.dataset.ex] || {}; e.s = e.s || []; const n = Math.max(ex.sets.length, e.s.length); while (e.s.length < n) e.s.push({}); e.s.push({}); touch(S.date); render(); },
  'set-del': b => { const d = dayW(S.date); const e = d.w && d.w.ex && d.w.ex[b.dataset.ex]; if (e && e.s && e.s.length) { e.s.pop(); touch(S.date); render(); } },
  'ex-hist': b => sheetExHist(b.dataset.ex),
  now: b => { ensureWorkout(S.date); const n = new Date(); setPath(dayW(S.date), b.dataset.f, `${pad(n.getHours())}:${pad(n.getMinutes())}`); touch(S.date); render(); },
  'w-done': () => { ensureWorkout(S.date); const d = dayW(S.date); d.w.done = !d.w.done || undefined; if (!d.w.done) delete d.w.done; touch(S.date); render(); if (d.w.done) toast('Allenamento completato 💪'); },
  't-add': b => { if (S.timer) { S.timer.end += +b.dataset.v * 1000; S.timer.beeped = false; drawTimer(); } },
  't-stop': () => { S.timer = null; drawTimer(); },
  'cal-shift': b => { const [y, m] = S.month.split('-').map(Number); const d = new Date(y, m - 1 + +b.dataset.n, 1); S.month = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); },
  'cal-today': () => { S.month = todayIso().slice(0, 7); render(); },
  'open-day': b => { S.date = b.dataset.d; S.tab = 'oggi'; scrollTo(0, 0); render(); },
  range: b => { S.range = +b.dataset.v; render(); },
  'bio-tog': b => { const k = b.dataset.v; S.bioOn.has(k) ? S.bioOn.delete(k) : S.bioOn.add(k); render(); },
  pix: b => { S.pixMetric = b.dataset.v; render(); },
  report: () => sheetReport(),
  'rep-week': b => { S.reportWeek = add(S.reportWeek, +b.dataset.n); refreshSheet(); },
  'rep-copy': () => { const t = weekReport(S.reportWeek); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copiato')).catch(() => { const r = document.createRange(); r.selectNodeContents($('#rep-txt')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Testo selezionato: tieni premuto per copiare'); }); },
  'rep-share': () => { const t = weekReport(S.reportWeek); if (navigator.share) navigator.share({ text: t }).catch(() => {}); else ACT['rep-copy'](); },
  'sheet-close': () => closeSheet(),
  open: b => ({ questions: sheetQuestions, diet: sheetDiet, program: sheetProgram, theme: sheetTheme, settings: sheetSettings, backup: sheetBackup, info: sheetInfo })[b.dataset.v](),
  theme: b => { CFG.theme = b.dataset.v; saveCfg(); applyTheme(); refreshSheet(); },
  mode: b => { CFG.mode = b.dataset.v; saveCfg(); applyTheme(); refreshSheet(); },
  cfg: b => { const k = b.dataset.k; CFG[k] = k === 'restSec' ? +b.dataset.v : b.dataset.v; saveCfg(); invalidate(); refreshSheet(); },
  show: b => { CFG.show[b.dataset.v] = !CFG.show[b.dataset.v]; saveCfg(); refreshSheet(); },
  export: () => exportData(),
  'import-go': b => importGo(b.dataset.v),
  wipe: () => { if (!confirm('Cancellare TUTTI i dati di Loadout da questo telefono? Non si può annullare. Fai prima un backup se ti servono.')) return; for (const k of db.keys()) db.del(k); location.reload(); },
  'prog-edit': () => progEditor(programAt(todayIso()).id),
  'prog-new': () => { const cur = programAt(todayIso()); const id = 'p' + (Object.keys(PROGRAMS).length + 1) + '_' + uid().slice(0, 3); progEditor(id, Object.assign(clone(cur), { id, name: 'Nuovo programma', from: todayIso() })); },
  'diet-edit': () => dietEditor(dietAt(todayIso()).id),
  'diet-new': () => { const cur = dietAt(todayIso()); const id = 'diet' + (Object.keys(DIETS).length + 1) + '_' + uid().slice(0, 3); dietEditor(id, Object.assign(clone(cur), { id, name: 'Nuovo piano', from: todayIso() })); },
  'ed-save': () => {
    if (DRAFT.kind === 'prog') { readProgForm(); PROGRAMS[DRAFT.id] = DRAFT.data; savePrograms(); toast('Programma salvato'); sheetProgram(); }
    else { readDietForm(); DIETS[DRAFT.id] = DRAFT.data; saveDiets(); invalidate(); toast('Piano salvato'); sheetDiet(); }
  },
  'ed-delete': () => { if (DRAFT.isNew) { DRAFT.kind === 'prog' ? sheetProgram() : sheetDiet(); return; } if (!confirm('Eliminare questo ' + (DRAFT.kind === 'prog' ? 'programma' : 'piano') + '? I dati registrati restano.')) return; if (DRAFT.kind === 'prog') { delete PROGRAMS[DRAFT.id]; savePrograms(); sheetProgram(); } else { delete DIETS[DRAFT.id]; saveDiets(); sheetDiet(); } },
  'ed-ex-add': b => { readProgForm(); const s = DRAFT.data.sessions[+b.dataset.s]; s.exercises.push({ id: '', name: 'Nuovo esercizio', scheme: '2×8/12', technique: 'Load set / Top set', notes: '', sets: [{ l: 'Load set', r: '8–12' }, { l: 'Top set', r: '8–12' }] }); s.exercises[s.exercises.length - 1].id = uniqueExId('esercizio'); refreshSheet(); },
  'ed-ex-del': b => { readProgForm(); DRAFT.data.sessions[+b.dataset.s].exercises.splice(+b.dataset.e, 1); refreshSheet(); },
  'ed-ex-move': b => { readProgForm(); const a = DRAFT.data.sessions[+b.dataset.s].exercises, i = +b.dataset.e, j = i + +b.dataset.n; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; refreshSheet(); },
  'ed-sess-add': () => { readProgForm(); const n = DRAFT.data.sessions.length + 1; DRAFT.data.sessions.push({ id: 'd' + n + '_' + uid().slice(0, 3), code: 'D' + n, name: 'Nuova seduta', prio: [], prewo: '2 h prima', exercises: [] }); refreshSheet(); },
  'ed-sess-del': b => { if (!confirm('Eliminare questa seduta dal programma?')) return; readProgForm(); const s = DRAFT.data.sessions.splice(+b.dataset.s, 1)[0]; DRAFT.data.pattern = (DRAFT.data.pattern || []).filter(x => x !== s.id); refreshSheet(); },
  'ed-meal-add': () => { readDietForm(); DRAFT.data.meals.push({ id: 'm_' + uid(), name: 'Nuovo pasto', days: 'both', macro: { c: 0, p: 0, f: 0 }, parts: [{ label: 'Alimento', options: ['…'] }] }); refreshSheet(); },
  'ed-meal-del': b => { readDietForm(); DRAFT.data.meals.splice(+b.dataset.i, 1); refreshSheet(); },
  'ed-meal-move': b => { readDietForm(); const a = DRAFT.data.meals, i = +b.dataset.i, j = i + +b.dataset.n; if (j < 0) return; [a[i], a[j]] = [a[j], a[i]]; refreshSheet(); },
  'ed-sup-add': () => { readDietForm(); DRAFT.data.supplements.push({ id: 's_' + uid(), name: 'Nuovo momento', days: 'both', items: [] }); refreshSheet(); },
  'ed-sup-del': b => { readDietForm(); DRAFT.data.supplements.splice(+b.dataset.i, 1); refreshSheet(); }
};
function sheetExHist(exId) {
  const ex = allExercises().find(e => e.id === exId);
  openSheet(ex ? ex.name : 'Storico', () => {
    const h = exHistory(exId);
    if (!h.length) return '<div class="empty">Ancora nessuna serie registrata per questo esercizio.</div>';
    const from = h[0].date, to = h[h.length - 1].date === from ? add(from, 1) : h[h.length - 1].date;
    const chart = timeChart('exh', { from, to, label: 'Storico', fmt: v => fmt(v, 1) + ' kg', series: [
      { name: 'Carico più alto', color: 'var(--s1)', type: 'line', dots: true, pts: h.filter(x => x.top).map(x => [x.date, x.top.kg]) },
      { name: '1RM stimato', color: 'var(--s2)', type: 'line', dots: true, pts: h.filter(x => x.e1).map(x => [x.date, +x.e1.toFixed(1)]) }] });
    const rows = h.slice().reverse().map(x => `<tr><td>${dShort(x.date)}</td><td>${x.sets.map(setTxt).join(' · ')}</td><td class="n">${x.e1 ? fmt(x.e1, 1) : '–'}</td></tr>`).join('');
    return `<div class="card">${chart}${lgd([['var(--s1)', 'Carico più alto'], ['var(--s2)', '1RM stimato']])}</div><div class="card"><table class="tbl"><tr><th>Data</th><th>Serie (kg×rip)</th><th class="n">1RM</th></tr>${rows}</table></div>`;
  });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const fn = ACT[b.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(b, e);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-f]'); if (el && el.tagName !== 'BUTTON') onField(el); });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.ctl === 'ex-pick') { S.exPick = el.value; render(); }
  else if (el.dataset.ctl === 'import' && el.files && el.files[0]) importFile(el.files[0]);
  else if (el.dataset.cfg) { const k = el.dataset.cfg; CFG[k] = el.value || (k === 'start' ? todayIso() : ''); saveCfg(); invalidate(); }
});
document.addEventListener('toggle', e => { const el = e.target; if (el.dataset && el.dataset.fold) { el.open ? S.open.add(el.dataset.fold) : S.open.delete(el.dataset.fold); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'q-new' || e.target.id === 'q-new2')) { e.preventDefault(); ACT['q-add']({ dataset: { src: e.target.id } }); } if (e.key === 'Escape' && S.sheet) closeSheet(); });
addEventListener('scroll', () => { const t = $('#top'); if (t) t.classList.toggle('scrolled', scrollY > 4); }, { passive: true });

/* =========================================================================
   Demo data (only with ?demo=1: kept in memory, never saved)
   ========================================================================= */
function seedDemo() {
  const R = rng(20261214), t = todayIso(), N = 84, start = add(t, -N);
  CFG.start = start; CFG.startSession = 'd1'; CFG.name = 'Edo'; CFG.lastBackup = new Date().toISOString();
  const prog = PROGRAMS.p1; const pat = ['on', 'on', 'off', 'on', 'on', 'off'];
  const BASE = { panca45_multi: 50, panca_piana_multi: 60, croci_cavi_alti: 12.5, pullover_manubrio: 22, lat_machine: 55, dip: 0, curl_cavo_alto: 10, leg_extension: 45, leg_curl_sdraiato: 35, squat_multi: 70, pressa45_rana: 140, leg_curl_seduto: 40, calf_step_multi: 80, pulldown: 45, trazioni_prone: 0, rematore_manubri_panca: 24, pulley_trazy: 50, panca_stretta_multi: 50, delta_piedi_singola: 7, tirate_mento: 25, shoulder_press: 30, facepull: 20, curl_concentrato_cavo: 12.5 };
  const occ = {}; let si = 0, pi = 0;
  const r1 = v => Math.round(v * 10) / 10, r05 = v => Math.round(v * 2) / 2;
  const notes = ['Digestione ok, un po’ gonfio dopo cena', 'Giornata pesante al lavoro', 'Ottima energia', 'Fame la sera', 'Dormito male, caldo', ''];
  for (let i = 0; i <= N; i++) {
    const date = add(start, i), today = i === N;
    let type = pat[pi % 6]; pi++;
    if (R() < 0.05) { type = type === 'on' ? 'off' : 'on'; }
    const d = { date, type, u: 1 };
    if (type === 'on') {
      const s = prog.sessions[si % 4]; si++; d.session = s.id; occ[s.id] = (occ[s.id] || 0) + 1; const k = occ[s.id];
      d.w = { prog: 'p1', session: s.id, ex: {}, start: '18:30', end: '19:4' + Math.floor(R() * 9), feel: 3 + Math.round(R() * 2), pump: 3 + Math.round(R() * 2), done: !today };
      s.exercises.forEach((ex, ei) => {
        if (today && ei > 1) return;
        const b = BASE[ex.id] != null ? BASE[ex.id] : 20, big = b >= 40, inc = (big ? 2.5 : 1) * Math.floor((k - 1) * 0.6);
        const n = ex.ramp ? 4 : ex.sets.length, sets = [];
        for (let j = 0; j < n; j++) {
          const L = ex.sets[Math.min(j, ex.sets.length - 1)], tr = parseInt(L.r, 10) || 10;
          let kg, r;
          if (ex.ramp) { kg = b + inc + j * (big ? 5 : 2); r = j < n - 1 ? tr : Math.max(tr - 1 - Math.round(R() * 3), 3); }
          else if (/Top/.test(L.l)) { kg = b + inc + (big ? 5 : 2); r = tr - Math.round(R() * 2); }
          else if (/Back|Pump/.test(L.l)) { kg = (b + inc) * 0.7; r = tr + Math.round(R() * 2); }
          else if (/Buffer/.test(L.l)) { kg = (b + inc) * 0.85; r = tr; }
          else { kg = b + inc; r = tr; }
          if (/MAX/i.test(ex.scheme)) { kg = b === 0 ? (k > 6 ? 5 : 0) : kg; r = 9 + Math.round(R() * 4); }
          sets.push({ kg: r05(kg), r: Math.max(1, r), ok: true });
        }
        d.w.ex[ex.id] = { s: sets };
      });
      if (R() < 0.4) d.cardio = Object.assign(d.cardio || {}, { postwo: { on: 1, min: 10 + Math.round(R() * 10), bpm: 112 + Math.round(R() * 6) } });
    }
    if (R() > 0.1) d.wt = r1(84.6 - i * 0.032 + (R() - 0.5) * 0.9 + (type === 'off' ? 0.15 : 0));
    const bedH = 23 + (R() < 0.4 ? 0 : 0), bedM = Math.floor(R() * 50), wakeM = Math.floor(R() * 40);
    if (!today || R() < 2) d.sleep = { bed: `${pad(bedH)}:${pad(bedM)}`, wake: `0${6 + (R() < 0.4 ? 1 : 0)}:${pad(wakeM)}`, q: clamp(Math.round(3 + (R() - 0.35) * 3), 1, 5), wk: Math.floor(R() * 2.4) };
    const diet = DIETS.diet1, meals = mealsFor(diet, type);
    d.meals = {};
    meals.forEach((m, mi) => {
      if (today && mi > 2) return;
      const x = R(); d.meals[m.id] = { s: x < 0.82 ? 'ok' : x < 0.88 ? 'part' : x < 0.96 ? 'var' : 'skip' };
      if (m.id === 'prewo') d.meals[m.id].o = { 0: R() < 0.7 ? 0 : 1 };
      if (m.id === 'colazione') d.meals[m.id].o = { 0: R() < 0.5 ? 0 : 1, 1: Math.floor(R() * 3) };
    });
    if (R() < 0.07) d.extra = { on: true, text: ['pizza con amici', '2 biscotti', 'gelato', 'aperitivo'][Math.floor(R() * 4)] };
    d.supps = {};
    for (const sl of diet.supplements) { if (sl.conditional && R() < 0.4) continue; if (today && sl.id === 'cena') continue; for (const it of sl.items) if (R() < 0.93) d.supps[it.id] = true; }
    d.water = today ? 1.5 : Math.round((2.6 + R() * 1.1) * 4) / 4;
    if (R() < 0.85) d.salt = true;
    d.cardio = d.cardio || {};
    const cx = R();
    if (cx < 0.55) d.cardio.fasted = { on: 1, min: 20, bpm: 110 + Math.round(R() * 8) };
    else if (cx < 0.75) d.cardio.prelunch = { on: 1, min: 20, bpm: 110 + Math.round(R() * 8) };
    if (type === 'off' && R() < 0.5) d.cardio.walk = { on: 1, min: 30, bpm: 95 + Math.round(R() * 10) };
    d.bio = {};
    for (const b of BIO) if (!today || R() < 0.5) d.bio[b.id] = clamp(Math.round(3.3 + (R() - 0.5) * 2.4 + (b.id === 'stress' ? -0.6 : 0) + i / N * (b.id === 'energy' || b.id === 'mood' ? 0.6 : 0)), 1, 5);
    if (R() < 0.6) d.bp = { s: 116 + Math.round(R() * 14), d: 72 + Math.round(R() * 10), hr: 58 + Math.round(R() * 10) };
    if (R() < 0.7) d.rhr = 54 + Math.round(R() * 8);
    if (!today) d.steps = 5500 + Math.round(R() * 6000);
    if (wd(date) === 0) d.waist = r1(92 - i * 0.03 + (R() - 0.5));
    if (R() < 0.2) d.note = notes[Math.floor(R() * notes.length)];
    DAYS[date] = d;
  }
  QUESTIONS = [{ id: 'q1', text: 'L-carnitina e vitamina B nei giorni off: le prendo lo stesso?', at: add(t, -3), done: false }, { id: 'q2', text: 'Shoulder press: la sento più sul petto che sulla spalla, va bene?', at: add(t, -1), done: false }];
}

/* =========================================================================
   Start
   ========================================================================= */
load();
if (DEMO) seedDemo();
applyTheme();
render();
if (DEMO) { const f = document.createElement('div'); f.className = 'demo-flag'; f.textContent = 'DEMO'; document.body.appendChild(f); }
if ('serviceWorker' in navigator && !DEMO && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
