// Průběh tréninku. Stav je v D.wo a ukládá se při každé změně, časy se počítají z hodin telefonu.
import { byId } from './exercises.js';
import { D, save, past, spare } from './store.js';
import { build, beltSteps, warmSteps, coolSteps, setSec, work, trim, kg, advice, T } from './plan.js';
import { beep, wake, blocked } from './audio.js';
import { $, ic, mmss, min, dec, amount, unit, step, open, close, head, toast, radio, seg, plural, walk } from './ui.js';

let show = () => {}, after = () => {};
export const hook = (s, a) => { show = s; after = a; };
const W = () => D.wo, cur = () => W().p.items[W().e];
const last = id => past(id)[0]?.sets || [];
const fmt = (e, [k, r]) => e.hold ? r + ' s' : e.kg ? `${dec(k)} kg × ${r}` : `${r}×`;

// Displej během tréninku nezhasne. Telefon může zámek sám uvolnit, proto se při každém klepnutí obnovuje.
let lock = null, asking = false, told = false;
const want = () => !!W() && W().f !== 'end' && !document.hidden;
export async function awake(tap) {
  if (asking) return;
  if (!want()) { const l = lock; lock = null; try { await l?.release(); } catch { /* už je uvolněný */ } return; }
  if (lock && !lock.released) return;
  asking = true;
  try { lock = await navigator.wakeLock.request('screen'); } catch {
    if (tap && !told && want()) { told = true; toast('Telefon nedovolil nechat displej zapnutý. Vypni režim nízké spotřeby a v Nastavení, Displej a jas prodluž zamykání.'); }
  }
  asking = false; if (!want()) awake();
}
document.addEventListener('visibilitychange', () => { if (W()) { awake(); tick(); } });

function go(f, sec = 0) { const w = W(); Object.assign(w, { f, a: Date.now(), z: Date.now() + sec * 1000, len: sec, lb: null, fl: 0, sv: Date.now() }); save(); show(); }
export function begin(k) {
  const p = k === 'W' ? { name: 'Chůze na pásu', day: 'W', min: 0, items: [], warm: 0, cool: 0, belt: walk.min * 60 } : build(k);
  D.wo = { p, e: 0, s: 0, log: [], t: Date.now(), lim: p.min * 60 + p.belt, belt: null };
  wake(); told = false; setTimeout(() => { if (D.opt.snd && blocked()) toast('Telefon zatím nepustil zvuk. Klepni kamkoli do aplikace.'); }, 700);
  seq(k === 'W' ? 'belt' : 'warm');
}
export function resume() { awake(); show(); }
function seq(kind) {
  const w = W(); w.kind = kind; w.q = kind === 'warm' ? warmSteps(w.p) : kind === 'cool' ? coolSteps(w.p) : beltSteps(w.p.belt / 60); w.qi = 0;
  if (kind === 'belt') w.b0 = Date.now();
  go('seq', w.q[0].sec);
}
function seqEnd(natural) {
  const w = W();
  if (w.kind === 'warm') return natural && D.opt.auto ? go('count', 3) : go('ready');
  if (w.kind === 'belt') { const m = w.q[1]; w.belt = { sec: Math.min(w.p.belt, Math.round((Date.now() - w.b0) / 1000)), kmh: m.kmh, inc: m.inc }; return w.p.items.length ? seq('cool') : finish(); }
  finish();
}
function next(catchUp) { // další krok rozcvičky, pásu nebo protažení
  const w = W(); if (++w.qi >= w.q.length) return seqEnd(catchUp);
  const from = catchUp ? w.z : Date.now(); go('seq', w.q[w.qi].sec); w.a = from; w.z = from + w.q[w.qi].sec * 1000; save();
}
function done() { const w = W(); if (w.p.belt) seq('belt'); else seq('cool'); }
export function finish() {
  const w = W(), items = w.p.items.map((i, n) => ({ id: i.id, reps: i.reps, sets: (w.log[n] || []).filter(Boolean) })).filter(i => i.sets.length);
  if (items.length || w.belt) D.hist.push({ t: w.t, name: w.p.name, min: w.p.min, sec: Math.round((Date.now() - w.t) / 1000), belt: w.belt, items });
  beep('done'); w.end = Math.round((Date.now() - w.t) / 1000); w.saved = !!(items.length || w.belt); go('end'); awake(); spare();
}

// ---------- obrazovky ----------
const prog = () => `<div class="prog">${W().p.items.map((i, e) => `<i style="--w:${(W().log[e]?.length || 0) / i.sets * 100}%"></i>`).join('')}</div>`;
const top = () => `<div class="top"><button class="ic" data-do="quit" aria-label="Ukončit trénink">${ic('x')}</button><div class="tm"><b id="el"></b><span id="lf"></span></div><button class="ic" data-do="settings" aria-label="Zvuk a nastavení">${ic('set')}</button></div>${radio()}${prog()}`;
function table(i) {
  const w = W(), e = byId[i.id], L = last(i.id);
  return `<div class="sets"><div class="h"><span>Série</span><span>Minule</span><span>Dnes</span></div>${Array.from({ length: i.sets }, (_, n) => { const g = w.log[w.e]?.[n]; return `<${g ? `button data-do="fix" data-e="${w.e}" data-s="${n}" aria-label="Opravit sérii ${n + 1}"` : 'div'} class="r ${n === w.s ? 'cur' : ''}"><span>${n + 1}</span><span>${L[n] ? fmt(e, L[n]) : '–'}</span><span>${g ? fmt(e, g) + ic('edit') : '–'}</span></${g ? 'button' : 'div'}>`; }).join('')}</div>`;
}
const pair = (e, k, v) => `<div class="grid" ${e.kg ? '' : 'style="grid-template-columns:1fr"'}>${e.kg ? step(k + '.0', unit(e)) : ''}${step(k + '.1', e.hold ? 'sekund' : e.side ? 'opak. na stranu' : 'opakování')}</div>
  <div class="feel"><span class="m">Kolik opakování by ještě šlo?</span>${seg('rir', k + '|' + v[2], [[k + '|0', '0–1'], [k + '|1', '2–3'], [k + '|2', '4 a víc']], 'Rezerva opakování')}<button class="chk" data-do="tech" data-k="${k}" aria-pressed="${!!v[3]}"><i></i>Technika byla čistá</button></div>`;
function behind() { // skluz proti zvolenému času
  const w = W(), i = cur(), rest = [{ ...i, sets: i.sets - w.s }, ...w.p.items.slice(w.e + 1)], left = w.lim - (Date.now() - w.t) / 1000 - w.p.belt - T.cool;
  return work(rest) - left > 120 ? { rest, left, by: work(rest) - left } : null;
}

export function view() {
  const w = W(), f = w.f;
  if (f === 'end') {
    const n = w.log.flat().filter(Boolean).length;
    return `<div class="end"><h1>${w.saved ? 'Hotovo, uloženo' : 'Trénink ukončen'}</h1><div class="hero"><div class="st"><canvas data-fig="${w.p.items[0]?.id || 'walk'}"></canvas></div></div>
    <div class="nums"><div><b>${mmss(w.end)}</b><span class="m">celkem</span></div>${n ? `<div><b>${n}</b><span class="m">${plural(n, 'série', 'série', 'sérií').split(' ')[1]}</span></div>` : ''}${w.belt ? `<div><b>${mmss(w.belt.sec)}</b><span class="m">na pásu</span></div>` : ''}</div>
    <div class="sec">${w.p.items.map(i => [i, advice(i)]).filter(x => x[1]?.kg).map(([i, a]) => `<div class="card"><h3>${byId[i.id].name}: příště ${dec(a.kg)} kg</h3><p class="m">${a.text}</p></div>`).join('')}</div>
    <p class="m">Před dalším silovým tréninkem si dej aspoň den pauzu. Chůze je v pořádku.</p><button class="btn" data-do="leave">Zpět na přehled</button></div>`;
  }
  if (f === 'seq') {
    const q = w.q[w.qi], b = w.kind === 'belt', nx = w.q[w.qi + 1];
    return `<div class="wo">${top()}<div class="scene"><canvas data-fig="${q.fig}" ${w.kind === 'warm' && w.qi === w.q.length - 1 ? '' : 'data-bare'} ${q.u ? `data-u="${q.u}"` : ''} data-drag></canvas></div>
    <div class="hotbar ${b ? 'b' : 'w'}"><div class="big" id="big" role="timer"></div><p>${nx ? `Pak ${nx.name}` : 'Poslední krok'}</p></div>
    <div class="panel"><div><h2>${q.name}</h2>${b ? '' : `<p class="m">${q.note}</p>`}</div>${b ? `<div class="grid">${step('q.kmh', 'km/h')}${step('q.inc', '% sklon')}</div><p class="m">Měl bys zvládnout mluvit v celých větách. Jinak uber.</p>` : ''}
    <div class="grid"><button class="btn q" data-do="nextq">${nx ? 'Další krok' : 'Dokončit'}</button><button class="btn q" data-do="skipq">${w.kind === 'warm' ? 'Přejít na cviky' : 'Ukončit část'}</button></div></div></div>`;
  }
  const i = cur(), e = byId[i.id];
  if (f === 'rest') {
    const [we, ws] = w.w, d = byId[w.p.items[we].id], v = w.log[we][ws], L = last(d.id)[ws], k = `log.${we}.${ws}`;
    return `<div class="wo">${top()}<div class="cool"><div class="lvl" id="lvl"></div><div class="row sp"><h2>Pauza</h2><span>${w.s ? `Pak série ${w.s + 1} z ${i.sets}` : `Připrav ${e.short}`}</span></div><div class="big" id="big" role="timer"></div><div class="grid three"><button class="btn q" data-do="less">−15 s</button><button class="btn q" data-do="more">+15 s</button><button class="btn q" data-do="skip">Přeskočit</button></div>${D.opt.auto ? `<button class="chk" data-do="hold" aria-pressed="${!!w.hold}"><i></i>Počkat na mě, nezačínat samo</button>` : ''}</div>
    <div class="panel"><div class="row sp"><h3>Série ${ws + 1}, ${d.short}</h3>${L ? `<button class="lnk" data-do="copy" data-e="${we}" data-s="${ws}">Jako minule ${fmt(d, L)}</button>` : ''}</div>${pair(d, k, v)}</div></div>`;
  }
  const run = f === 'work', a = run ? null : advice(i), lag = run || f === 'count' ? null : behind();
  return `<div class="wo">${top()}<div class="scene"><canvas data-fig="${i.id}" data-drag data-path></canvas><span class="cue"></span><button class="how" data-do="ex" data-id="${i.id}">Technika</button>${run || w.log[w.e]?.length ? '' : `<button class="how l" data-do="swap">Vyměnit</button>`}</div>
  ${run ? `<div class="hotbar"><div class="big" id="big" role="timer"></div><p>${e.hold ? `Drž ${i.reps} s` : plural(i.reps, 'opakování', 'opakování', 'opakování')}${e.side ? ' na stranu' : ''}<br>${e.kg ? dec(kg(i.id)) + ' ' + unit(e) : 'vlastní váha'}</p></div>` : ''}
  <div class="panel"><div class="row sp"><div><h2>${e.name}</h2><p class="m">${amount(i)}, pauza ${i.rest} s</p></div></div>
  ${run ? '' : `${e.kg ? step('kg.' + i.id, unit(e)) : ''}${a ? `<div class="tip"><span>${a.text}</span>${a.kg && a.kg !== kg(i.id) ? `<button data-do="take" data-id="${i.id}" data-v="${a.kg}">Použít ${dec(a.kg)} kg</button>` : ''}</div>` : ''}${lag ? `<div class="tip"><span>Oproti plánu máš skluz ${min(lag.by)}.</span><button data-do="cut">Zkrátit zbytek</button></div>` : ''}${table(i)}`}
  <button class="btn" data-do="${run ? 'fin' : 'set'}">${run ? 'Série hotová' : `Začít sérii ${w.s + 1}`}</button></div>${f === 'count' ? `<div class="full"><div class="big" id="big" role="timer"></div><p>${e.short}${e.kg ? ', ' + dec(kg(i.id)) + ' ' + unit(e) : ''}</p><button class="btn q" data-do="wait">Pauza, ještě nejsem připraven</button></div>` : ''}</div>`;
}

export function tick() {
  const w = W(), b = $('#big'); if (!w || w.f === 'end' || !$('#el')) return;
  const now = Date.now(), el = (now - w.t) / 1000, lf = w.lim - el, l = Math.ceil((w.z - now) / 1000);
  $('#el').textContent = mmss(el); $('#lf').textContent = lf > 30 ? `zbývá ${min(lf)}` : lf > -30 ? 'čas je naplněný' : `o ${min(-lf)} déle`;
  if (w.f === 'seq') { if (l <= 0) { const late = now - w.z > 3000; if (!late) beep(w.qi + 1 < w.q.length ? 'change' : 'go'); return next(1); } b.textContent = mmss(l); }
  if (w.f === 'count') { if (l <= 0) { beep('go'); return go('work'); } b.textContent = l; }
  if (w.f === 'rest') { if (l <= 0) { beep('go'); return D.opt.auto && !w.hold ? go('work') : go('ready'); } b.textContent = mmss(l); $('#lvl').style.transform = `scaleY(${Math.max(0, Math.min(1, (w.z - now) / 1000 / w.len))})`; }
  if (w.f === 'work') {
    const i = cur(), e = byId[i.id], all = setSec(i), t = (now - w.a) / 1000, left = Math.ceil(all - t);
    b.textContent = left >= 0 ? mmss(left) : '+' + mmss(-left);
    if (e.side && !(w.fl & 1) && t >= all / 2 && t < all) { w.fl |= 1; beep('change'); toast('Vyměň strany'); }
    if (!(w.fl & 2) && left <= 0) { w.fl |= 2; if (left > -3) beep('end'); }
  }
  if (['count', 'rest', 'seq'].includes(w.f) && l <= 3 && l > 0 && l !== w.lb) { w.lb = l; beep('tick'); }
}
setInterval(tick, 200);

const at = k => { const [, e, s] = k.split('.'); return W().log[e][s]; };
export const acts = {
  set: () => { wake(); go('count', 3); },
  fin: () => {
    const w = W(), i = cur(), e = byId[i.id], t = Math.round((Date.now() - w.a) / 1000);
    (w.log[w.e] ||= [])[w.s] = [e.kg ? kg(i.id) : 0, e.hold ? Math.max(1, Math.min(t, i.reps * 2)) : i.reps, 1, 1]; w.w = [w.e, w.s];
    let r = i.rest; if (++w.s >= i.sets) { w.s = 0; w.e++; r = D.opt.move; }
    if (w.e >= w.p.items.length) { w.e--; w.s = i.sets - 1; w.last = 1; open(`<div class="in">${head('Poslední série')}${pair(e, `log.${w.w[0]}.${w.w[1]}`, w.log[w.w[0]][w.w[1]])}<button class="btn" data-do="close">Uložit</button></div>`); return done(); }
    beep('rest'); w.hold = 0; go('rest', r);
  },
  nextq: () => { wake(); next(); }, skipq: () => { wake(); seqEnd(); },
  less: () => { const w = W(); w.z -= 15000; w.len = Math.max(1, w.len - 15); w.lb = null; save(); tick(); },
  more: () => { const w = W(); w.z += 15000; w.len += 15; w.lb = null; save(); tick(); }, skip: () => { if (D.opt.auto) { wake(); go('count', 3); } else go('ready'); },
  hold: (d, b) => { const w = W(); w.hold = w.hold ? 0 : 1; save(); b.setAttribute('aria-pressed', !!w.hold); },
  wait: () => { W().hold = 0; go('ready'); },
  rir: d => { const [k, v] = d.v.split('|'); at(k)[2] = +v; save(); document.querySelectorAll('[data-do=rir]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); },
  tech: (d, b) => { const s = at(d.k); s[3] = s[3] ? 0 : 1; save(); b.setAttribute('aria-pressed', !!s[3]); },
  copy: d => { const s = at(`log.${d.e}.${d.s}`), id = W().p.items[d.e].id, L = last(id)[d.s]; s[0] = L[0]; s[1] = L[1]; if (byId[id].kg) D.kg[id] = L[0]; save(); show(1); },
  fix: d => { const i = W().p.items[d.e]; open(`<div class="in">${head(`Opravit sérii ${+d.s + 1}`)}${pair(byId[i.id], `log.${d.e}.${d.s}`, W().log[d.e][d.s])}<button class="btn" data-do="fixed">Hotovo</button></div>`); },
  fixed: () => { close(); show(1); },
  take: d => { D.kg[d.id] = +d.v; save(); show(1); },
  cut: () => { const w = W(), x = behind(); if (!x) return show(1); const n = trim(x.rest, x.left), i = cur(); i.sets = w.s + n[0].sets; w.p.items = [...w.p.items.slice(0, w.e), i, ...n.slice(1)]; save(); toast('Zbytek tréninku je zkrácený, pauzy zůstaly.'); show(); },
  quit: () => open(`<div class="in"><h2>Ukončit trénink?</h2><p class="m">Zapsané série můžeš uložit do historie.</p><button class="btn" data-do="close">Pokračovat v tréninku</button><button class="btn q" data-do="endnow">Uložit a ukončit</button><button class="btn q" data-do="drop">Zahodit tento trénink</button></div>`),
  endnow: () => { close(); const w = W(); if (w.kind === 'belt' && w.f === 'seq') w.belt = { sec: Math.round((Date.now() - w.b0) / 1000), kmh: w.q[1].kmh, inc: w.q[1].inc }; finish(); },
  drop: () => { close(); acts.leave(); },
  leave: () => { D.wo = null; save(); awake(); after(); },
};
