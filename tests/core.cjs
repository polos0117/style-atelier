/* core — 판마다 원본 vocab.json 꼴 · 가장 새 판의 바꾼 글 · 옆 공방 블록이 가장 새 판과 같은지(있을 때). Run: node tests/core.cjs */
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), VERS = fs.readdirSync(path.join(ROOT, 'core')).filter(d => /^v\d+$/.test(d)).sort((a, b) => +a.slice(1) - +b.slice(1));
const LATEST = VERS[VERS.length - 1], C = JSON.parse(fs.readFileSync(path.join(ROOT, 'core', LATEST, 'vocab.json'), 'utf8'));
for (const v of VERS) assert.equal(JSON.parse(fs.readFileSync(path.join(ROOT, 'core', v, 'vocab.json'), 'utf8')).version, v, v + ' 폴더 판 이름');
assert.equal(C.version, LATEST);
/* v2 (2026-11-11 「넣어주고」) — 긴 얼굴 글. 눈 small · 인상 fierce 는 v1 글 그대로(「그대로 두고」) */
assert(C.VOCAB_EN.face_shape.long.startsWith('gently long oval face'), 'v2 긴 얼굴 글(v8 — 「with a slender jaw」 붙음)');
/* v6 (2026-11-12 「공통으로 다 넣어주면 돼」) — 삼국지에서 만든 체형 두 열쇠 */
assert.equal(C.VOCAB_EN.body.lean_toned, 'lean and toned — a slim, firm waist with softly defined vertical abs and lightly sculpted arms and shoulders, a full bust');
assert.equal(C.VOCAB_EN.body.petite_voluptuous, 'petite and short in stature yet voluptuous — a very full, heavy bust, a narrow waist and generously rounded hips on a small, compact frame, with realistic thighs and legs');
/* v5 (2026-11-11 「진한 빨간 입술은 … 연하게」) */
assert.equal(C.FACE_DESIGN.mark.red_lip, 'a soft rose-red tint on the lips');
/* v4 (2026-11-11 3단계) — 칸 꼴 틀. 공방은 AtelierSpec.CORE_FRAME 으로 읽는다 */
assert(C.FRAME && ['s1', 's2', 's3', 's4', 's5', 'anatomy', 'avoid'].every(k => typeof C.FRAME[k] === 'string' && C.FRAME[k]), 'FRAME 칸');
assert.equal(C.FRAME.s1, '1. STYLE'); assert(C.FRAME.s3.includes('{costume}') && C.FRAME.s3.includes('{genre}') && C.FRAME.avoid.includes('{list}'), 'FRAME 자리 표');
/* v3 (2026-11-11 「정리하는 김에 깔끔하게」) — 각진 얼굴 · 광대 · 웃는 입 글 */
/* v7 (2026-11-20 「이건 지금 고치자」) — 얼굴 낱말에서 크기 말을 빼고 모양 · 방향만(각진 얼굴 · 웃는 입 · 눈 크기 글도) */
/* v8 (2026-11-29 「e넣고 2번만 먼저하자」) — 「of natural size」 를 빼고 모양이 보이는 말로, 넓적해지는 말(넓은 코 · 입 · 얼굴)은 v7 그대로, 눈 크기 보통은 빈 글, 나이 줄에 soft contours 없음 */
assert.equal(C.VOCAB_EN.face_shape.square_soft, 'face with a defined, gently squared jawline and a firm chin, not wide from the front');
assert.equal(C.VOCAB_EN.nose.broad_soft, 'a nose with a soft, rounded tip and natural width');
assert.equal(C.VOCAB_EN.eyes.round_large, 'round, open eyes');
assert.equal(C.VOCAB_EN.eyes.monolid_long, 'long monolid eyes with no visible eyelid crease, fully open with the whole iris visible, not squinting');   /* v12 — 뜬 눈 */
assert.equal(C.VOCAB_EN.face_shape.angular, 'angular face with defined cheekbones, a clean jaw angle and slight hollows under the cheekbones');
assert.equal(C.VOCAB_EN.lips.wide_smile, 'a generous mouth whose corners lift easily');
assert.equal(C.FACE_DESIGN.eye_size.small, 'smaller eyes');
assert(!JSON.stringify(C.VOCAB_EN).includes('of natural size') && !Object.values(C.FACE_DESIGN.age).some(s => /contours/.test(s)), 'v8 — of natural size · soft contours 없음');
assert(!/\bwide (nose|face)|broad nose/.test(JSON.stringify([C.VOCAB_EN.face_shape, C.VOCAB_EN.nose, C.VOCAB_EN.lips])), 'v8 — 넓적해지는 말 없음');
assert.equal(C.FACE_DESIGN.impression.fierce, 'a fierce, wild ferocity');
/* v7 더함(2026-11-23 「다 넣어주고 공방 다 적용해줘」) — 인상 열네 열쇠(섹시 · 도발 · 퇴폐 · 팜파탈 …), 있던 열일곱 글은 그대로 */
assert.equal(Object.keys(C.FACE_DESIGN.impression).length, 31);
assert.equal(C.FACE_DESIGN.impression.seductive, 'a seductive, smouldering allure — a slow, inviting gaze');
assert(!/smirk|laugh|open[- ]mouth|teeth/.test(Object.values(C.FACE_DESIGN.impression).join(' ')), '인상 글에 웃음 · 비웃음 말 없음(입 다문 미소만)');
/* v9 (2026-11-29 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」) — 새 값 · 새 칸 셋, 보조개 없음 */
assert.equal(C.VOCAB_EN.eyes.sleepy, 'sleepy, half-lidded eyes'); assert.equal(C.VOCAB_EN.lips.cat_mouth, 'a cat-like mouth with upturned corners');
assert.deepEqual(Object.keys(C.FACE_DESIGN.cheeks), ['high', 'full', 'lean']); assert.deepEqual(Object.keys(C.FACE_DESIGN.eye_spacing), ['close', 'wide']); assert.deepEqual(Object.keys(C.FACE_DESIGN.eye_detail), ['aegyo_sal', 'long_lashes', 'heavy_lids']);
assert(['cheeks', 'eye_spacing', 'eye_detail'].every(k => C.FACE_DESIGN.param[k]), 'v9 새 칸 param');
assert(!/dimple/.test(JSON.stringify(C)), 'v9 — 보조개 없음(사용자 「보조개는 없는게 낫겠어」)');
/* v10 (2026-11-29 「둘 다 넣어주고」) — 가르마 · 머리 길이 */
assert.deepEqual(Object.keys(C.FACE_DESIGN.parting), ['center', 'off_center', 'deep_side', 'none']); assert.deepEqual(Object.keys(C.FACE_DESIGN.hair_length), ['chin', 'shoulder', 'mid_back', 'waist']);
assert(C.FACE_DESIGN.param.parting && C.FACE_DESIGN.param.hair_length, 'v10 param');
/* v11 (2026-11-29 「응 추천대로해주고」) — 체형 여섯 · 헤어스타일 열둘 */
assert.equal(Object.keys(C.VOCAB_EN.body).length, 24); assert(C.VOCAB_EN.hair.french_braid && C.VOCAB_EN.hair.side_shaved_braid && C.VOCAB_EN.body.wasp_waist, 'v11 열쇠');
/* v12 (2026-11-30 「응 고쳐서 다시 그리는데」) — 길고 가는 눈 낱말은 뜬 눈으로 */
for (const k of ['monolid_long', 'fox', 'phoenix']) assert(/fully open/.test(C.VOCAB_EN.eyes[k]) && /not squinting/.test(C.VOCAB_EN.eyes[k]), 'v12 ' + k);
assert(/eyes open/.test(C.EXPRESSION_DETAIL.half_smile) && !/heavy-lidded/.test(C.FACE_DESIGN.impression.decadent), 'v12 half_smile · decadent');
/* v13 (2026-12-02 「눈 색 작업해줘」) — 평범한 갈색 눈, 노랗게 그리지 않게 */
for (const k of ['dark_brown', 'chestnut_brown', 'soft_brown']) assert(/not amber or gold/.test(C.VOCAB_EN.eye_color[k]), 'v13 ' + k);
assert(C.VOCAB_EN.eye_color.black_brown && C.VOCAB_EN.eye_color.grey_brown && /not yellow/.test(C.VOCAB_EN.eye_color.hazel), 'v13 갈색 · 헤이즐');
for (const t of ['FACE_DESIGN', 'EXPRESSION_DETAIL', 'VOCAB_EN']) assert(C[t] && typeof C[t] === 'object' && Object.keys(C[t]).length, t);
assert(!('head' in C.FACE_DESIGN), 'FACE_DESIGN.head 는 공방 몫');
assert.equal(C.FACE_DESIGN.skin_tone.golden_tan, 'light warm-beige skin with a golden undertone');
assert.equal(C.FACE_DESIGN.eye_size.medium, '', 'v8 — 눈 크기 보통은 빈 글(조립부가 건너뛴다)');
const strings = []; (function walk(o) { for (const v of Object.values(o)) typeof v === 'string' ? strings.push(v) : walk(v); })(C);
assert(strings.every(s => s.trim() === s && (s.length || s === C.FACE_DESIGN.eye_size.medium)), '빈 글 · 앞뒤 빈칸 없음(눈 크기 보통만 빈 글)');
assert(!strings.some(s => /realistically proportioned|golden tan skin/.test(s)) && !Object.values(C.FACE_DESIGN.age).some(s => /cheekbones/.test(s)), '오늘 뺀 말(사실형 눈 비율 · golden tan · 나이 줄의 광대)이 돌아오지 않았다');
let n = 0;
for (const r of ['sam-atelier', 'element-atelier', 'city-atelier', 'pkm-atelier', 'game-atelier', 'book-atelier', 'myth-atelier']) {
  const d = path.join(ROOT, '..', r); if (!fs.existsSync(d)) continue;
  const x = cp.spawnSync('node', [path.join(ROOT, 'core/sync.cjs'), d, '--check'], { encoding: 'utf8' });
  assert.equal(x.status, 0, r + ' 블록이 원본과 다르다\n' + x.stdout); n++;
}
console.log('PASS core: 판 ' + VERS.join(' · ') + ' 꼴 · 옆 공방 ' + n + '곳 블록 = ' + LATEST);
