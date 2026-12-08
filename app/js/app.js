// Obrazovky aplikace. Trénink samotný je ve workout.js.
import { EX, byId } from './exercises.js';
import { still } from './body3d.js';
import { D, save, past, dump, restore, onFail } from './store.js';
import { build, DAYS, SPLITS, GOALS, BELT, beltSteps, kg, advice, trim, work, restFor, useCustom } from './plan.js';
import { R, STATIONS, play, onRadio, beep, wake, leaving } from './audio.js';
import * as P from './pwa.js';
import * as wo from './workout.js';
import { $, esc, ic, min, mmss, dec, plural, amount, unit, seg, step, setNum, bump, draft, walk, figs, open, close, isOpen, head, toast, stations, radio, radioUI } from './ui.js';

useCustom();
const view = $('#view'), tabs = $('#tabs');
const DN = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota', 'Neděle'];
const today = () => (new Date().getDay() + 6) % 7, week = () => D.opt.week || SPLITS[D.opt.split].week;
let tab = 'home', group = 'Vše', q = '', pick = null, K = 'A', chartId = null, onPick = null;

const img = (e, w = 240, h = 240) => e ? `<img alt="" src="${still(e, e.loop ? 0 : 1, w, h)}">` : '';
const nameOf = id => byId[id]?.name || 'Odstraněný cvik';
const pauses = () => `<div class="sec"><h3>Pauza mezi sériemi</h3>${seg('prest', D.opt.rest, [[0, 'Návrh'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s']], 'Pauza mezi sériemi')}</div><div class="sec"><h3>Pauza mezi cviky</h3>${seg('pmove', D.opt.move, [[30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s']], 'Pauza mezi cviky')}</div>`;
const exRow = (i, n) => { const e = byId[i.id]; return `<div class="ex"><button data-do="ex" data-id="${i.id}" data-n="${n}">${img(e)}<span><h3>${esc(e.name)}</h3><span class="m">${amount(i)}<br>pauza ${i.rest} s</span></span></button>${e.kg ? `<button class="kg" data-do="kg" data-id="${i.id}" aria-label="Upravit váhu, ${esc(e.name)}"><b>${dec(kg(i.id))}</b> kg${ic('edit')}</button>` : ''}</div>`; };
const mins = () => seg('min', D.opt.min, [[45, '45 min'], [50, '50 min'], [60, '60 min']], 'Délka tréninku');
const budget = p => `<div class="budget">${p.parts.map(x => `<i class="${x[2]}" style="flex:${x[1]}"></i>`).join('')}</div><div class="leg">${p.parts.map(x => `<div><i class="dot ${x[2]}"></i>${x[0]}<b>${min(x[1])}</b></div>`).join('')}</div>`;
const belt = b => `<div class="grid three">${step(b + '.min', 'minut')}${step('belt.kmh', 'km/h')}${step('belt.inc', '% sklon')}</div>
  <ul class="plain">${beltSteps(b === 'walk' ? walk.min : D.opt.belt.min).map(s => `<li><b>${min(s.sec)}</b> ${s.name.toLowerCase()}, ${dec(s.kmh)} km/h, sklon ${dec(s.inc)} %</li>`).join('')}</ul>
  <p class="note">Na hubnutí stačí svižná chůze do kopce. Při ní bys měl mluvit v celých větách. Šetří kolena a neubírá síly na další trénink. Když to dvakrát půjde lehce, přidej 1 % sklonu.</p>`;

const S = {
  home() {
    const w = week(), n = today(); if (pick === null) { pick = n; for (let i = 0; i < 7 && !w[pick]; i++) pick = (pick + 1) % 7; }
    const k = w[pick], rest = !w[n], p = k && k !== 'W' ? build(k) : null, when = pick === n ? 'Dnešní trénink' : DN[pick];
    return `<div class="pg"><div class="row sp"><div><p class="m">${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })}${rest ? ', dnes volno' : ''}</p><h1>${when}</h1></div><button class="ic" data-do="settings" aria-label="Nastavení">${ic('set')}</button></div>
    ${radio()}
    <div class="week">${w.map((d, j) => `<button data-do="pick" data-v="${j}" class="${d === 'W' ? 'w' : d ? 's' : ''} ${j === pick ? 'now' : ''}" aria-pressed="${j === pick}" aria-label="${DN[j]}">${DN[j].slice(0, 2)}<b>${d === 'W' ? ic('walk') : d || '–'}</b></button>`).join('')}</div>
    ${!k ? `<div class="card"><h2>Volno</h2><p class="m">Svaly rostou při odpočinku. Klidná procházka je v pořádku.</p></div>` : `<div class="hero"><div class="st"><canvas data-fig="${p ? p.items[0].id : 'walk'}"></canvas></div><div class="tx"><div><h2>${p ? p.name : 'Chůze na pásu'}</h2><p>${p ? `${p.focus}. ${plural(p.items.length, 'cvik', 'cviky', 'cviků')}, ${min(p.total)}${p.belt ? ` a ${min(p.belt)} pás` : ''}.` : 'Lehké kardio mezi silovými dny.'}</p></div>${p && !DAYS[k].easy ? mins() : ''}<button class="btn" data-do="detail" data-k="${k}">${p ? 'Zobrazit trénink' : 'Zobrazit chůzi'}</button></div></div>`}
    </div>`;
  },
  detail() {
    const hd = (a, b, x = '') => `<div class="row"><button class="ic" data-do="tab" data-v="home" aria-label="Zpět">${ic('back')}</button><div style="flex:1"><h2>${a}</h2><p class="m">${b}</p></div>${x}</div>`;
    const go = t => `<div class="sticky"><button class="btn" data-do="start">${t}</button></div>`;
    if (K === 'W') return `<div class="pg">${hd('Chůze na pásu', 'Lehké kardio mezi silovými dny')}<div class="hero"><div class="st"><canvas data-fig="walk"></canvas></div></div>${belt('walk')}</div>${go('Začít chůzi')}`;
    const p = build(K), b = D.opt.belt;
    return `<div class="pg">${hd(p.name, p.focus, `<button class="ic" data-do="edit" aria-label="Upravit plán">${ic('edit')}</button>`)}${DAYS[K].easy ? '' : mins()}
    <div class="card"><div class="row sp"><h3>Reálný čas</h3><b class="tot">${min(p.total)}${p.belt ? ` + ${min(p.belt)} pás` : ''}</b></div>${budget(p)}
    ${p.over ? `<div class="tip"><span>Tvoje úprava přesahuje limit o ${min(p.over)}.</span><button data-do="fit">Zkrátit</button></div>` : ''}<p class="note">V čase je rozcvička, série po 4 s na opakování, obě strany, pauzy se zápisem i přesun mezi cviky.</p></div>
    <div class="card">${pauses()}<p class="note">Když pauzy zkrátíš, ušetřený čas doplní další série. Na těžké cviky nech aspoň 60 s.</p></div>
    <div class="card"><button class="chk" data-do="belt" aria-pressed="${b.on}"><i></i><b>Přidat pás po tréninku</b></button>${b.on ? seg('beltp', BELT.findIndex(x => x[1] === b.min && x[2] === b.kmh && x[3] === b.inc), BELT.map((x, i) => [i, `${x[0]}<br><small>${x[1]} min</small>`]), 'Návrh pásu') + belt('belt') : `<p class="m">Doporučuji 20 minut, 5 km/h a sklon 4 %.</p>`}</div>
    <div class="sec">${p.items.map(exRow).join('')}</div></div>${go('Začít trénink')}`;
  },
  edit() {
    const I = draft.items, lim = D.opt.min * 60 - 480, w = work(I), over = w - lim;
    return `<div class="pg"><div class="row"><button class="ic" data-do="detail" data-k="${K}" aria-label="Zpět bez uložení">${ic('back')}</button><div style="flex:1"><h2>Upravit ${DAYS[K].name}</h2><p class="m">Celkem ${min(w + 480)} z ${D.opt.min} min</p></div></div>
    ${over > 30 ? `<div class="tip"><span>Přesahuje o ${min(over)}.</span><button data-do="dfit">Zkrátit na ${D.opt.min} min</button></div>` : ''}
    ${I.map((i, n) => `<div class="card"><div class="row sp"><h3>${esc(nameOf(i.id))}</h3><span class="row" style="gap:0">${[['up', 'u', 'Posunout nahoru'], ['down', 'd', 'Posunout dolů'], ['dswap', 'swap', 'Vyměnit'], ['del', 'bin', 'Odebrat']].map(([a, c, t]) => `<button class="mini" data-do="${a}" data-v="${n}" aria-label="${t}">${ic(c)}</button>`).join('')}</span></div><div class="grid three">${step(`it.${n}.sets`, 'série')}${step(`it.${n}.reps`, byId[i.id].hold ? 'sekund' : 'opakování')}${step(`it.${n}.rest`, 'pauza, s')}</div></div>`).join('')}
    <button class="btn q" data-do="add">${ic('plus')}Přidat cvik</button>${D.days[K] || D.sub[K] ? '<button class="btn q" data-do="reset">Vrátit doporučenou sestavu</button>' : ''}</div><div class="sticky"><button class="btn" data-do="keep">Uložit plán</button></div>`;
  },
  plan() {
    return `<div class="pg"><h1>Tréninkový plán</h1><div class="sec"><h3>Cíl</h3>${seg('goal', D.opt.goal, Object.entries(GOALS), 'Cíl')}<button class="chk" data-do="light" aria-pressed="${D.opt.light}"><i></i><span>Nízká intenzita: delší pauzy, méně sérií</span></button><button class="chk" data-do="ski" aria-pressed="${D.opt.ski}"><i></i><span>Lyžařská příprava: nohy, rovnováha a vytrvalost</span></button><p class="note">Zapnutím přidáš do tréninků cviky na lyže (sed u zdi, výstup na lavici, tah na jedné noze, dřep s pauzou). Mají přednost před doplňkovými cviky, délka tréninku se nemění. Sestavy, které sis upravil, zůstanou. Cviky z oddílu Lyže si do nich přidáš ručně.</p></div>
    <div class="sec">${SPLITS.map((v, i) => `<button class="card ${i === D.opt.split ? 'pick' : ''}" data-do="split" data-v="${i}" aria-pressed="${i === D.opt.split}">${i ? '' : '<span><span class="tag">Doporučeno pro tebe</span></span>'}<h2>${v.name}</h2><span class="sub">${v.text}</span><span class="row sp"><b>${v.week.map((x, j) => x && x !== 'W' ? DN[j].slice(0, 2) : 0).filter(Boolean).join(', ')}</b>${i === D.opt.split ? '<b>Vybráno</b>' : ''}</span></button>`).join('')}</div>
    <div class="card"><h3>Dny v týdnu</h3><p class="m">Tady si tréninky posuneš blíž k sobě nebo dál. Mezi silovými dny nech ideálně den volna.</p>${week().map((x, j) => `<label class="day"><span>${DN[j]}</span><select data-day="${j}">${[['', 'Volno'], ...Object.entries(DAYS).map(([k, d]) => [k, d.name]), ['W', 'Chůze na pásu']].map(([k, t]) => `<option value="${k}" ${k === (x || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}</div>
    <div class="card"><h3>Jak na břicho</h3><p class="m">V každém silovém tréninku jsou aspoň dva cviky na břicho. Ty ho zpevní, tuk z něj ale mizí jen s celkovým hubnutím: jídlem, chůzí a pravidelností.</p></div>
    <p class="note">Zásady vycházejí z <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">doporučení ACSM 2026</a>: velké partie aspoň dvakrát týdně, pro růst svalů zhruba 10 sérií na partii týdně. Konkrétní sestavy jsou vlastní návrh. Při bolesti na hrudi, závrati nebo ostré bolesti přestaň a poraď se s lékařem.</p></div>`;
  },
  ex() {
    const G = ['Vše', ...new Set(EX.map(e => e.group)), 'Lavice', 'Jednoručky'], nrm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const L = EX.filter(e => (group === 'Vše' || e.group === group || e.gear.includes(group)) && nrm(e.name + ' ' + e.gear.join(' ')).includes(nrm(q)));
    return `<div class="pg" style="gap:18px"><div class="row sp"><h1>Cviky</h1><button class="ic" data-do="own" aria-label="Přidat vlastní cvik">${ic('plus')}</button></div><label class="find">${ic('find')}<input id="q" type="search" placeholder="Hledat cvik nebo vybavení" aria-label="Hledat cvik" value="${esc(q)}"></label>
    <div class="chips">${G.map(g => `<button data-do="group" data-v="${esc(g)}" aria-pressed="${g === group}">${esc(g)}</button>`).join('')}</div>
    <div class="grid">${L.map(e => `<button class="tile" data-do="ex" data-id="${e.id}">${img(e, 360, 360)}<div><h3>${esc(e.short)}</h3><span class="m">${esc(e.gear.join(', '))}</span></div></button>`).join('')}</div>${L.length ? '' : '<p class="m">Nic nenalezeno. Zkus jiné slovo nebo partii.</p>'}</div>`;
  },
  up() {
    const H = [...D.hist].sort((a, b) => b.t - a.t), ids = [...new Set(H.flatMap(h => h.items.map(i => i.id)))].filter(i => byId[i]);
    if (!H.length) return `<div class="pg"><h1>Pokrok</h1><div class="hero"><div class="st"><canvas data-fig="bench"></canvas></div><div class="tx"><div><h2>Zatím tu nic není</h2><p>Po prvním tréninku tu uvidíš historii, graf zátěže a návrhy na příště.</p></div><button class="btn" data-do="tab" data-v="home">Vybrat trénink</button></div></div></div>`;
    if (!ids.includes(chartId)) chartId = ids[0];
    const mon = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() - (d.getDay() + 6) % 7 * 864e5; }, wk = H.filter(h => h.t >= mon(Date.now())), tot = H.reduce((s, h) => s + h.sec, 0), b = byId[chartId], a = b && advice({ id: chartId, reps: 10 });
    return `<div class="pg"><h1>Pokrok</h1><div class="nums"><div><b>${wk.length}</b><span class="m">tento týden</span></div><div><b>${H.length}</b><span class="m">celkem</span></div><div><b>${mmss(tot)}</b><span class="m">čas cvičení</span></div></div>
    ${b ? `<div class="chips">${ids.map(i => `<button data-do="chart" data-v="${i}" aria-pressed="${i === chartId}">${esc(byId[i].short)}</button>`).join('')}</div><div class="card"><div><h3>${esc(b.name)}</h3><p class="m">Nejlepší série, ${b.kg ? unit(b) : b.hold ? 'sekundy' : 'opakování'}</p></div><div class="fig" id="chart"></div></div>${a ? `<div class="card pick"><h3>${a.kg ? `Příště zkus ${dec(a.kg)} kg` : 'Na příště'}</h3><p>${a.text}</p></div>` : ''}` : ''}
    <div class="card" style="gap:0">${H.slice(0, 60).map(h => `<button class="hist" data-do="hist" data-v="${h.t}"><b>${new Date(h.t).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}</b><span><h3>${esc(h.name)}</h3><span class="m">${[h.items.length ? plural(h.items.reduce((s, i) => s + i.sets.length, 0), 'série', 'série', 'sérií') : '', h.belt ? 'pás ' + min(h.belt.sec) : ''].filter(Boolean).join(', ')}</span></span><span>${min(h.sec)}</span></button>`).join('')}</div></div>`;
  },
};
function chart() {
  const el = $('#chart'); if (!el) return;
  const e = byId[chartId], V = past(chartId).slice(0, 20).reverse().map(h => [h.t, Math.max(...h.sets.map(s => s[e.kg ? 0 : 1]))]);
  const W = el.clientWidth, H = el.clientHeight, l = 36, r = 44, b = 26, t = 18, lo0 = Math.min(...V.map(v => v[1])), hi0 = Math.max(...V.map(v => v[1]));
  const hi = Math.ceil(hi0 + 1), lo = Math.max(0, Math.min(Math.floor(lo0 - 1), hi - 4)), n = V.length - 1;
  const x = i => n ? l + (W - l - r) * i / n : (l + W - r) / 2, y = v => t + (H - t - b) * (hi - v) / (hi - lo), day = v => new Date(v).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' });
  el.innerHTML = `<svg role="img" aria-label="${esc(e.name)}: od ${dec(V[0][1])} do ${dec(V[n][1])}">${[lo, (lo + hi) / 2, hi].map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="#2c3a3f"/><text x="0" y="${y(v) + 5}">${dec(v)}</text>`).join('')}
  <polyline fill="none" stroke="#ff6a45" stroke-width="2" stroke-linejoin="round" points="${V.map((v, i) => x(i) + ',' + y(v[1])).join(' ')}"/>${V.map((v, i) => `<circle cx="${x(i)}" cy="${y(v[1])}" r="4.5" fill="#ff6a45" stroke="#151d20" stroke-width="2"/><circle cx="${x(i)}" cy="${y(v[1])}" r="16" fill="transparent" data-do="dot" data-v="${day(v[0])}: ${dec(v[1])}"><title>${day(v[0])}: ${dec(v[1])}</title></circle>`).join('')}
  <text x="${x(n) + 10}" y="${y(V[n][1]) + 5}" style="fill:#f1f5f3;font-weight:700">${dec(V[n][1])}</text><text x="${n ? l : x(0)}" y="${H - 2}" ${n ? '' : 'text-anchor="middle"'}>${day(V[0][0])}</text>${n ? `<text x="${W - r}" y="${H - 2}" text-anchor="end">${day(V[n][0])}</text>` : ''}</svg>`;
}

function show(keep) {
  const y = view.scrollTop, w = D.wo;
  tabs.hidden = !!w;
  tabs.innerHTML = [['home', 'Dnes'], ['plan', 'Plán'], ['ex', 'Cviky'], ['up', 'Pokrok']].map(([k, n]) => `<button data-do="tab" data-v="${k}" ${k === tab || (k === 'home' && ['detail', 'edit'].includes(tab)) ? 'aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('');
  view.innerHTML = w ? wo.view() : S[tab]();
  view.scrollTop = keep ? y : 0;
  figs(view); radioUI(); chart(); if (w) wo.tick();
}

// ---------- panely ----------
const CZ = { hrudnik: 'hrudník', zada: 'široký sval zádový', trapezy: 'trapézy', bricho: 'břicho', sikme: 'šikmé břišní svaly', bedra: 'bedra', hyzde: 'hýždě', stehna: 'přední stehna', hamstringy: 'zadní stehna', lytka: 'lýtka', ramena: 'ramena', biceps: 'biceps', triceps: 'triceps', predlokti: 'předloktí', vnitrni: 'vnitřní stehna' };
// Vložený přehrávač nezná předplatné Premium, aplikace YouTube ano.
const yt = v => /iPhone|iPad/.test(navigator.userAgent) ? `href="youtube://www.youtube.com/watch?v=${v}"` : `href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener"`;
function exSheet(e, n) {
  const h = past(e.id)[0], two = !e.hold && !e.loop;
  open(`<div class="st" id="demo"><button class="ic x" data-do="close" aria-label="Zavřít">${ic('x')}</button><canvas data-fig="${e.id}" data-drag data-path></canvas><span class="cue"></span></div><div class="in">
  ${seg('cam', -1, [[0, 'Zboku'], [90, 'Zepředu'], [50, 'Šikmo']], 'Pohled')}
  ${e.video ? `<a class="btn q" ${yt(e.video[0])}>${ic('play')}Video v aplikaci YouTube</a><button class="lnk" data-do="video" data-id="${e.id}">Přehrát tady, může mít reklamy</button>` : ''}
  ${n === undefined ? '' : `<button class="btn q" data-do="psw" data-v="${n}">${ic('swap')}Vyměnit za jiný cvik</button>`}
  <div><h2>${esc(e.name)}</h2><p class="m">Hlavně ${e.main.map(m => CZ[m]).join(', ')}.${e.also.length ? ` Pomáhá ${e.also.map(m => CZ[m]).join(', ')}.` : ''} Potřebuješ: ${esc(e.gear.join(', ').toLowerCase())}.</p></div>
  ${e.kg ? `<div class="sec"><h3>Moje pracovní váha</h3>${step('kg.' + e.id, unit(e))}${h ? `<p class="m">Minule ${h.sets.map(s => `${dec(s[0])} × ${s[1]}`).join(', ')}</p>` : '<p class="m">Odhad na první trénink. Uprav ho podle sebe.</p>'}</div>` : ''}
  ${two ? `<div class="two"><div><img alt="" src="${still(e, 0, 360, 300)}">Začátek</div><div><img alt="" src="${still(e, 1, 360, 300)}">Druhá poloha</div></div>` : ''}
  ${e.steps.length ? `<div class="sec"><h3>Jak na to</h3><ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}${e.errors.length ? `<div class="sec"><h3>Časté chyby</h3><ul class="err">${e.errors.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
  ${e.own ? `<p class="note">Ukázka je převzatá z podobného cviku.</p><button class="btn q" data-do="own" data-id="${e.id}">Upravit cvik</button>` : ''}</div>`);
}
function picker(title, cb, like, skip = []) {
  onPick = cb; const L = [...EX].filter(e => !e.cardio && !skip.includes(e.id)).sort((a, b) => (b.group === like) - (a.group === like) || a.group.localeCompare(b.group, 'cs'));
  open(`<div class="in">${head(title)}<div class="sec">${L.map(e => `<div class="ex"><button data-do="picked" data-id="${e.id}">${img(e)}<span><h3>${esc(e.name)}</h3><span class="m">${esc(e.group)}</span></span></button></div>`).join('')}</div></div>`);
}
function ownForm(id) {
  const c = D.custom.find(x => x.id === id) || { like: 'curl', group: 'Paže', kg: 1 }, opt = (L, v) => L.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('');
  open(`<form class="in" id="own" data-id="${esc(c.id || '')}">${head(c.id ? 'Upravit cvik' : 'Vlastní cvik')}<label class="f">Název<input name="name" required maxlength="60" value="${esc(c.name)}"></label>
  <label class="f">Partie<select name="group">${opt(['Hrudník', 'Záda', 'Ramena', 'Paže', 'Nohy', 'Břicho'].map(g => [g, g]), c.group)}</select></label><label class="f">Ukázka podle podobného cviku<select name="like">${opt(EX.filter(e => !e.own && !e.cardio).map(e => [e.id, e.name]), c.like)}</select></label>
  <label class="f">Vybavení<input name="gear" maxlength="60" value="${esc(c.gear)}" placeholder="Například guma"></label>
  ${[['kg', 'Zapisovat váhu'], ['side', 'Cvičí se na každou stranu'], ['hold', 'Výdrž v sekundách']].map(([k, t]) => `<label class="cb"><input type="checkbox" name="${k}" ${c[k] ? 'checked' : ''}>${t}</label>`).join('')}
  <label class="f">Postup, každý krok na nový řádek<textarea name="note" rows="3" maxlength="500">${esc(c.note)}</textarea></label><button class="btn">Uložit cvik</button>${c.id ? `<button type="button" class="btn q" data-do="ownDel" data-id="${c.id}">Smazat cvik</button>` : ''}</form>`);
}
function radioSheet() {
  open(`<div class="in">${head('Rádio')}${R.err ? `<div class="tip"><span>${esc(R.err)}</span></div>` : ''}<div>${stations().map(s => { const on = R.on?.url === s.url, f = D.radio.fav.includes(s.url), u = esc(s.url); return `<div class="radio"><button class="ic" data-do="play" data-v="${u}" aria-pressed="${on}" aria-label="${on ? 'Zastavit' : 'Pustit'} ${esc(s.name)}">${ic(on ? 'stop' : 'play')}</button><span><h3>${esc(s.name)}</h3><span class="m">${on ? (R.st === 'play' ? 'Hraje' : 'Připojuji') : s.web ? `<a href="${s.web}" target="_blank" rel="noopener">${s.web.replace('https://www.', '')}</a>` : 'Vlastní stanice'}</span></span><span class="row" style="gap:0">${s.web ? '' : `<button class="mini" data-do="rdel" data-v="${u}" aria-label="Smazat ${esc(s.name)}">${ic('bin')}</button>`}<button class="star" data-do="fav" data-v="${u}" aria-pressed="${f}" aria-label="Oblíbená ${esc(s.name)}">${ic('star')}</button></span></div>`; }).join('')}</div>
  <form id="radd" class="sec"><h3>Přidat stanici</h3><input class="t" name="name" placeholder="Název" aria-label="Název stanice" maxlength="40" required><input class="t" name="url" type="url" placeholder="https:// adresa streamu" aria-label="Adresa streamu" pattern="https://.*" maxlength="300" required><button class="btn q">Přidat</button></form>
  <p class="note">Hvězdičkou vybereš stanice, které budou po ruce. Hlasitost ovládáš tlačítky telefonu.</p></div>`);
}
function settings() {
  const o = D.opt;
  open(`<div class="in">${head('Nastavení')}${pauses()}<p class="note">Během tréninku displej nezhasne a telefon se nezamkne. Měj vypnutý režim nízké spotřeby.</p><div class="sec"><h3>Průběh tréninku</h3><button class="chk" data-do="auto" aria-pressed="${o.auto}"><i></i>Série a cviky začínají samy po pauze</button><p class="note">Během pauzy si můžeš zapnout „Počkat na mě“, série pak začne až po klepnutí. Po rozcvičce začíná první série odpočtem, který jde zastavit.</p></div>
  <div class="sec"><h3>Zvukové signály</h3><button class="chk" data-do="snd" aria-pressed="${o.snd}"><i></i>Pípat při startu, konci a pauze</button><label class="f">Hlasitost signálů<input type="range" id="vol" min="0" max="1" step="0.05" value="${o.vol}"></label>
  <div class="grid"><button class="btn q" data-do="test" data-v="go">Začátek cvičení</button><button class="btn q" data-do="test" data-v="end">Konec série</button><button class="btn q" data-do="test" data-v="rest">Začátek pauzy</button><button class="btn q" data-do="test" data-v="change">Změna kroku</button></div>
  <p class="note">Signály hrají přes rádio a nevypínají ho. Když žádné rádio v aplikaci nehraje, ztiší je tichý režim iPhonu. Během tréninku nech aplikaci otevřenou, při zamčeném telefonu signály nemusí zaznít.</p></div>
  <div class="sec"><h3>Krok váhy</h3>${seg('by', o.by, [[0.5, '0,5 kg'], [1, '1 kg'], [2, '2 kg']], 'Krok váhy')}</div>
  <div class="sec"><h3>Záloha</h3><button class="btn q" data-do="export">Uložit zálohu</button><label class="btn q">Obnovit ze zálohy<input type="file" id="imp" accept=".json,application/json" hidden></label><p class="note">Tréninky jsou uložené jen v tomto telefonu. Občas si zálohu ulož do Souborů.</p></div>
  <div class="sec"><h3>Verze ${esc(P.V.build)}</h3><p class="m" id="ver">${esc(P.V.st)}</p><button class="btn q" data-do="update">Zkontrolovat aktualizaci</button></div></div>`);
}
async function exportData() {
  const name = `cayan-zaloha-${new Date().toLocaleDateString('sv-SE')}.json`, file = new File([dump()], name, { type: 'application/json' });
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Záloha se ukládá jako ' + name);
}

// ---------- ovládání ----------
const opt = (k, v) => { D.opt[k] = v; save(); show(1); };
const paused = () => { save(); show(1); if (isOpen()) settings(); };
const move = (n, d) => { const I = draft.items, m = n + d; if (m < 0 || m >= I.length) return; [I[n], I[m]] = [I[m], I[n]]; show(1); };
const fresh = id => ({ id, sets: 3, reps: byId[id].hold ? 30 : 10, rest: 60 });
const act = {
  ...wo.acts, close,
  tab: d => { tab = d.v; pick = null; show(); }, pick: d => { pick = +d.v; show(1); }, min: d => opt('min', +d.v), goal: d => opt('goal', d.v), light: () => opt('light', !D.opt.light), ski: () => opt('ski', !D.opt.ski),
  split: d => { if (SPLITS[d.v].belt) D.opt.belt.on = true; pick = null; D.opt.week = null; opt('split', +d.v); }, group: d => { group = d.v; show(1); }, chart: d => { chartId = d.v; show(1); }, dot: d => toast(d.v),
  detail: d => { K = d.k; tab = 'detail'; show(); }, start: () => wo.begin(K),
  belt: () => { D.opt.belt.on = !D.opt.belt.on; save(); show(1); }, beltp: d => { const b = BELT[d.v]; Object.assign(D.opt.belt, { min: b[1], kmh: b[2], inc: b[3] }); save(); show(1); },
  prest: d => { D.opt.rest = +d.v; for (const L of [...Object.values(D.days), D.wo?.p.items || []]) for (const i of L) i.rest = restFor(i); paused(); }, pmove: d => { D.opt.move = +d.v; paused(); },
  psw: d => { const i = build(K).items[d.v], has = build(K).items.map(x => x.id); picker('Vyměnit cvik', id => {
    if (D.days[K]) D.days[K] = D.days[K].map(x => x.id === i.id ? { ...fresh(id), sets: x.sets, rest: x.rest } : x);
    else { const s = D.sub[K] ||= {}, from = i.src || i.id; if (id === from) delete s[from]; else s[from] = id; if (!Object.keys(s).length) delete D.sub[K]; }
    save(); show(1); toast('Cvik je vyměněný i pro další tréninky.');
  }, byId[i.id].group, has); },
  ex: d => exSheet(byId[d.id], d.n), kg: d => { const e = byId[d.id]; open(`<div class="in">${head(esc(e.name))}${step('kg.' + e.id, unit(e))}<p class="m">Platí pro všechny další tréninky. Číslo můžeš i přepsat.</p><button class="btn" data-do="fixed">Hotovo</button></div>`); },
  adj: d => { bump(d.k, +d.v); if (/^(belt|walk|it)\./.test(d.k)) show(1); },
  cam: (d, b) => { const s = $('#demo canvas')?._s; if (s) { s.yaw = +d.v; s.pitch = 8; s.dirty = 1; } b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  video: d => { // bez zvuku, aby video nepřerušilo rádio
    const [v, who] = byId[d.id].video; if (!navigator.onLine) return toast('Video potřebuje internet. Animace funguje i bez něj.');
    $('#demo').innerHTML = `<button class="ic x" data-do="close" aria-label="Zavřít">${ic('x')}</button><iframe title="Video s technikou" src="https://www.youtube-nocookie.com/embed/${v}?playsinline=1&mute=1&autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    $('[data-do=video]').outerHTML = `<p class="m">Anglicky, spuštěno bez zvuku. Zdroj: ${esc(who)}, <a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">otevřít na YouTube</a></p>`;
  },
  play: d => { if (P.V.build === 'náhled' && location.hostname !== 'localhost') return toast('V dočasném náhledu rádio hrát nemůže. Poběží po nasazení na stálou adresu.');
    wake(); const s = [...STATIONS, ...D.radio.own].find(x => x.url === d.v); if (s) play(s); }, radio: radioSheet,
  fav: d => { const f = D.radio.fav, i = f.indexOf(d.v); i < 0 ? f.push(d.v) : f.splice(i, 1); save(); radioSheet(); }, rdel: d => { D.radio.own = D.radio.own.filter(r => r.url !== d.v); save(); radioSheet(); },
  settings, auto: (d, b) => { D.opt.auto = !D.opt.auto; save(); b.setAttribute('aria-pressed', D.opt.auto); }, snd: (d, b) => { D.opt.snd = !D.opt.snd; save(); b.setAttribute('aria-pressed', D.opt.snd); }, test: d => { wake(); setTimeout(() => beep(d.v), 60); }, by: d => { D.opt.by = +d.v; save(); settings(); },
  export: exportData, update: () => { P.V.st = 'Kontroluji…'; ver(); P.check(); if (D.wo) return; P.apply(true); },
  edit: () => { draft.items = build(K).items.map(i => ({ ...i })); tab = 'edit'; show(); }, up: d => move(+d.v, -1), down: d => move(+d.v, 1),
  del: d => { if (draft.items.length < 2) return toast('V tréninku musí zůstat aspoň jeden cvik.'); draft.items.splice(d.v, 1); show(1); },
  dswap: d => picker('Vyměnit cvik', id => { const o = draft.items[d.v]; draft.items[d.v] = { ...fresh(id), sets: o.sets }; show(1); }, byId[draft.items[d.v].id].group), add: () => picker('Přidat cvik', id => { draft.items.push(fresh(id)); show(1); }),
  dfit: () => { draft.items = trim(draft.items, D.opt.min * 60 - 480); show(1); }, keep: () => { D.days[K] = draft.items.map(i => ({ ...i })); if (save()) toast('Plán je uložený.'); tab = 'detail'; show(); }, reset: () => { delete D.days[K]; delete D.sub[K]; save(); tab = 'detail'; show(); toast('Platí znovu doporučená sestava.'); },
  fit: () => { D.days[K] = trim(D.days[K], D.opt.min * 60 - 480); save(); show(1); },
  swap: () => { const w = D.wo; picker('Vyměnit cvik', id => { const o = w.p.items[w.e]; w.p.items[w.e] = { ...fresh(id), sets: o.sets, rest: o.rest }; save(); show(); }, byId[w.p.items[w.e].id].group, w.p.items.map(i => i.id)); },
  picked: d => { close(); onPick?.(d.id); }, own: d => ownForm(d.id), ownDel: d => { const used = Object.values(D.sub).some(s => Object.values(s).includes(d.id)) || Object.values(D.days).some(L => L.some(i => i.id === d.id)) || D.wo?.p.items.some(i => i.id === d.id); if (used) return toast('Cvik je v některém plánu. Nejdřív ho z něj odeber.'); D.custom = D.custom.filter(c => c.id !== d.id); save(); useCustom(); close(); show(1); },
  hist: d => { const h = D.hist.find(x => x.t === +d.v); open(`<div class="in">${head(esc(h.name))}<p class="m">${new Date(h.t).toLocaleString('cs-CZ', { dateStyle: 'long', timeStyle: 'short' })}, ${min(h.sec)}${h.belt ? `<br>Pás ${min(h.belt.sec)}, ${dec(h.belt.kmh)} km/h, sklon ${dec(h.belt.inc)} %` : ''}</p>${h.items.map((i, n) => { const e = byId[i.id]; return `<div class="sec"><h3>${esc(nameOf(i.id))}</h3>${i.sets.map((s, m) => `<div class="grid" ${e?.kg ? '' : 'style="grid-template-columns:1fr"'}>${e?.kg ? step(`hist.${h.t}.${n}.${m}.0`, unit(e)) : ''}${step(`hist.${h.t}.${n}.${m}.1`, e?.hold ? 'sekund' : 'opakování')}</div>`).join('')}</div>`; }).join('')}<button class="btn q" data-do="hdel" data-v="${h.t}">Smazat trénink</button></div>`); },
  hdel: (d, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Opravdu smazat? Nejde vrátit'; return; } D.hist = D.hist.filter(h => h.t !== +d.v); save(); close(); show(1); },
  resume: () => { close(); wo.resume(); }, savewo: () => { close(); wo.finish(); },
};
document.addEventListener('click', ev => { if (D.wo) wake(); const b = ev.target.closest('[data-do]'); if (b) act[b.dataset.do]?.(b.dataset, b); else if (ev.target.id === 'sheet') close(); if (D.wo) wo.awake(1); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && isOpen()) close(); if (ev.key === 'Enter' && ev.target.dataset?.num) ev.target.blur(); });
document.addEventListener('focusin', ev => { if (ev.target.dataset?.num) setTimeout(() => ev.target.select?.(), 0); });
document.addEventListener('input', ev => { const t = ev.target; if (t.id === 'q') { q = t.value; show(1); const n = $('#q'); n.focus(); n.setSelectionRange(q.length, q.length); } if (t.id === 'vol') { D.opt.vol = +t.value; save(); } });
document.addEventListener('change', async ev => {
  const t = ev.target; if (t.dataset.day) { const w = [...week()]; w[t.dataset.day] = t.value || null; D.opt.week = w; pick = null; save(); show(1); }
  if (t.dataset.num) { setNum(t.dataset.num, t.value.trim() ? parseFloat(t.value.replace(',', '.')) : NaN); if (/^(belt|walk|it)\./.test(t.dataset.num)) show(1); }
  if (t.id === 'imp' && t.files[0]) { const f = t.files[0]; t.value = ''; if (D.wo) return toast('Nejdřív dokonči rozpracovaný trénink.'); try { restore(await f.text()); useCustom(); close(); tab = 'up'; show(); toast(`Obnoveno, ${plural(D.hist.length, 'trénink', 'tréninky', 'tréninků')}.`); } catch (e) { toast(e.message); } }
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = Object.fromEntries(new FormData(ev.target)), id = ev.target.dataset.id;
  if (ev.target.id === 'radd') { const name = f.name.trim(), url = f.url.trim(); if (!name || !url.startsWith('https://')) return toast('Adresa musí začínat https://'); if (!stations().some(s => s.url === url)) D.radio.own.push({ name, url }); save(); radioSheet(); }
  if (ev.target.id === 'own') { const c = { id: id || 'v' + Date.now().toString(36), name: f.name.trim(), group: f.group, like: f.like, gear: f.gear.trim(), kg: f.kg ? 1 : 0, side: f.side ? 1 : 0, hold: f.hold ? 1 : 0, note: f.note }; if (!c.name) return; D.custom = [...D.custom.filter(x => x.id !== c.id), c]; save(); useCustom(); close(); show(1); toast('Cvik je uložený.'); }
});
addEventListener('resize', chart);
const ver = () => { const v = $('#ver'); if (v) v.textContent = P.V.st; };
onFail(m => { if (m) toast(m, 1); });
document.addEventListener('click', e => { if (e.target.closest('a[href^="youtube://"], a[href*="youtube.com/watch"]')) leaving(); }, true); // rádio se po návratu z videa samo vrátí
onRadio(() => { radioUI(); if (R.err) toast(R.err); if (isOpen() && $('#radd')) radioSheet(); });
wo.hook(show, () => { tab = 'home'; pick = null; show(); P.check(); });
show();
// Starý rozdělaný trénink nabídneme dokončit, čerstvý rovnou pokračuje.
if (D.wo) { wo.resume(); if (D.wo.f !== 'end' && Date.now() - (D.wo.sv || 0) > 3 * 36e5) open('<div class="in"><h2>Máš rozdělaný trénink</h2><button class="btn" data-do="resume">Pokračovat</button><button class="btn q" data-do="savewo">Uložit, co je hotové</button><button class="btn q" data-do="drop">Zahodit</button></div>'); }
P.init(() => !!D.wo || !!R.on || isOpen() || tab === 'edit', ver);
window.__ok = 1;
