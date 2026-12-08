// Signály a rádio. Na iPhonu nejde hlasitost rádia měnit z webu, signály proto hrají přes něj a rádio nepřerušují.
import { D } from './store.js';

let ac;
// „ambient“ se smíchá s hudbou z jiné aplikace, „playback“ drží rádio i v tichém režimu.
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* starší iOS */ } };
session('ambient');

export function wake() { // volat z klepnutí, jinak iPhone zvuk nepustí
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* bez zvuku */ }
}
export const blocked = () => !ac || ac.state !== 'running';
function tone(f, at, d, gain = 1) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + 0.01 + at;
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(D.opt.vol * gain, t + 0.012);
  g.gain.setValueAtTime(D.opt.vol * gain, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const S = {
  tick: [[880, 0, 0.12]], go: [[880, 0, 0.12], [1320, 0.14, 0.45]], end: [[1320, 0, 0.12], [1320, 0.18, 0.12]],
  rest: [[660, 0, 0.18], [440, 0.2, 0.4]], change: [[990, 0, 0.12], [740, 0.15, 0.12], [990, 0.3, 0.25]], done: [[660, 0, 0.15], [880, 0.17, 0.15], [1320, 0.34, 0.5]],
};
export function beep(n, at = 0) {
  if (!D.opt.snd || !ac) return; wake(); if (ac.state !== 'running') return;
  duck(); for (const [f, t, d] of S[n]) tone(f, t + at, d);
}

// ---------- rádio ----------
export const STATIONS = [
  { name: 'Kiss', url: 'https://icecast4.play.cz/kiss128.mp3', alt: 'https://icecast8.play.cz/kiss128.mp3', web: 'https://www.kiss.cz' },
  { name: 'Evropa 2', url: 'https://ice.actve.net/fm-evropa2-128', web: 'https://www.evropa2.cz' },
  { name: 'Frekvence 1', url: 'https://ice.actve.net/fm-frekvence1-128', web: 'https://www.frekvence1.cz' },
];
const au = new Audio(); au.preload = 'none';
export const R = { on: null, st: '', err: '' }; // st: '', 'load', 'play'
let tell = () => {}, tried = 0, guard;
export const onRadio = f => { tell = f; };
const up = (st, err = '') => { R.st = st; R.err = err; tell(); };

function start(url) {
  clearTimeout(guard); session('playback'); au.src = url; up('load');
  guard = setTimeout(() => { if (R.st === 'load') bad(); }, 15000);
  au.play().catch(e => { if (e.name === 'NotAllowedError') { stop(); up('', 'iPhone přehrávání zablokoval. Klepni na stanici ještě jednou.'); } else if (e.name !== 'AbortError') bad(); });
}
export function play(s) {
  if (R.on?.url === s.url) return stop();
  R.on = s; tried = 0; start(s.url);
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: 'Cayan domácí fitko' });
    navigator.mediaSession.setActionHandler('play', () => start(s.url)); navigator.mediaSession.setActionHandler('pause', stop); navigator.mediaSession.setActionHandler('stop', stop);
  }
}
export function stop() { clearTimeout(guard); R.on = null; au.pause(); au.removeAttribute('src'); au.load(); session('ambient'); up(''); }
function bad() {
  if (!R.on || !au.getAttribute('src')) return;
  if (R.on.alt && !tried++) return start(R.on.alt);
  const n = R.on.name; stop();
  up('', navigator.onLine ? `Stanice ${n} teď neodpovídá nebo její formát nejde přehrát.` : 'Rádio potřebuje internet. Trénink běží dál.');
}
au.addEventListener('playing', () => { clearTimeout(guard); if (R.on) up('play'); });
au.addEventListener('error', bad);
au.addEventListener('waiting', () => { if (R.on) { up('load'); clearTimeout(guard); guard = setTimeout(bad, 20000); } });
// Přerušení zvenku (hovor, jiná aplikace): ukázat pravdivý stav, ne „hraje“.
au.addEventListener('pause', () => { if (R.on && R.st === 'play') { R.on = null; session('ambient'); up(''); } });

// Video v aplikaci YouTube iPhonu převezme zvuk a rádio se zastaví. Stanici si před odchodem zapamatujeme a po návratu ji pustíme znovu.
const BACK = 'cayan-radio-zpet';
export function leaving() { if (R.on) try { localStorage.setItem(BACK, JSON.stringify({ url: R.on.url, at: Date.now() })); } catch { /* bez paměti */ } }
function back() {
  let r = null; try { r = JSON.parse(localStorage.getItem(BACK) || 'null'); } catch { /* poškozený záznam */ }
  if (!r) return; if (Date.now() - r.at < 1500) return; // ještě se odchází
  try { localStorage.removeItem(BACK); } catch { /* bez paměti */ }
  if (Date.now() - r.at > 3 * 3600e3 || R.on) return;
  const s = [...STATIONS, ...D.radio.own].find(x => x.url === r.url); if (s) play(s);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(back, 400); });
window.addEventListener('pageshow', () => setTimeout(back, 600)); setTimeout(back, 800);

let dk;
function duck() { // funguje na počítači a Androidu, iPhone změnu hlasitosti ignoruje
  if (R.st !== 'play') return; au.volume = 0.35; clearTimeout(dk); dk = setTimeout(() => { au.volume = 1; }, 900);
}
