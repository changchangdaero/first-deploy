/* eslint-disable */
// @ts-nocheck -- 시안의 바닐라 스크립트를 그대로 옮긴 파일이라 타입 검사를 끔
// 사이트 움직임: 시안(night-desk.html)의 스크립트를 그대로 옮긴 것입니다.
// 서버가 그린 마크업 위에 붙어서 3D 첫 화면, 갈래 전환, 카드 넘기기, 점묘 그림, GitHub 잔디, 운영 중 숫자, 터미널을 움직입니다.
// startSite()가 돌려주는 함수를 부르면 붙였던 이벤트·타이머·3D를 모두 정리합니다(페이지 이동 시).
import { ACTIVITIES, AWARDS, BOOKS, ENG, GITHUB_USER, LINKS, MAIL, PROJECTS } from '@/data/site';
import ICONS from '@/data/tech-icons.json';

type Commit = { sha: string; message: string };
type StartOptions = { page: 'home' | 'detail'; commits?: Commit[]; detailSlugs?: string[] };

// ───────── 공통: 색과 8×8 Bayer 행렬 ─────────
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const INK = hex('#111111'), PAPER = hex('#ffffff'), RED = hex('#c8321e'), NIGHT = hex('#0b0b0b'), ART_C = hex('#c98f3a');
const INK_ENG = INK, INK_LIT = INK;
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length, o = Array.from({ length: n * 2 }, () => new Array(n * 2));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = m[y][x] * 4;
      o[y][x] = v; o[y][x + n] = v + 2; o[y + n][x] = v + 3; o[y + n][x + n] = v + 1;
    }
    m = o;
  }
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();
function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ───────── 점묘 사물: 회색조로 그린 뒤 1-bit로 ─────────
function star(cx, cy, ro, ri) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, t = -Math.PI / 2 + i * Math.PI / 5; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return p; }
const ART = {
  // 모니터: 화면에 로그
  monitor: [64, 48, (a) => {
    a.shadow(32, 45, 22, 2);
    a.rect(28, 34, 8, 8, 0); a.rect(20, 41, 24, 3, 0);
    a.rect(8, 4, 48, 31, 0); a.rect(11, 7, 42, 25, 1);
    const R = rnd(4); for (let y = 10; y < 30; y += 3) a.rect(13 + (R() < 0.3 ? 3 : 0), y, 6 + Math.floor(R() * 26), 1, 0);
    a.rect(13, 28, 3, 2, 0); a.red(13, 28); a.red(14, 28); a.red(15, 28); a.red(13, 29); a.red(14, 29); a.red(15, 29);
  }],
  // 칸반 보드: 가로로 넓은 판, 세 칸에 꽂힌 카드(첫 카드에 빨간 표시)
  board: [72, 44, (a) => {
    a.shadow(36, 42, 32, 2);
    a.rect(4, 3, 64, 36, 0); a.rect(6, 5, 60, 32, 1);
    a.rect(26, 5, 1, 32, 0); a.rect(46, 5, 1, 32, 0);
    for (const x of [8, 28, 48]) a.rect(x, 8, 10, 2, 0);
    const card = (x, y, w) => { a.rect(x, y, w, 6, 0); a.rect(x + 2, y + 2, w - 6, 1, 1); a.rect(x + 2, y + 4, w - 9, 1, 1); };
    card(8, 13, 16); card(8, 21, 16); card(8, 29, 16);
    card(28, 13, 16); card(28, 21, 16);
    card(48, 13, 16);
    for (const [x, y] of [[20, 15], [21, 15], [20, 16], [21, 16]]) a.red(x, y);
  }],
  // 메달: 리본 두 갈래 + 둥근 메달, 가운데 별
  medal: [64, 56, (a) => {
    a.shadow(32, 54, 14, 2);
    a.line(22, 1, 29, 24, 0, 6); a.line(42, 1, 35, 24, 0, 6);
    a.line(24, 2, 30, 22, 1, 1); a.line(44, 2, 37, 22, 1, 1);
    a.circle(32, 37, 15, 0); a.circle(32, 37, 12, 1); a.circle(32, 37, 10, 1); a.amberCircle(32, 37, 10, 0.7);
    a.poly(star(32, 37, 7, 3), 0);
  }],
  // 스탠드: 검은 실루엣, 아래로 떨어지는 빛, 빛 아래 원고 한 장
  lamp: [96, 72, (a) => {
    a.vignette(54, 44, 54, 34, 0.55);
    a.poly([[49, 31], [69, 31], [90, 63], [30, 63]], 1);
    a.rect(0, 63, 96, 2, 0);
    a.rect(44, 60, 30, 3, 1); a.rect(44, 60, 30, 1, 0); a.rect(44, 60, 1, 3, 0); a.rect(73, 60, 1, 3, 0);
    a.rect(12, 59, 24, 4, 0); a.rect(15, 57, 18, 2, 0);
    a.line(24, 57, 34, 32, 0, 3); a.circle(35, 31, 3, 0);
    a.line(35, 30, 54, 17, 0, 3);
    a.poly([[52, 12], [62, 12], [71, 31], [47, 31]], 0);
    a.rect(52, 31, 14, 2, 1);
    a.amberPoly([[49, 33], [69, 33], [90, 63], [30, 63]], 0.32); a.amberRect(52, 31, 14, 2);
  }],
  // 펼친 책: 두 쪽, 가운데 접힘, 글줄 자국
  book: [80, 56, (a) => {
    a.shadow(40, 52, 36, 2);
    a.rect(5, 47, 70, 4, 0);
    for (let x = 6; x <= 39; x++) {
      const t = (x - 6) / 33, top = Math.round(14 - 4 * Math.sin(t * Math.PI / 2) + 4 * t), bot = Math.round(46 + 2 * t);
      a.rect(x, top, 1, bot - top, 1); a.rect(x, top, 1, 1, 0); a.rect(x, bot, 1, 1, 0);
      const xr = 80 - x; a.rect(xr, top, 1, bot - top, 1); a.rect(xr, top, 1, 1, 0); a.rect(xr, bot, 1, 1, 0);
    }
    a.rect(6, 14, 1, 33, 0); a.rect(74, 14, 1, 33, 0); a.rect(40, 14, 1, 35, 0);
    const R = rnd(8);
    for (let y = 18; y < 44; y += 3) for (const [x0, x1] of [[10, 36], [44, 70]]) {
      let x = x0; while (x < x1) { const l = 2 + Math.floor(R() * 6); a.rect(x, y, Math.min(l, x1 - x), 1, 0.15); x += l + 1 + Math.floor(R() * 2); }
    }
  }],
  // 편지 봉투 (어두운 바탕), 가운데 빨간 봉랍
  letter: [96, 64, (a) => {
    a.fill(0);
    a.rect(16, 14, 64, 40, 1);
    a.line(16, 14, 48, 37, 0, 2); a.line(80, 14, 48, 37, 0, 2);
    a.line(17, 52, 42, 34, 0, 1); a.line(79, 52, 54, 34, 0, 1);
    a.circle(48, 36, 4, 0); a.redCircle(48, 36, 3);
  }],
};
function drawArt(cv) {
  const spec = ART[cv.dataset.art]; if (!spec) return;
  const [w, h, paint] = spec;
  cv.width = w; cv.height = h; cv.style.setProperty('--aw', `${w * 2}px`);
  const g = new Float32Array(w * h).fill(1), reds = [], ambers = [];
  const set = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) g[y * w + x] = v; };
  const a = {
    fill: (v) => g.fill(v),
    rect: (x, y, rw, rh, v) => { for (let j = y; j < y + rh; j++) for (let k = x; k < x + rw; k++) set(k, j, v); },
    circle: (cx, cy, r, v) => { for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (k * k + j * j <= r * r) set(cx + k, cy + j, v); },
    line: (x0, y0, x1, y1, v, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) a.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, v); },
    shadow: (cx, cy, rx, ry) => { for (let j = -ry * 2; j <= ry * 2; j++) for (let k = -rx; k <= rx; k++) { const d = (k / rx) ** 2 + (j / ry) ** 2; if (d < 1) { const i = (Math.round(cy + j)) * w + Math.round(cx + k); if (i >= 0 && i < g.length) g[i] = Math.min(g[i], 0.62 + 0.38 * d); } } },
    vignette: (cx, cy, rx, ry, dark) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2); const f = Math.max(0, 1 - d); g[y * w + x] = Math.min(g[y * w + x], 1 - dark * Math.min(1, f * 1.8)); } },
    red: (x, y) => reds.push([x, y]),
    amberRect: (x, y, rw, rh) => { for (let j = y; j < y + rh; j++) for (let k = x; k < x + rw; k++) ambers.push([k, j]); },
    amberCircle: (cx, cy, r, dens) => { for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (k * k + j * j <= r * r && BAYER[(((cy + j) & 7) * 8) + ((cx + k) & 7)] < dens) ambers.push([cx + k, cy + j]); },
    amberPoly: (pts, dens) => { const tmp = new Float32Array(g); a.poly(pts, -1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (g[i] === -1) { g[i] = tmp[i]; if (BAYER[(y & 7) * 8 + (x & 7)] < dens * (1 - (y - 31) / 50)) ambers.push([x, y]); } } },
    redCircle: (cx, cy, r) => { for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (k * k + j * j <= r * r) reds.push([cx + k, cy + j]); },
    poly: (pts, v) => {
      const ys = pts.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= y + 0.5 && y1 > y + 0.5) || (y1 <= y + 0.5 && y0 > y + 0.5)) xs.push(x0 + (y + 0.5 - y0) * (x1 - x0) / (y1 - y0)); }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) set(x, y, v);
      }
    },
  };
  paint(a);
  const ink = cv.dataset.dark ? NIGHT : INK;
  const im = cv.getContext('2d').createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const c = g[i] > BAYER[(y & 7) * 8 + (x & 7)] ? PAPER : ink;
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
  }
  for (const [x, y] of reds) { const i = (y * w + x) * 4; d[i] = RED[0]; d[i + 1] = RED[1]; d[i + 2] = RED[2]; }
  // 사물 바탕을 투명하게: 종이 바탕 사물은 종이색을, 어두운 바탕 사물은 먹색을 비움
  const clear = cv.dataset.dark ? ink : PAPER;
  for (let i = 0; i < w * h; i++) {
    if (d[i * 4] === clear[0] && d[i * 4 + 1] === clear[1] && d[i * 4 + 2] === clear[2]) d[i * 4 + 3] = 0;
  }
  for (const [x, y] of ambers) { if (x < 0 || y < 0 || x >= w || y >= h || g[y * w + x] < 0.5) continue; const i = (y * w + x) * 4; d[i] = ART_C[0]; d[i + 1] = ART_C[1]; d[i + 2] = ART_C[2]; d[i + 3] = 255; }
  cv.getContext('2d').putImageData(im, 0, 0);
}

// ───────── 첫 화면 3D: 노트북 — 원고지 ─────────
const TRI_CODE = [
  '# alertlens / check.py',
  'import yaml',
  'from pathlib import Path',
  '',
  'def load_rules(path):',
  '    return yaml.safe_load(Path(path).read_text())',
  '',
  'def find_dropped(rules, routes):',
  '    labels = {l for r in rules for l in r["labels"]}',
  '    return [r for r in routes if r["match"] not in labels]',
  '',
  'if __name__ == "__main__":',
  '    rules = load_rules("rules.yml")',
  '    print(find_dropped(rules, load_rules("routes.yml")))',
];
// 타이핑 일정: 처음 7줄은 빠르게 → 이후 한 줄씩 쉬어 가며 → 다 치면 12초 멈춤 → 처음부터 천천히 반복
const TRI_TYPE = (() => {
  const lens = TRI_CODE.map((l) => l.length + 1), fastN = lens.slice(0, 7).reduce((a, b) => a + b, 0);
  const ev = [{ t: 0, d: fastN / 55, from: 0, to: fastN }];
  let t = fastN / 55, c = fastN;
  for (let k = 7; k < lens.length; k++) { t += 3.2; ev.push({ t, d: lens[k] / 24, from: c, to: c + lens[k] }); t += lens[k] / 24; c += lens[k]; }
  const total = c, introEnd = t + 12;
  const cyc = []; let u = 0, cc = 0;
  for (const L of lens) { u += 2.4; cyc.push({ t: u, d: L / 24, from: cc, to: cc + L }); u += L / 24; cc += L; }
  return { ev, total, introEnd, cyc, cycLen: u + 12, fastEnd: fastN / 55 };
})();
function triTyped(tt) {
  if (tt <= 0) return 0;
  const run = (list, x) => { let n = 0; for (const e of list) { if (x < e.t) break; n = x >= e.t + e.d ? e.to : e.from + (x - e.t) / e.d * (e.to - e.from); } return n; };
  if (tt < TRI_TYPE.introEnd) return run(TRI_TYPE.ev, tt);
  return run(TRI_TYPE.cyc, (tt - TRI_TYPE.introEnd) % TRI_TYPE.cycLen);
}
const TRI_TOK = /(#.*$)|("[^"]*")|\b(import|from|def|for|in|if|not|return)\b|\b(\d+)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
const TRI_COL = ['#6b6b6b', '#b5c78a', '#c99ad6', '#d9b45f', '#7fa7d9', '#dcdcdc', '', '#9a9a9a'];
function triDrawCode(x, typed, caretOn) {
  const Wc = 800, Hc = 500; x.setTransform(x.canvas.width / 800, 0, 0, x.canvas.width / 800, 0, 0);
  x.fillStyle = '#111215'; x.fillRect(0, 0, Wc, Hc);
  x.fillStyle = '#18191d'; x.fillRect(0, 0, Wc, 34);
  ['#3a3b40', '#3a3b40', '#3a3b40'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(20 + i * 16, 17, 4.5, 0, 7); x.fill(); });
  x.font = "15px 'Geist Mono', ui-monospace, monospace"; x.textBaseline = 'middle';
  x.fillStyle = '#8a8a8a'; x.fillText('check.py', 84, 18);
  x.fillStyle = '#1d1e22'; x.fillRect(0, 34, 46, Hc - 34);
  x.font = "16px 'Geist Mono', ui-monospace, monospace";
  let left = Math.floor(typed), cx = 60, cy = 58;
  const LH = 28, CW = x.measureText('M').width;
  for (let i = 0; i < TRI_CODE.length; i++) {
    const y = 58 + i * LH;
    if (left <= 0 && i > 0) break;
    x.fillStyle = '#45464b'; x.textAlign = 'right'; x.fillText(String(i + 1), 36, y); x.textAlign = 'left';
    const line = TRI_CODE[i].slice(0, Math.max(0, left)); left -= TRI_CODE[i].length + 1;
    let px = 60; TRI_TOK.lastIndex = 0; let m;
    while ((m = TRI_TOK.exec(line)) && m[0].length) {
      const g = m.slice(1).findIndex((v) => v !== undefined);
      if (TRI_COL[g]) { x.fillStyle = TRI_COL[g]; x.fillText(m[0], px, y); }
      px += m[0].length * CW;
    }
    cx = px; cy = y;
    if (left < 0) break;
  }
  if (caretOn) { x.fillStyle = '#c8321e'; x.fillRect(cx + 1, cy - 10, 2.5, 20); }
}
const SEG_TRI = 32;
const PHOTO = 1.85; // 사진 한 변(원고지 높이 2.6의 약 70%)
const triEase = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export function startSite({ page, commits = [], detailSlugs = [] }: StartOptions) {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ac = new AbortController();
  const on = (t, ev, fn, opt = {}) => t && t.addEventListener(ev, fn, { ...opt, signal: ac.signal });
  const timeouts = new Set(), intervals = new Set(), observers = [];
  let alive = true;
  const later = (fn, ms) => { const id = setTimeout(() => { timeouts.delete(id); if (alive) fn(); }, ms); timeouts.add(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => alive && fn(), ms); intervals.add(id); return id; };
  const $ = (id) => document.getElementById(id);
  const cleanups = [];

  // ───────── 공통: 점묘 그림 · 메일 복사 · 시계 · 맨 위로 ─────────
  document.querySelectorAll('canvas.art').forEach(drawArt);
  const copyBtn = $('copyMail');
  on(copyBtn, 'click', async (e) => {
    const b = e.currentTarget, mail = b.dataset.mail;
    let ok = false;
    try { await navigator.clipboard.writeText(mail); ok = true; } catch (err) {
      const t = document.createElement('textarea'); t.value = mail; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch (e2) {} t.remove();
    }
    b.textContent = ok ? 'copied' : 'copy'; b.classList.toggle('done', ok);
    $('copyMsg').textContent = ok ? '' : '복사가 막혀 있습니다. 주소를 직접 선택해 주세요.';
    clearTimeout(b._t); b._t = later(() => { b.textContent = 'copy'; b.classList.remove('done'); $('copyMsg').textContent = ''; }, 1500);
  });
  on(document.querySelector('.contact .to-top'), 'click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); });
  function tick() {
    const el = $('clock'); if (!el) return;
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Seoul' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    el.textContent = `${p.month}.${p.day} ${p.weekday.toUpperCase()} · ${p.hour}:${p.minute}`;
  }
  tick(); every(tick, 10000);

  const stop = () => {
    alive = false; ac.abort();
    timeouts.forEach(clearTimeout); intervals.forEach(clearInterval);
    observers.forEach((o) => o.disconnect());
    cleanups.forEach((f) => { try { f(); } catch (e) {} });
  };
  if (page !== 'home') return stop;

  // ═════════ 여기부터 메인 페이지 ═════════
  const root = document.documentElement;
  root.dataset.branch = 'eng';

  // ───────── 첫 화면 3D ─────────
  const triCv = $('tri');
  let TRI = null, THREE = null, triFirst = false, triMouse = [0, 0], triM = [0, 0], triPrevT = 0, triFailed = false;
  function triSetup() {
    const T = THREE;
    const r = new T.WebGLRenderer({ canvas: triCv, antialias: true, alpha: true });
    r.setClearColor(0x000000, 0); r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 12);
    // 금속 반사용 실내 환경광
    const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose();
    scene.add(new T.AmbientLight(0xffffff, 1.1));
    const key = new T.DirectionalLight(0xffffff, 1.8); key.position.set(-3, 4, 6); scene.add(key);
    const world = new T.Group(); scene.add(world);
    const basic = (o) => new T.MeshBasicMaterial(Object.assign({ toneMapped: false }, o));

    // 노트북: 둥근 모서리 알루미늄 덮개·본체, 유광 검은 베젤, 화면 유리 반사, 키보드·트랙패드, 경첩
    const laptop = new T.Group(), lid = new T.Group();
    const rr = (w, h, rad) => { const sh = new T.Shape(), x = -w / 2, y = -h / 2; sh.moveTo(x + rad, y); sh.lineTo(x + w - rad, y); sh.quadraticCurveTo(x + w, y, x + w, y + rad); sh.lineTo(x + w, y + h - rad); sh.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); sh.lineTo(x + rad, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rad); sh.lineTo(x, y + rad); sh.quadraticCurveTo(x, y, x + rad, y); return sh; };
    const slab = (w, h, rad, d) => { const g = new T.ExtrudeGeometry(rr(w, h, rad), { depth: d, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, -d / 2); return g; };
    const alu = new T.MeshStandardMaterial({ color: 0xc8cacd, metalness: 0.92, roughness: 0.3, envMapIntensity: 1.1 });
    const codeCv = document.createElement('canvas'); codeCv.width = 1280; codeCv.height = 800;
    const codeX = codeCv.getContext('2d'), codeTex = new T.CanvasTexture(codeCv);
    codeTex.colorSpace = T.SRGBColorSpace; codeTex.anisotropy = 8;
    const shell = new T.Mesh(slab(2.62, 1.7, 0.09, 0.03), alu); shell.position.y = 0.85; lid.add(shell);
    const bezel = new T.Mesh(new T.ShapeGeometry(rr(2.6, 1.68, 0.085), 12), new T.MeshStandardMaterial({ color: 0x050506, metalness: 0, roughness: 0.18, envMapIntensity: 0.6 }));
    bezel.position.set(0, 0.85, 0.027); lid.add(bezel);
    const screen = new T.Mesh(new T.PlaneGeometry(2.44, 1.525), basic({ map: codeTex })); screen.position.set(0, 0.875, 0.028); lid.add(screen);
    const cam0 = new T.Mesh(new T.CircleGeometry(0.012, 12), basic({ color: 0x1c1d22 })); cam0.position.set(0, 1.665, 0.028); lid.add(cam0);
    const gl2 = document.createElement('canvas'); gl2.width = 256; gl2.height = 160;
    const g2 = gl2.getContext('2d'), sg = g2.createLinearGradient(0, 0, 256, 160);
    sg.addColorStop(0, 'rgba(255,255,255,0.10)'); sg.addColorStop(0.38, 'rgba(255,255,255,0.025)'); sg.addColorStop(0.39, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g2.fillStyle = sg; g2.fillRect(0, 0, 256, 160);
    const glass = new T.Mesh(new T.ShapeGeometry(rr(2.6, 1.68, 0.085), 12), basic({ map: new T.CanvasTexture(gl2), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    { const uv = glass.geometry.attributes.uv, pos = glass.geometry.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k) / 2.6 + 0.5, pos.getY(k) / 1.68 + 0.5); }
    glass.position.set(0, 0.85, 0.029); lid.add(glass);
    lid.position.set(0, -0.79, 0.04); lid.rotation.x = -0.1; laptop.add(lid);
    const hinge = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.1, 20), new T.MeshStandardMaterial({ color: 0x2a2b2e, metalness: 0.6, roughness: 0.4 }));
    hinge.rotation.z = Math.PI / 2; hinge.position.set(0, -0.79, 0.04); laptop.add(hinge);
    const bodyG = slab(2.64, 1.86, 0.11, 0.05); bodyG.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyG, alu); body.position.set(0, -0.83, 0.95); laptop.add(body);
    const groove = new T.Mesh(new T.BoxGeometry(0.5, 0.022, 0.03), new T.MeshStandardMaterial({ color: 0x8d8f93, metalness: 0.8, roughness: 0.45 })); groove.position.set(0, -0.815, 1.885); laptop.add(groove);
    const kc = document.createElement('canvas'); kc.width = 1040; kc.height = 760;
    const kx = kc.getContext('2d'), key1 = (x, y, w, h) => { kx.beginPath(); kx.roundRect(x, y, w, h, 7); kx.fill(); };
    kx.fillStyle = '#1b1c1f';
    const kw = 62, gap = 9, x0 = (1040 - (14 * kw + 13 * gap)) / 2;
    for (let k = 0; k < 14; k++) key1(x0 + k * (kw + gap), 40, kw, 30);
    const rowsK = [[14, 1, 1.5], [14, 1.5, 1], [13, 1.8, 1.8], [12, 2.3, 2.3]];
    rowsK.forEach(([n, a, b], r2) => { const y = 82 + r2 * (kw + gap); const mid = (14 * kw + 13 * gap - a * kw - b * kw - (n - 1) * gap) / (n - 2); let x = x0; for (let k = 0; k < n; k++) { const w = k === 0 ? a * kw : k === n - 1 ? b * kw : mid; key1(x, y, w, kw); x += w + gap; } });
    { const y = 82 + 4 * (kw + gap); const w = [kw, kw, kw * 1.25, 6.2 * kw, kw * 1.25, kw]; let x = x0; w.forEach((ww) => { key1(x, y, ww, kw); x += ww + gap; }); key1(x, y + kw / 2 + 2, kw, kw / 2 - 2); key1(x + kw + gap, y, kw, kw / 2 - 2); key1(x + kw + gap, y + kw / 2 + 2, kw, kw / 2 - 2); key1(x + 2 * (kw + gap), y + kw / 2 + 2, kw, kw / 2 - 2); }
    kx.fillStyle = 'rgba(0,0,0,0.05)'; kx.strokeStyle = 'rgba(0,0,0,0.22)'; kx.lineWidth = 2;
    kx.beginPath(); kx.roundRect(330, 500, 380, 230, 16); kx.fill(); kx.stroke();
    const kbTex = new T.CanvasTexture(kc); kbTex.colorSpace = T.SRGBColorSpace; kbTex.anisotropy = 8;
    const kb = new T.Mesh(new T.PlaneGeometry(2.36, 1.72), new T.MeshStandardMaterial({ map: kbTex, transparent: true, metalness: 0.2, roughness: 0.55, depthWrite: false }));
    kb.rotation.x = -Math.PI / 2; kb.position.set(0, -0.794, 0.95); laptop.add(kb);

    // 원고지: 빈 칸만 있는 흰 종이 한 장, 앞뒤 같은 면
    const gc = document.createElement('canvas'); gc.width = 600; gc.height = 800;
    const gx = gc.getContext('2d'); gx.fillStyle = '#fbfbfb'; gx.fillRect(0, 0, 600, 800);
    const M = 42, cols = 10, cell = (600 - M * 2) / cols, rowGap = 12, rows = Math.floor((800 - M * 2 + rowGap) / (cell + rowGap));
    const top = (800 - (rows * (cell + rowGap) - rowGap)) / 2;
    gx.strokeStyle = '#b9b9b9'; gx.lineWidth = 1.6;
    for (let j = 0; j < rows; j++) { const y = top + j * (cell + rowGap); gx.strokeRect(M, y, cell * cols, cell); for (let i = 1; i < cols; i++) { gx.beginPath(); gx.moveTo(M + i * cell, y); gx.lineTo(M + i * cell, y + cell); gx.stroke(); } }
    gx.strokeStyle = '#8f8f8f'; gx.lineWidth = 2.2; gx.strokeRect(M - 10, top - 10, cell * cols + 20, rows * (cell + rowGap) - rowGap + 20);
    const sheetTex = new T.CanvasTexture(gc); sheetTex.colorSpace = T.SRGBColorSpace; sheetTex.anisotropy = 4;
    const sheetGeo = new T.PlaneGeometry(1.5, 2.0, 18, 24);
    const sheet = new T.Mesh(sheetGeo, new T.MeshStandardMaterial({ map: sheetTex, color: 0x9a9a9a, side: T.DoubleSide, roughness: 0.92, envMapIntensity: 0, toneMapped: false }));
    const sheetG = new T.Group(); sheetG.add(sheet); sheet.scale.setScalar(1.3);

    // 내 사진: 흰 테두리가 있는 정사각형 인화지. 사진을 다 받은 뒤에만 나타나고, 못 받으면 노트북·원고지만 보임
    const pc = document.createElement('canvas'); pc.width = 720; pc.height = 720;
    const photoTex = new T.CanvasTexture(pc); photoTex.colorSpace = T.SRGBColorSpace; photoTex.anisotropy = 8;
    const photoGeo = new T.PlaneGeometry(PHOTO, PHOTO, 14, 14);
    const photoG = new T.Group(); photoG.add(new T.Mesh(photoGeo, new T.MeshLambertMaterial({ map: photoTex, color: 0xb4b4b4, side: T.DoubleSide, toneMapped: false })));
    const photoImg = new Image();
    photoImg.onload = () => {
      if (!alive || !TRI) return;
      const px = pc.getContext('2d'); px.fillStyle = '#f4f4f2'; px.fillRect(0, 0, 720, 720); px.drawImage(photoImg, 36, 36, 648, 648);
      photoTex.needsUpdate = true; TRI.photoAt = performance.now();
      if (REDUCED) triadFrame(); // 움직임 줄이기에선 한 번만 그리므로 다시 그림
    };

    const mkHit = (w, h) => new T.Mesh(new T.PlaneGeometry(w, h), basic({ transparent: true, opacity: 0, depthWrite: false }));
    const nodes = [
      { g: laptop, rest: new T.Vector3(-2.6, 0.05, 0), amp: [0.07, 0.09, 0.12], ph: 0.0, out: [new T.Vector3(1.32, 0.1, 0)], hit: mkHit(3, 2) },
      { g: sheetG, rest: new T.Vector3(2.75, 0, -0.3), amp: [0.08, 0.08, 0.14], ph: 4.2, out: [new T.Vector3(-0.96, 0.06, 0)], hit: mkHit(2.05, 2.7) },
      { g: photoG, rest: new T.Vector3(0.35, -2.9, 0), amp: [0.08, 0.07, 0.12], ph: 2.1, out: [new T.Vector3(PHOTO * 0.32, PHOTO / 2, 0), new T.Vector3(-PHOTO * 0.32, PHOTO / 2, 0)], hit: mkHit(PHOTO + 0.1, PHOTO + 0.1) },
    ];
    nodes[0].out.push(new T.Vector3(0.3, -0.86, 1.86)); nodes[1].out.push(new T.Vector3(-0.25, -1.3, 0));
    for (const n of nodes) { n.p = n.rest.clone(); n.v = new T.Vector3(); n.g.add(n.hit); n.g.position.copy(n.rest); world.add(n.g); n.k = 1; }

    // 선: 노트북 → 원고지 → 사진 → 노트북으로 닫히는 삼각형. 가운데 조절점이 늦게 따라와서 고무줄처럼 휘었다 펴짐. 가운데에 작은 동그라미
    const links = [[0, 1, 0, 0, 0.5], [1, 2, 1, 0, 1.0], [2, 0, 1, 1, 1.5]].map(([a, b, oa, ob, at]) => {
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((SEG_TRI + 1) * 3), 3));
      const mat = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
      const line = new T.Line(geo, mat); world.add(line);
      const dot = () => { const d = new T.Mesh(new T.CircleGeometry(0.05, 20), basic({ color: 0xffffff, transparent: true })); world.add(d); return d; };
      const dm = new T.Mesh(new T.CircleGeometry(0.085, 24), basic({ color: 0xffffff, transparent: true, opacity: 0 })); world.add(dm);
      return { a, b, oa, ob, at, geo, mat, line, da: dot(), db: dot(), dm, c: null, cv: new T.Vector3(), op: 0.5 };
    });
    const pulse = new T.Mesh(new T.CircleGeometry(0.035, 16), basic({ color: 0xffffff, transparent: true, opacity: 0 })); world.add(pulse);
    const glow = new T.Mesh(new T.CircleGeometry(0.12, 24), basic({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); world.add(glow);

    TRI = { T, r, scene, cam, world, nodes, links, codeX, codeTex, codeKey: '', sheetGeo, sheetBase: sheetGeo.attributes.position.array.slice(), photoGeo, photoBase: photoGeo.attributes.position.array.slice(), photoAt: 0, pulse, glow, ray: new T.Raycaster(), ndc: new T.Vector2(), hover: -1, drag: -1, dragOff: new T.Vector3(), w: 0, h: 0, plane: new T.Plane() };
    photoImg.src = '/site/me.jpg';
    on(triCv, 'pointerdown', triDown);
    // 끄는 동안 글자 선택·끌어 놓기가 시작되지 않게
    on(triCv, 'mousedown', (e) => { if (TRI && TRI.hover >= 0) e.preventDefault(); });
    on(triCv, 'dragstart', (e) => e.preventDefault());
    // 터치: 노드를 정확히 눌렀을 때만 스크롤을 막고 끌기, 빈 곳은 평소처럼 스크롤
    on(triCv, 'touchstart', (e) => { const p = e.touches[0]; if (p && triHitAt(p) >= 0) e.preventDefault(); }, { passive: false });
    on(document, 'selectstart', (e) => { if (TRI && TRI.drag >= 0) e.preventDefault(); });
    cleanups.push(() => {
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => { if (mm.map) mm.map.dispose(); mm.dispose(); }); });
      if (scene.environment) scene.environment.dispose();
      r.dispose();
    });
  }
  function triPick(e) {
    const R = triCv.getBoundingClientRect(), t = TRI;
    t.ndc.set((e.clientX - R.left) / R.width * 2 - 1, -((e.clientY - R.top) / R.height) * 2 + 1);
    t.ray.setFromCamera(t.ndc, t.cam);
  }
  // 노드가 3D 상자(캔버스) 밖으로 나가 잘리지 않게: 실제로 그려지는 테두리를 재서 안으로 밀어 넣음
  function triClamp(n) {
    const t = TRI; if (!t || !t.s) return;
    const T = t.T, v = t.cv3 || (t.cv3 = new T.Vector3());
    t.cam.updateMatrixWorld();
    for (let it = 0; it < 5; it++) {
      n.g.position.copy(n.p); t.world.updateMatrixWorld(true);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      n.g.traverse((o) => {
        if (!o.isMesh || o === n.hit || !o.visible) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const gb = o.geometry.boundingBox;
        for (let i = 0; i < 8; i++) {
          v.set(i & 1 ? gb.max.x : gb.min.x, i & 2 ? gb.max.y : gb.min.y, i & 4 ? gb.max.z : gb.min.z).applyMatrix4(o.matrixWorld).project(t.cam);
          x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
      });
      if (x0 > x1 || !isFinite(x0)) return;
      const m = 0.03, fit = (lo, hi) => (hi - lo > 2 - 2 * m ? -(lo + hi) / 2 : lo < -1 + m ? -1 + m - lo : hi > 1 - m ? 1 - m - hi : 0);
      const dx = fit(x0, x1), dy = fit(y0, y1);
      if (!dx && !dy) break;
      n.p.x += (dx * t.vw) / 2 / t.s * 1.05; n.p.y += (dy * t.vh) / 2 / t.s * 1.05; n.g.position.copy(n.p);
    }
  }
  function triHitAt(p) {
    if (!TRI) return -1;
    const t = TRI; triPick(p);
    const hits = t.ray.intersectObjects(t.nodes.filter((n) => n.g.visible).map((n) => n.hit), false);
    return hits.length ? t.nodes.findIndex((n) => n.hit === hits[0].object) : -1;
  }
  function triDown(e) {
    if (!TRI) return;
    if (e.pointerType !== 'mouse') TRI.hover = triHitAt(e);
    if (TRI.hover < 0) return;
    const n = TRI.nodes[TRI.hover], t = TRI;
    TRI.drag = TRI.hover; triCv.setPointerCapture(e.pointerId); triCv.style.cursor = 'grabbing';
    const wp = n.g.getWorldPosition(new t.T.Vector3());
    t.plane.setFromNormalAndCoplanarPoint(new t.T.Vector3(0, 0, 1).applyQuaternion(t.world.quaternion), wp);
    triPick(e); const hit = t.ray.ray.intersectPlane(t.plane, new t.T.Vector3());
    if (hit) t.dragOff.copy(t.world.worldToLocal(hit)).sub(n.p); else t.dragOff.set(0, 0, 0);
    e.preventDefault();
  }
  on(window, 'pointermove', (e) => {
    if (!TRI) return;
    const touch = e.pointerType !== 'mouse';
    if (touch && TRI.drag < 0) return;
    if (!touch) triMouse = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1];
    const t = TRI; triPick(e);
    if (t.drag >= 0) {
      const hit = t.ray.ray.intersectPlane(t.plane, new t.T.Vector3());
      if (hit) { const n = t.nodes[t.drag]; n.p.copy(t.world.worldToLocal(hit)).sub(t.dragOff); triClamp(n); n.v.set(0, 0, 0); }
      return;
    }
    const hits = t.ray.intersectObjects(t.nodes.filter((n) => n.g.visible).map((n) => n.hit), false);
    t.hover = hits.length ? t.nodes.findIndex((n) => n.hit === hits[0].object) : -1;
    triCv.style.cursor = t.hover >= 0 ? 'grab' : '';
  }, { passive: true });
  const triUp = (e) => { if (TRI && TRI.drag >= 0) { TRI.drag = -1; if (e.pointerType !== 'mouse') TRI.hover = -1; triCv.style.cursor = TRI.hover >= 0 ? 'grab' : ''; } };
  on(window, 'pointerup', triUp); on(window, 'pointercancel', triUp);

  function triadFrame() {
    if (!THREE || triFailed) return;
    if (!TRI) { try { triSetup(); } catch (e) { triFailed = true; console.warn('3D', e); return; } }
    const t = TRI, T = t.T, now = performance.now();
    const still = REDUCED;
    // 등장의 0초: 3D와 사진이 모두 준비된 때(사진은 최대 1초만 기다림). 들어올 때마다 같은 순서로 나타남
    if (!t.readyAt) t.readyAt = now;
    if (!t.startAt && (t.photoAt || now - t.readyAt > 1000)) t.startAt = now;
    const ea = still ? 99 : t.startAt ? (now - t.startAt) / 1000 : 0;
    // 코드 치기 시계: 첫 방문은 빈 화면부터, 이미 본 사람은 몇 줄 쳐진 상태부터
    const el = still ? 99 : ea + (triFirst ? 0 : 2.6 + TRI_TYPE.fastEnd), tm = still ? 0 : now / 1000;
    const dt = Math.min(1 / 30, Math.max(0, (now - (triPrevT || now)) / 1000)); triPrevT = now;
    const cw = triCv.clientWidth, ch = triCv.clientHeight;
    if (!cw || !ch) return;
    if (cw !== t.w || ch !== t.h) { t.w = cw; t.h = ch; t.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); t.r.setSize(cw, ch, false); t.cam.aspect = cw / ch; t.cam.updateProjectionMatrix(); }
    const narrow = cw < 760, vh = 2 * Math.tan(T.MathUtils.degToRad(t.cam.fov / 2)) * t.cam.position.z, vw = vh * t.cam.aspect;
    const s = narrow ? (vw * 0.84) / 8.2 : Math.min(1.05, (vw * 0.7) / 10);
    // 모바일: 캔버스는 첫 화면 전체지만, 쉬는 자리는 머리줄(52px) 아래 250px 칸의 한가운데(사진은 그 아래로 내려옴)
    const cx = narrow ? 0.51 : 0.56, cy = narrow ? Math.min(0.5, (52 + 125) / ch) : 0.38;
    t.world.scale.setScalar(s); t.vw = vw; t.vh = vh; t.s = s;
    t.world.position.set((cx - 0.5) * vw, -(cy - 0.5) * vh, 0);
    triM[0] += (triMouse[0] - triM[0]) * 0.06; triM[1] += (triMouse[1] - triM[1]) * 0.06;
    t.world.rotation.set(0.12 + triM[1] * 0.08 + (still ? 0 : Math.sin(tm * 0.13) * 0.02), triM[0] * 0.2 + (still ? 0 : Math.sin(tm * 0.09) * 0.05), 0);

    // 물리: 쉬는 자리 + 떠다님으로 당기는 용수철, 이어진 노드끼리 거리 용수철
    const N = t.nodes;
    for (let i = 0; i < N.length; i++) {
      const n = N[i];
      const tx = n.rest.x + (still ? 0 : Math.sin(tm * 0.5 + n.ph) * n.amp[0]);
      const ty = n.rest.y + (still ? 0 : Math.sin(tm * 0.37 + n.ph * 1.3) * n.amp[1]);
      const tz = n.rest.z + (still ? 0 : Math.sin(tm * 0.29 + n.ph * 0.7) * n.amp[2]);
      n.f = new T.Vector3((tx - n.p.x) * 9, (ty - n.p.y) * 9, (tz - n.p.z) * 9);
    }
    for (const L of t.links) {
      const A = N[L.a], B = N[L.b], d = B.p.clone().sub(A.p), len = d.length() || 1, L0 = B.rest.clone().sub(A.rest).length();
      const f = d.multiplyScalar(((len - L0) * 5) / len); A.f.add(f); B.f.sub(f);
    }
    for (let i = 0; i < N.length; i++) {
      const n = N[i];
      if (i === t.drag) { triClamp(n); continue; }
      if (still) { n.p.copy(n.rest); continue; }
      n.v.addScaledVector(n.f, dt).multiplyScalar(Math.exp(-3.6 * dt)); n.p.addScaledVector(n.v, dt); triClamp(n);
    }
    // 등장: 셋이 거의 동시에 떠오르고, 선 세 개가 차례로 이어져 삼각형이 닫힘. 사진이 늦으면 사진 쪽 선은 도착한 뒤에 이어짐
    const eaP = !t.photoAt ? 0 : still ? 99 : Math.min(ea, (now - t.photoAt) / 1000);
    const appear = [triEase(ea / 0.5), triEase((ea - 0.06) / 0.5), triEase((eaP - 0.12) / 0.5)];
    for (let i = 0; i < N.length; i++) {
      const n = N[i], target = (t.hover === i && t.drag < 0) || t.drag === i ? 1.05 : 1;
      n.k += (target - n.k) * 0.15;
      n.g.position.copy(n.p); n.g.scale.setScalar(Math.max(0.0001, appear[i] * n.k)); n.g.visible = appear[i] > 0.001;
    }
    const lidT = Math.max(0, Math.min(1, (ea - 0.05) / 0.7));
    N[0].g.rotation.set(still ? 0 : Math.sin(tm * 0.31) * 0.03, 0.3 + (still ? 0 : Math.sin(tm * 0.21) * 0.06), 0);
    N[0].g.children[0].rotation.x = -0.1 + Math.pow(1 - lidT, 3) * 1.47; // 덮개가 닫힌 채 나타나서 열림
    N[1].g.rotation.set(0.04 + (still ? 0 : Math.sin(tm * 0.3) * 0.05), -0.3 + (still ? 0 : Math.sin(tm * 0.16) * 0.45), 0.04);
    // 사진: 얼굴이 늘 앞을 보도록 조금만 돌고, 모서리만 살짝 휨
    N[2].g.rotation.set(0.02 + (still ? 0 : Math.sin(tm * 0.27) * 0.05), 0.1 + (still ? 0 : Math.sin(tm * 0.19) * 0.2), -0.05 + (still ? 0 : Math.sin(tm * 0.23) * 0.02));
    {
      const pp = t.photoGeo.attributes.position, pb = t.photoBase, ts = still ? 0 : tm;
      for (let i = 0; i < pp.count; i++) {
        const u = pb[i * 3] / PHOTO + 0.5, v = pb[i * 3 + 1] / PHOTO + 0.5;
        pp.array[i * 3 + 2] = 0.16 * (u - 0.5) * (u - 0.5) + 0.04 * Math.sin(v * 2.4 + ts * 0.7) * u;
      }
      pp.needsUpdate = true; t.photoGeo.computeVertexNormals();
    }
    // 원고지: 천천히 휘는 종이
    const sp = t.sheetGeo.attributes.position, sb = t.sheetBase;
    for (let i = 0; i < sp.count; i++) {
      const u = sb[i * 3] / 1.5 + 0.5, v = sb[i * 3 + 1] / 2.0 + 0.5, ts = still ? 0 : tm;
      sp.array[i * 3 + 2] = 0.13 * Math.sin(u * 3.4 + ts * 0.9 + v * 1.3) * (0.3 + u) + 0.08 * Math.sin(v * 2.6 - ts * 0.6) * u;
    }
    sp.needsUpdate = true; t.sheetGeo.computeVertexNormals();
    // 코드 화면: 바뀔 때만 다시 그림
    const typed = still ? TRI_TYPE.total : triTyped(el - 1.1), caretOn = still || Math.floor(now / 530) % 2 === 0;
    const key = `${Math.floor(typed)}|${caretOn}`;
    if (key !== t.codeKey) { t.codeKey = key; triDrawCode(t.codeX, typed, caretOn); t.codeTex.needsUpdate = true; }

    // 선 갱신: 양 끝은 노드의 실제 자리, 가운데 조절점은 용수철로 늦게 따라옴
    t.world.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(t.world.matrixWorld).invert(), local = (n, o) => n.g.localToWorld(o.clone()).applyMatrix4(inv);
    const hl = t.drag >= 0 ? t.drag : t.hover;
    for (const L of t.links) {
      const linkP = Math.min(1, Math.max(0, ((L.a === 2 || L.b === 2 ? eaP : ea) - L.at) / 0.7)), linkE = 1 - Math.pow(1 - linkP, 3);
      const A = N[L.a], B = N[L.b], pa = local(A, A.out[L.oa]), pb2 = local(B, B.out[L.ob]);
      const mid = pa.clone().add(pb2).multiplyScalar(0.5);
      if (!L.c) L.c = mid.clone();
      if (still) L.c.copy(mid); else { L.cv.addScaledVector(mid.clone().sub(L.c), 26 * dt).multiplyScalar(Math.exp(-5 * dt)); L.c.addScaledVector(L.cv, dt * 6); }
      const arr = L.geo.attributes.position.array;
      for (let k = 0; k <= SEG_TRI; k++) {
        const u = k / SEG_TRI, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
        arr[k * 3] = a * pa.x + b * L.c.x + c * pb2.x; arr[k * 3 + 1] = a * pa.y + b * L.c.y + c * pb2.y; arr[k * 3 + 2] = a * pa.z + b * L.c.z + c * pb2.z;
      }
      L.geo.attributes.position.needsUpdate = true;
      L.geo.setDrawRange(0, Math.max(0, Math.round(linkE * (SEG_TRI + 1))));
      const target = hl < 0 ? 0.5 : hl === L.a || hl === L.b ? 0.95 : 0.16;
      L.op += (target - L.op) * 0.15;
      L.mat.opacity = L.op * Math.min(1, linkE * 1.4);
      L.da.position.copy(pa); L.db.position.copy(pb2);
      L.da.material.opacity = Math.min(1, linkE * 2) * (0.5 + L.op * 0.5); L.db.material.opacity = Math.max(0, (linkE - 0.85) / 0.15) * (0.5 + L.op * 0.5);
      L.dm.position.set(0.25 * pa.x + 0.5 * L.c.x + 0.25 * pb2.x, 0.25 * pa.y + 0.5 * L.c.y + 0.25 * pb2.y, 0.25 * pa.z + 0.5 * L.c.z + 0.25 * pb2.z + 0.005);
      L.dm.material.opacity = Math.max(0, Math.min(1, (linkE - 0.5) / 0.2)) * (0.6 + L.op * 0.4);
      L.pts = [pa, L.c, pb2];
    }
    // 빛 점: 5초마다 한 번, 세 변을 번갈아 흘러감
    if (!still && ea > 2.8) {
      const per = 5.2, te = ea - 2.8, k = Math.floor(te / per), u = (te % per) / 1.3;
      if (u < 1) {
        const L = t.links[eaP > 2.3 ? k % t.links.length : 0], [p0, p1, p2] = L.pts, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
        t.pulse.position.set(a * p0.x + b * p1.x + c * p2.x, a * p0.y + b * p1.y + c * p2.y, a * p0.z + b * p1.z + c * p2.z + 0.01);
        t.glow.position.copy(t.pulse.position);
        const o = Math.sin(u * Math.PI); t.pulse.material.opacity = o; t.glow.material.opacity = o * 0.12;
      } else { t.pulse.material.opacity = 0; t.glow.material.opacity = 0; }
    } else { t.pulse.material.opacity = 0; t.glow.material.opacity = 0; }
    t.r.render(t.scene, t.cam);
  }

  // 렌더링 루프: 첫 화면이 보일 때만 60fps
  let visible = true, rafId = 0;
  function loop() {
    if (!alive) return;
    rafId = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    triadFrame();
  }
  cleanups.push(() => cancelAnimationFrame(rafId));
  { const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(triCv); observers.push(io); }
  // three.js는 첫 화면이 그려진 뒤 따로 받아 첫 로딩을 가볍게 함
  Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]).then(([three, env]) => {
    if (!alive) return;
    THREE = { ...three, RoomEnvironment: env.RoomEnvironment };
    if (REDUCED) { triadFrame(); on(window, 'resize', () => later(triadFrame, 150)); }
    else rafId = requestAnimationFrame(loop);
  }).catch((e) => console.warn('three', e));

  // ───────── 첫 방문 연출: 한 번만 ─────────
  const copy = $('heroCopy'), skipBtn = $('skip');
  let introRaf = 0;
  function finishIntro() {
    cancelAnimationFrame(introRaf); copy.classList.remove('pre'); skipBtn.classList.remove('show');
    try { localStorage.setItem('nd-intro', '1'); } catch (e) {}
  }
  function playIntro() {
    triFirst = true;
    copy.classList.add('pre'); skipBtn.classList.add('show');
    const t0 = performance.now();
    const step = (now) => {
      if (!alive) return;
      const t = now - t0;
      if (t > 1050) copy.classList.remove('pre');
      if (t < 1500) introRaf = requestAnimationFrame(step); else finishIntro();
    };
    introRaf = requestAnimationFrame(step);
  }
  cleanups.push(() => cancelAnimationFrame(introRaf));
  on(skipBtn, 'click', finishIntro);
  on(document.querySelector('.hero'), 'pointerdown', (e) => { if (skipBtn.classList.contains('show') && !e.target.closest('a')) finishIntro(); });
  on(window, 'keydown', () => { if (skipBtn.classList.contains('show')) finishIntro(); });
  let seen = false; try { seen = localStorage.getItem('nd-intro') === '1'; } catch (e) {}
  if (REDUCED || seen) copy.classList.remove('pre'); else playIntro();

  // ───────── 소개 문장 타이핑: 처음 화면에 들어올 때 한 글자씩. 갈래마다 첫 방문 한 번만 ─────────
  {
    const els = [...document.querySelectorAll('.statement[data-type]')];
    const key = (el) => `nd-type-${el.dataset.type}`;
    const wasSeen = (el) => { try { return localStorage.getItem(key(el)) === '1'; } catch (e) { return false; } };
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); play(en.target); } }), { threshold: 0.6 });
    observers.push(io);
    function prep(el) {
      const full = el.dataset.full || el.textContent; el.dataset.full = full;
      const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = full;
      const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      for (const c of full) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; vis.appendChild(s); }
      el.replaceChildren(sr, vis);
      io.observe(el);
    }
    function play(el) {
      const chs = [...el.querySelectorAll('.ch')], caret = document.createElement('span');
      caret.className = 'ty-caret'; caret.setAttribute('aria-hidden', 'true');
      chs[0].before(caret);
      let k = 0;
      const step = () => {
        const c = chs[k++]; c.classList.add('on'); c.after(caret);
        if (k < chs.length) later(step, c.textContent === ' ' ? 30 : 55 + Math.random() * 35);
        else {
          try { localStorage.setItem(key(el), '1'); } catch (e) {}
          caret.classList.add('blink');
          later(() => { el.textContent = el.dataset.full; }, 1600);
        }
      };
      later(step, 250);
    }
    els.forEach((el) => { if (REDUCED || wasSeen(el)) return; prep(el); });
    cleanups.push(() => els.forEach((el) => { if (el.dataset.full) el.textContent = el.dataset.full; }));
  }

  // ───────── 갈래 아이콘: 16×16 점묘 ─────────
  const TAB_ICONS = {
    laptop: ['................', '..XXXXXXXXXXXX..', '..X..........X..', '..X.XXXX.....X..', '..X..........X..', '..X.XXXXXX...X..', '..X..........X..', '..X.XXX......X..', '..X..........X..', '..XXXXXXXXXXXX..', '................', '.XXXXXXXXXXXXXX.', 'XXXXXX....XXXXXX', 'XXXXXXXXXXXXXXXX', '................', '................'],
    book: ['................', '...XXXXXXXXXX...', '...X.XXXXXXXXX..', '...X.XXXXXXXXX..', '...X.XX.....XX..', '...X.XXXXXXXXX..', '...X.XX...XXXX..', '...X.XXXXXXXXX..', '...X.XXXXXXXXX..', '...X.XXXXXXXXX..', '...X.XXXXXXXXX..', '...X.XXXXXXXXX..', '...X..........X.', '...XXXXXXXXXXXX.', '................', '................'],
  };
  function drawIcons() {
    document.querySelectorAll('.tab').forEach((b) => {
      const cv = b.querySelector('.ico'), rows = TAB_ICONS[cv.dataset.ico], x = cv.getContext('2d');
      const lit = b.getAttribute('aria-selected') === 'true' || b.matches(':hover');
      const ink = b.dataset.go === 'lit' ? INK_LIT : INK_ENG;
      cv.width = cv.height = 16; x.clearRect(0, 0, 16, 16); x.fillStyle = `rgb(${ink})`;
      rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X' && (lit || (i + j) % 2 === 0)) x.fillRect(i, j, 1, 1); }));
    });
  }
  document.querySelectorAll('.tab').forEach((b) => { on(b, 'mouseenter', () => requestAnimationFrame(drawIcons)); on(b, 'mouseleave', () => requestAnimationFrame(drawIcons)); });
  drawIcons();

  // ───────── 갈래 전환: 지금 내용은 옅어지고, 새 내용은 살짝 떠오르며 ─────────
  let current = 'eng', switching = false;
  function tabInk(which) {
    const b = $(`tab-${which}`), ink = $('tabInk');
    if (!b || !ink) return;
    ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translateX(${b.offsetLeft}px)`;
  }
  on(window, 'resize', () => tabInk(current));
  requestAnimationFrame(() => alive && tabInk(current)); document.fonts && document.fonts.ready.then(() => alive && tabInk(current));
  function show(which) {
    if (which === 'eng') requestAnimationFrame(() => alive && crResize());
    $('panel-eng').hidden = which !== 'eng';
    $('panel-lit').hidden = which !== 'lit';
    $('tab-eng').setAttribute('aria-selected', String(which === 'eng'));
    $('tab-lit').setAttribute('aria-selected', String(which === 'lit'));
    drawIcons(); tabInk(which);
    document.querySelectorAll('.bar-tab').forEach((a) => { if (a.dataset.go === which) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    root.dataset.branch = which;
    barPaint();
    current = which;
  }
  // 본문 기준선: 큰 탭 줄의 아래 선이 헤더 아래 선과 겹치는 위치
  function workTop() {
    const tabs = document.querySelector('#work .tabs'), bar = $('topbar');
    return Math.round(tabs.getBoundingClientRect().bottom + scrollY - bar.offsetHeight);
  }
  function go(which, scroll) {
    const doScroll = () => { if (scroll) scrollTo({ top: workTop(), behavior: REDUCED ? 'auto' : 'smooth' }); };
    if (which === current) { doScroll(); return; }
    if (REDUCED || switching) { show(which); doScroll(); return; }
    const old = $(`panel-${current}`), r = old.getBoundingClientRect();
    const tabsH = $('topbar').offsetHeight;
    if (Math.min(r.bottom, innerHeight) - Math.max(r.top, tabsH) < 40) { show(which); doScroll(); return; }
    switching = true; tabInk(which);
    old.classList.add('pv-out');
    later(() => {
      old.classList.remove('pv-out');
      show(which);
      if (scroll) scrollTo({ top: workTop(), behavior: 'instant' });
      const nw = $(`panel-${which}`);
      nw.classList.add('pv-in'); void nw.offsetHeight; nw.classList.add('pv-go');
      later(() => { nw.classList.remove('pv-in', 'pv-go'); switching = false; }, 270);
    }, 150);
  }
  document.querySelectorAll('[data-go]').forEach((el) => on(el, 'click', (e) => {
    e.preventDefault();
    go(el.dataset.go, !el.classList.contains('tab'));
  }));

  // ───────── 기술 배지: 로고를 16px 1비트로 깎아 마스크로 ─────────
  function pixelIcon(key) {
    const { vb, d } = ICONS[key], [, , vw, vh] = vb.split(' ').map(Number), N = 16;
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'), k = N / Math.max(vw, vh);
    x.translate((N - vw * k) / 2, (N - vh * k) / 2); x.scale(k, k); x.fill(new Path2D(d));
    const img = x.getImageData(0, 0, N, N), a = img.data;
    for (let i = 3; i < a.length; i += 4) { a[i] = a[i] > 110 ? 255 : 0; a[i - 3] = a[i - 2] = a[i - 1] = 0; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, N, N); x.putImageData(img, 0, 0);
    return c.toDataURL();
  }
  document.querySelectorAll('.badge[data-ic]').forEach((b) => { if (ICONS[b.dataset.ic]) b.style.setProperty('--ic', `url(${pixelIcon(b.dataset.ic)})`); });

  // ───────── GitHub 잔디: 최근 1년 기여 기록 ─────────
  {
    const GAP = 3, MIX = [0.07, 0.3, 0.52, 0.76, 1];
    let CELL = 12;
    const grid = $('ghGrid'), legend = $('ghLegend'), tip = $('ghTip'), total = $('ghTotal'), months = $('ghMonths'), scroller = $('ghScroll');
    const col = MIX.map((t) => `rgb(${PAPER.map((p, k) => Math.round(p + (INK[k] - p) * t)).join(',')})`);
    function setup(c, w, h) {
      const d = Math.max(1, Math.round(devicePixelRatio || 1));
      c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px';
      const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return x;
    }
    function drawLegend() { const x = setup(legend, 5 * 13 - 3, 10); col.forEach((c, l) => { x.fillStyle = c; x.fillRect(l * 13, 0, 10, 10); }); }
    let days = [], offset = 0;
    const cols = () => Math.ceil((days.length + offset) / 7) || 53;
    const fit = () => { CELL = Math.max(10, Math.min(14, Math.floor((scroller.clientWidth + GAP) / cols()) - GAP)); };
    function labels() {
      let last = -1, html = '';
      days.forEach((d, k) => {
        const m = +d.date.slice(5, 7), c = Math.floor((k + offset) / 7);
        if (m !== last && d.date.slice(8) <= '07' && c > 0) html += `<span style="left:${c * (CELL + GAP)}px">${m}월</span>`;
        if (m !== last) last = m;
      });
      months.innerHTML = html;
    }
    function draw() {
      drawLegend();
      if (!days.length || !scroller.clientWidth) return;
      fit(); labels();
      const x = setup(grid, cols() * (CELL + GAP) - GAP, 7 * (CELL + GAP) - GAP);
      days.forEach((d, k) => { const p = k + offset; x.fillStyle = col[d.level]; x.fillRect(Math.floor(p / 7) * (CELL + GAP), (p % 7) * (CELL + GAP), CELL, CELL); });
    }
    drawLegend();
    on(window, 'resize', () => { if (days.length) draw(); });
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`, { signal: ac.signal })
      .then((r) => { if (!r.ok) throw new Error('gh'); return r.json(); })
      .then((data) => {
        days = data.contributions; offset = new Date(days[0].date + 'T00:00').getDay();
        total.innerHTML = `최근 1년 <b>${Object.values(data.total)[0].toLocaleString()}</b>회 기여`;
        draw();
        scroller.scrollLeft = scroller.scrollWidth;
      })
      .catch((e) => { if (alive) total.textContent = 'GitHub 기록을 불러오지 못했습니다.'; });
    on(grid, 'mousemove', (e) => {
      const r = grid.getBoundingClientRect(), c = Math.floor((e.clientX - r.left) / (CELL + GAP)), row = Math.floor((e.clientY - r.top) / (CELL + GAP));
      const d = row < 7 ? days[c * 7 + row - offset] : null;
      tip.textContent = d ? `${d.date.replace(/-/g, '.')} · ${d.count ? d.count + '회 기여' : '기여 없음'}` : '';
    });
    on(grid, 'mouseleave', () => { tip.textContent = '칸에 마우스를 올리면 날짜와 기여 수가 보입니다.'; });
    // 갈래를 오가며 다시 보일 때 폭을 다시 맞춤
    cleanups.push(() => {});
    window.__ghRedraw = draw;
  }

  // ───────── 프로젝트 카드: 커버플로우 ─────────
  const stage = $('projects'), cards = [...stage.children], N = cards.length;
  const crNow = $('crNow'), crPrev = $('crPrev'), crNext = $('crNext'), crIndex = $('crIndex');
  let crCur = 0, crPos = 0, crStep = 250, crTilt = null;
  function crRender() {
    cards.forEach((c, i) => {
      const d = i - crPos, ad = Math.abs(d), sg = Math.sign(d), near = Math.min(ad, 1);
      const x = sg * (near * crStep + Math.max(0, ad - 1) * crStep * 0.42);
      const z = -Math.min(ad, 3) * 170, ry = -sg * near * 42, sc = 1 - near * 0.06;
      let tilt = '';
      if (crTilt && ad < 0.5) tilt = ` rotateX(${crTilt.x.toFixed(2)}deg) rotateY(${crTilt.y.toFixed(2)}deg)`;
      const tf = `translateX(${x.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})${tilt}`;
      if (c._tf !== tf) { c.style.transform = tf; c._tf = tf; }
      // 모바일: 옆 카드는 거의 투명하게(넘길 때 자연스럽게 드러남)
      c.style.opacity = innerWidth < 700 ? Math.max(0, 1 - ad * 0.88).toFixed(3) : (ad > 2.7 ? 0 : 1); c.style.visibility = ad > 3 ? 'hidden' : 'visible';
      c.style.zIndex = String(100 - Math.round(ad * 10));
      c.style.setProperty('--dim', (Math.min(ad, 2) * 0.26).toFixed(3));
      const front = i === crCur;
      c.classList.toggle('is-side', !front);
      c.setAttribute('aria-hidden', String(!front));
      c.querySelectorAll('a').forEach((a) => { a.tabIndex = front ? 0 : -1; });
    });
  }
  function crGo(i) {
    crCur = Math.max(0, Math.min(N - 1, i)); crPos = crCur; crTilt = null;
    crNow.textContent = String(crCur + 1).padStart(2, '0');
    crPrev.disabled = crCur === 0; crNext.disabled = crCur === N - 1;
    crIndex.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', String(k === crCur)));
    crRender();
  }
  function crResize() {
    if (!stage.offsetParent) return;
    const w = cards[0].offsetWidth;
    crStep = w * (innerWidth < 760 ? 0.7 : 0.64);
    stage.style.setProperty('--stage-h', `${Math.max(...cards.map((c) => c.offsetHeight)) + 8}px`);
    crRender();
    if (window.__ghRedraw) window.__ghRedraw();
  }
  on(crPrev, 'click', () => crGo(crCur - 1));
  on(crNext, 'click', () => crGo(crCur + 1));
  on(crIndex, 'click', (e) => { const b = e.target.closest('button[data-i]'); if (b) crGo(+b.dataset.i); });
  on(stage, 'keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); crGo(crCur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); crGo(crCur - 1); }
  });
  let crDrag = null, crSuppress = false, crTiltRaf = 0, crDragRaf = 0;
  on(stage, 'pointerdown', (e) => { if (e.button !== 0) return; crDrag = { x: e.clientX, start: crPos, moved: false, id: e.pointerId }; });
  on(window, 'pointermove', (e) => {
    if (!crDrag) {
      // 마우스를 올리면 정면 카드가 커서 쪽으로 아주 살짝 기움
      if (REDUCED || e.pointerType !== 'mouse') return;
      const c = cards[crCur], r = c.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      const next = inside ? { x: -((e.clientY - r.top) / r.height - 0.5) * 5, y: ((e.clientX - r.left) / r.width - 0.5) * 6 } : null;
      if (next || crTilt) { crTilt = next; if (!crTiltRaf) crTiltRaf = requestAnimationFrame(() => { crTiltRaf = 0; if (alive) crRender(); }); }
      return;
    }
    const dx = e.clientX - crDrag.x;
    if (!crDrag.moved && Math.abs(dx) > 6) { crDrag.moved = true; crTilt = null; stage.classList.add('dragging'); try { stage.setPointerCapture(crDrag.id); } catch (err) {} }
    if (crDrag.moved) { crPos = Math.max(-0.35, Math.min(N - 0.65, crDrag.start - dx / crStep)); if (!crDragRaf) crDragRaf = requestAnimationFrame(() => { crDragRaf = 0; if (alive) crRender(); }); }
  });
  function crEnd(e) {
    if (!crDrag) return;
    const d = crDrag; crDrag = null; stage.classList.remove('dragging');
    if (!d.moved) return;
    const dx = e.clientX - d.x;
    let t = Math.round(crPos);
    if (t === d.start && Math.abs(dx) > 40) t = d.start + (dx < 0 ? 1 : -1);
    crSuppress = true; later(() => { crSuppress = false; }, 0);
    crGo(t);
  }
  on(window, 'pointerup', crEnd);
  on(window, 'pointercancel', crEnd);
  on(stage, 'click', (e) => {
    if (crSuppress) { e.preventDefault(); e.stopPropagation(); return; }
    const c = e.target.closest('.card'); if (!c) return;
    const i = cards.indexOf(c);
    if (i !== crCur) { e.preventDefault(); crGo(i); }
  }, { capture: true });
  on(stage, 'dragstart', (e) => e.preventDefault());
  on(window, 'resize', crResize);
  crGo(0); crResize();
  document.fonts && document.fonts.ready.then(() => alive && crResize());
  // 카드 그림이 늦게 들어오면 높이가 바뀜 → 다시 맞춤
  stage.querySelectorAll('img').forEach((img) => { if (!img.complete) on(img, 'load', crResize); });

  // ───────── 운영 중: 실제 방문 기록 · 응답 시간 · 마지막 배포 ─────────
  const stat = { now: null, today: null, total: null, latency: null, hourly: null };
  const spark = $('spark'), sctx = spark.getContext('2d');
  function drawSpark() {
    const P = 2, w = Math.ceil(spark.clientWidth / P), h = Math.ceil(88 / P);
    if (!w) return;
    spark.width = w; spark.height = h;
    const hourly = stat.hourly || [], max = Math.max(1, ...hourly);
    const vals = hourly.length ? hourly.map((c) => 0.08 + 0.85 * (c / max)) : [0.08];
    const im = sctx.createImageData(w, h), d = im.data;
    for (let x = 0; x < w; x++) {
      const v = vals[Math.min(vals.length - 1, Math.floor(x / w * vals.length))];
      const top = Math.round(h - v * (h - 2));
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4;
        let ink = false;
        if (y === top || y === top + 1) ink = true;
        else if (y > top) ink = BAYER[(y & 7) * 8 + (x & 7)] < 0.22 + 0.3 * ((y - top) / (h - top));
        const c = ink ? INK_ENG : PAPER; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    sctx.putImageData(im, 0, 0);
  }
  drawSpark(); on(window, 'resize', drawSpark);
  const BUILD = process.env.NEXT_PUBLIC_BUILD_TIME, COMMIT = process.env.NEXT_PUBLIC_COMMIT;
  const kst = (iso) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Seoul' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    return `${p.month}.${p.day} ${p.hour}:${p.minute}`;
  };
  if (BUILD) $('sDeploy').textContent = kst(BUILD);
  if (COMMIT) $('sCommit').textContent = COMMIT;
  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-US') : '-');
  function paintStats() {
    $('sNow').textContent = fmt(stat.now);
    $('sToday').textContent = fmt(stat.today);
    $('sTotal').textContent = fmt(stat.total);
    $('sLat').textContent = fmt(stat.latency);
    drawSpark();
  }
  const takeStats = (s) => {
    if (!s || s.error || typeof s.today !== 'number') return; // 기록을 못 읽으면 '-' 그대로
    stat.today = s.today;
    if (typeof s.total === 'number') stat.total = s.total;
    if (typeof s.now === 'number') stat.now = Math.max(1, s.now); // 지금 보고 있는 나도 포함
    if (Array.isArray(s.hourly)) stat.hourly = s.hourly;
  };
  // 방문 기록(하루 한 번 집계) → 그다음 숫자를 받아 오며 응답 시간을 잼
  function visitorId() {
    const K = 'portfolio_visitor_id';
    let id = null;
    try { id = localStorage.getItem(K); } catch (e) {}
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); });
      try { localStorage.setItem(K, id); } catch (e) {}
    }
    document.cookie = `visitor_id=${id}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    return id;
  }
  async function poll() {
    const t0 = performance.now();
    try {
      const r = await fetch('/api/visitors', { cache: 'no-store', signal: ac.signal });
      const s = await r.json();
      if (s && !s.error) stat.latency = Math.round(performance.now() - t0);
      takeStats(s); paintStats();
    } catch (e) {}
  }
  // 주인 표시: ?me=1로 한 번 들어오면 이 브라우저는 방문 기록을 보내지 않고 숫자만 받음(?me=0이면 해제)
  const OWNER_K = 'nd-owner';
  function ownerFlag() {
    const q = new URLSearchParams(location.search), me = q.get('me');
    if (me === '1' || me === '0') {
      try { me === '1' ? localStorage.setItem(OWNER_K, '1') : localStorage.removeItem(OWNER_K); } catch (e) {}
      q.delete('me');
      const rest = q.toString();
      history.replaceState(history.state, '', location.pathname + (rest ? `?${rest}` : '') + location.hash);
    }
    try { return localStorage.getItem(OWNER_K) === '1'; } catch (e) { return false; }
  }
  (async () => {
    if (!ownerFlag()) try {
      const q = new URLSearchParams(location.search);
      const r = await fetch('/api/visitors', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac.signal,
        body: JSON.stringify({ visitorId: visitorId(), landingPath: location.pathname, referrer: document.referrer, utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign'), automation: navigator.webdriver === true }),
      });
      takeStats(await r.json());
    } catch (e) {}
    if (alive) poll();
  })();
  every(() => { if (!document.hidden) poll(); }, 30000);

  // ───────── 터미널 ─────────
  const out = $('termOut'), input = $('termIn');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const link = (cmd, label) => `<button type="button" data-cmd="${cmd}"${/\/$/.test(label ?? '') ? ' class="dir"' : ''}>${label ?? cmd}</button>`;
  // 표 줄 맞춤: 한글은 고정폭 글꼴의 두 칸과 폭이 달라서 공백 대신 너비 고정 칸으로
  const col = (s, w) => `<span class="col" style="min-width:${w}">${s}</span>`;
  const OPEN = LINKS;
  const PROMPT = '<span class="pu">guest@changmin.dev</span>:<span class="pp">~</span>$ ';
  const hl = (cmd) => cmd.split(' ').map((w, i) => `<span class="${i === 0 ? 'pc' : /^-/.test(w) ? 'pf' : 'pa'}">${esc(w)}</span>`).join(' ');
  const details = new Set(detailSlugs);
  const hasLog = commits.length > 0;
  const since = () => {
    if (!BUILD) return '';
    const ms = Date.now() - new Date(BUILD).getTime(), d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000);
    return d >= 1 ? `${d} day${d > 1 ? 's' : ''}` : `${Math.max(0, h)} hour${h === 1 ? '' : 's'}`;
  };
  const CMDS = {
    help: () => `사용할 수 있는 명령어
  ${link('whoami')}         소개
  ${link('ls')}             목록
  ${link('ls projects')}    프로젝트
  ${link('cat awards')}     수상
  ${link('ls books')}       책
  ${link('cat contact')}    연락처
  ${link('open github')}    링크 열기 <span class="c">(github · brunch · instagram · mail)</span>
${hasLog ? `  ${link('git log')}        이 사이트의 최근 커밋\n` : ''}  ${link('uptime')}         이 사이트 상태
  ${link('clear')}          화면 지우기
<span class="c">파일 이름을 눌러도 열립니다. ↑ ↓ 로 이전 명령어를 불러옵니다.</span>`,
    whoami: () => ['유창민', 'DevOps와 AI를 공부하고, 시와 산문을 씁니다.', ...ENG.facts.map((f) => esc(f.text + (f.keep || '')))].join('\n'),
    ls: () => `${link('ls projects', 'projects/')}  ${link('cat awards', 'awards.txt')}  ${link('ls books', 'books/')}  ${link('cat contact', 'contact.txt')}`,
    'ls projects': () => PROJECTS.map((p) => `${link(`cat projects/${p.slug}`, `${p.slug}/`)}${' '.repeat(Math.max(1, 18 - p.slug.length))}<span class="c">${p.category}</span>${p.wip ? '  <span class="ok">● running</span>' : ''}`).join('\n'),
    'cat awards': () => AWARDS.map((a) => `<span class="h">${a.date}</span>  ${col(a.prize, '4.2em')}${esc(a.title)}`).join('\n'),
    'ls books': () => BOOKS.map((b) => `${col(esc(b.title), '17em')}<span class="c meta">${esc(b.short)}</span>`).join('\n') + `\n<span class="c">본문은 여기 없습니다. 책과 브런치에서 읽을 수 있습니다.</span>`,
    'cat contact': () => `<span class="k">mail</span>    ${MAIL}
<span class="k">github</span>  github.com/${GITHUB_USER}
<span class="k">brunch</span>  brunch.co.kr/@changchangdaero
<span class="k">insta</span>   instagram.com/chang_y.u`,
    uptime: () => `<span class="ok">up</span> ${since() || '-'} · 현재 접속 ${fmt(stat.now)} · 방문 오늘 ${fmt(stat.today)} / 총 ${fmt(stat.total)} · 응답 ${fmt(stat.latency)}ms`,
  };
  if (hasLog) CMDS['git log'] = () => commits.map((c, i) => `<span class="h">${esc(c.sha)}</span> ${i === 0 ? '<span class="k">(HEAD -&gt; main)</span> ' : ''}${esc(c.message)}`).join('\n');
  for (const p of PROJECTS) CMDS[`cat projects/${p.slug}`] = () => `<span class="hd"># ${esc(p.title)}</span>
${esc(p.summary)}

<span class="k">stack</span>   ${esc(p.stack)}
<span class="k">status</span>  ${p.wip ? '<span class="ok">진행 중</span>' : '완료'}${details.has(p.slug) ? `\n<a class="dir" href="/engineering/projects/${p.slug}">→ 자세히 보기</a>` : ''}`;
  const hist = []; let histI = 0;
  function run(raw) {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    if (cmd === 'clear') { out.innerHTML = ''; return; }
    let res = CMDS[cmd] || CMDS[cmd.replace(/^cat (\S+)\/$/, 'ls $1')] || CMDS[cmd.replace(/^cd /, 'ls ')];
    if (!res && /^cat [\w-]+$/.test(cmd) && CMDS[`cat projects/${cmd.slice(4)}`]) res = CMDS[`cat projects/${cmd.slice(4)}`];
    const om = cmd.match(/^open (\S+)$/);
    if (om) res = () => {
      const u = OPEN[om[1]];
      if (!u) return `<span class="c">open: ${esc(om[1])} 없음. github · brunch · instagram · mail 중에서 고르세요.</span>`;
      if (u.startsWith('mailto:')) location.href = u; else window.open(u, '_blank', 'noopener');
      return `<span class="c">열었습니다 →</span> <a class="dir" href="${u}" target="_blank" rel="noopener">${u.replace(/^(https:\/\/(www\.)?|mailto:)/, '')}</a>`;
    };
    if (cmd === 'open') res = () => `<span class="c">사용법: open github · brunch · instagram · mail</span>`;
    hist.push(cmd); histI = hist.length;
    out.innerHTML += `${PROMPT}${hl(cmd)}\n${res ? res() : `<span class="c">${esc(cmd.split(' ')[0])}: 없는 명령어입니다. ${link('help')}를 입력해 보세요.</span>`}\n\n`;
    out.scrollTop = out.scrollHeight;
  }
  on(out, 'click', (e) => { const b = e.target.closest('[data-cmd]'); if (b) run(b.dataset.cmd); });
  on(input, 'keydown', (e) => {
    if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || !hist.length) return;
    e.preventDefault();
    histI = Math.max(0, Math.min(hist.length, histI + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = hist[histI] || '';
    requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
  });
  on($('termForm'), 'submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  const chips = ['whoami', 'ls', 'ls projects', 'cat awards', 'ls books', 'cat contact', ...(hasLog ? ['git log'] : []), 'uptime', 'help', 'clear'];
  $('chips').innerHTML = chips.map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('');
  let typing = 0;
  cleanups.push(() => clearInterval(typing));
  function typeRun(cmd) {
    clearInterval(typing);
    if (REDUCED) { run(cmd); return; }
    let k = 0; input.value = '';
    typing = setInterval(() => {
      input.value = cmd.slice(0, ++k);
      if (k >= cmd.length) { clearInterval(typing); later(() => { run(cmd); input.value = ''; }, 120); }
    }, 28);
  }
  on($('chips'), 'click', (e) => { const b = e.target.closest('[data-cmd]'); if (b) typeRun(b.dataset.cmd); });
  // 열고 닫기: 머리줄 >_ 버튼 · 키보드 ` (입력 칸 밖에서) · esc
  const consoleEl = $('console'), openTerm = $('barTerm');
  let termOpener = null;
  // >_ 버튼이 열림 상태를 보여 줌(색 반전 · 화면 읽기용 이름)
  function termBtnState(isOpen) {
    openTerm.classList.toggle('on', isOpen);
    openTerm.setAttribute('aria-expanded', String(isOpen));
    openTerm.setAttribute('aria-label', isOpen ? '터미널 닫기' : '터미널 열기');
  }
  function openConsole(from) {
    termOpener = from || document.activeElement;
    consoleEl.hidden = false; termBtnState(true);
    requestAnimationFrame(() => requestAnimationFrame(() => consoleEl.classList.add('open')));
    if (matchMedia('(hover: hover)').matches) later(() => input.focus({ preventScroll: true }), 50);
    else $('termClose').focus({ preventScroll: true });
  }
  function closeConsole() {
    consoleEl.classList.remove('open'); termBtnState(false);
    later(() => { if (!consoleEl.classList.contains('open')) consoleEl.hidden = true; }, REDUCED ? 0 : 330);
    if (termOpener && termOpener.focus) termOpener.focus({ preventScroll: true });
  }
  // 같은 버튼을 한 번 더 누르면 닫힘(` 키와 같은 동작)
  on(openTerm, 'click', () => (consoleEl.classList.contains('open') ? closeConsole() : openConsole(openTerm)));
  on($('termClose'), 'click', closeConsole);
  on(window, 'keydown', (e) => {
    const open = consoleEl.classList.contains('open');
    if (e.key === 'Escape' && open) { e.preventDefault(); closeConsole(); return; }
    if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t !== input && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (t === input && input.value) return;
    e.preventDefault();
    open ? closeConsole() : openConsole();
  });
  out.innerHTML = `<span class="c">Last login: ${new Date().toDateString()} on ttys001</span>\n`;
  run('help');
  hist.length = 0; histI = 0;
  window.__ndTerm = { open: openConsole, run };

  // ───────── 경계: 첫 화면(검정)과 본문(종이)을 효과 없이 바로 끊음. #fade는 위치 표식만 ─────────
  const fadeCv = $('fade');

  // ───────── 머리줄: 점묘 경계를 지나면 종이 바탕이 Bayer 순서로 차오름(0.2초) ─────────
  const bar = $('topbar'), barCv = $('barBg'), bx = barCv.getContext('2d');
  let level = 0, target = 0, barRaf = 0, barLast = 0, barImg = null;
  function barSize() {
    const w = Math.ceil(bar.clientWidth / 3), h = Math.ceil(bar.clientHeight / 3);
    if (barCv.width !== w || barCv.height !== h || !barImg) { barCv.width = w; barCv.height = h; barImg = bx.createImageData(w, h); }
  }
  function barPaint() {
    barSize();
    const [r, g, b] = PAPER;
    const d = barImg.data, w = barCv.width, h = barCv.height, th = level * 64;
    for (let y = 0, i = 0; y < h; y++) for (let xx = 0; xx < w; xx++, i += 4) {
      const lit = BAYER[(y & 7) * 8 + (xx & 7)] < th;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = lit ? 255 : 0;
    }
    bx.putImageData(barImg, 0, 0);
  }
  function barTick(t) {
    if (!alive) return;
    const dt = barLast ? (t - barLast) / 200 : 0; barLast = t;
    level = target > level ? Math.min(target, level + dt) : Math.max(target, level - dt);
    barPaint();
    if (level !== target) barRaf = requestAnimationFrame(barTick); else { barRaf = 0; barLast = 0; }
  }
  cleanups.push(() => cancelAnimationFrame(barRaf));
  function barCheck() {
    const solid = fadeCv.getBoundingClientRect().top < bar.clientHeight;
    if (solid === bar.classList.contains('solid') && barRaf === 0 && level === (solid ? 1 : 0)) return;
    bar.classList.toggle('solid', solid);
    target = solid ? 1 : 0;
    if (REDUCED) { level = target; barPaint(); return; }
    if (!barRaf) { barLast = 0; barRaf = requestAnimationFrame(barTick); }
  }
  on(window, 'scroll', barCheck, { passive: true });
  on(window, 'resize', () => { barPaint(); barCheck(); });
  barPaint(); barCheck();

  // ───────── 주소의 #engineering · #literature · #contact: 해당 갈래·위치로 ─────────
  function fromHash() {
    const h = location.hash;
    if (h === '#literature' || h === '#lit') { show('lit'); later(() => scrollTo({ top: workTop(), behavior: 'auto' }), 60); }
    else if (h === '#engineering' || h === '#eng' || h === '#work') { show('eng'); later(() => scrollTo({ top: workTop(), behavior: 'auto' }), 60); }
  }
  fromHash();
  on(window, 'hashchange', fromHash);

  return () => {
    delete window.__ghRedraw; delete window.__ndTerm;
    stop();
  };
}
