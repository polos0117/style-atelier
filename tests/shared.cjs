/* shared — 공방들이 같이 쓰는 파일(shared/manifest.json)의 원본이 있고, 옆 공방(· 건담 · 공방 모음) 사본이 원본과 바이트까지 같은지(있는 곳만).
   즐겨찾기(lib/favorites.js) — 가득 차면 거절 · 저장 공간이 모자라면 못 담았다고만.
   공방마다 다른 규칙은 표로 — 포켓몬 raise_one(가슴 위 · 얼굴 클로즈업에 두 손을 다 올리지 않는다)이 공용 모듈에서 그대로 걸리는지. Run: node tests/shared.cjs */
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), SH = path.join(ROOT, 'shared'), SIB = path.join(ROOT, '..');
const M = JSON.parse(fs.readFileSync(path.join(SH, 'manifest.json'), 'utf8'));
assert(Array.isArray(M.files) && M.files.length, 'manifest files');
/* 받는 쪽 — 공방(*-atelier) · 건담(atelier) · 공방 모음(polos0117.github.io). 자리는 dests[이름] 이 있으면 그것(공방 모음은 뿌리) */
const dests = new Set(), destOf = (f, a) => (f.dests && f.dests[a]) || f.dest;
for (const f of M.files) {
  assert(f.src && f.dest && Array.isArray(f.ateliers) && f.ateliers.length, 'manifest 칸: ' + JSON.stringify(f));
  assert(fs.existsSync(path.join(SH, f.src)), '원본 없음: shared/' + f.src);
  assert(f.ateliers.every(a => /^([a-z]+-)?atelier$|^polos0117\.github\.io$/.test(a) && a !== 'style-atelier'), '공방 이름: ' + f.ateliers);
  assert(Object.keys(f.dests || {}).every(a => f.ateliers.includes(a)), 'dests 는 받는 쪽에만: ' + f.src);
  for (const a of f.ateliers) { const k = a + '/' + destOf(f, a); assert(!dests.has(k), '같은 자리에 두 원본: ' + k); dests.add(k); }
}
/* 즐겨찾기 — 가득 차면 더 담지 않는다(오래된 것을 몰래 빼지 않는다) · 저장 공간이 모자라면 못 담았다고만(담아 둔 칸은 그대로) */
{
  const vm = require('node:vm'), src = fs.readFileSync(path.join(SH, 'lib/favorites.js'), 'utf8');
  const run = st => { const win = { localStorage: st, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} }, box = { window: win, CustomEvent: function () {}, JSON, Date, Array, String, Math };
    vm.createContext(box); vm.runInContext(src, box); return win.AtelierFavorites; };
  const m = {}, st = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }, F = run(st);
  const e = i => ({ a: 'book', key: 'k', file: 'f' + i + '.webp', title: 't', thumb: 'x', full: 'x', link: '/x' });
  assert(F.MAX >= 3000, 'MAX ' + F.MAX);
  m[F.KEY] = JSON.stringify(Array.from({ length: F.MAX }, (_, i) => ({ ...e(i), at: 'x' })));
  assert.equal(F.toggle(e('new')), false, '가득 차면 못 담는다'); assert.equal(F.error(), 'full'); assert.equal(F.message(), '', '말은 파일에 없다 — 공방 낱말 표나 setMessages'); F.setMessages({ full: '가득 {max}' }); assert.equal(F.message(), '가득 ' + F.MAX);
  assert.equal(F.count(), F.MAX, '가득일 때 하나도 안 빠진다'); assert.equal(F.list()[F.MAX - 1].file, 'f' + (F.MAX - 1) + '.webp', '오래된 것 그대로'); assert.equal(F.room(), 0);
  assert.equal(F.toggle(e(5)), false, '가득이어도 빼기는 된다'); assert.equal(F.error(), ''); assert.equal(F.toggle(e('new')), true, '하나 빼면 담긴다');
  const Q = run({ getItem: k => m[k] || null, setItem: () => { throw Object.assign(new Error('full'), { name: 'QuotaExceededError', code: 22 }); }, removeItem() {} });
  const before = m[F.KEY]; F.remove('book', 'fnew.webp');
  assert.equal(Q.toggle(e('q')), false, '저장 공간이 모자라면 못 담는다'); assert.equal(Q.error(), 'quota'); assert.equal(Q.message(), ''); Q.setMessages({ quota: '저장 공간' }); assert.match(Q.message(), /저장 공간/);
  assert.equal(Q.count(), F.MAX - 1, '못 담아도 담아 둔 칸은 그대로'); assert.notEqual(before, undefined);
}
/* 옆 공방 대조 — 없는 폴더는 건너뛴다(core.cjs 와 같게) */
const all = [...new Set(M.files.flatMap(f => f.ateliers))], here = all.filter(a => fs.existsSync(path.join(SIB, a)));
let n = 0;
if (here.length) {
  const x = cp.spawnSync('node', [path.join(SH, 'sync.cjs'), '--check', ...here.map(a => path.join(SIB, a))], { encoding: 'utf8' });
  assert.equal(x.status, 0, '공방 사본이 원본과 다르다 — node shared/sync.cjs 로 맞춘다\n' + x.stdout + x.stderr);
  n = M.files.reduce((s, f) => s + f.ateliers.filter(a => here.includes(a)).length, 0);
}
/* 포켓몬 raise_one — 표가 있으면 걸리고, 표를 빼면 안 걸린다(다른 공방은 표가 없어 그대로) */
let raised = '';
const pkm = path.join(SIB, 'pkm-atelier');
if (fs.existsSync(path.join(pkm, 'data/casual-tree-v2.json'))) {
  const ctx = {}; ctx.window = ctx;
  for (const f of ['lib/casual-tree.js', 'lib/casual-tree-v2.js']) new Function('window', fs.readFileSync(path.join(SH, f), 'utf8'))(ctx);
  const C = ctx.AtelierCasualTreeV2, rd = f => JSON.parse(fs.readFileSync(path.join(pkm, f), 'utf8'));
  const v2 = rd('data/casual-tree-v2.json'), t = C.make(v2, rd('data/casual-tree.json'));
  assert.deepEqual(v2.raise_one, { frames: ['chest_up', 'face_close'], zones: ['face', 'chest', 'overhead'] }, '포켓몬 raise_one 표');
  const sc = { treeV: 2, era: 'now', place: 'spa_sauna', ofam: 'roleplay', item: 'baker_jacket_apron', posture: 'stand', support: 'none', frame: 'chest_up', body: 'front', head: 'with_body', right: 'wave' };
  assert.equal((C.why(t, sc, 'left', 'hair_tuck', { gen: 1 }) || {}).code, 'raised', '가슴 위 두 손 올리기');
  assert.equal(C.why(t, { ...sc, frame: 'waist_up' }, 'left', 'hair_tuck', { gen: 1 }), null, '허리 위는 된다');
  const t0 = C.make({ ...v2, raise_one: undefined }, t.v1);
  assert.notEqual((C.why(t0, sc, 'left', 'hair_tuck', { gen: 1 }) || {}).code, 'raised', '표가 없으면 안 거른다');
  raised = ' · 포켓몬 raise_one';
}
/* 공방 공통 일상컷 장소 · 옷(shared/data/casual-common.json, 2026-12-13) — 원본 모양과 옆 공방 표에 다 들어가 있는지(sync-casual --check) */
let common = '';
{
  const X = JSON.parse(fs.readFileSync(path.join(SH, 'data', 'casual-common.json'), 'utf8')), W = ['fantasy', 'steampunk', 'cyberpunk', 'mecha', 'solarpunk', 'samguk'];
  const keys = new Set();
  for (const p of X.places) {
    assert(!keys.has(p.key), '공통 장소 열쇠 겹침: ' + p.key); keys.add(p.key);
    assert(p.group && p.ko && p.en && p.outfits.length && p.features.includes('upright') && (p.acts || []).length, '공통 장소 칸: ' + p.key);
    assert.deepEqual(Object.keys(p.worlds).sort(), W.slice().sort(), '공통 장소 세계 글 여섯: ' + p.key);
    assert(!/\bneon\b/i.test(JSON.stringify(p)), '네온 말: ' + p.key);
  }
  /* 옷 갈래 — 12-13 작업복 · 실내복 · 평상복, 12-14 스트리트 · 수영복 · 운동복 · 란제리풍 · 이브닝 · 레트로 · 파티 · 겨울 · 동탄 · 화보 · 서브컬처(공방에 없는 갈래는 sync 가 건너뛴다) */
  const FAMS = ['workwear', 'homewear', 'everyday', 'streetwear', 'swimwear', 'active', 'lingerie', 'evening', 'retro', 'party', 'winter_knit', 'dongtan', 'editorial', 'subculture', 'office', 'outdoor', 'resort', 'gothic', 'roleplay'];   /* 12-14 동물 무늬 · 가죽 · 퍼 열일곱 — 파티 · 겨울 · 동탄 · 화보 · 서브컬처 */
  for (const i of X.items) { assert(!keys.has(i.key), '공통 열쇠 겹침: ' + i.key); keys.add(i.key); assert(FAMS.includes(i.family) && i.ko && i.en, '공통 옷 칸: ' + i.key); assert(!i.drop || (i.drop.length && !i.drop.some(x => (i.features || []).includes(x))), '공통 옷 — 붙인 특징을 같이 뺐다: ' + i.key); }
  /* v2 칸(2026-12-14) — 추천의 자세 · 손이 원본 v2 나 공방 표에 있는 열쇠인지는 공방 버전2 검사가 본다. 여기선 열쇠 겹침 · places 가 있으면 비어 있지 않은지만 */
  if (X.v2) { const pk = new Set(); for (const r of X.v2.presets || []) { assert(!pk.has(r.key) && r.posture && (!r.places || r.places.length), '공통 v2 추천 칸: ' + r.key); pk.add(r.key); }
    for (const k of ['postures', 'hands']) { const ks = new Set(); for (const r of X.v2[k] || []) { assert(!ks.has(r.key) && r.en, '공통 v2 ' + k + ' 칸: ' + r.key); ks.add(r.key); } } }
  /* 꾸밈 · 겨울 자리 · 옷 색(2026-12-28) — 열쇠 겹침 없음, 겨울 말이 든 장신구는 warm, 털은 다 faux-fur, 겨울 옷 말이 든 새 옷은 winter 표시 */
  for (const ax of ['acc', 'layer', 'material', 'pattern']) { const ks = new Set(); for (const o of X.style[ax]) { assert(!ks.has(o.key) && o.ko && o.en && o.fams.length, '공통 꾸밈 칸: ' + ax + '.' + o.key); ks.add(o.key);
    for (const k of ['needs', 'clash']) if (o[k]) new RegExp(o[k], 'i'); assert(o.warm || !/earmuff|mitten|muffler|fur|fleece|padded|wool/.test(o.en), '겨울 꾸밈인데 warm 이 없다: ' + o.key); } }
  for (const i of X.items) { assert(!/(?<!faux[- ])(?<!faux-fox-)\bfur\b/i.test(i.en.replace(/faux-fox-fur|fur-lined/g, '')), '진짜 털 말: ' + i.key); assert(i.winter || i.family === 'winter_knit' || X.winter_wear.items.includes(i.key) || !/earmuff|mitten|muffler|puffer|parka/.test(i.en), '겨울 옷인데 winter 가 없다: ' + i.key); }
  { const ks = new Set(); for (const s of [...Object.values(X.colors.shades).flat(), ...X.colors.groups.flatMap(g => g.shades)]) { assert(!ks.has(s.key) && s.ko && s.en && s.hue && !/such as/.test(s.en), '공통 옷 색 칸: ' + s.key); ks.add(s.key); } }
  /* 겨울 옷 표에 예전 노출 단계가 남아 있어도 적용하지 않는다. */
  require(path.join(SH, 'lib', 'casual-tree-v2.js'));
  const winterTree = { v2: { winter_wear: X.winter_wear } };
  for (const item of Object.keys(X.winter_wear.covered)) {
    assert.equal(globalThis.AtelierCasualTreeV2.coveredLevel(winterTree, { item }), '', item);
  }
  /* 공통 사건 · 소품(2026-12-28) — 열쇠 겹침 없음, 사건의 장소 · 비슷한 곳은 공통 장소이거나 공방 장소(옮길 때 거른다), 소품마다 동작과 다섯 세계 글 */
  { const V = X.v2, dup = l => new Set(l.map(x => x.key)).size === l.length;
    assert(dup(V.events) && dup(V.props) && dup(V.prop_uses), '공통 사건 · 소품 · 동작 열쇠 겹침');
    for (const e of V.events) assert(e.ko && e.en && !/[.]$/.test(e.en) && e.exprs.length >= 2 && (!e.places || e.places.length) && (e.places || e.needs || e.needs_any), '공통 사건 ' + e.key);
    /* 과한 표정 없음(사용자 2026-12-01 「눈을 감고 크게 웃는 등의 과도한 표정 등을 덜 써줬으면 해」) — 공방 사건 검사와 같은 규칙을 원본에서 먼저 · 졸림 · 지침만 있으면 일상컷에 쓸 표정이 없다 */
    for (const e of V.events) assert(!/laugh|giggl|shriek|scream|squeal|gasp|yell(?!ow)|mouth (wide|open)|eyes (squeezed|shut|closed)|jaw drop/i.test(e.en + ' ' + (e.world || '')) && !e.exprs.some(x => /^laughing/.test(x)) && e.exprs.some(x => !['sleepy', 'exhausted'].includes(x)), '공통 사건 과한 표정 ' + e.key);
    for (const p of V.props) assert(p.ko && p.en && p.places.length && new Set(p.places).size === p.places.length && V.prop_uses.some(u => u.prop === p.key) && ['fantasy', 'steampunk', 'cyberpunk', 'mecha', 'solarpunk'].every(w => V.world_props[p.key].worlds[w].en), '공통 소품 ' + p.key);
    const pk = new Set(X.places.map(p => p.key)); for (const [k, g] of Object.entries(V.similar_places)) assert(g.why && g.places.length >= 2 && g.places.every(p => pk.has(p)), '비슷한 곳 ' + k); }
  const near = Object.keys(X.ateliers).filter(a => fs.existsSync(path.join(SIB, a)));
  if (near.length) {
    const x = cp.spawnSync('node', [path.join(SH, 'sync-casual.cjs'), '--check', ...near.map(a => path.join(SIB, a))], { encoding: 'utf8' });
    assert.equal(x.status, 0, '공방 일상컷 표가 공통 원본과 다르다 — node shared/sync-casual.cjs 로 맞춘다\n' + x.stdout + x.stderr);
  }
  common = ` · 공통 일상컷 장소 ${X.places.length} · 사건 ${X.v2.events.length} · 소품 ${X.v2.props.length} · 옷 ${X.items.length} · 꾸밈 ${['acc', 'layer', 'material', 'pattern'].reduce((n, a) => n + X.style[a].length, 0)} · 옷 색 ${Object.values(X.colors.shades).flat().length + X.colors.groups.flatMap(g => g.shades).length} (공방 ${near.length}곳 표 = 원본)`;
}
/* 자유 설계 제출본 · 검사(2026-12-15 지시문 검토 4묶음 — casual-tree-v2.js freeSubmit · freeCheck) */
let freeOk = '';
{
  require(path.join(SH, 'lib', 'casual-tree-v2.js')); const C2 = globalThis.AtelierCasualTreeV2;
  const t = ['Output: one vertical 2:3 image, 1024×1536.', 'FREE DESIGN: design it.', 'Recent scenes to avoid: a; b.', 'Used often lately in this atelier — pick something else: kites.', 'Place: a roof',
    'Activity: golf', 'Pose: stand', 'Framing: full body, ball and cup in front', 'Temperament: bold — show it.', 'Event (required — kind: x): above all.', 'Event distance: close.', 'Outfit family (required): swimwear — any.',
    'Not the same outfit as the one already in this set: y.', 'Situation (required): a situational exposure moment of your own design that fits the scene.', 'Situation (required): right now — soaked.',
    'Time of day (fixed): noon — set your scene at this time.', 'WORLD STYLE (required): w.', 'Event: her ball stops short.', 'Outfit: a suit', 'Outfit fit: bold.'].join('\n');
  assert.equal(C2.freeSubmit(t), ['Output: one vertical 2:3 image, 1024×1536.', 'Place: a roof', 'Activity: golf', 'Pose: stand', 'Framing: full body, ball and cup in front', 'Situation (required): right now — soaked.',
    'Time of day (fixed): noon — set your scene at this time.', 'WORLD STYLE (required): w.', 'Event: her ball stops short.', 'Outfit: a suit', 'Outfit fit: bold.'].join('\n'), '제출본은 설계 주문 줄만 뺀다');
  assert.equal(C2.freeSubmit('no block\nOutfit: x'), 'no block\nOutfit: x', '덩어리가 없으면 그대로');
  assert.deepEqual(C2.freeCheck(t), [], '맞는 덩어리');
  assert.equal(C2.freeCheck(t.replace('Pose: stand', 'Pose: …')).length, 1, '안 채운 줄');
  assert.equal(C2.freeCheck(t.replace('in front', 'in front, 3:2 wide landscape')).length, 2, '출력과 다른 비율 · 방향(I118)');
  assert.deepEqual(C2.freeCheck(t.replace('in front', 'in front, vertical 2:3')), [], '같은 비율 · 방향은 된다');
  assert.equal(C2.freeCheck(t.replace('Output: one vertical 2:3 image, 1024×1536.', 'FRAME: a vertical 2:3 (1024×1536) image.').replace('in front', 'in front, 16:9')).length, 1, '긴 꼴 FRAME 줄의 비율');
  /* 소품 동작 글(2026-12-15 검토 C433) — 꾸밈은 문장 끝으로 */
  assert.equal(C2.propAction('holds {prop} at chest height', 'a sun hat of fibre-optic straw, its brim glowing faintly'), 'holds a sun hat of fibre-optic straw at chest height — its brim glowing faintly');
  assert.equal(C2.propAction('raises {prop}', 'a teacup, steaming'), 'raises a teacup, steaming', '자리가 끝이면 그대로');
  assert.equal(C2.propAction('holds {prop} at chest height', 'a teacup'), 'holds a teacup at chest height');
  freeOk = ' · 자유 설계 제출본 · 소품 동작 글';
}
/* 자세 모순 규칙(2026-12-15 작업 지시문 A · B · D · E · F) — 공용 기질 엔진 · 트리 모듈. 작은 표로 규칙만 본다 */
let poseOk = '';
{
  require(path.join(SH, 'lib', 'casual-tree-v2.js')); require(path.join(SH, 'lib', 'temper.js'));
  const C2 = globalThis.AtelierCasualTreeV2, TM = globalThis.AtelierTemper;
  TM.use({ table: JSON.parse(fs.readFileSync(path.join(SH, 'data', 'temper.json'), 'utf8')), cast: {} });
  const tree2 = { body: [{ key: 'front' }, { key: 'front_3q' }, { key: 'side', profile_face: true }, { key: 'rear_3q', far: true, turned_face: 'x' }, { key: 'back', far: true, face_hidden: true }],
    head: [{ key: 'with_body' }, { key: 'over_shoulder', look_back: true }, { key: 'turn_side' }], hands: [{ key: 'natural', zone: 'any' }, { key: 'hip', zone: 'waist' }], postures: [{ key: 'stand', family: 'stand' }] };
  /* A-1 — 뒤 3/4 · 두 손 빈손이면 카메라 쪽(왼)팔만, 카메라 쪽 팔이 소품을 들면 반응 손 없음 */
  assert.deepEqual(TM.sidesOf({ body: 'rear_3q', head: 'with_body', right: 'natural', left: 'natural' }, false, tree2), ['left'], '뒤 3/4 반응 손은 카메라 쪽 팔');
  assert.deepEqual(TM.sidesOf({ body: 'rear_3q', head: 'with_body', right: 'natural', left: 'prop' }, false, tree2), [], '카메라 쪽 팔이 소품을 들면 반응 손 없음(먼 팔은 안)');
  assert.deepEqual(TM.sidesOf({ body: 'front', right: 'natural', left: 'natural' }, false, tree2), ['right', 'left'], '앞쪽 몸은 그대로');
  /* A-2 · B — 방향 */
  const tags = cut => TM.cutTags(Object.assign({ posture: 'stand', right: 'natural', left: 'natural' }, cut), { tree2 });
  const row = en => ({ en, sit: 'camera', needs: [], forbid: [] });
  assert(!TM.fits(row('she faces the lens squarely, head perfectly straight'), tags({ body: 'front_3q', head: 'with_body', turn: 'left' })), 'B — 3/4 컷에 정면 마주함 행 안');
  assert(TM.fits(row('she faces the lens squarely, head perfectly straight'), tags({ body: 'front', head: 'with_body', turn: 'front' })), 'B — 정면 컷엔 된다');
  assert(!TM.fits(row('she has turned her body half away from them'), tags({ body: 'front', head: 'with_body', turn: 'front' })), 'B — 정면 컷에 돌아서는 행 안');
  assert(!TM.fits(row('she turns to the onlookers'), tags({ body: 'rear_3q', head: 'with_body' })), 'A-2 — 뒤 3/4 컷에 돌아서는 행 안');
  assert(!TM.fits(Object.assign(row('her chin dips'), { sit: 'face' }), tags({ body: 'rear_3q', head: 'with_body' })), 'A-2 — 뒤 3/4 컷에 얼굴 행 안');
  assert(!TM.fits(row('a cool sideways look over her shoulder, her face turned three-quarters away'), tags({ body: 'front', head: 'with_body', turn: 'front' })) && TM.fits(row('a cool sideways look over her shoulder, her face turned three-quarters away'), tags({ body: 'rear_3q', head: 'over_shoulder' })), 'B — 어깨 너머 행은 돌아보는 컷만');
  /* F — 소품을 든 컷엔 물건을 쥐여 주는 행 안 */
  assert(!TM.fits(row('{other} holds a small notebook flat against her chest'), ['hold', 'square']) && TM.fits(row('{other} holds a small notebook flat against her chest'), ['square']), 'F — 든 컷엔 새 물건 안');
  /* D · E — 트리 모듈 */
  const t = C2.make({ version: 2, body: tree2.body, head: tree2.head, hands: tree2.hands, postures: tree2.postures, frames: {}, places: { p: ['upright'] }, has: {} }, { places: [{ key: 'p', group: 'g', en: 'a place' }] });
  assert(!C2.situOk(t, { place: 'p', body: 'rear_3q' }, { key: 'undone', front: true }) && C2.situOk(t, { place: 'p', body: 'front' }, { key: 'undone', front: true }) && C2.situOk(t, { place: 'p', body: 'rear_3q' }, { key: 'wet' }), 'D — 앞에서만 보이는 상황은 뒤쪽 몸 컷에 안');
  poseOk = ' · 자세 모순 규칙(A · B · D · F)';
}
console.log('PASS shared: 원본 ' + M.files.length + '개 · 옆 공방 ' + here.length + '곳 사본 ' + n + '개 = 원본 · 즐겨찾기 가득 · 저장 공간' + raised + common + freeOk + poseOk);
