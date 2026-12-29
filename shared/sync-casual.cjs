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

/* 옷 색 더하기(2026-12-28) — 색 표는 공방 코드(prompt-spec.js · 신수 casual-text.js)에 있어 파일 끝에 표시 줄로 싼 블록을 붙인다(core 블록처럼). 블록이 실행될 때
   shades 를 있던 묶음 뒤에, groups 를 여러 색 묶음 앞에 넣는다. 포켓몬(by_hue)은 묶음이 색 갈래라 hue 로 찾고, 묶음 낱말(words)이 없는 글 · 색 둘을 적은 글은 한 색 묶음에 안 넣는다 */
const CB = '/* ── casual-colors begin — style-atelier shared/data/casual-common.json colors 에서 shared/sync-casual.cjs 가 옮긴 것. 손으로 고치지 않는다 ── */', CE = '/* ── casual-colors end ── */';
function colorFile(file, c) {
  const cur = fs.readFileSync(file, 'utf8'), i = cur.indexOf(CB), j = cur.indexOf(CE);
  const body = (i >= 0 && j > i ? cur.slice(0, i) + cur.slice(j + CE.length) : cur).replace(/\s*$/, '\n');
  const at = c.at === 'AtelierCasualText' ? "typeof module === 'object' && module.exports ? module.exports : (typeof self !== 'undefined' ? self : this).AtelierCasualText" : "(typeof window !== 'undefined' ? window : globalThis)." + c.at;
  return body + '\n' + CB + '\n' + `(function (S) {
  var L = S.OUTFIT_COLORS || (S.CASUAL || {}).colors, HUE = ${JSON.stringify(c.by_hue || null)};
  var A = ${JSON.stringify(SRC.colors.shades)};
  var G = ${JSON.stringify(SRC.colors.groups)};
  if (!L) return;
  var by = function (k) { return L.filter(function (g) { return g.key === k; })[0]; };
  var fits = function (g, s) { return g.multi || !g.words || (!/,| and | or /.test(s.en) && g.words.some(function (w) { return new RegExp('\\\\b' + w + '\\\\b').test(s.en); })); };
  var W = ${JSON.stringify(SRC.colors.words || {})}; if (HUE) Object.keys(W).forEach(function (k) { var g = by(k); if (g && g.words) W[k].forEach(function (w) { if (g.words.indexOf(w) < 0) g.words.push(w); }); });
  var used = {}; L.forEach(function (g) { (g.shades || []).forEach(function (s) { used[s.key] = 1; }); });
  var put = function (g, s) { if (g && g.shades && !used[s.key] && fits(g, s)) { used[s.key] = 1; g.shades.push(s); } };
  Object.keys(A).forEach(function (k) { A[k].forEach(function (s) { put(by(k) || (HUE && k !== 'pattern' ? by(HUE[s.hue]) : null), s); }); });
  var at = L.length; L.some(function (g, i) { if (g.line) { at = i; return true; } });
  G.forEach(function (g) { if (by(g.key)) return; var r = { key: g.key, ko: g.ko, en: g.en }; if (HUE) { r.words = g.words; r.card = ''; } r.shades = g.shades; L.splice(at++, 0, r); });
})(${at});
` + CE + '\n';
}

/* 손으로 줄을 맞춘 세계 소품 사전(도시) — 파일 전체 꼴은 그대로 두고 공통 소품만 props 끝에 표준 꼴로. 도구가 넣은 덩어리는 끝에 몰려 있어 다시 돌려도 같다 */
function lineProps(cur, x, keys) {
  const row = k => '  ' + JSON.stringify(k) + ': { "ko": ' + JSON.stringify(x.props[k].ko) + ', "worlds": {\n' + Object.entries(x.props[k].worlds).map(([w, v]) => '   ' + JSON.stringify(w) + ': { "en": ' + JSON.stringify(v.en) + ' }').join(',\n') + ' } }';
  const first = keys.map(k => cur.indexOf('\n  ' + JSON.stringify(k) + ': {')).filter(i => i >= 0), tail = cur.lastIndexOf('\n }');
  const head = cur.slice(0, first.length ? Math.min(...first) : tail).replace(/,\s*$/, '');
  const t = head + ',\n' + keys.map(row).join(',\n') + cur.slice(tail);
  if (JSON.stringify(JSON.parse(t)) !== JSON.stringify(x)) throw new Error('세계 소품 사전에 공통 소품을 넣은 꼴이 어긋났다 — 공통 소품 뒤에 손으로 넣은 것이 있는지 본다');
  return t;
}

function apply(dir, conf) {
  const f1 = path.join(dir, 'data', 'casual-tree.json'), f2 = path.join(dir, 'data', 'casual-tree-v2.json');
  const t1 = read(f1), t2 = read(f2), errs = [];
  const fams = new Set(t1.outfits.map(f => f.key)), alias = conf.alias || {}, famOf = k => alias[k] || k;
  const has = new Set(Object.keys(t2.has || {})), worlds = conf.worlds || [];
  const ofWords = new Set(Object.values((t2.outfit_features || {}).defaults || {}).flat().concat(Object.values((t2.outfit_features || {}).add || {}).flat()));
  /* skip(2026-12-28) — 이미 제 것이 있는 공방은 그 공통 장소 · 사건 · 소품을 받지 않는다(원소 보석 세공대 · 조향실, 포켓몬 사건 · 소품) */
  const skip = { places: [], events: [], props: [], ...(conf.skip || {}) };
  /* 장소 */
  for (const s of SRC.places) {
    if (skip.places.includes(s.key)) continue;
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
    const it = { key: s.key, ko: s.ko, en: s.en }; if (s.low) it.low = true; if (s.cls && (fam.classes || []).some(c => c.key === s.cls)) it.cls = s.cls; it.start_median = true;   /* 새로 더한 옷도 가운데 값에서(2026-12-14) */
    const i = fam.items.findIndex(x => x.key === s.key);
    if (i >= 0) fam.items[i] = it; else fam.items.push(it);
    const add = (s.features || []).filter(x => ofWords.has(x));
    if (t2.outfit_features && t2.outfit_features.add) { if (add.length) t2.outfit_features.add[s.key] = add; else delete t2.outfit_features.add[s.key]; }
    /* drop(2026-12-29) — 갈래 기본 특징 가운데 이 옷엔 없는 것(몸을 덮는 역할극 옷의 allure 등) */
    if (t2.outfit_features && t2.outfit_features.remove) { const d = (s.drop || []).filter(x => (t2.outfit_features.defaults[fam.key] || []).includes(x) && !add.includes(x)); if (d.length) t2.outfit_features.remove[s.key] = d; else delete t2.outfit_features.remove[s.key]; }
  }
  /* 버전2 자세 · 손 · 추천(2026-12-14) — 공방 칸 v2 가 참인 곳만. 원본 열쇠는 원본이 이긴다 */
  if (conf.v2 && SRC.v2) {
    const V = SRC.v2, up = (list, row) => { const i = list.findIndex(x => x.key === row.key); if (i >= 0) list[i] = JSON.parse(JSON.stringify(row)); else list.push(JSON.parse(JSON.stringify(row))); };
    for (const [k, v] of Object.entries(V.has || {})) if (!t2.has[k]) t2.has[k] = v;
    for (const [pl, fs_] of Object.entries(V.place_has || {})) if (t2.places[pl]) for (const x of fs_) if (!t2.places[pl].includes(x)) t2.places[pl].push(x);
    for (const r of V.postures || []) up(t2.postures, r);
    for (const r of V.hands || []) up(t2.hands, r);
    /* 소품(2026-12-28) — modern 이면 공방 칸 modern 의 시대. prop_places 는 그 공방에 있는 소품에 새 장소를 덧붙인다 */
    const okAt = x => x[0] === '@' ? t1.groups.some(g => '@' + g.key === x) : !!t2.places[x];
    for (const r of V.props || []) { if (skip.props.includes(r.key)) continue; const { modern, ...o } = JSON.parse(JSON.stringify(r)); o.places = o.places.filter(okAt); if (modern) o.eras = (conf.modern || conf.eras).slice(); o.start_median = true; up(t2.props, o); }
    for (const [k, ps] of Object.entries(V.prop_places || {})) { const o = t2.props.find(x => x.key === k); if (o) for (const x of ps) if (okAt(x) && !o.places.includes(x) && !o.places.includes('@' + (t1.places.find(p => p.key === x) || {}).group)) o.places.push(x); }
    for (const r of V.prop_uses || []) if (!skip.props.includes(r.prop)) up(t2.prop_uses, r);   /* 소품 동작(2026-12-15 — sig_work: 두 손으로 직업 도구를 쓰는 직업컷, 쥐는 자리는 장면 메모가) */
    for (const [k, ps] of Object.entries(V.hand_postures || {})) { const h = t2.hands.find(x => x.key === k); if (h && h.postures) for (const x of ps) if (!h.postures.includes(x)) h.postures.push(x); }
    /* 사건(2026-12-28) — places 는 그 공방에 있는 장소만(하나도 없으면 뺀다), 특징 낱말은 그 공방 has 에 있는 것만 받는다 */
    for (const r of V.events || []) {
      if (skip.events.includes(r.key)) continue;
      const { modern, ...o } = JSON.parse(JSON.stringify(r));
      if (o.places) { o.places = o.places.filter(okAt); if (!o.places.length) continue; }
      for (const k of ['needs', 'needs_any', 'not_has']) for (const x of o[k] || []) if (!has.has(x)) errs.push(`사건 ${o.key}: 이 공방에 없는 장소 특징 ${x}`);
      if (modern) o.eras = (conf.modern || conf.eras).slice();
      up(t2.events, o);
    }
    for (const r of V.presets || []) {
      const row = JSON.parse(JSON.stringify(r));
      if (row.places) { row.places = row.places.filter(x => t2.places[x]); if (!row.places.length) { const i = t2.presets.findIndex(x => x.key === row.key); if (i >= 0) t2.presets.splice(i, 1); continue; } }
      up(t2.presets, row);
    }
  }
  /* 옷 꾸밈 · 겨울 자리(2026-12-28) — outfit_style.axes.<축>.options 에 열쇠 단위로(modern 이면 그 공방 비니의 시대 칸), style_set 은 있던 값에 칸만 더하고, style_rates 는 축 칸.
     winter_wear 는 통째로 — items 는 원본 목록 + winter 를 단 공통 옷 가운데 그 공방에 있는 것, 자리는 그 공방에 있는 것만. 버전2 weather_awkward 의 한여름 줄(⚠)에도 넣는다 */
  const OS = t2.outfit_style && t2.outfit_style.axes, itemKeys = new Set(t1.outfits.flatMap(f => f.items.map(i => i.key)));
  if (conf.v2 && OS && SRC.style) {
    for (const [ax, rows] of Object.entries(SRC.style)) { if (!Array.isArray(rows) || !OS[ax]) continue;
      for (const r of rows) {
        const o = JSON.parse(JSON.stringify(r));
        if (o.fams) { o.fams = [...new Set(o.fams.map(famOf))].filter(k => fams.has(k)); if (!o.fams.length) continue; }
        if (o.place_any) { o.place_any = o.place_any.filter(x => has.has(x)); if (!o.place_any.length) delete o.place_any; }
        if (o.modern) { delete o.modern; const b = OS.acc.options.find(x => x.key === 'beanie'); if (b && b.eras) o.eras = b.eras.slice(); }
        const i = OS[ax].options.findIndex(x => x.key === o.key);
        if (i >= 0 && OS[ax].options[i].note !== o.note) { errs.push(`꾸밈 ${ax}.${o.key}: 공방에 원래 있던 열쇠와 겹친다`); continue; }
        if (i >= 0) OS[ax].options[i] = o; else OS[ax].options.push(o);
      } }
    for (const [ax, m] of Object.entries(SRC.style_set || {})) for (const [k, v] of Object.entries(m)) { const o = OS[ax] && OS[ax].options.find(x => x.key === k); if (o) Object.assign(o, v); }
    for (const [ax, v] of Object.entries(SRC.style_rates || {})) if (OS[ax]) Object.assign(OS[ax], v);
  }
  if (conf.v2 && SRC.winter_wear) {
    const w = JSON.parse(JSON.stringify(SRC.winter_wear)), okPlace = x => x[0] === '@' ? t1.groups.some(g => '@' + g.key === x) : !!t2.places[x];
    w.fams = w.fams.map(famOf).filter(k => fams.has(k));
    w.items = [...new Set(w.items.concat(SRC.items.filter(i => i.winter).map(i => i.key)))].filter(k => itemKeys.has(k));
    for (const k of ['hot_places', 'cold_places']) w[k] = w[k].filter(okPlace);
    if (w.covered) w.covered = Object.fromEntries(Object.entries(w.covered).filter(([k]) => itemKeys.has(k)));
    t2.winter_wear = w;
    const hot = new Set(w.hot_places.flatMap(x => x[0] === '@' ? t1.places.filter(p => '@' + p.group === x).map(p => p.key) : [x]));
    for (const p of t1.places) if (hot.has(p.key) && p.outfits.some(k => !w.fams.includes(k))) p.outfits = p.outfits.filter(k => !w.fams.includes(k));   /* 겨울 갈래를 받던 더운 자리(사막 길)는 그 갈래를 뺀다 — 안 그러면 고를 옷이 없다 */
    const row = (t2.weather_awkward || []).find(r => r.weather.includes('summer'));
    if (row) { row.outfits = [...new Set(row.outfits.concat(w.fams))]; row.items = [...new Set(row.items.concat(w.items))]; }
  }
  const out = [[f1, t1], [f2, t2]];
  if (conf.colors && SRC.colors) out.push([path.join(dir, conf.colors.file), colorFile(path.join(dir, conf.colors.file), conf.colors)]);
  /* 세계 소품 사전(도시 · 신수 data/world-props.json) — 원본 world_props 의 세계 가운데 그 공방이 쓰는 것만. 도시 파일은 손으로 줄을 맞춰 두어 끝에만 넣는다 */
  if (conf.world_props && SRC.v2.world_props) {
    const f = path.join(dir, conf.world_props), cur = fs.readFileSync(f, 'utf8'), x = JSON.parse(cur), ws = new Set(worlds.concat((conf.extra_worlds || {}).worlds || [])), plain = cur === text(x);
    for (const [k, v] of Object.entries(SRC.v2.world_props)) x.props[k] = { ko: v.ko, worlds: Object.fromEntries(Object.entries(v.worlds).filter(([w]) => ws.has(w))) };
    out.push([f, plain ? text(x) : lineProps(cur, x, Object.keys(SRC.v2.world_props))]);
  }
  /* 버전1 표에 없는 세계 글(신수 general_worlds) */
  if (conf.extra_worlds) {
    const fx = path.join(dir, conf.extra_worlds.file), x = read(fx), box = x[conf.extra_worlds.key] || (x[conf.extra_worlds.key] = {});
    for (const s of SRC.places) { const w = {}; for (const k of conf.extra_worlds.worlds) if (s.worlds[k]) w[k] = s.worlds[k]; if (Object.keys(w).length) box[s.key] = w; }
    out.push([fx, x]);
  }
  /* 그려 놓으면 같은 곳(similar_places) — 그 공방에 있는 장소가 둘 이상일 때만 */
  if (conf.similar && SRC.v2.similar_places) {
    const f = path.join(dir, conf.similar), prev = out.find(([g]) => g === f), x = prev ? prev[1] : read(f), box = x.similar_places.groups;
    for (const [k, v] of Object.entries(SRC.v2.similar_places)) { const ps = v.places.filter(p => t2.places[p]); if (ps.length >= 2) box[k] = { places: ps, why: v.why }; else delete box[k]; }
    if (!prev) out.push([f, x]);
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
    const want = typeof o === 'string' ? o : text(o), cur = fs.readFileSync(f, 'utf8');
    if (cur === want) { same++; continue; }
    if (check) { console.log('다름: ' + name + '/' + path.relative(d, f)); bad++; continue; }
    fs.writeFileSync(f, want); wrote++; console.log('썼다: ' + name + '/' + path.relative(d, f));
  }
}
console.log((check ? '검사' : '맞춤') + ': 공방 ' + dirs.length + '곳 · 같음 ' + same + (check ? ' · 다름 ' + bad : ' · 씀 ' + wrote + (bad ? ' · 멈춤 ' + bad : '')));
process.exit(bad ? 1 : 0);
