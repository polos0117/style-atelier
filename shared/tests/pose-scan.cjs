#!/usr/bin/env node
/* 조립된 일상컷 지시문의 자세 모순 검사(2026-12-15 — 사용자 작업 지시문 「자세-모순-고치기」 H-2). 공용 원본: 화풍공방 shared/tests/pose-scan.cjs —
   node shared/sync.cjs 가 삼국 · 원소 · 도시 · 신수의 tests/pose-scan.cjs 로 옮긴다(공방 쪽 사본은 손으로 고치지 않는다).
   씨앗을 박은 표본(카드 여섯 × 사는 세계 × 씨앗 하나 — 묶음 여덟 장 + 직업컷)을 계획기(tools/casual-plan.cjs)로 지어, 한 지시문 안에서
   A-1 뒤 3/4 컷의 반응 손이 먼 팔 · A-2 뒤 3/4 컷 반응이 돌아서기 · B 반응 글의 몸 · 고개 방향이 구도 줄과 다름 · C 직업컷 반응이 손을 씀 ·
   D 뒷모습에 앞에서만 보이는 상황 · E 옆모습에 카메라 쪽 소품 동작 · F 「이것만 든다」 컷에 반응이 다른 물건을 쥐여 줌 ·
   G 방향형 컷(staging)의 STAGING 줄 하나 · 손 · 다리 · 받침 줄과 그 줄을 가리키는 글 · 「이것만 든다」 없음(고정형엔 STAGING 없음, 2026-12-17) — 이 하나라도 나오면 1.
   기질 표(temper.json) · 상황 노출 · 소품 동작 · 자세 추천에 새 줄을 더하면 돌린다(각 공방 CLAUDE.md 「검사는 바꾼 만큼만」).
   node tests/pose-scan.cjs [카드 …] [--seed N] */
'use strict';
const path = require('node:path'), assert = require('node:assert');
const ROOT = path.join(__dirname, '..'), A = path.basename(ROOT).replace(/-atelier$/, '');
process.chdir(ROOT);
const C = require(path.join(ROOT, 'tools', 'casual-plan.cjs'));
const SAMPLE = { sam: ['조조', '관흥', '여령기', '유요', '육손', '종회'], element: ['ac', 'hs', 'np', 'fe', 'pa', 'sc'], city: ['jaipur', 'paris-opera', 'beijing', 'mexicocity', 'london-bigben', 'busan-taejongdae'],
  bestiary: ['gumiho', 'kalavinka', 'phoenix', 'siren', 'yali', 'tengu'] };
const argv = process.argv.slice(2), si = argv.indexOf('--seed'), seed = si >= 0 ? Number(argv[si + 1]) : 1;
const cards = argv.filter((x, i) => !x.startsWith('--') && (si < 0 || i !== si + 1));
const keys = cards.length ? cards : SAMPLE[A] || [];
assert(keys.length, '표본 카드가 없다 — 이 공방(' + A + ')은 SAMPLE 에 없다');
const line = (p, h) => (p.match(new RegExp('^' + h + '.*$', 'm')) || [''])[0];
const RULES = {
  A1: (p, x) => x.rear && x.rx && ((/\bher right hand\b/.test(x.rx) && /near arm/.test(x.L)) || (/\bher left hand\b/.test(x.rx) && /near arm/.test(x.R))),
  A2: (p, x) => x.rear && x.rx && /turns to the onlookers|rounded on|squares up to|sneaking a look back|turned her head to watch|turned her shoulders? (?:aside|to)|turns? (?:her face|to face|round)|looks? back/.test(x.rx),
  B: (p, x) => x.rx && !x.rear && !/^EVENT/m.test(p) && (
    (/faces the lens squarely|meets the lens head-on|head straight and square to the lens|facing everything head-on/.test(x.rx) && /three-quarters|tip of her nose point|face turned a little toward/.test(x.comp)) ||
    (/over her shoulder, her face turned three-quarters away|face turned three-quarters away from the lens/.test(x.rx) && /body facing the camera|three-quarters toward/.test(x.comp)) ||
    ((/turned (?:her body )?half away|body (?:still )?angled (?:away|aside|off)|turned her shoulder to|shoulders turned (?:aside|away)|face turned a little aside|turns her face/.test(x.rx)) && /head facing the camera straight on/.test(x.comp))),
  C: (p, x) => x.note && x.rx && /her (?:left|right) hand|both hands/.test(x.rx),
  D: (p, x) => /; back to the camera;|three-quarters away/.test(x.comp) && /right now — .*(?:top half undone|knotted the hem|tie or neck scarf loose|pushed her sleeves up|front zip has come down|flutters her loose neckline)/.test(x.outfit),
  E: (p, x) => /body in side profile/.test(x.comp) && /\b(?:toward|towards|at|to) the (?:camera|lens)\b/.test(x.prop),
  F: (p, x) => /it is all she holds/.test(x.prop) && x.rx && /her phone|half-eaten pastry|whole pastry|plain glass of water|pouch of collected|spare handkerchief|small notebook|written list|\bteacup\b|what she has been making|one small (?:piece|treasure)|small find|small coin|bag strap|something small (?:slipping|behind)|grip on what she was holding/.test(x.rx),
  /* 방향형 컷(scene.staging 'free' — 신수 2026-12-17 4단계, 손 · 다리 · 기대는 곳을 모델에): STAGING 줄이 꼭 하나 · 두 손 · 다리 · 받침 줄 없음 · 빠진 줄을 가리키는 글(「in PROP」 · 가까운 팔 · 먼 팔) 없음 · 「그것만 든다」 없음.
     고정형 컷엔 STAGING 줄이 없다. staging 칸을 안 쓰는 공방은 늘 고정형이라 G2 만 본다 */
  G1: (p, x) => x.stage && ((p.match(/^STAGING:/gm) || []).length !== 1 || /^(?:RIGHT HAND|LEFT HAND|BOTH HANDS|LEGS|SUPPORT):/m.test(p) || /\bin PROP\b|\bnear arm\b|\bfar arm\b|it is all she holds/.test(p)),
  G2: (p, x) => !x.stage && /^STAGING:/m.test(p)
};
const hits = {}, ex = []; let n = 0, stg = 0;
for (const k of keys) {
  const card = C.cardOf(k);
  for (const w of card.worlds) {
    card.world = w;
    const r = C.plan(card, [1, 2, 3, 4, 5, 6, 7, 8], [], { seed });
    const cuts = r.cuts.filter(c => !c.sfree && !c.ofree);
    if (C.ownCut) {
      let s = seed * 97 + 13; const rr = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
      const oc = C.ownCut(card, w, undefined, rr);
      if (oc) { if (C.temperCuts) C.temperCuts(card.key, [oc], [seed, card.key, w, 'own', 'temper'].join('|'), r.cuts); cuts.push(oc); }
    }
    for (const c of cuts) {
      const p = C.record(card, w, c).prompt; n++; if (c.staging === 'free') stg++;
      const x = { stage: c.staging === 'free', comp: line(p, 'COMPOSITION:'), rx: line(p, 'REACTION:'), L: line(p, 'LEFT HAND:'), R: line(p, 'RIGHT HAND:'), prop: line(p, 'PROP:'), note: line(p, 'Scene note:'), outfit: line(p, 'Outfit:') };
      x.rear = /three-quarters away/.test(x.comp) && !/looking back over her own/.test(x.comp);
      for (const [rule, f] of Object.entries(RULES)) if (f(p, x)) { hits[rule] = (hits[rule] || 0) + 1; if (ex.length < 8) ex.push(rule + ' ' + k + '/' + w + '#' + c.n + ' — ' + (x.rx || x.prop || x.outfit).slice(0, 140)); }
    }
  }
}
assert(n > 0, '지시문을 하나도 못 지었다');
assert.deepEqual(hits, {}, '자세 모순 ' + JSON.stringify(hits) + '\n  ' + ex.join('\n  '));
console.log('PASS 자세 모순(' + A + '): 지시문 ' + n + '장(카드 ' + keys.length + ' · 씨앗 ' + seed + ') — A-1 · A-2 · B · C · D · E · F · G 없음' + (stg ? ' · 방향형 ' + stg + '장' : ''));
