// Tréninkové dny a časový rozpočet. Předpoklady jsou v T (sekundy).
import { EX, byId } from './exercises.js';
import { D, past } from './store.js';

export const T = { warm: 300, warmMax: 480, cool: 180, coolMax: 300, rep: 4, swap: 10 };

// [cvik, série, opakování (u výdrže sekundy), pauza, 1 = hlavní cvik]. base je vždy, more přibývá podle času.
export const DAYS = {
  A: { name: 'Celé tělo A', focus: 'Tlak na lavici, přítah a břicho',
    base: [['bench', 3, 10, 90, 1], ['row', 3, 10, 60, 1], ['boxsquat', 3, 10, 90, 1], ['revcrunch', 3, 10, 45], ['deadbug', 2, 8, 45]], more: [['skull', 2, 12, 60], ['lateral', 2, 12, 60]] },
  B: { name: 'Celé tělo B', focus: 'Šikmý tlak, záda a břicho',
    base: [['incline', 3, 10, 90, 1], ['chestrow', 3, 10, 90, 1], ['rdl', 3, 10, 90, 1], ['kneetuck', 3, 10, 45], ['crunch', 3, 12, 45]], more: [['inccurl', 2, 12, 60], ['thrust', 2, 12, 60]] },
  C: { name: 'Celé tělo C', focus: 'Ramena, rozpažky a břicho',
    base: [['press', 3, 10, 90, 1], ['row', 3, 10, 60, 1], ['thrust', 3, 12, 75, 1], ['fly', 3, 12, 60], ['crunch', 3, 12, 45], ['revcrunch', 2, 10, 45]], more: [['inccurl', 2, 12, 60], ['bulg', 2, 8, 60]] },
  H: { name: 'Horní část', focus: 'Hrudník, záda a ramena na lavici',
    base: [['bench', 3, 10, 90, 1], ['chestrow', 3, 10, 90, 1], ['press', 3, 10, 90, 1], ['fly', 2, 12, 60], ['revcrunch', 3, 10, 45]], more: [['skull', 2, 12, 60], ['inccurl', 2, 12, 60], ['lateral', 2, 12, 60]] },
  N: { name: 'Dolní část a břicho', focus: 'Stehna, hýždě a střed těla',
    base: [['boxsquat', 3, 10, 90, 1], ['rdl', 3, 10, 90, 1], ['thrust', 3, 12, 75, 1], ['kneetuck', 3, 10, 45], ['deadbug', 2, 8, 45]], more: [['bulg', 2, 8, 60], ['crunch', 2, 12, 45]] },
  L: { easy: 1, name: 'Lehký den', focus: 'Břicho a uvolnění bez činek',
    base: [['deadbug', 3, 8, 60], ['crunch', 3, 12, 60], ['plank', 3, 20, 60], ['kneetuck', 3, 8, 60]], more: [] },
};
// Pondělí až neděle, W = chůze na pásu, null = volno.
export const SPLITS = [
  { name: 'Celé tělo, třikrát týdně', text: 'Každá velká partie dostane zátěž dvakrát až třikrát týdně. Vynechaný trénink tolik nevadí.', week: ['A', 'W', 'B', null, 'C', 'W', null] },
  { name: 'Horní část, dolní část, celé tělo', text: 'Víc práce na partii v jednom dni a delší odpočinek mezi nimi.', week: ['H', 'W', 'N', null, 'A', 'W', null] },
  { name: 'Posilování a pokaždé pás', text: 'Celé tělo třikrát týdně, po každém tréninku chůze do kopce. Ostatní dny volno.', week: ['A', null, 'B', null, 'C', null, null], belt: 1 },
  { name: 'Tři silové dny a jeden lehký', text: 'K celému tělu přidá krátký sobotní den na břicho bez činek.', week: ['A', 'W', 'B', null, 'C', 'L', null] },
];
// Lyžařská příprava: když je zapnutá, cviky na lyže dostanou v čase přednost před doplňkovými cviky. Hlavní cviky a břicho zůstávají.
const SKI = { A: ['wallsit', 'stepup'], B: ['skg', 'sldl'], C: ['wallsit', 'sldl'], H: ['wallsit'], N: ['stepup', 'skg'], L: ['wallsit'] };
const SKIDEF = { wallsit: ['wallsit', 2, 45, 60], stepup: ['stepup', 2, 10, 60], sldl: ['sldl', 2, 8, 60], skg: ['skg', 2, 8, 75] };
const EXTRA = [['inccurl', 2, 12, 60], ['skull', 2, 12, 60], ['lateral', 2, 12, 60], ['fly', 2, 12, 60], ['thrust', 2, 12, 60], ['crunch', 2, 12, 45], ['boxsquat', 2, 10, 60]];
export const GOALS = { hub: 'Hubnutí', sval: 'Svaly', sila: 'Síla' };

const mk = ([id, sets, reps, rest, main]) => ({ id, sets, reps, rest, main });
function aim(i) { // cíl mění opakování a pauzy, u hlavních cviků
  const g = D.opt.goal, o = { ...i };
  if (o.main && g === 'hub') { o.reps = Math.max(o.reps, 12); o.rest = Math.max(60, o.rest - 15); }
  if (o.main && g === 'sila') { o.reps = 6; o.rest = 120; }
  if (D.opt.light) o.rest += 15;
  if (D.opt.rest) o.rest = D.opt.rest;
  return o;
}
export const restFor = i => aim(mk(Object.values(DAYS).flatMap(d => [...d.base, ...d.more]).find(x => x[0] === i.id) || [i.id, 3, 10, 60])).rest;
// Vyměněný cvik převezme místo, série i pauzu původního, takže čas tréninku dál sedí.
const pickEx = (day, x) => { const i = aim(mk(x)), to = byId[D.sub[day]?.[i.id]]; if (!to) return i; const was = byId[i.id].hold; return { ...i, id: to.id, src: i.id, reps: !to.hold === !was ? i.reps : to.hold ? 30 : 10 }; };
export const setSec = i => { const e = byId[i.id]; return e.hold ? i.reps * (e.side ? 2 : 1) : i.reps * T.rep * (e.side ? 2 : 1) + (e.side ? T.swap : 0); };
export const itemSec = i => i.sets * setSec(i) + (i.sets - 1) * i.rest;
export const work = L => L.reduce((s, i) => s + itemSec(i), 0) + Math.max(0, L.length - 1) * D.opt.move;

// Zkrácení na limit: nejdřív série od konce, potom celé cviky. Hlavní cviky zůstávají.
export function trim(L, max) {
  const out = L.map(i => ({ ...i }));
  while (work(out) > max && out.length) {
    const i = out.findLastIndex ? out.findLastIndex(x => x.sets > 2) : out.map(x => x.sets > 2).lastIndexOf(true);
    if (i >= 0) out[i].sets--; else if (out.length > 1) out.pop(); else if (out[0].sets > 1) out[0].sets--; else break;
  }
  return out;
}

export function build(day, min = D.opt.min) {
  const d = DAYS[day], limit = min * 60, own = D.days[day]?.filter(i => byId[i.id]);
  const room = limit - T.warm - T.cool;
  let items;
  if (own?.length) items = own.map(i => ({ ...i }));
  else {
    items = trim(d.base.map(x => pickEx(day, x)), room);
    const abs = items.findIndex(i => byId[i.id].group === 'Břicho');
    const fits = L => work(L) <= room && L;
    let at = abs < 0 ? items.length : abs;
    for (const x of D.opt.ski ? [...(SKI[day] || []).map(id => SKIDEF[id]), ...d.more] : d.more) { const m = pickEx(day, x); if (items.some(i => i.id === m.id)) continue; const n = fits([...items.slice(0, at), m, ...items.slice(at)]); if (n) { items = n; at++; } }
    // Zbylý čas doplní série, po jedné, nejvýš čtyři na cvik. V lehkém dni ne.
    const fill = () => { for (const top of [3, 4]) for (let k = 0; k < items.length; k++) {
      if (items[k].sets >= top) continue;
      const n = fits(items.map((i, j) => j === k ? { ...i, sets: i.sets + 1 } : i)); if (n) items = n;
    } };
    if (!D.opt.light && !d.easy) {
      fill(); // při krátkých pauzách zbyde místo i na další cviky
      for (const x of EXTRA) { if (items.some(i => i.id === x[0])) continue; const n = fits([...items.slice(0, at), aim(mk(x)), ...items.slice(at)]); if (n) { items = n; at++; } }
      fill();
    }
  }
  // Poslední minuty dostane důkladnější rozcvička a protažení, aby celek vyšel na zvolený čas.
  let spare = Math.max(0, room - work(items));
  const warm = T.warm + Math.min(spare, T.warmMax - T.warm); spare -= warm - T.warm;
  const cool = T.cool + Math.min(spare, T.coolMax - T.cool);
  const belt = D.opt.belt.on ? D.opt.belt.min * 60 : 0;
  const total = warm + cool + work(items);
  const parts = [['Rozcvička', warm, 'warm'], ['Posilování', work(items), 'hot'], ['Zklidnění', cool, 'warm']];
  if (belt) parts.splice(2, 0, ['Pás navíc', belt, 'cold']);
  return { day, min, name: d.name, focus: d.focus, own: !!own?.length, items, warm, cool, belt, parts, total, over: Math.max(0, total - limit) };
}

// Chůze: pozvolný náběh, hlavní část, vychození. Sklon místo běhu šetří kolena.
export function beltSteps(min = D.opt.belt.min, kmh = D.opt.belt.kmh, inc = D.opt.belt.inc) {
  const a = Math.min(180, min * 12), z = Math.min(120, min * 10), r = v => Math.round(v * 2) / 2;
  return [
    { name: 'Rozchození', sec: a, kmh: r(kmh * 0.9), inc: Math.min(inc, 1), fig: 'walk' },
    { name: 'Chůze do kopce', sec: min * 60 - a - z, kmh, inc, fig: 'walk' },
    { name: 'Vychození', sec: z, kmh: r(kmh * 0.75), inc: 0, fig: 'walk' }];
}
export const BELT = [['Lehčí', 15, 4.5, 2], ['Doporučeno', 20, 5, 4], ['Delší', 30, 5, 4]];

const share = (sec, L) => { const s = L.reduce((a, x) => a + x[1], 0); let left = sec; return L.map(([name, w, fig, note, u], i) => { const v = i === L.length - 1 ? left : Math.round(sec * w / s); left -= v; return { name, sec: v, fig, note, u }; }); };
export const warmSteps = p => share(p.warm, [
  ['Chůze na místě nebo na pásu', 4, 'walk', 'Volné tempo, rozhýbej ramena.'], ['Dřepy na lavici bez činky', 2, 'boxsquat', 'Deset pomalých opakování.'],
  ['Předklony v bocích', 2, 'rdl', 'Rovná záda, bez činek.'], ['Upažování naprázdno', 2, 'lateral', 'Uvolni ramena.'],
  [byId[p.items[0].id].name, 3, p.items[0].id, 'Rozcvičovací série s poloviční vahou.']]);
export const coolSteps = p => share(p.cool, [
  ['Pomalá chůze', 2, 'walk', 'Zklidni dech.'], ['Protažení zadní strany stehen', 2, 'rdl', 'Vydrž v mírném předklonu, nehmitej.', 0.8],
  ['Protažení přední strany kyčle', 2, 'split', 'Drž mírný výpad, strany vystřídej v polovině.', 0.8], ['Klidné dýchání vleže', 2, 'deadbug', 'Nádech 4 s, výdech 6 s.', 0.5]]);

// Pracovní váha a návrh na příště: dva úspěšné tréninky s rezervou a čistou technikou, pak nejmenší krok nahoru.
export const kg = id => D.kg[id] ?? byId[id]?.start ?? 0;
export function advice(i) {
  const e = byId[i.id], P = past(i.id), now = kg(i.id), by = D.opt.by;
  if (!P.length) return e.kg ? { text: 'Odhad na první trénink. Po sérii by ti měla zbývat 2–3 opakování.' } : null;
  const good = h => h.sets.length >= 2 && h.sets.every(s => s[1] >= (h.reps || i.reps) && s[2] >= 1 && s[3]);
  const top = h => Math.max(...h.sets.map(s => s[0]));
  const days = (Date.now() - P[0].t) / 864e5;
  if (e.kg && days > 14) return { kg: Math.max(by, Math.round(top(P[0]) * 0.85 / by) * by), text: 'Po delší pauze začni lehčeji.' };
  if (e.kg && P[0].sets.some(s => !s[3] || (s[2] === 0 && s[1] < i.reps - 2))) return { kg: Math.max(by, top(P[0]) - by), text: 'Minule to bylo na hraně, uber.' };
  if (P[1] && good(P[0]) && good(P[1])) {
    if (!e.kg) return { text: e.hold ? 'Dvakrát zvládnuto, přidej 5 sekund.' : 'Dvakrát zvládnuto, přidej 1–2 opakování.' };
    if (top(P[0]) >= now && top(P[1]) >= now) return { kg: now + by, text: 'Dvakrát zvládnuto s rezervou, zkus přidat.' };
  }
  return null;
}
export function useCustom() { // vlastní cviky se chovají stejně jako vestavěné
  for (let i = EX.length - 1; i >= 0; i--) if (EX[i].own) { delete byId[EX[i].id]; EX.splice(i, 1); }
  for (const c of D.custom) {
    const b = byId[c.like] || byId.curl;
    const e = { ...b, id: c.id, name: c.name, short: c.name, group: c.group, gear: c.gear ? [c.gear] : ['Bez vybavení'], kg: c.kg, side: c.side, hold: c.hold, start: 0, own: 1, video: null, steps: c.note ? c.note.split('\n').filter(Boolean) : [], errors: [], like: c.like };
    EX.push(e); byId[e.id] = e;
  }
}
