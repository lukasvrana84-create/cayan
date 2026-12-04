// Společné stavební prvky rozhraní.
import { byId } from './exercises.js';
import { mount } from './body3d.js';
import { D, save } from './store.js';
import { kg } from './plan.js';
import { R, STATIONS } from './audio.js';

export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const I = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', plan: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', ex: 'M3 12h18M6 7v10M18 7v10M3 9.5v5M21 9.5v5',
  up: 'M4 18l5-6 4 3 7-9M15 6h5v5', x: 'M6 6l12 12M18 6L6 18', go: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  find: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', radio: 'M4 9h16v11H4zM7 9l10-5M8 14.5h.01M13 13h4M13 16h4', play: 'M8 5l11 7-11 7z', stop: 'M7 7h10v10H7z',
  star: 'M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', edit: 'M4 20l1-4L16 5l3 3L8 19z', swap: 'M4 8h14l-4-4M20 16H6l4 4',
  u: 'M6 15l6-6 6 6', d: 'M6 9l6 6 6-6', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', walk: 'M13 4.5h.01M12 8l-2 6 3 2 1 5M10 14l-3 6M12 8l3 3h3M12 8l-4 2-1 3',
};
export const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
export const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + `${String(Math.floor(s / 60) % 60).padStart(h ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const min = s => Math.round(s / 60) + ' min';
export const dec = v => String(Math.round(v * 100) / 100).replace('.', ',');
export const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
export const amount = i => { const e = byId[i.id]; return `${i.sets} × ${i.reps}${e.hold ? ' s' : ''}${e.side ? ' na stranu' : ''}`; };
export const unit = e => e.one ? 'kg, jedna činka' : 'kg na činku';
export const seg = (act, cur, list, lab) => `<div class="seg" role="group" aria-label="${lab}">${list.map(([v, t]) => `<button data-do="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;

// ---------- číselná pole: − / přepsat / + ----------
export const draft = { items: null, key: null };
export const walk = { min: 40 };
const LIM = { min: [5, 90, 5], kmh: [1, 12, 0.1], inc: [0, 15, 0.5], sets: [1, 8, 1], reps: [1, 300, 1], rest: [15, 300, 15] };
function ref(key) {
  const [t, a, b, c, d] = key.split('.');
  if (t === 'kg') return [D.kg, a, [0, 100, D.opt.by], kg(a)];
  if (t === 'belt') return [D.opt.belt, a, LIM[a]];
  if (t === 'walk') return [walk, a, LIM[a]];
  if (t === 'q') return [D.wo.q[D.wo.qi], a, LIM[a]];
  if (t === 'it') return [draft.items[a], b, b === 'reps' && byId[draft.items[a].id].hold ? [5, 300, 5] : LIM[b]];
  const s = t === 'log' ? D.wo.log[a][b] : D.hist.find(h => h.t === +a).items[b].sets[c], k = t === 'log' ? c : d;
  return [s, k, k === '0' ? [0, 100, D.opt.by] : [0, 999, 1]];
}
const val = key => { const r = ref(key); return r[3] ?? r[0][r[1]]; };
export const step = (key, label) => `<div class="step"><button data-do="adj" data-k="${key}" data-v="-1" aria-label="Ubrat, ${label}">${ic('minus')}</button><label><input inputmode="decimal" data-num="${key}" value="${dec(val(key))}" aria-label="${label}"><span>${label}</span></label><button data-do="adj" data-k="${key}" data-v="1" aria-label="Přidat, ${label}">${ic('plus')}</button></div>`;
export function setNum(key, v) {
  const [o, k, [lo, hi]] = ref(key);
  if (Number.isFinite(v)) o[k] = Math.round(Math.max(lo, Math.min(hi, v)) * 100) / 100;
  const p = key.split('.');
  if (p[0] === 'log' && p[3] === '0') D.kg[D.wo.p.items[p[1]].id] = o[k]; // změna váhy platí i pro další sérii
  if (p[0] !== 'it' && p[0] !== 'walk') save();
  document.querySelectorAll(`[data-num="${key}"]`).forEach(i => { i.value = dec(val(key)); });
}
export const bump = (key, n) => { const by = ref(key)[2][2], v = val(key); setNum(key, n > 0 ? Math.floor(v / by + 1 + 1e-6) * by : Math.ceil(v / by - 1 - 1e-6) * by); };

// ---------- figurína ----------
export function figs(root) {
  root.querySelectorAll('canvas[data-fig]').forEach(c => {
    const e = byId[c.dataset.fig]; if (!e) return;
    const ex = 'bare' in c.dataset ? { ...e, _pts: null, _trk: null, props: (e.props || []).filter(p => !p.t.startsWith('db')) } : e;
    c._s = mount(c, ex, { drag: 'drag' in c.dataset, pad: +c.dataset.pad || 1.06, path: 'path' in c.dataset, cue: c.parentNode.querySelector('.cue'), u: c.dataset.u ? +c.dataset.u : undefined });
  });
}

// ---------- panel zdola a krátké zprávy ----------
const sheet = $('#sheet'); let opener = null;
export const isOpen = () => !sheet.hidden;
export function open(html) {
  if (sheet.hidden) opener = document.activeElement;
  sheet.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; sheet.hidden = false; figs(sheet); radioUI(); sheet.firstChild.focus({ preventScroll: true });
}
export function close() { sheet.hidden = true; sheet.innerHTML = ''; if (opener?.isConnected) opener.focus({ preventScroll: true }); }
export const head = t => `<div class="row sp"><h2>${t}</h2><button class="ic" data-do="close" aria-label="Zavřít">${ic('x')}</button></div>`;
let tt;
export function toast(m, stay) { const t = $('#toast'); t.textContent = m || ''; t.hidden = !m; clearTimeout(tt); if (m && !stay) tt = setTimeout(() => { t.hidden = true; }, 5000); }

// ---------- rádio ----------
export const stations = () => { const a = [...STATIONS, ...D.radio.own], f = D.radio.fav; return [...a.filter(s => f.includes(s.url)), ...a.filter(s => !f.includes(s.url))]; };
export const radio = () => '<div class="rad" data-radio></div>';
export function radioUI() {
  document.querySelectorAll('[data-radio]').forEach(el => {
    const top = stations().slice(0, 2); if (R.on && !top.some(s => s.url === R.on.url)) top[1] = R.on;
    el.innerHTML = top.map(s => { const on = R.on?.url === s.url; return `<button data-do="play" data-v="${esc(s.url)}" aria-pressed="${on}" aria-label="${on ? 'Zastavit' : 'Pustit'} rádio ${esc(s.name)}">${ic(on ? 'stop' : 'play')}<span>${on && R.st === 'load' ? 'Připojuji' : esc(s.name)}</span></button>`; }).join('') + `<button class="sm" data-do="radio" aria-label="Všechny stanice">${ic('radio')}</button>`;
  });
}
