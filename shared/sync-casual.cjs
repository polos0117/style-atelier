#!/usr/bin/env node
/* 공방 공통 일상컷 장소 · 옷 넣기 — 원본은 shared/data/casual-common.json 하나(2026-12-13, 사용자 「공통 배경이랑 의상도 다른 공방에 넣어줘」).
   shared/sync.cjs(파일 통째 복사)와 달리 각 공방 표(data/casual-tree.json · casual-tree-v2.json)에 열쇠 단위로 합친다 — 공방마다 시대 · 세계 · 옷 갈래 · 장소 특징 낱말이 달라서:
     장소 → 버전1 표 places(같은 묶음의 마지막 일반 장소 뒤). eras 는 공방 칸 eras, worlds 는 공방 칸 worlds 에 든 세계 글만,
            outfits 는 그 공방에 있는 갈래만(workwear 는 공방 칸 alias 로 — 포켓몬 · 신화는 work), 버전2 표 places[열쇠] = 그 공방 has 에 있는 특징만.
            버전1 activities — 원본 acts 의 일 places 에 이 장소 열쇠(버전1 표 검사: 장소마다 하는 일 둘 이상).
            버전1 places 에 두는 까닭 — 계획기 famsAt 이 장소가 받는 옷 갈래를 버전1 outfits 에서 읽는다(버전2 extra_places 는 갈래를 거르지 않는다).
     공방 칸 extra_worlds — 버전1 표에 없는 세계(신수 메카 · 솔라펑크)는 그 공방 파일(file)의 key 아래 [장소 열쇠][세계] 로(신수 general_worlds).
     옷 → 버전1 표 outfits 의 그 갈래 items 끝. 버전2 outfit_features.add[열쇠] = 원본 features 중 그 공방이 쓰는 낱말만.
   원본에 있는 열쇠는 원본이 이긴다(고쳐 다시 돌리면 각 공방 사본이 바뀐다), 원본에 없는 공방 열쇠는 건드리지 않는다. 같은 열쇠인데 묶음 · 갈래가 다른 것이 공방에 있으면 멈춘다 — 원본 열쇠를 바꾼다.

   node shared/sync-casual.cjs [--check] [<공방 폴더> …]   (안 주면 원본 ateliers 전부, 이 저장소 옆 ../<공방>)
     --check  쓰지 않고 같은지만 본다 — 다르면 목록을 찍고 1로 끝난다 */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const HERE = __dirname, SIB = path.join(HERE, '..', '..');
const SRC = JSON.parse(fs.readFileSync(path.join(HERE, 'data', 'casual-common.json'), 'utf8'));
const args = process.argv.slice(2), check = args.includes('--check');
const given = args.filter(a => !a.startsWith('--')).map(d => path.resolve(d));
const CONF = SRC.ateliers;
for (const d of given) if (!CONF[path.basename(d)]) { console.error('원본 ateliers 에 없는 공방: ' + d); process.exit(2); }
const dirs = given.length ? given : Object.keys(CONF).map(a => path.join(SIB, a)).filter(d => fs.existsSync(d));
const read = f => JSON.parse(fs.readFileSync(f, 'utf8')), text = o => JSON.stringify(o, null, 1) + '\n';
const PKEYS = new Set(SRC.places.map(p => p.key));

function apply(dir, conf) {
  const f1 = path.join(dir, 'data', 'casual-tree.json'), f2 = path.join(dir, 'data', 'casual-tree-v2.json');
  const t1 = read(f1), t2 = read(f2), errs = [];
  const fams = new Set(t1.outfits.map(f => f.key)), alias = conf.alias || {}, famOf = k => alias[k] || k;
  const has = new Set(Object.keys(t2.has || {})), worlds = conf.worlds || [];
  const ofWords = new Set(Object.values((t2.outfit_features || {}).defaults || {}).flat().concat(Object.values((t2.outfit_features || {}).add || {}).flat()));
  /* 장소 */
  for (const s of SRC.places) {
    const p = { key: s.key, group: s.group, ko: s.ko, en: s.en, eras: conf.eras.slice(), outfits: s.outfits.map(famOf).filter(k => fams.has(k)) };
    const w = {}; for (const k of worlds) if (s.worlds[k]) w[k] = s.worlds[k];
    if (Object.keys(w).length) p.worlds = w;
    p.start_median = true;   /* 새로 더한 장소 — 계획기가 쓴 장소의 가운데 값에서 센다(안 그러면 안 쓴 값 무게로 한동안 새 장소만 뽑힌다, 2026-12-14) */
    if (!p.outfits.length) { errs.push(`${s.key}: 받는 옷 갈래가 이 공방에 하나도 없다`); continue; }
    const i = t1.places.findIndex(x => x.key === s.key);
    if (i >= 0) t1.places[i] = p;
    else {
      let at = -1; t1.places.forEach((x, j) => { if (x.group === s.group && !x.worlds_only && !PKEYS.has(x.key)) at = j; });
      /* 같은 묶음에 먼저 넣은 공통 장소가 있으면 그 뒤(원본 차례 그대로) */
      t1.places.forEach((x, j) => { if (x.group === s.group && PKEYS.has(x.key) && j > at) at = j; });
      t1.places.splice(at < 0 ? t1.places.length : at + 1, 0, p);
    }
    if ((t2.extra_places || []).some(x => x.key === s.key)) errs.push(`${s.key}: 버전2 extra_places 에 이미 있다`);
    t2.places[s.key] = s.features.filter(x => has.has(x));
    /* 하는 일(버전1 activities places) — 원본 acts 에 든 일에만 이 장소를 적는다(그 공방에 없는 일은 건너뛴다). 묶음(@)으로 오는 일은 따로 적지 않는다 */
    for (const a of t1.activities || []) {
      const want = (s.acts || []).includes(a.key) && !(a.places || []).includes('@' + s.group), i = (a.places || []).indexOf(s.key);
      if (want && i < 0) (a.places = a.places || []).push(s.key);
      if (!want && i >= 0) a.places.splice(i, 1);
    }
  }
  /* 옷 */
  for (const s of SRC.items) {
    const fam = t1.outfits.find(f => f.key === famOf(s.family));
    if (!fam) continue;   /* 그 갈래가 없는 공방(책 공방 작업복)은 건너뛴다 */
    const it = { key: s.key, ko: s.ko, en: s.en }; if (s.low) it.low = true; it.start_median = true;   /* 새로 더한 옷도 가운데 값에서(2026-12-14) */
    const i = fam.items.findIndex(x => x.key === s.key);
    if (i >= 0) fam.items[i] = it; else fam.items.push(it);
    const add = (s.features || []).filter(x => ofWords.has(x));
    if (t2.outfit_features && t2.outfit_features.add) { if (add.length) t2.outfit_features.add[s.key] = add; else delete t2.outfit_features.add[s.key]; }
  }
  /* 버전2 자세 · 손 · 추천(2026-12-14) — 공방 칸 v2 가 참인 곳만. 원본 열쇠는 원본이 이긴다 */
  if (conf.v2 && SRC.v2) {
    const V = SRC.v2, up = (list, row) => { const i = list.findIndex(x => x.key === row.key); if (i >= 0) list[i] = JSON.parse(JSON.stringify(row)); else list.push(JSON.parse(JSON.stringify(row))); };
    for (const [k, v] of Object.entries(V.has || {})) if (!t2.has[k]) t2.has[k] = v;
    for (const [pl, fs_] of Object.entries(V.place_has || {})) if (t2.places[pl]) for (const x of fs_) if (!t2.places[pl].includes(x)) t2.places[pl].push(x);
    for (const r of V.postures || []) up(t2.postures, r);
    for (const r of V.hands || []) up(t2.hands, r);
    for (const r of V.prop_uses || []) up(t2.prop_uses, r);   /* 소품 동작(2026-12-15 — sig_work: 두 손으로 직업 도구를 쓰는 직업컷, 쥐는 자리는 장면 메모가) */
    for (const [k, ps] of Object.entries(V.hand_postures || {})) { const h = t2.hands.find(x => x.key === k); if (h && h.postures) for (const x of ps) if (!h.postures.includes(x)) h.postures.push(x); }
    for (const r of V.presets || []) {
      const row = JSON.parse(JSON.stringify(r));
      if (row.places) { row.places = row.places.filter(x => t2.places[x]); if (!row.places.length) { const i = t2.presets.findIndex(x => x.key === row.key); if (i >= 0) t2.presets.splice(i, 1); continue; } }
      up(t2.presets, row);
    }
  }
  const out = [[f1, t1], [f2, t2]];
  /* 버전1 표에 없는 세계 글(신수 general_worlds) */
  if (conf.extra_worlds) {
    const fx = path.join(dir, conf.extra_worlds.file), x = read(fx), box = x[conf.extra_worlds.key] || (x[conf.extra_worlds.key] = {});
    for (const s of SRC.places) { const w = {}; for (const k of conf.extra_worlds.worlds) if (s.worlds[k]) w[k] = s.worlds[k]; if (Object.keys(w).length) box[s.key] = w; }
    out.push([fx, x]);
  }
  return { out, errs };
}

/* 공방에 원래 있던 다른 것과 열쇠가 겹치면 멈춘다 — 같은 열쇠인데 묶음(장소) · 갈래(옷)가 다르면 원본 것이 아니다 */
let bad = 0, wrote = 0, same = 0;
for (const d of dirs) {
  const name = path.basename(d), conf = CONF[name], alias = conf.alias || {};
  const t1 = read(path.join(d, 'data', 'casual-tree.json'));
  const sp = Object.fromEntries(SRC.places.map(p => [p.key, p])), si = Object.fromEntries(SRC.items.map(i => [i.key, i]));
  const clash = t1.places.filter(p => sp[p.key] && sp[p.key].group !== p.group).map(p => p.key)
    .concat(t1.outfits.flatMap(f => f.items.filter(i => si[i.key] && (alias[si[i.key].family] || si[i.key].family) !== f.key).map(i => i.key)));
  if (clash.length) { console.error(`${name}: 공방에 원래 있던 열쇠와 겹친다 — ${clash.join(' · ')}`); bad++; continue; }
  const { out, errs } = apply(d, conf);
  if (errs.length) { console.error(name + ':\n  ' + errs.join('\n  ')); bad++; continue; }
  for (const [f, o] of out) {
    const want = text(o), cur = fs.readFileSync(f, 'utf8');
    if (cur === want) { same++; continue; }
    if (check) { console.log('다름: ' + name + '/' + path.relative(d, f)); bad++; continue; }
    fs.writeFileSync(f, want); wrote++; console.log('썼다: ' + name + '/' + path.relative(d, f));
  }
}
console.log((check ? '검사' : '맞춤') + ': 공방 ' + dirs.length + '곳 · 같음 ' + same + (check ? ' · 다름 ' + bad : ' · 씀 ' + wrote + (bad ? ' · 멈춤 ' + bad : '')));
process.exit(bad ? 1 : 0);
