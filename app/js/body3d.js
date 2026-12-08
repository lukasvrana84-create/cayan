// Vlastní 3D figurína: tělo se při startu vymodeluje z hladce spojených svalů,
// kosti se počítají z póz v exercises.js. Žádná knihovna, žádná stahovaná data.

const rad = Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => mul(a, 1 / (len(a) || 1));
const perp = (a, axis) => norm(sub(a, mul(axis, dot(a, axis))));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const MUSCLES = {
  hrudnik: 1, zada: 2, trapezy: 3, bricho: 4, sikme: 5, bedra: 6, hyzde: 7, stehna: 8,
  hamstringy: 9, lytka: 10, ramena: 11, biceps: 12, triceps: 13, predlokti: 14, vnitrni: 15,
};

const L = { thigh: 0.46, shank: 0.45, upper: 0.31, fore: 0.33, pivot: 0.2, shY: 0.5, shZ: 0.212, hip: 0.1 };

// ---------- tvarování těla ----------
const ell = (m, c, r, sym) => ({ m, f: p => {
  const z = sym ? Math.abs(p[2]) : p[2];
  const q = [p[0] - c[0], p[1] - c[1], z - c[2]];
  const k0 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]);
  const k1 = Math.hypot(q[0] / (r[0] * r[0]), q[1] / (r[1] * r[1]), q[2] / (r[2] * r[2]));
  return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
} });
const cap = (m, a, b, ra, rb) => ({ m, f: p => {
  const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / dot(ab, ab), 0, 1);
  return len(sub(p, add(a, mul(ab, t)))) - (ra + (rb - ra) * t);
} });
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

function sculpt(prims, y0, y1, rings, segs, k, opt = {}) {
  const field = p => prims.reduce((d, q) => smin(d, q.f(p), k), 9);
  const v = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const y = y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(Math.PI * i / rings)) * 0.5 + (y1 - y0) * (i / rings) * 0.5;
    for (let j = 0; j <= segs; j++) {
      const a = j / segs * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      let R = 0.34;
      for (let n = 0; n < 48; n++) {
        const d = field([c * R, y, s * R]);
        if (d < 0.0006) break;
        R -= d * 0.92;
        if (R <= 0) { R = 0; break; }
      }
      const p = [c * R, y, s * R], e = 0.003;
      const n = norm([
        field([p[0] + e, y, p[2]]) - field([p[0] - e, y, p[2]]),
        field([p[0], y + e, p[2]]) - field([p[0], y - e, p[2]]),
        field([p[0], y, p[2] + e]) - field([p[0], y, p[2] - e])]);
      const ds = {};
      for (const q of prims) { const d = q.f(p); if (!(q.m in ds) || d < ds[q.m]) ds[q.m] = d; }
      const o = Object.entries(ds).sort((x, z) => x[1] - z[1]);
      const gap = o[1] ? o[1][1] - o[0][1] : 1, t = clamp(gap / 0.014, 0, 1);
      const w = opt.skin ? (x => x * x * (3 - 2 * x))(clamp((y - 0.1) / 0.2, 0, 1)) : 0;
      v.push(...p, ...n, +o[0][0], t * t * (3 - 2 * t), w, opt.cloth ? opt.cloth(p) : 0);
      if (i < rings && j < segs) {
        const q = i * (segs + 1) + j;
        idx.push(q, q + 1, q + segs + 1, q + 1, q + segs + 2, q + segs + 1);
      }
    }
  }
  return { v, idx };
}

const M = MUSCLES;
const bodyMeshes = () => ({
  torso: sculpt([
    ell(0, [0, 0.03, 0], [0.115, 0.13, 0.15]), ell(0, [0, 0.2, 0], [0.1, 0.2, 0.135]),
    ell(0, [-0.005, 0.37, 0], [0.118, 0.19, 0.16]), cap(0, [-0.01, 0.485, -0.165], [-0.01, 0.485, 0.165], 0.062, 0.062),
    cap(0, [-0.015, 0.5, 0], [0.015, 0.68, 0], 0.066, 0.058),
    ell(M.hrudnik, [0.066, 0.43, 0.078], [0.052, 0.068, 0.1], 1), ell(M.zada, [-0.055, 0.33, 0.105], [0.062, 0.17, 0.066], 1),
    ell(M.trapezy, [-0.055, 0.5, 0.05], [0.06, 0.1, 0.095], 1), ell(M.bricho, [0.078, 0.2, 0.032], [0.036, 0.145, 0.046], 1),
    ell(M.sikme, [0.02, 0.18, 0.105], [0.07, 0.11, 0.042], 1), ell(M.bedra, [-0.082, 0.15, 0.035], [0.034, 0.14, 0.04], 1),
    ell(M.hyzde, [-0.068, -0.02, 0.075], [0.088, 0.1, 0.085], 1),
  ], -0.14, 0.72, 64, 56, 0.035, { skin: 1, cloth: p => p[1] < 0.085 ? 1 : 0 }),
  thigh: sculpt([
    cap(0, [0, 0, 0], [0, 0.46, 0], 0.08, 0.05), ell(M.stehna, [0.034, 0.2, 0.014], [0.062, 0.2, 0.07]),
    ell(M.hamstringy, [-0.04, 0.22, 0.004], [0.05, 0.19, 0.06]), ell(M.vnitrni, [-0.002, 0.12, -0.046], [0.055, 0.14, 0.042]),
    ell(0, [0.018, 0.46, 0], [0.046, 0.05, 0.046]),
  ], -0.09, 0.52, 40, 32, 0.03, { cloth: p => p[1] < 0.2 ? 1 : 0 }),
  shank: sculpt([
    cap(0, [0, 0, 0], [0, 0.45, 0], 0.046, 0.032), ell(M.lytka, [-0.03, 0.13, 0], [0.046, 0.13, 0.054]),
    ell(0, [0.012, 0.16, 0.006], [0.038, 0.16, 0.036]),
  ], -0.05, 0.49, 34, 28, 0.025),
  foot: sculpt([
    ell(0, [-0.012, 0.06, 0], [0.042, 0.135, 0.046]), ell(0, [-0.004, -0.025, 0], [0.052, 0.05, 0.038]),
    cap(0, [0.03, -0.01, 0], [0.03, 0, 0], 0.034, 0.034),
  ], -0.08, 0.2, 22, 24, 0.03, { cloth: () => 2 }),
  upper: sculpt([
    cap(0, [0, 0, 0], [0, 0.31, 0], 0.044, 0.036), ell(M.ramena, [0, 0.025, 0.012], [0.066, 0.1, 0.06]),
    ell(M.biceps, [0.024, 0.18, 0], [0.036, 0.1, 0.038]), ell(M.triceps, [-0.024, 0.165, 0], [0.04, 0.12, 0.04]),
  ], -0.08, 0.35, 34, 28, 0.02),
  fore: sculpt([
    cap(0, [0, 0, 0], [0, 0.25, 0], 0.036, 0.024), ell(M.predlokti, [0.004, 0.075, 0.004], [0.042, 0.11, 0.043]),
    ell(0, [0.004, 0.32, 0], [0.036, 0.058, 0.04]),
  ], -0.04, 0.385, 32, 24, 0.022),
  head: sculpt([
    ell(0, [-0.006, 0.02, 0], [0.098, 0.108, 0.078]), ell(0, [0.034, -0.055, 0], [0.06, 0.074, 0.054]),
    ell(0, [0.088, -0.018, 0], [0.018, 0.03, 0.014]), ell(0, [-0.005, -0.015, 0.078], [0.02, 0.032, 0.012], 1),
  ], -0.14, 0.14, 34, 36, 0.025),
});

function boxMesh() {
  const v = [], idx = [];
  // Zkosené hrany dávají vybavení měkčí odlesk než holý kvádr.
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
    const b = v.length / 10;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[ax] = s / 2; p[(ax + 1) % 3] = i / 2; p[(ax + 2) % 3] = j / 2;
      n[ax] = 1 * s; n[(ax + 1) % 3] = i * 0.16; n[(ax + 2) % 3] = j * 0.16;
      v.push(...p, ...norm(n), 0, 0, 0, 0);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return { v, idx };
}
function cylMesh(n = 28) {
  const v = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    for (const y of [-0.5, 0.5]) v.push(c, y, s, c, 0, s, 0, 0, 0, 0);
    if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  for (const y of [-0.5, 0.5]) {
    const b = v.length / 10;
    v.push(0, y, 0, 0, Math.sign(y), 0, 0, 0, 0, 0);
    for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; v.push(Math.cos(a), y, Math.sin(a), 0, Math.sign(y), 0, 0, 0, 0, 0); if (i < n) idx.push(b, b + 1 + i, b + 2 + i); }
  }
  return { v, idx };
}

// ---------- kostra ----------
// Matice = [X, Y, Z, počátek]
const at = (m, p) => add(m[3], add(add(mul(m[0], p[0]), mul(m[1], p[1])), mul(m[2], p[2])));
const pitch = (deg, o) => { const s = Math.sin(deg * rad), c = Math.cos(deg * rad); return [[c, -s, 0], [s, c, 0], [0, 0, 1], o]; };
const mir = (v, s) => [v[0], v[1], v[2] * s];

function ik(a, t, l1, l2, pole) {
  let d = sub(t, a); const D = clamp(len(d), 0.08, l1 + l2 - 0.002); d = norm(d);
  const cs = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1);
  const j = add(a, add(mul(d, l1 * cs), mul(perp(pole, d), l1 * Math.sqrt(1 - cs * cs))));
  return [j, add(a, mul(d, D))];
}
const bone = (o, e, front, s) => { const y = norm(sub(e, o)), x = perp(front, y); return [x, y, mul(cross(x, y), -s), o]; };

export function solve(P) {
  const S = { J: [] };
  const pel = pitch(P.t || 0, P.p);
  const ct = pitch((P.t || 0) + (P.c || 0), [0, 0, 0]);
  const piv = at(pel, [0, L.pivot, 0]);
  ct[3] = sub(piv, mul(ct[1], L.pivot));
  S.pelvis = pel; S.chest = ct;
  const hp = at(ct, [0.012, 0.66, 0]);
  const hm = pitch((P.t || 0) + (P.c || 0) + (P.hd || 0), hp);
  hm[3] = add(hp, mul(hm[1], 0.085));
  S.head = hm;
  S.J.push(at(hm, [0, 0.12, 0]), at(hm, [0, 0, 0]), pel[3]);
  for (const [k, s] of [['R', 1], ['L', -1]]) {
    const g = P['leg' + k] || P.leg, hip = at(pel, [0, -0.01, L.hip * s]);
    const [kn, an] = ik(hip, mir(g.a, s), L.thigh, L.shank, mir(g.k || [1, 0, 0.15], s));
    const kp = mir(g.k || [1, 0, 0.15], s);
    S['thigh' + k] = bone(hip, kn, kp, s); S['shank' + k] = bone(kn, an, kp, s);
    const toe = norm(mir(g.ft || [1, 0, 0.18], s));
    const up = perp(g.up || (Math.abs(toe[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]), toe);
    S['foot' + k] = [up, toe, mul(cross(up, toe), -s), add(an, mul(up, -0.028))];
    const r = P['arm' + k] || P.arm, sh = at(ct, [0, L.shY, L.shZ * s]);
    let el, ha, front;
    if (r.u) {
      const u = norm(mir(r.u, s)), f = norm(mir(r.f, s));
      el = add(sh, mul(u, L.upper)); ha = add(el, mul(f, L.fore));
      front = add(mul(sub(f, mul(u, dot(f, u))), 1), mul(mir(r.fr || [1, 0, 0], s), 0.2));
    } else {
      const t = r.hc ? at(ct, mir(r.hc, s)) : mir(r.h, s), pole = mir(r.e || [-1, 0, 0.4], s);
      [el, ha] = ik(sh, t, L.upper, L.fore, pole); front = mul(pole, -1);
    }
    S['upper' + k] = bone(sh, el, front, s); S['fore' + k] = bone(el, ha, front, s);
    S['hand' + k] = ha; S['grip' + k] = norm(mir(r.g || [1, 0, 0], s));
    S.J.push(hip, kn, an, add(an, mul(toe, 0.15)), sh, el, ha);
  }
  return S;
}

const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t))
  : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, k in b ? mix(a[k], b[k], t) : a[k]])) : a;
export function poseAt(ex, u) { // u 0..1 mezi výchozí a koncovou polohou
  const K = ex.pose;
  if (ex.loop) { const y = (u % 1) * K.length, j = Math.floor(y); return mix(K[j], K[(j + 1) % K.length], y - j); }
  const x = clamp(u, 0, 1) * (K.length - 1), i = Math.min(Math.floor(x), K.length - 2);
  return K.length === 1 ? K[0] : mix(K[i], K[i + 1], x - i);
}
const ease = x => x * x * (3 - 2 * x);
export function phase(ex, sec) { // 0 pohyb tam, 1 výdrž, 2 zpět, 3 výchozí poloha
  const t = ex.tempo || [1.7, 0.35, 1.3, 0.45]; let s = sec % t.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 4; i++) { if (s < t[i]) return i; s -= t[i]; } return 3;
}
export function tempo(ex, sec) {
  if (ex.loop) return sec / ex.loop % 1;
  if (ex.hold) return 0.5 + 0.5 * Math.sin(sec * 1.4);
  const [a, h1, b, h2] = ex.tempo || [1.7, 0.35, 1.3, 0.45], T = a + h1 + b + h2; let s = sec % T;
  if (s < a) return ease(s / a); s -= a; if (s < h1) return 1; s -= h1; if (s < b) return 1 - ease(s / b); return 0;
}

// ---------- vybavení ----------
const STEEL = [0.5, 0.56, 0.57], DARK = [0.1, 0.13, 0.14], PAD = [0.16, 0.2, 0.21], PLATE = [0.2, 0.25, 0.26];
const box = (c, s, r = 0, col = PAD) => { const m = pitch(-r, c); return { mesh: 'box', col, m: [mul(m[0], s[0]), mul(m[1], s[1]), mul(m[2], s[2]), c] }; };
const rod = (a, b, r, col = STEEL) => {
  const y = sub(b, a), n = norm(y), x = perp(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n);
  return { mesh: 'cyl', col, m: [mul(x, r), y, mul(cross(x, n), r), mul(add(a, b), 0.5)] };
};
const along = (o, d, t) => add(o, mul(d, t));
function dumbbell(o, d) {
  const out = [rod(along(o, d, -0.1), along(o, d, 0.1), 0.016)];
  for (const s of [-1, 1]) [[0.075, 0.022, 0.072], [0.1, 0.022, 0.082], [0.125, 0.022, 0.082], [0.148, 0.018, 0.066]]
    .forEach(([x, w, r], i) => out.push(rod(along(o, d, s * (x - w / 2)), along(o, d, s * (x + w / 2)), r, i % 2 ? PLATE : DARK)));
  return out;
}
function bench({ x = 0, inc = 0, seat = 0.3, back = 0.84, top = 0.45, rev = 0 }) {
  const R = rev ? -1 : 1, a = inc * rad, dx = -Math.cos(a) * R, dy = Math.sin(a), n = [Math.sin(a) * R, Math.cos(a), 0], o = [x, top, 0];
  const c = add(add(o, [dx * back / 2, dy * back / 2, 0]), mul(n, -0.035));
  return [box(c, [back - 0.015, 0.07, 0.29], -inc * R), box([x + R * seat / 2, top - 0.035, 0], [seat - 0.015, 0.07, 0.29]),
    box([x - 0.2 * R, top - 0.105, 0], [0.95, 0.05, 0.06], 0, STEEL),
    ...[x - 0.62 * R, x + 0.2 * R].flatMap(q => [box([q, (top - 0.1) / 2, 0], [0.05, top - 0.12, 0.06], 0, STEEL), box([q, 0.03, 0], [0.07, 0.05, 0.5], 0, STEEL)]),
    ...(inc > 5 ? [rod([x - 0.45 * R, top - 0.1, 0], add(c, [dx * 0.1, dy * 0.1 - 0.04, 0]), 0.02)] : [])];
}
function props(ex, S) {
  const out = [];
  for (const p of ex.props || []) {
    if (p.t === 'db') for (const k of p.hand || 'RL') out.push(...dumbbell(S['hand' + k], S['grip' + k]));
    if (p.t === 'db1') out.push(...dumbbell(add(mul(add(S.handR, S.handL), 0.5), p.o || [0, 0, 0]), p.hip ? [0, 0, 1] : S.chest[1]));
    if (p.t === 'bench') out.push(...bench(p));
    if (p.t === 'hang') { out.push(rod([0.03, 2.4, -0.6], [0.03, 2.4, 0.6], 0.02)); for (const k of 'RL') out.push(rod([0.03, 2.4, S['fore' + k][3][2]], S['fore' + k][3], 0.024, DARK)); }
    if (p.t === 'belt') out.push(box([0, 0.1, 0], [1.6, 0.1, 0.62], 3, DARK), box([0, 0.155, 0], [1.5, 0.012, 0.46], 3, PAD),
      ...[-1, 1].map(s => rod([0.66, 0.1, 0.33 * s], [0.8, 1.15, 0.33 * s], 0.025)), box([0.8, 1.2, 0], [0.12, 0.2, 0.7], -25, DARK));
    if (p.t === 'wall') out.push(box([p.x, 1.1, 0], [0.04, 2.2, 1.3], 0, [0.2, 0.25, 0.26]));
    if (p.t === 'step') out.push(box([p.x, 0.225, 0], [0.5, 0.45, 0.46], 0, PAD));
    if (p.t === 'mat') out.push(box([p.x || 0, 0.008, 0], [1.9, 0.016, 0.62], 0, [0.11, 0.3, 0.34]));
  }
  return out;
}

// ---------- vykreslení ----------
const VS = `attribute vec3 p,n;attribute vec4 q;uniform mat4 A,B,V;uniform float H[16],Sh;uniform vec3 Ld;
varying vec3 N,W;varying float h,c;void main(){vec4 a=mix(A*vec4(p,1.),B*vec4(p,1.),q.z);
N=mix(mat3(A)*n,mat3(B)*n,q.z);h=H[int(q.x+.5)]*q.y;c=q.w;W=a.xyz;
if(Sh>.5){a.xyz-=Ld*(a.y/Ld.y);a.y=.004;W=a.xyz;}gl_Position=V*a;}`;
const FS = `precision highp float;varying vec3 N,W;varying float h,c;uniform vec3 C,E,Ld,Fc;uniform float Sh,Bd;
void main(){if(Sh>.5){float d=length(W.xz-Fc.xz);gl_FragColor=vec4(0.,.03,.04,1.)*.42*(1.-smoothstep(.5,1.5,d));return;}
vec3 n=normalize(N),v=normalize(E-W);if(dot(n,v)<0.&&Bd<.5)n=-n;
vec3 b=C;if(Bd>.5){b=mix(C,vec3(.115,.16,.175),step(.5,c)*step(c,1.5));b=mix(b,vec3(.86,.9,.89),step(1.5,c));}
b=mix(b,vec3(1.,.27,.12),clamp(h,0.,1.));
float k=clamp(dot(n,Ld)*.62+.38,0.,1.);k=k*k;float s=.5+.5*n.y;
float r=pow(1.-clamp(dot(n,v),0.,1.),3.);
vec3 hv=normalize(Ld+v);float sp=pow(max(dot(n,hv),0.),34.)*.13;
vec3 o=b*(k*vec3(1.02,.98,.93)+mix(vec3(.1,.17,.2),vec3(.3,.37,.39),s))+r*vec3(.2,.42,.46)*(.2+.4*Bd)+sp*(.25+.75*Bd);
gl_FragColor=vec4(o,1.);}`;

let gl, U, buf = {}, cv, Ld = norm([0.35, 1, 0.55]);
function init() {
  cv = document.createElement('canvas');
  gl = cv.getContext('webgl', { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true });
  if (!gl) return false;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(pr, o);
  }
  ['p', 'n', 'q'].forEach((a, i) => gl.bindAttribLocation(pr, i, a));
  gl.linkProgram(pr); gl.useProgram(pr);
  U = Object.fromEntries(['A', 'B', 'V', 'H', 'Sh', 'Ld', 'C', 'E', 'Fc', 'Bd'].map(k => [k, gl.getUniformLocation(pr, k)]));
  for (const [k, m] of Object.entries({ ...(geo ||= { ...bodyMeshes(), box: boxMesh(), cyl: cylMesh() }) })) {
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.idx), gl.STATIC_DRAW);
    buf[k] = { vb, ib, n: m.idx.length };
  }
  for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  // iOS může kontext po přechodu na pozadí zahodit; při dalším snímku se postaví nový.
  cv.addEventListener('webglcontextlost', () => { gl = null; buf = {}; });
  return true;
}
let geo;
const m4 = m => [...m[0], 0, ...m[1], 0, ...m[2], 0, ...m[3], 1];
function draw(mesh, A, B, col, body) {
  const b = buf[mesh];
  gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
  gl.uniformMatrix4fv(U.A, false, m4(A)); gl.uniformMatrix4fv(U.B, false, m4(B || A));
  gl.uniform3fv(U.C, col); gl.uniform1f(U.Bd, body ? 1 : 0);
  gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
}

const FOV = 26 * rad;
function camera(ex, yaw, pit, asp, pad) {
  const y = yaw * rad, p = pit * rad;
  const f = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], r = norm(cross([0, 1, 0], f)), u = cross(f, r);
  const pts = ex._pts ||= ex.pose.flatMap(q => solve(q).J).concat((ex.props || []).flatMap(q => q.t === 'bench'
    ? [[(q.x || 0) - 0.84 * (q.rev ? -1 : 1) * Math.cos((q.inc || 0) * rad), 0.45 + 0.84 * Math.sin((q.inc || 0) * rad), 0], [(q.x || 0) + 0.3, 0, 0.2], [(q.x || 0) - 0.65, 0, 0.2]]
    : q.t === 'hang' ? [[0, 2.4, 0.5], [0, 2.4, -0.5]] : q.t === 'belt' ? [[1.05, 1.3, 0.45], [1.05, 1.3, -0.45], [-1, 0, 0.45], [0.9, 0, 0.45]] : []));
  const lim = ax => { const d = pts.map(q => dot(q, ax)); return [Math.min(...d) - 0.1, Math.max(...d) + 0.1]; };
  const [x0, x1] = lim(r), [y0, y1] = lim(u), [z0, z1] = lim(f);
  const c = add(add(mul(r, (x0 + x1) / 2), mul(u, (y0 + y1) / 2)), mul(f, (z0 + z1) / 2));
  const D = Math.max((y1 - y0) / 2, (x1 - x0) / 2 / asp) * pad / Math.tan(FOV / 2) + (z1 - z0) / 2 * 0.6;
  const e = add(c, mul(f, D)), t = 1 / Math.tan(FOV / 2), n = 0.1, fa = 30;
  const V = [r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -dot(r, e), -dot(u, e), -dot(f, e), 1];
  const P = [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
  const O = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + j] * V[i * 4 + k]; O.push(s); }
  return { O, e, c };
}

let seen; // matice posledního snímku pro kreslení dráhy pohybu
const onScreen = (p, w, h) => { const m = seen, q = i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i], d = q(3); return [(q(0) / d + 1) / 2 * w, (1 - q(1) / d) / 2 * h]; };
// Dráha části těla, která se při cviku pohybuje nejvíc.
function track(ex) {
  if (ex._trk) return ex._trk;
  const N = 18, S = Array.from({ length: N }, (_, i) => solve(poseAt(ex, i / (N - 1))));
  const way = [s => s.handR, s => s.footR[3], s => s.footL[3], s => s.pelvis[3]].map(f => S.map(f));
  const size = w => Math.max(...w.map(p => len(sub(p, w[0]))));
  return ex._trk = way.sort((a, b) => size(b) - size(a))[0];
}
export function render(ex, u, w, h, o = {}) {
  if (!gl && !init()) return null;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const S = solve(poseAt(ex, u)), cam = camera(ex, o.yaw ?? ex.cam[0], o.pitch ?? ex.cam[1], w / h, o.pad || 1.06);
  seen = cam.O;
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniformMatrix4fv(U.V, false, cam.O); gl.uniform3fv(U.E, cam.e); gl.uniform3fv(U.Ld, Ld); gl.uniform3fv(U.Fc, cam.c);
  const H = new Float32Array(16); for (const m of ex.main) H[M[m]] = 0.95; for (const m of ex.also || []) H[M[m]] = 0.38;
  gl.uniform1fv(U.H, H);
  const skin = [0.7, 0.735, 0.73], items = props(ex, S);
  const all = () => {
    draw('torso', S.pelvis, S.chest, skin, 1); draw('head', S.head, null, skin, 1);
    for (const k of 'RL') for (const b of ['thigh', 'shank', 'foot', 'upper', 'fore']) draw(b, S[b + k], null, skin, 1);
    for (const i of items) draw(i.mesh, i.m, null, i.col, 0);
  };
  gl.uniform1f(U.Sh, 1); gl.enable(gl.BLEND); gl.depthMask(false); gl.enable(gl.STENCIL_TEST);
  gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); all();
  gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.Sh, 0); all();
  return cv;
}

const cache = {};
export function still(ex, u = 1, w = 240, h = 240, o) {
  const k = [ex.id, u, w, h].join();
  if (!cache[k]) { const c = render(ex, u, w, h, o); if (!c) return ''; cache[k] = c.toDataURL(); }
  return cache[k];
}

// Živé plátno: animuje cvik, tažením prstu se figurína otáčí.
const live = new Set();
export function mount(el, ex, o = {}) {
  const s = { el, ex, o, yaw: ex.cam[0], pitch: ex.cam[1], t0: performance.now() };
  if (o.drag) {
    let x, y; el.style.touchAction = 'pan-y';
    el.onpointerdown = e => { x = e.clientX; y = e.clientY; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (x == null) return; s.yaw -= (e.clientX - x) * 0.6; s.pitch = clamp(s.pitch + (e.clientY - y) * 0.25, 2, 55); x = e.clientX; y = e.clientY; s.dirty = 1; };
    el.onpointerup = el.onpointercancel = () => { x = null; };
  }
  live.add(s); if (live.size === 1) requestAnimationFrame(loop);
  return s;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let last = 0;
function loop(t) {
  for (const s of live) if (!s.el.isConnected) live.delete(s);
  if (!live.size) return;
  requestAnimationFrame(loop);
  if (t - last < 30 || document.hidden) return; last = t;
  for (const s of live) {
    const b = s.el.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) continue;
    if (calm.matches && s.done && !s.dirty) continue; s.done = 1; s.dirty = 0;
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(b.width * d), h = Math.round(b.height * d);
    if (s.el.width !== w || s.el.height !== h) { s.el.width = w; s.el.height = h; }
    const sec = Math.max(0, (t - s.t0) / 1000), u = s.o.u ?? (calm.matches ? 1 : tempo(s.ex, sec));
    const c = render(s.ex, u, w, h, { yaw: s.yaw, pitch: s.pitch, pad: s.o.pad });
    const g = s.el.getContext('2d'); g.clearRect(0, 0, w, h); if (c) g.drawImage(c, 0, 0);
    if (c && s.o.path && !s.ex.hold && !s.ex.loop) {
      const q = track(s.ex).map(p => onScreen(p, w, h)), ph = phase(s.ex, sec);
      g.strokeStyle = g.fillStyle = '#62d3de'; g.lineWidth = 3 * d; g.lineCap = 'round'; g.setLineDash([1, 8 * d]);
      g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]);
      const [a, b] = ph < 2 ? [q[q.length - 3], q[q.length - 1]] : [q[2], q[0]], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      g.beginPath(); for (const [r, k] of [[9, 0], [9, 2.4], [9, -2.4]]) g.lineTo(b[0] + Math.cos(an + k) * r * d, b[1] + Math.sin(an + k) * r * d); g.fill();
      if (s.o.cue && s.ph !== ph) { s.ph = ph; s.o.cue.textContent = ph === 1 ? 'Krátce zastav' : ph === 3 ? 'Připrav se' : s.ex.cue[ph / 2]; }
    }
  }
}
