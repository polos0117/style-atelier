#!/usr/bin/env node
/* 직업컷 글 × 자세 추천 대조(2026-12-15 — 사용자 작업 지시문 「자세-모순-고치기」 H-1). 공용 원본: 화풍공방 shared/tests/own-check.cjs —
   node shared/sync.cjs 가 삼국 · 원소 · 도시 · 신수 · 포켓몬의 tests/own-check.cjs 로 옮긴다(공방 쪽 사본은 손으로 고치지 않는다).
   data/casual-own.json 의 줄마다 활동 글(activity)의 손 · 자세 · 방향 말을 그 줄 자세 추천(preset — data/casual-tree-v2.json presets) · 소품 동작(use)의 실제 값과 견준다.
   자세 추천 · 손 · 소품 동작의 값을 바꾸면 이 검사가 어긋난 직업컷 줄을 바로 말한다(2026-11-23 kneel_clasp 를 한 손 무릎으로 바꾸고 「hands clasped」 줄 34 가 남았던 것).
   글이 긴 줄은 정규식으로 다 못 잡는다 — 잡히는 것만 막는다. node tests/own-check.cjs [--list] */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), A = path.basename(ROOT).replace(/-atelier$/, '');
const own = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-own.json'), 'utf8')), t2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'casual-tree-v2.json'), 'utf8'));
const by = (l, k) => (l || []).find(x => x.key === k);
const BUSY = k => k && !['natural', 'down', 'out'].includes(k);
function issues(row) {
  const out = [], act = String(row.activity || ''), pr = by(t2.presets, row.preset), u = row.use ? by(t2.prop_uses, row.use) : null;
  if (!pr) return row.preset ? ['추천 없음 ' + row.preset] : [];
  if (row.use && !u) out.push('소품 동작 없음 ' + row.use);
  const fam = (by(t2.postures, pr.posture) || {}).family, hd = by(t2.head, pr.head) || {};
  const R = pr.right, L = pr.left, both = (R && R === L) || (u && u.hands === 'both');
  if (/\bhands? (?:clasped|together|folded)\b/i.test(act) && !both) out.push('두 손 모음 글 · 한 손 추천');
  if (/\bboth (?:hands|arms)\b/i.test(act) && !both && !(BUSY(R) && BUSY(L))) out.push('두 손 글 · 두 손 안 씀');
  if (/\b(?:one |a )?hand (?:at|on) her (?:waist|hip)\b/i.test(act) && R !== 'hip' && L !== 'hip') out.push('허리 손 글 · hip 없음');
  if (/\bkneel/i.test(act) && !/kneel/.test(pr.posture) && fam !== 'low') out.push('무릎 꿇기 글 · ' + pr.posture);
  if (/\b(?:sitting|seated)\b/i.test(act) && !['sit', 'low', 'lie'].includes(fam)) out.push('앉기 글 · ' + pr.posture);
  if (/\b(?:crouch|squat)/i.test(act) && fam !== 'low') out.push('웅크림 글 · ' + pr.posture);
  if (/(?<!as if )\b(?:walking(?! (?:staff|stick|cane|boots|shoes|tour|route|path))|strolling|dashing|jogging)\b|\brunning (?:between|across|down|up|through|along|to|toward|past)\b/i.test(act) && fam !== 'walk') out.push('걷기 글 · ' + pr.posture);
  if (/\b(?:glanc\w* back|look\w* back|glanc\w* over her shoulder|look\w* over her shoulder)\b/i.test(act) && !hd.look_back) out.push('돌아보기 글 · ' + pr.head);
  if (row.prop && !row.use) out.push('도구 글 · 소품 동작 없음');
  /* C-7(2026-12-15) — 시선: 추천 시선이 카메라 · 든 것 · 위인데 글이 다른 데를 본다(「watching the street」 · 「looking down over the city」) */
  const gz = pr.gaze || '';
  if (gz === 'camera' && /(?<!-)\b(?:watching|surveying|eyeing|scanning|looking over|peering out|gazing (?:out|at|into))\b/i.test(act)) out.push('시선 글 · 카메라');
  if (gz === 'at_prop' && /(?<!-)\b(?:looking (?:up|out) at|looking down over|watching the|peering out|gazing out)\b/i.test(act)) out.push('시선 글 · 든 것');
  if (gz === 'up' && /\b(?:looking down|gazing down|peering down)\b/i.test(act)) out.push('시선 글 · 위');
  return out;
}
const rows = [];
for (const [k, v] of Object.entries(own.cards || {})) { const ws = v.worlds || ('activity' in v ? { '-': v } : {}); for (const [w, r] of Object.entries(ws)) rows.push([k + '/' + w, r]); }
const list = [];
for (const [id, r] of rows) { const is = issues(r); if (is.length) list.push(id + ' [' + r.preset + (r.use ? ',' + r.use : '') + '] ' + is.join(' / ') + ' :: ' + String(r.activity).slice(0, 120)); }
/* H-3 — 자세 추천의 한글 이름(ko)이 방향을 빠뜨리지 않게: 어깨 너머 돌아보기(head over_shoulder)는 「돌아 · 어깨 · 뒤」, 뒤쪽 몸(rear_3q · back)은 「뒤 · 돌아 · 등 · 뒷 · 멀어」. 사용자는 한글 이름만 본다.
   jog_env 는 이름을 값(뒤 3/4 + 어깨 너머)에 맞췄다(2026-12-15 사용자 「추천대로 진행」) */
for (const pr of t2.presets || []) {
  const ko = String(pr.ko || '');
  if (pr.head === 'over_shoulder' && !/돌아|어깨|뒤/.test(ko)) list.push('추천 ' + pr.key + ' 한글 이름에 돌아보기 뜻이 없다 :: ' + ko);
  else if (pr.head !== 'over_shoulder' && ['rear_3q', 'back'].includes(pr.body) && !/뒤|돌아|등|뒷|멀어/.test(ko)) list.push('추천 ' + pr.key + ' 한글 이름에 뒷모습 뜻이 없다 :: ' + ko);
}
if (process.argv.includes('--list')) console.log(list.join('\n'));
if (list.length) { console.error('틀림 — 직업컷 글과 자세 추천 · 소품 동작이 어긋난 줄 ' + list.length + '\n  ' + list.slice(0, 20).join('\n  ')); process.exit(1); }
console.log('PASS 직업컷 글 × 자세 추천(' + A + '): ' + rows.length + '줄 — 두 손 모음 · 두 손 · 허리 손 · 무릎 · 앉기 · 웅크림 · 걷기 · 돌아보기 · 시선 · 소품 동작 없음');
