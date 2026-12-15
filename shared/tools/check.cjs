#!/usr/bin/env node
/* 검사 고르개 — 바꾼 파일에 걸린 검사만 돌린다(2026-12-15, 사용자 「검사 비율 줄여줘」).
   고친 뒤 검사를 통째로 · 여러 번 돌리던 것을 이 한 줄로 줄인다. 원본은 화풍공방 shared/tools/check.cjs — 공방 사본은 손으로 고치지 않는다.

   node tools/check.cjs               바꾼 파일에 걸린 검사만. 같은 입력으로 이미 통과한 검사는 건너뛴다
   node tools/check.cjs --list        돌리지 않고 무엇이 걸리는지만
   node tools/check.cjs --heavy       미룬 무거운 검사도
   node tools/check.cjs --all         전부(여러 공방의 구조를 크게 바꿨을 때만)
   node tools/check.cjs --again       이미 통과한 것도 다시
   node tools/check.cjs --since <커밋> 견줄 자리(기본은 origin/main 과 갈라진 곳 — 커밋한 것 + 아직 안 한 것)
   node tools/check.cjs <파일> …      바꾼 파일을 손으로 준다(git 을 안 본다)
   node tools/check.cjs --why <검사>  그 검사에 걸린 파일 목록
   node tools/check.cjs --map         검사마다 걸린 파일을 JSON 으로

   무엇이 걸리나 — 검사 글에 적힌 파일 이름(lib/x.js · x.json …)과, 그 파일이 코드면 그 안에 적힌 이름까지 따라간다(따라 들어간 코드의 주석은 뺀다).
   이름을 쪼개 적은 꼴(['prompt-spec'] … 'lib/' + f + '.js')도 실제 파일이 되면 잡는다. 넘치게 잡는 쪽이다. 글자로 안 잡히는 것(폴더를 통째로 읽는 검사 등)은 그 공방 tests/check.json 의 more 에 적는다.
   가벼운 검사(10초 안쪽)는 걸리면 다 돌린다. 무거운 검사(check.json 의 heavy)는 바뀐 파일의 짝일 때만 — 그 검사 자신 · 이름이 같은 파일
   (tools/casual-plan.cjs ↔ tests/casual-plan.cjs) · check.json 의 pair · 그 코드 파일을 읽는 무거운 검사가 둘 이하일 때. 나머지는 「미룸」 으로 알리기만 한다.
   일마다 바뀌는 기록 파일(docs/PATCH.md · check.json 의 log)은 검사 글이 직접 적은 검사만 부른다 — 화면이 그 파일을 읽는다고 화면 검사가 매번 돌지 않게.
   tests/check.json(공방마다 다르다, 없어도 된다):
     { "heavy": { "검사.cjs": 초 },                    무거운 검사와 걸리는 시간(어림)
       "pair":  { "lib/prompt-*.js": ["prompt-*"] },   이 꼴의 파일이 바뀌면 이 꼴의 무거운 검사도(그 파일에 걸린 것만)
       "needs": { "검사.cjs": ["환경 변수"] },          그 환경 변수가 없으면 건너뛴다
       "skip":  ["혼자 안 도는 도우미.cjs"], "more": { "검사.cjs": ["*.html", "data/**"] }, "log": ["data/img.json"] }
   통과 기록은 .git/atelier-check.json(커밋되지 않는다) — 검사에 걸린 파일들의 내용 해시가 같으면 다시 안 돌린다. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), crypto = require('node:crypto');
const ROOT = process.env.CHECK_ROOT ? path.resolve(process.env.CHECK_ROOT) : path.join(__dirname, '..');
const argv = process.argv.slice(2), flag = k => argv.includes(k);
const valOf = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const VAL = ['--since', '--why'], given = argv.filter((a, i) => !a.startsWith('--') && !VAL.includes(argv[i - 1]));
const git = (...a) => { const r = cp.spawnSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : null; };
const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);

/* ── 파일 목록 · 공방 설정 ── */
const CODE = /\.(?:c?js|mjs|py|html?|css)$/, OUT = /^(?:node_modules|\.claude)\//, BIG = 3e6;
const CFG = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/check.json'), 'utf8')); } catch (e) { return {}; } })();
const HEAVY = CFG.heavy || {}, SKIP = new Set(CFG.skip || []), MORE = CFG.more || {}, PAIR = CFG.pair || {}, NEEDS = CFG.needs || {}, LOG = new Set(['docs/PATCH.md', ...(CFG.log || [])]);
const tracked = lines(git('ls-files', '-co', '--exclude-standard')).filter(f => !OUT.test(f));
if (!tracked.length) { console.error('git 파일 목록을 못 읽었다: ' + ROOT); process.exit(2); }

/* ── 바뀐 파일 ── */
function changedFiles() {
  const rel = f => { const r = path.relative(ROOT, path.resolve(f)); return (r.startsWith('..') || path.isAbsolute(r) ? path.normalize(f) : r).split(path.sep).join('/'); };   /* 공방 밖에서 불러도 공방 뿌리 기준 */
  if (given.length) return { files: given.map(rel), base: '손으로 준 파일' };
  let base = valOf('--since'), label = base;
  if (!base) { const mb = lines(git('merge-base', 'HEAD', 'origin/main'))[0]; base = mb || 'HEAD'; label = mb ? 'origin/main 과 갈라진 곳 ' + mb.slice(0, 7) : 'HEAD(origin/main 없음)'; }
  const d = git('diff', '--name-only', base);
  if (d === null) { console.error('견줄 자리를 못 읽었다: ' + base); process.exit(2); }
  return { files: [...new Set([...lines(d), ...lines(git('ls-files', '-o', '--exclude-standard'))])].filter(f => !OUT.test(f)), base: label };
}

/* ── 주석 빼기 — 따라 들어간 코드의 주석에 적힌 파일 이름은 걸린 것이 아니다. 어긋나게 읽힌 것 같으면(끝이 안 맞음) 통째로 둔다 ── */
function stripJs(t) {
  let out = '', i = 0, last = '';
  const n = t.length;
  while (i < n) {
    const c = t[i], d = t[i + 1];
    if (c === '/' && d === '*') { const e = t.indexOf('*/', i + 2); if (e < 0) return t; i = e + 2; out += ' '; continue; }
    if (c === '/' && d === '/') { const e = t.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && t[j] !== c) { if (t[j] === '\\') j++; else if (c !== '`' && t[j] === '\n') break; j++; }
      if (j >= n) return t;
      out += t.slice(i, j + 1); i = j + 1; last = c; continue;
    }
    if (c === '/' && (last === '' || '(,=:[!&|?{};+-*%<>~^'.includes(last) || /(?:^|[^\w$.])(?:return|typeof|case|in|of|do|else|void|delete)\s*$/.test(out.slice(-12)))) {
      let j = i + 1, cls = false;
      while (j < n && t[j] !== '\n' && (cls || t[j] !== '/')) { if (t[j] === '\\') j++; else if (t[j] === '[') cls = true; else if (t[j] === ']') cls = false; j++; }
      if (j < n && t[j] === '/') { out += t.slice(i, j + 1); i = j + 1; last = '/'; continue; }
    }
    out += c; if (!/\s/.test(c)) last = c; i++;
  }
  return out;
}
function stripPy(t) {
  let out = '', i = 0;
  const n = t.length;
  while (i < n) {
    const c = t[i];
    if (c === '#') { const e = t.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '"' || c === "'") {
      const tri = t.substr(i, 3) === c + c + c, q = tri ? c + c + c : c;
      let j = i + q.length;
      while (j < n && t.substr(j, q.length) !== q) { if (t[j] === '\\') j++; else if (!tri && t[j] === '\n') break; j++; }
      if (j >= n) return t;
      out += t.slice(i, j + q.length); i = j + q.length; continue;
    }
    out += c; i++;
  }
  return out;
}
const strip = (f, t) => /\.(?:c?js|mjs)$/.test(f) ? stripJs(t) : /\.py$/.test(f) ? stripPy(t) : /\.html?$/.test(f) ? t.replace(/<!--[\s\S]*?-->/g, ' ') : /\.css$/.test(f) ? t.replace(/\/\*[\s\S]*?\*\//g, ' ') : t;

/* ── 걸린 파일 — 이름 글자로 ── */
const isTest = f => /^tests\/[^/]+\.(?:cjs|py)$/.test(f) && !SKIP.has(path.basename(f));
const SELF = /^(?:tools\/check\.cjs|tests\/check\.json)$/;
let pool = tracked, byBase = null, POOL = new Set(), DIRS = new Set();
const REFS = new Map();
function index(extra) {
  pool = [...new Set([...tracked, ...extra])].filter(f => !SELF.test(f)); byBase = new Map(); REFS.clear();   /* 고르개 자신과 설정은 검사의 입력이 아니다(따옴표 'check' 가 흔해 잘못 걸린다) */
  POOL = new Set(pool); DIRS = new Set(pool.map(f => f.slice(0, f.lastIndexOf('/') + 1)));
  for (const f of pool) { const b = path.basename(f); if (!byBase.has(b)) byBase.set(b, []); byBase.get(b).push(f); }
}
function refsOf(f, own) {
  const key = (own ? '!' : '') + f;
  if (REFS.has(key)) return REFS.get(key);
  const out = []; REFS.set(key, out);
  if (!CODE.test(f)) return out;
  let t;
  try { if (fs.statSync(path.join(ROOT, f)).size > BIG) return out; t = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return out; }
  if (!own) t = strip(f, t);
  const seen = new Set();
  for (let m of t.match(/[A-Za-z0-9_.][A-Za-z0-9_.-]*/g) || []) {
    m = m.replace(/[.-]+$/, '');
    for (const k of m[0] === '.' ? [m, m.replace(/^\.+/, '')] : [m]) {   /* .gitignore 처럼 점으로 시작하는 이름도 */
      if (!k || seen.has(k)) continue; seen.add(k);
      const g = byBase.get(k);
      if (g) for (const x of g) if (x !== f) out.push(x);
    }
  }
  /* 이름을 쪼개 적은 꼴 — ['prompt-spec', 'casual-tree'] … 'lib/' + f + '.js' · J('card') … 'data/' + n + '.json': 따옴표 낱말 × 그 글에 적힌 폴더 머리 × 확장자가 실제 파일이면 걸린 것 */
  const dirs = new Set(), exts = new Set(), words = new Set();
  for (const m of t.matchAll(/['"`]((?:[\w.-]+\/)+)/g)) dirs.add(m[1].replace(/^(?:\.\.?\/)+/, ''));
  for (const m of t.matchAll(/(\.[a-z0-9]{1,5})['"`]/g)) exts.add(m[1]);
  if (dirs.size && exts.size) {
    for (const m of t.matchAll(/['"`]([\w-]+)['"`]/g)) words.add(m[1]);
    for (const d of dirs) if (d && DIRS.has(d)) for (const e of exts) for (const w of words) { const x = d + w + e; if (x !== f && POOL.has(x) && !out.includes(x)) out.push(x); }
  }
  return out;
}
const globRe = g => new RegExp('^' + g.split('**').map(s => s.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*') + '$');
function depsOf(test) {
  const s = new Set([test]), q = [test];
  for (const g of MORE[path.basename(test)] || []) { const re = globRe(g); for (const f of pool) if (re.test(f) && !s.has(f)) { s.add(f); q.push(f); } }
  while (q.length) { const f = q.pop(); for (const x of refsOf(f, f === test)) if (!s.has(x)) { s.add(x); q.push(x); } }
  return s;
}
/* 무거운 검사의 짝 — 그 검사 자신 · 이름이 같은 파일(tools/casual-plan.cjs ↔ tests/casual-plan.cjs) · check.json 의 pair(파일 꼴 → 검사 꼴) ·
   그 코드 파일을 읽는 무거운 검사가 둘 이하일 때(그 검사가 곧 그 파일의 검사 — index.html ↔ tests/screen.cjs). 여럿이 읽는 파일(트리 표 · 조립기)은 짝이 아니다 */
const stem = f => path.basename(f).replace(/\.[^.]+$/, ''), PAIRS = Object.keys(PAIR).map(g => ({ re: globRe(g), tests: PAIR[g].map(globRe) })), FEW = 2;
function paired(test, f, users) {
  if (f === test || stem(f) === stem(test)) return true;
  if (PAIRS.some(p => p.re.test(f) && p.tests.some(re => re.test(path.basename(test))))) return true;
  return CODE.test(f) && (users.get(f) || 0) <= FEW;
}
function hashOf(deps) {
  const h = crypto.createHash('sha1');
  for (const f of [...deps].sort()) { h.update(f + '\0'); try { h.update(fs.readFileSync(path.join(ROOT, f))); } catch (e) { h.update('없음'); } h.update('\0'); }
  return h.digest('hex');
}

/* ── 통과 기록 ── */
const gitDir = lines(git('rev-parse', '--git-dir'))[0], MEMO_AT = gitDir ? path.resolve(ROOT, gitDir, 'atelier-check.json') : null;
const memo = (() => { try { return JSON.parse(fs.readFileSync(MEMO_AT, 'utf8')); } catch (e) { return {}; } })();
const saveMemo = () => { if (MEMO_AT) try { fs.writeFileSync(MEMO_AT, JSON.stringify(memo, null, 1)); } catch (e) {} };

/* ── 돌리기 ── */
let PY = null;
const python = () => PY || (PY = ['python3', 'python'].find(p => cp.spawnSync(p, ['--version']).status === 0) || 'python3');
function run(test) {
  const cmd = test.endsWith('.py') ? [python(), '-I', '-X', 'utf8', test] : [process.execPath, test], t0 = Date.now();
  const r = cp.spawnSync(cmd[0], cmd.slice(1), { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 30 * 60e3 });
  return { ok: r.status === 0, sec: (Date.now() - t0) / 1000, out: ((r.stdout || '') + (r.stderr || '')).trim(), timeout: !!(r.error && r.error.code === 'ETIMEDOUT') };
}
const secs = s => (s >= 10 ? Math.round(s) : Math.round(s * 10) / 10) + '초';

(function main() {
  const why = valOf('--why');
  if (why) {
    index([]);
    const t = why.replace(/\\/g, '/').replace(/^(?!tests\/)/, 'tests/');
    if (!pool.includes(t)) { console.error('없는 검사: ' + t); process.exit(2); }
    const d = [...depsOf(t)].sort();
    console.log(t + ' 에 걸린 파일 ' + d.length + '\n  ' + d.join('\n  '));
    return;
  }
  if (flag('--map')) {   /* 검사마다 걸린 파일을 JSON 으로 — 고르개가 놓치는 파일이 없는지 견줄 때 */
    index([]);
    const m = {};
    for (const t of pool.filter(isTest).sort()) m[t] = [...depsOf(t)].sort();
    console.log(JSON.stringify(m));
    return;
  }
  const all = flag('--all'), ch = all ? { files: [], base: '' } : changedFiles();
  index(ch.files);
  const tests = pool.filter(isTest).filter(t => fs.existsSync(path.join(ROOT, t))).sort(), changed = new Set(ch.files);
  if (!all) {
    console.log('바뀐 파일 ' + ch.files.length + ' — 견준 자리: ' + ch.base + (ch.files.length ? '\n  ' + ch.files.slice(0, 12).join(' · ') + (ch.files.length > 12 ? ' … +' + (ch.files.length - 12) : '') : ''));
    if (!ch.files.length) { console.log('돌릴 검사 없음'); return; }
  }
  const todo = [], done = [], later = [], noenv = [], hit = new Set(), users = new Map();
  const D = tests.map(t => ({ t, deps: depsOf(t), own: new Set(refsOf(t, true)), heavy: HEAVY[path.basename(t)] }));
  for (const x of D) if (x.heavy) for (const f of x.deps) users.set(f, (users.get(f) || 0) + 1);
  for (const { t, deps, own, heavy } of D) {
    const touched = all ? [t] : [...deps].filter(f => changed.has(f) && (!LOG.has(f) || own.has(f)));   /* 기록 파일은 검사 글이 직접 적은 검사만 */
    if (!touched.length) continue;
    for (const f of touched) hit.add(f);
    const h = hashOf(deps), need = (NEEDS[path.basename(t)] || []).filter(k => !process.env[k]);
    if (need.length) { noenv.push(t + '(' + need.join(' · ') + ')'); continue; }
    if (!flag('--again') && memo[t] && memo[t].h === h) { done.push(t); continue; }
    if (heavy && !all && !flag('--heavy') && !touched.some(f => paired(t, f, users))) { later.push(t + '(약 ' + secs(heavy) + ')'); continue; }
    todo.push({ t, h, touched, heavy });
  }
  const lost = all ? [] : ch.files.filter(f => !hit.has(f) && fs.existsSync(path.join(ROOT, f)) && /^(?:lib|data|tools|tests)\//.test(f) && !SELF.test(f));
  console.log((all ? '전체 ' + tests.length + ' — ' : '') + '돌린다 ' + todo.length + ' · 이미 통과 ' + done.length + ' · 미룸 ' + later.length);
  if (flag('--list')) {
    for (const x of todo) console.log('  ' + x.t + '  ← ' + x.touched.slice(0, 4).join(' · ') + (x.touched.length > 4 ? ' …' : ''));
  } else {
    let pass = 0; const fail = [], slow = [], SLOW = 15;
    for (const x of todo) {
      const r = run(x.t);
      if (r.ok) { pass++; memo[x.t] = { h: x.h, sec: Math.round(r.sec * 10) / 10 }; saveMemo(); console.log('PASS ' + x.t + ' ' + secs(r.sec)); if (!x.heavy && r.sec >= SLOW) slow.push(path.basename(x.t) + ' ' + secs(r.sec)); }
      else { fail.push(x.t); delete memo[x.t]; saveMemo(); console.log('FAIL ' + x.t + ' ' + secs(r.sec) + (r.timeout ? ' (시간 넘김)' : '') + '\n' + r.out.split('\n').slice(-25).map(l => '    ' + l.slice(0, 400)).join('\n')); }
    }
    if (todo.length) console.log('결과: 통과 ' + pass + ' · 실패 ' + fail.length + (fail.length ? ' — ' + fail.join(' · ') : ''));
    if (fail.length) process.exitCode = 1;
    if (slow.length) console.log('오래 걸린 가벼운 검사: ' + slow.join(' · ') + ' — tests/check.json 의 heavy 에 적으면 짝 파일이 바뀔 때만 돈다');
  }
  if (done.length && flag('--list')) console.log('이미 통과(같은 입력): ' + done.join(' · '));
  if (later.length) console.log('미룸(무거운 검사 — 바뀐 파일의 짝이 아니다. 돌리려면 --heavy): ' + later.join(' · '));
  if (noenv.length) console.log('건너뜀(환경 변수 없음): ' + noenv.join(' · '));
  if (lost.length) console.log('걸린 검사 없는 파일: ' + lost.slice(0, 10).join(' · ') + (lost.length > 10 ? ' … +' + (lost.length - 10) : ''));
})();
