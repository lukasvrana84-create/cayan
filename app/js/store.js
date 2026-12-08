// Trvalá data. Jeden záznam v úložišti telefonu, předchozí funkční stav se drží jako záloha.
const KEY = 'cayan', SPARE = 'cayan-zaloha', BAD = 'cayan-poskozena';
export const VERSION = 2;

const num = (v, d = 0, lo = 0, hi = 1e15) => Number.isFinite(+v) && v !== null && v !== '' ? Math.max(lo, Math.min(hi, +v)) : d;
const str = (v, n = 80) => typeof v === 'string' ? v.slice(0, n) : '';
const arr = v => Array.isArray(v) ? v : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const id = v => str(v, 40).replace(/[^\w-]/g, '');
const set = s => s ? [num(s[0], 0, 0, 500), num(s[1], 0, 0, 999), num(s[2], 1, 0, 2), num(s[3], 1, 0, 1)] : null;
const item = i => ({ id: id(i.id), sets: num(i.sets, 3, 1, 10), reps: num(i.reps, 10, 1, 300), rest: num(i.rest, 60, 10, 600) });

// Starší formát se převádí po krocích: klíč = verze, ze které se odchází.
const STEPS = {
  1: d => ({ ...d, v: 2, opt: { ...obj(d.opt), min: obj(d.opt).min || d.min } }),
};

export function clean(raw) {
  let d = obj(raw); d.v = num(d.v, 1);
  if (d.v > VERSION) throw Error('Záloha je z novější verze aplikace. Nejdřív aplikaci aktualizuj.');
  while (d.v < VERSION) d = STEPS[d.v](d);
  const o = obj(d.opt), b = obj(o.belt);
  return {
    v: VERSION,
    opt: {
      min: [45, 50, 60].includes(+o.min) ? +o.min : 45, split: num(o.split, 0, 0, 3), goal: ['hub', 'sval', 'sila'].includes(o.goal) ? o.goal : 'hub',
      light: !!o.light, ski: !!o.ski, vol: num(o.vol, 0.8, 0, 1), snd: o.snd !== false, auto: o.auto !== false, by: [0.5, 1, 2].includes(+o.by) ? +o.by : 1,
      rest: num(o.rest, 0, 0, 300), move: num(o.move, 60, 15, 300), // pauza mezi sériemi (0 = podle cviku) a mezi cviky
      week: arr(o.week).length === 7 ? o.week.map(x => ['A', 'B', 'C', 'H', 'N', 'L', 'W'].includes(x) ? x : null) : null,
      belt: { on: !!b.on, min: num(b.min, 20, 5, 90), kmh: num(b.kmh, 5, 1, 15), inc: num(b.inc, 4, 0, 20) },
    },
    kg: Object.fromEntries(Object.entries(obj(d.kg)).map(([k, v]) => [id(k), num(v, 0, 0, 500)])),
    hist: arr(d.hist).map(h => ({ t: num(h.t), name: str(h.name), min: num(h.min), sec: num(h.sec), belt: h.belt ? { sec: num(h.belt.sec), kmh: num(h.belt.kmh), inc: num(h.belt.inc) } : null,
      items: arr(h.items).map(i => ({ id: id(i.id), reps: num(i.reps), sets: arr(i.sets).map(set).filter(Boolean) })) })).filter(h => h.t),
    days: Object.fromEntries(Object.entries(obj(d.days)).map(([k, v]) => [id(k), arr(v).map(item)]).filter(x => x[1].length)),
    sub: Object.fromEntries(Object.entries(obj(d.sub)).map(([k, v]) => [id(k), Object.fromEntries(Object.entries(obj(v)).map(([a, b]) => [id(a), id(b)]))])), // vyměněné cviky
    custom: arr(d.custom).map(c => ({ id: id(c.id), name: str(c.name, 60), group: str(c.group, 20), gear: str(c.gear, 60), like: id(c.like), kg: c.kg ? 1 : 0, side: c.side ? 1 : 0, hold: c.hold ? 1 : 0, note: str(c.note, 500) })).filter(c => c.id && c.name),
    radio: { fav: arr(obj(d.radio).fav).map(x => str(x, 300)), own: arr(obj(d.radio).own).map(r => ({ name: str(r.name, 40), url: str(r.url, 300) })).filter(r => /^https:\/\//.test(r.url)) },
    wo: d.wo && typeof d.wo === 'object' && d.wo.p && Array.isArray(d.wo.p.items) ? d.wo : null,
  };
}

let fail = null;
export const onFail = f => { fail = f; };
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
function load() {
  const raw = read(KEY);
  if (raw) {
    try { const d = clean(JSON.parse(raw)); try { localStorage.setItem(SPARE, raw); } catch { /* záloha navíc */ } return d; } catch {
      try { localStorage.setItem(BAD, raw); } catch { /* bez místa */ }
      try { return clean(JSON.parse(read(SPARE))); } catch { /* pokračuje se od nuly, poškozená data zůstávají uložená */ }
    }
  }
  return clean({ v: VERSION });
}
export const D = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); fail?.(null); return true; } catch (e) {
    fail?.(e.name === 'QuotaExceededError' ? 'Úložiště telefonu je plné. Uvolni místo, nebo si v nastavení ulož zálohu.' : 'Data nejde uložit. Nejsi v anonymním okně?'); return false;
  }
}
export const spare = () => { try { localStorage.setItem(SPARE, JSON.stringify({ ...D, wo: null })); } catch { /* záloha navíc */ } };
export function restore(text) {
  let raw; try { raw = JSON.parse(text); } catch { throw Error('Soubor není záloha aplikace Cayan.'); }
  if (!obj(raw).v || !Array.isArray(raw.hist)) throw Error('Soubor není záloha aplikace Cayan.');
  Object.assign(D, clean(raw), { wo: null }); save();
}
export const dump = () => JSON.stringify({ ...D, wo: null });
// Poslední výkony daného cviku, nejnovější první.
export const past = i => D.hist.filter(h => h.items.some(x => x.id === i && x.sets.length)).sort((a, b) => b.t - a.t).map(h => ({ t: h.t, ...h.items.find(x => x.id === i && x.sets.length) }));
