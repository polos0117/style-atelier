/* 일상컷 트리 버전2 — data/casual-tree-v2.json 을 읽어 칸마다 고를 수 있는 것을 거른다(2026-10-30, docs/CASUAL_TREE_V2.md).
   시대 → 장소 → 의상 계열 → 옷 → 몸 자세 → 받침 → 프레이밍 → 몸 방향 · 머리 방향 · 카메라 높이 → 오른손 → 왼손 → 소품 동작 → 다리 → 시선.
   시대 · 장소 · 의상 · 옷은 버전1 표(data/casual-tree.json)를 그대로 읽는다 — 하는 일과 장소의 받는 의상은 쓰지 않는다(의상은 시대만 거르고, 어색한 조합은 ⚠ 표시).
   몸 쪽은 장소의 받침(has) · 프레이밍이 보여 주는 부위 · 자세 계열 · 옷의 특징(주머니 · 끈 · 옷깃)이 거른다. 손 칸 둘은 늘 같이 본다 —
   두 손 자세 · 두 손 소품 동작은 다른 손 칸을 잠그고, 같은 데를 두 손이 쓰지 않는다. 오른손 · 왼손은 인물 본인 기준.
   앞 칸을 바꾸면 맞지 않게 된 뒤 칸은 고친다(repair) — 꼭 있어야 하는 칸은 남은 것 중 하나로, 골라도 되는 칸(옷 · 다리 · 시선)은 비운다.
   프레이밍을 넓혀 맞추지 않는다(문서 2절 약속 1): 손 · 다리가 안 보이는 컷이면 손 · 다리 칸을 고치지 프레이밍을 고치지 않는다.
   자세 추천은 칸만 채운다(지시문 문장 없음). 검사기 tools/casual-tree-v2.py 와 같은 규칙이다 — 하나를 고치면 다른 쪽도.
   2026-11-13: 시선은 장소 특징(창 · 하늘)을 본다 · 뒤쪽 몸 방향의 소품은 옆에 내려 드는 것만 · 자세가 받는 손(posture.hands) · 한쪽 손만 되는 손(hand.sides) · 받침의 손별 목록(hands_left · hands_right) ·
   카메라의 자세 계열(camera.families) · 옆모습의 가까운 팔(sideLook) · 덧붙는 표(aux) · 계획기의 빛 고르기(ambience). docs 의 일상컷 검토(원소 docs/casual-review-2026-11-13.md) 6절.
   lib/casual-tree.js(버전1) 뒤에 읽는다(출시 연도 · 아주 예전 기록 변환을 빌린다). 브라우저와 node 둘 다에서 돈다. */
(function (root) {
  'use strict';
  /* weather — 계절 · 날씨(고르지 않으면 AUTO, 사용자 2026-10-30) */
  var ORDER = ['era', 'place', 'weather', 'ofam', 'item', 'posture', 'support', 'frame', 'body', 'head', 'camera', 'right', 'left', 'use', 'legs', 'gaze'];
  /* 손 칸은 비워도 된다(AUTO — 그 손 줄을 싣지 않는다, 사용자 2026-10-30). 「자연스럽게」 는 손 표의 natural */
  var REQUIRED = ['era', 'place', 'ofam', 'posture', 'support', 'frame', 'body', 'head', 'camera'];
  var BODY = ['posture', 'support', 'frame', 'body', 'head', 'camera', 'right', 'left', 'legs', 'gaze'];
  var HANDS_OF = { hold: 'one', raise: 'one', both: 'both' };
  var BODY_FIX = BODY.filter(function (k) { return k !== 'right' && k !== 'left'; });   /* presetOk 가 바로 「안 된다」 할 수 있는 몸 칸(손 둘은 두 손 자세가 뒤에서 맞춰 줄 수 있다) */
  var V1_ONLY = ['act', 'pose', 'orient', 'lens', 'camera', 'preset', 'cat', 'ex', 'catCustom', 'exCustom'];

  /* 열쇠로 줄 찾기 — 표 배열(자세 · 손 · 소품 동작 · 추천 · 장소 …)은 처음 볼 때 열쇠 → 자리 색인을 지어 둔다(2026-12-15 검사 속도 — 계획기 · 조립부가 줄 하나를 찾을 때마다
     배열을 처음부터 훑어, 계획 한 번이 두 배 걸렸다). 같은 열쇠가 둘이면 앞의 것(전과 같다). 줄 수가 바뀐 배열은 색인을 다시 짓고, 찾은 줄의 열쇠가 달라졌으면 훑어 찾는다.
     짧은 배열(몸 방향 · 머리 · 받침 …)과 WeakMap 이 없는 곳은 전처럼 훑는다 */
  var BY_IDX = typeof WeakMap === 'function' && typeof Map === 'function' ? new WeakMap() : null, BY_MIN = 12;
  function by(list, key) {
    if (!list) return null;
    var n = list.length, i;
    if (BY_IDX && n > BY_MIN) {
      var ix = BY_IDX.get(list);
      if (!ix || ix.n !== n) { ix = { n: n, m: new Map() }; for (i = n - 1; i >= 0; i--) ix.m.set(list[i].key, i); BY_IDX.set(list, ix); }
      var at = ix.m.get(key);
      if (at === undefined) return null;
      if (list[at] && list[at].key === key) return list[at];
      BY_IDX['delete'](list);   /* 줄이 그 자리에서 바뀌었다 — 아래에서 훑어 찾고 다음에 다시 짓는다 */
    }
    for (i = 0; i < n; i++) if (list[i].key === key) return list[i];
    return null;
  }
  function has(arr, x) { return (arr || []).indexOf(x) >= 0; }
  /* 두 표를 한 번에 — t = make(버전2 표, 버전1 표) */
  function make(v2, v1) { return { v2: v2, v1: v1 }; }

  var MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
  function memo(t, kind, key, fn) {
    if (!MEMO) return fn();
    var m = MEMO.get(t.v2); if (!m) { m = {}; MEMO.set(t.v2, m); }
    var box = m[kind] || (m[kind] = {});
    return Object.prototype.hasOwnProperty.call(box, key) ? box[key] : (box[key] = fn());
  }

  function era(t, k) { return by(t.v1.eras, k); }
  /* 장소 — 버전1 표의 장소 + 버전2 표의 새 장소(extra_places — 버전1 은 그대로 둔다) */
  function allPlaces(t) { return memo(t, 'allPlaces', '', function () { return t.v1.places.concat(t.v2.extra_places || []); }); }
  function place(t, k) { return memo(t, 'place', k, function () { return by(allPlaces(t), k); }); }
  function family(t, k) { return by(t.v1.outfits, k); }
  function item(t, fam, k) { var f = family(t, fam); return f ? by(f.items, k) : null; }
  function posture(t, k) { return by(t.v2.postures, k); }
  function support(t, k) { return by(t.v2.supports, k); }
  function hand(t, k) { return by(t.v2.hands, k); }
  function leg(t, k) { return by(t.v2.legs, k); }
  /* 다리 줄 글(2026-12-03 사용자 「몸은 뒤를 보고 누웠는데 … 다리도 이상하네」 → 「아 정확히는 다리가 이상한거네」 — 삼국 유선 일상7, 옆으로 누운 몸에 「one knee drawn up, the other leg resting flat」 만 있어
     한쪽 무릎은 세우고 다른 다리는 몸 뒤로 접혀 한 몸으로 안 읽혔다). 누운 자세는 다리 칸의 by_posture(그 자세에서의 글 — 어느 쪽으로 눕고 어느 다리가 위인지)를,
     다리 칸이 비었는데 다리가 보이는 컷이면 자세의 legs_en 을, 몸 방향(가까운 쪽 front · front_3q / 먼 쪽 far)마다 자세의 legs_turn 을 붙인다 */
  function legText(t, scene) {
    var lg = leg(t, scene.legs), po = posture(t, scene.posture), f = frame(t, scene.frame), bd = by(t.v2.body, scene.body);
    if (!f || !f.legs) return '';
    var text = lg ? ((lg.by_posture || {})[scene.posture] || lg.en) : (po && po.legs_en) || '';
    var turn = text && po && po.legs_turn && bd ? (bd.far ? po.legs_turn.far : bd.profile_face ? '' : po.legs_turn.near) : '';
    return text ? text + (turn ? ', ' + turn : '') : '';
  }
  function prop(t, k) { return by(t.v2.props, k); }
  function use(t, k) { return by(t.v2.prop_uses, k); }
  function preset(t, k) { return by(t.v2.presets, k); }
  function frame(t, k) { return k && k !== 'note' ? t.v2.frames[k] || null : null; }
  function lens(t, k) { return (t.v2.lens || {})[k] || ''; }
  var LEG_ITEM = /\b(?:mini ?skirts?|miniskirts?|micro ?skirts?|micro-mini|shorts|hot ?pants|high(?:-leg)? slit|thigh-high|stockings|tights|garters?|leg warmers)\b/i;
  function frameRule(t, k) { return (t.v1.frame_rules || {})[k] || {}; }
  function placeHas(t, k) { return t.v2.places[k] || []; }
  /* 공방마다 다른 규칙은 표의 칸으로(pkm 2026-10-30) — 표에 칸이 없으면 아무것도 안 거른다.
     banned: 안 쓰는 몸 방향 · 프레이밍(버전1 banned.frames 도) · companion: 동료 묶음(버전1 묶음의 companion)에서만 쓰는 손 · 소품 동작, 동료 묶음에서 안 쓰는 프레이밍(not_frames) */
  function bannedV2(t, kind) { return ((t.v2.banned || {})[kind] || []).concat(kind === 'frames' ? (t.v1.banned || {}).frames || [] : []); }
  function companionAt(t, placeKey) { var C = root.AtelierCasualTree; return !!(C && C.companion && C.companion(t.v1, placeKey)); }
  /* 동물이 배경에 나오는 장소(2026-11-23) — 버전2 표의 새 장소(extra_places)도 보고, 묶음은 버전1 표에서 */
  function animalsAt(t, placeKey) { var C = root.AtelierCasualTree, p = place(t, placeKey), g = p && C && C.group ? C.group(t.v1, p.group) : null; return !!(p && (p.animals || (g && g.animals))); }
  function isRequired(t, scene) { var C = root.AtelierCasualTree; return !!(C && C.isRequired && C.isRequired(t.v1, scene)); }
  /* 코스튬 필수 컷에 안 쓰는 프레이밍 — 버전1 표의 costume_required.not_frames(버전1 모듈 costumeNo) */
  function costumeNo(t, scene, frame) { var C = root.AtelierCasualTree; return !!(C && C.costumeNo && C.costumeNo(t.v1, scene, frame)); }

  /* needs 는 다, needs_any 는 하나 이상, not_has 는 하나도 없게 — 장소의 받침으로 */
  function placeOk(row, hs) {
    var n = row.needs || [], a = row.needs_any || [];
    for (var i = 0; i < n.length; i++) if (!has(hs, n[i])) return false;
    if (row.not_has && row.not_has.some(function (x) { return has(hs, x); })) return false;   /* 있으면 안 되는 특징(2026-11-29 — 배 위 aboard 에선 물에 몸 담그기 · 물에 뜨기 없음) */
    return !a.length || a.some(function (x) { return has(hs, x); });
  }
  /* 장소 목록 — * 는 모든 장소, @묶음 은 그 묶음의 모든 장소, #특징 은 그 특징이 있는 모든 장소, !장소 · !#특징 · !@묶음 은 뺀다 */
  function expand(t, refs) {
    var out = [], drop = [];
    (refs || []).forEach(function (k) {
      if (k === '*') allPlaces(t).forEach(function (p) { out.push(p.key); });
      else if (k.charAt(0) === '@') allPlaces(t).forEach(function (p) { if (p.group === k.slice(1)) out.push(p.key); });
      else if (k.charAt(0) === '#') allPlaces(t).forEach(function (p) { if (has(placeHas(t, p.key), k.slice(1))) out.push(p.key); });   /* #특징 — 그 특징이 있는 모든 장소(2026-11-27 모자 · 안경 소품 #sky) */
      else if (k.slice(0, 2) === '!#') allPlaces(t).forEach(function (p) { if (has(placeHas(t, p.key), k.slice(2))) drop.push(p.key); });
      else if (k.slice(0, 2) === '!@') allPlaces(t).forEach(function (p) { if (p.group === k.slice(2)) drop.push(p.key); });
      else if (k.charAt(0) === '!') drop.push(k.slice(1));
      else out.push(k);
    });
    return out.filter(function (k, i) { return out.indexOf(k) === i && drop.indexOf(k) < 0; });
  }
  /* 그 장소 · 시대에 나오는 소품인가(휴대폰은 지금 현실만) */
  /* since — 출시 당시 시대면 그 해부터 있는 소품만(휴대용 게임기 1989) */
  function propAt(t, p, placeKey, eraKey, game) {
    if (!p || (p.eras && eraKey && !has(p.eras, eraKey))) return false;
    var y = eraKey === 'release' && p.since ? year(t, game) : null;
    if (y && p.since > y) return false;
    return has(memo(t, 'propPlaces', p.key, function () { return expand(t, p.places); }), placeKey);
  }
  /* 가까운 컷(버전1 frame_rules.no_orients 에 등 쪽) — 뒤쪽 몸 방향(far)을 받지 않는다 */
  function farBanned(t, f) { return has(frameRule(t, f).no_orients, 'back'); }
  /* 옷의 특징 — 계열 기본값 + 옷마다 더하기 · 빼기. 옷을 안 골랐으면 계열 기본값 */
  function features(t, ofam, itemKey) {
    var F = t.v2.outfit_features || {}, out = ((F.defaults || {})[ofam] || []).slice();
    if (itemKey) {
      ((F.add || {})[itemKey] || []).forEach(function (x) { if (!has(out, x)) out.push(x); });
      out = out.filter(function (x) { return !has((F.remove || {})[itemKey], x); });
    }
    return out;
  }
  /* 장면의 옷 특징 — 「옷 직접 쓰기」 글이 있으면 고른 옷의 특징은 쓰지 않는다(글이 옷을 바꾼다, 검토 2026-10-30:
     청바지 + 「주머니 없는 드레스」 글 + 주머니에 손). 그때는 사람이 표시한 특징(ofeat)만 */
  /* glasses — 옷이 아니라 장면의 「안경」 표시(ofeat). 안경을 쓴 장면에서만 「안경 고쳐 쓰기」 */
  var FEATURES = ['pocket', 'strap', 'collar', 'glasses', 'cleavage', 'sportswear', 'swimsuit', 'underlayer', 'allure', 'undies', 'heels', 'legwear'];   /* allure · undies · heels · legwear(2026-11-27 사용자 「도발적이고 뇌쇄적인 포즈나 의상」 — 핀업 자세 · 속옷 위로 윗옷 입고 벗기 · 하이힐 · 스타킹) */   /* cleavage · sportswear · swimsuit · underlayer(2026-11-25) — 가슴 사이 물건 · 요가 · 조깅 · 헤엄 · 공기매트 · 무기 · 갑옷 손질(삼국지) */
  function sceneFeatures(t, scene) {
    if (String(scene.outfit || '').trim()) return (scene.ofeat || []).filter(function (x) { return has(FEATURES, x); });
    var chosen = scene.cosplay && scene.cosplay.outfit;
    if (chosen && chosen.key === scene.item && Array.isArray(chosen.features)) return chosen.features.filter(function (x) { return typeof x === 'string'; }).concat(has(scene.ofeat, 'glasses') ? ['glasses'] : []);
    return features(t, scene.ofam, scene.item).concat(has(scene.ofeat, 'glasses') ? ['glasses'] : []);
  }
  /* 알아볼 거리를 손에 들 수 있나 — 설계표 signature_hold(들 수 있는 것의 번호). 장소 · 풍경은 배경에 남는다(검토 2026-10-30:
     데이브 더 다이브 「블루 홀의 깊고 푸른 바다」 를 가슴 높이에 들었다). 고른 알아볼 거리가 장소면 소품으로 쓰지 않는다. 게임 없이(검사기 견주기) 부르면 된다고 본다 */
  function signatureHold(game, scene) {
    if (!game) return true;
    if (scene && scene.ownProp) return true;   /* 캐릭터만의 컷 — 그 직업의 도구를 「그 물건」 자리로 든다(2026-11-13) */
    var hold = game.signature_hold || [], pr = String(scene.prop || '');
    if (!hold.length || pr === 'none') return false;
    return !/^\d+$/.test(pr) || has(hold, Number(pr));
  }
  /* 겨울 옷 자리(2026-12-28 사용자 「드레스, 털옷,털모자,목도리,귀마개,장갑 등등」) — 표 winter_wear(없는 공방은 아무것도 안 거른다).
     winterItem — 겨울 옷인가(갈래 fams 전부 · items). hotPlace — 물가 · 목욕 · 한여름 자리(hot_places). hotSeason — 계절 · 날씨 열쇠가 더운 철(hot_season 정규식).
     coldCut — 추운 장면: 늘 추운 자리(cold_places)이거나 겨울 옷을 입은 컷. 더운 철 · hotPlace 면 아니다 */
  function winterItem(t, ofam, itemKey) { var w = t.v2.winter_wear; return !!w && (has(w.fams, ofam) || (!!itemKey && has(w.items, itemKey))); }
  /* 덮는 옷(2026-12-29) — 표 winter_wear.covered { 옷 열쇠: 노출 단계 }. 산타 롬퍼 · 북극곰 점프수트 · 긴소매 수영복처럼 몸을 덮는 재단이 노출 갈래에 들어와도 지시문이 「깊은 목선 · 가장 드러난 판」 을 시키지 않는다 — 노출 축을 그 단계로 낮추고 상황 노출 · 드러내기 · 비치는 데니어를 뺀다(놀이터 kidsScene 과 같은 꼴) */
  function coveredLevel(t, scene) { var c = (t.v2.winter_wear || {}).covered; return (c && scene && scene.item && c[scene.item]) || ''; }
  function coverScene(t, scene) {
    var lv = coveredLevel(t, scene), ax = (scene && scene.axes) || {}; if (!lv) return scene;
    if (ax.skin_exposure !== 'low') scene.axes = Object.assign({}, ax, { skin_exposure: lv });
    ['situ', 'ofreeSitu', 'expose', 'denier'].forEach(function (k) { if (scene[k]) scene[k] = ''; });
    return scene;
  }
  function hotPlace(t, place) { var w = t.v2.winter_wear; return !!w && !!place && has(memo(t, 'winter', 'hot', function () { return expand(t, w.hot_places || []); }), place); }
  function hotSeason(t, scene) { var w = t.v2.winter_wear; return !!w && !!w.hot_season && new RegExp(w.hot_season, 'i').test([scene.season, scene.weather, scene.cityWeather].filter(Boolean).join(' ').replace(/_/g, ' ')); }
  /* 계절 열쇠 목록 → 겨울 옷에 맞는 것만: 추운 철(cold_season)이 있으면 그것, 없으면 더운 철만 뺀 것, 그것도 없으면 그대로 */
  function winterSeasons(t, keys) {
    var w = t.v2.winter_wear || {}, cold = w.cold_season ? keys.filter(function (k) { return new RegExp(w.cold_season, 'i').test(k.replace(/_/g, ' ')) && !hotSeason(t, { season: k }); }) : [], mild = keys.filter(function (k) { return !hotSeason(t, { season: k }); });
    return cold.length ? cold : mild.length ? mild : keys;
  }
  function coldCut(t, scene) { var w = t.v2.winter_wear; return !!w && !hotSeason(t, scene) && !hotPlace(t, scene.place) && (has(w.cold_places, scene.place) || winterItem(t, scene.ofam, scene.item)); }
  /* 계절 · 날씨와 옷의 어색한 조합(⚠) — 거르지 않고 표시만 */
  function weatherAwkward(t, weather, ofam, itemKey) {
    if (!weather) return [];
    return (t.v2.weather_awkward || []).filter(function (r) { return has(r.weather, weather) && (has(r.outfits, ofam) || (itemKey && has(r.items, itemKey))); });
  }
  /* 어색한 조합(⚠) — 거르지 않고 표시만. 맞는 줄들 */
  function awkward(t, ofam, placeKey) {
    return (t.v2.awkward || []).filter(function (r, i) { return has(r.outfits, ofam) && has(memo(t, 'awkPlaces', i, function () { return expand(t, r.places); }), placeKey); });   /* 줄마다 장소 펼치기는 한 번(속도) */
  }
  function year(t, game) { var C = root.AtelierCasualTree; return C && C.year ? C.year(t.v1, game) : null; }
  function propSides(scene) { return (scene.right === 'prop' ? 1 : 0) + (scene.left === 'prop' ? 1 : 0); }
  function other(side) { return side === 'right' ? 'left' : 'right'; }

  /* 소품 동작이 지금 장면에 맞나 — n 은 소품을 쓰는 손 수(없으면 장면에서 센다) */
  function useFits(t, scene, u, n, game) {
    var f = frame(t, scene.frame), p = prop(t, u && u.prop);
    n = n == null ? propSides(scene) : n;
    if (!u || !f || !p || !n) return false;
    if ((p.slot || u.wear) && !wearFits(t, scene, p, u)) return false;   /* 모자 · 안경 소품(2026-11-27) — 이미 쓴 모자 · 안경 · 옷 글과 겹치지 않게, 쓰고 있는 동작은 장소 · 시간대도 */
    /* 뒤쪽 몸 방향(far)에선 옆에 내려 드는 동작(hips)만 — 가슴 · 얼굴 높이는 등 뒤라 안 보여 팔이 하나 더 나왔다(원소 f 메카 일상3 「three arms」, 2026-11-13) */
    var bdU = by(t.v2.body, scene.body);
    if (bdU && bdU.far && u.zone !== 'hips') return false;
    /* 카메라 쪽으로 내미는 · 겨누는 동작(「toward the camera」 — 건배 · 수박 내밀기 · 전단 · 물총 · 의자 돌리기)은 몸이 정면 · 3/4 정면일 때만 — 옆모습은 얼굴이 옆인데 팔만 카메라로 꺾였다(2026-12-15 자세 모순 고치기 E). 표에 칸이 없어도 글로 본다 */
    if (bdU && bdU.profile_face && (u.to_camera || /\b(?:toward|towards|at|to) the (?:camera|lens)\b/i.test(String(u.en || '')))) return false;
    if (HANDS_OF[u.kind] !== u.hands || u.hands !== (n === 2 ? 'both' : 'one')) return false;
    if (u.own_only && !scene.ownProp) return false;   /* 직업컷만 쓰는 동작(sig_work — 손 자리는 장면 메모가 정한다, 2026-12-15 자세 모순 C-4) */
    if (scene.kind && u.kind !== scene.kind) return false;
    /* 추천이 소품 동작을 못박으면(presets[].uses) 그 동작만 — 「퉁소 불기」 추천에 찻잔이 잡혔다(2026-11-26) */
    var pu = scene.preset && preset(t, scene.preset);
    if (pu && pu.uses && !has(pu.uses, u.key)) return false;
    if (!has(u.frames, scene.frame) || !has(u.postures, scene.posture) || !has(f.zones, u.zone)) return false;
    if (scene.gaze && u.gaze && u.gaze !== scene.gaze) return false;
    if (scene.gaze === 'into_prop' && u.gaze !== 'into_prop') return false;
    /* 입 주변처럼 같은 공간을 손 자세와 같이 쓰지 않는다(입술에 검지 + 잔을 입에) */
    if (u.space && ['right', 'left'].some(function (s) { var h = scene[s] !== 'prop' && hand(t, scene[s]); return h && h.space === u.space; })) return false;
    if (p.signature && !signatureHold(game, scene)) return false;
    /* 옷 특징이 있어야 하는 동작(2026-11-25 — 가슴 사이에 물건 끼우기는 목선이 열린 옷 cleavage, 공기매트는 수영복 swimsuit) · 그 장소 특징이면 안 되는 동작(not_has — 놀이터 k_kids).
       표에 칸이 없으면 안 거른다 */
    if (u.outfit && !has(sceneFeatures(t, scene), u.outfit)) return false;
    if (u.not_has && u.not_has.some(function (x) { return has(placeHas(t, scene.place), x); })) return false;
    if (u.companion && !companionAt(t, scene.place)) return false;
    /* 동작에도 장소가 붙을 수 있다 — 역할이 있는 동작(pkm 직업 현장)은 그 현장에서만. 소품이 여러 곳에 나와도 */
    if (u.places && !has(memo(t, 'usePlaces', u.key, function () { return expand(t, u.places); }), scene.place)) return false;
    /* 동작의 받침 — 탁자 위 책장 넘기기 · 작업대에서 반죽(needs_any) */
    if (!placeOk(u, placeHas(t, scene.place))) return false;
    return propAt(t, p, scene.place, scene.era, game);
  }
  function uses(t, scene, n, game) { return t.v2.prop_uses.filter(function (u) { return useFits(t, scene, u, n, game); }); }
  function anyUse(t, scene, n, game) { return t.v2.prop_uses.some(function (u) { return useFits(t, scene, u, n, game); }); }   /* 하나라도 맞나(속도) */

  /* 왜 못 고르나 — 고를 수 있으면 null. { code, ... } — 말은 부르는 쪽 낱말 표가 쥔다(이 모듈엔 말이 없다).
     code: unknown(없는 열쇠) · era(그 시대에 없다) · year(그 해엔 없던 곳) · place(장소에 받침이 없다 — needs) · posture(그 자세가 안 받는다) ·
           banned(이 공방은 안 쓴다) · close(가까운 컷에서 안 보이는 옷 · 「화면 밖」 은 가까운 컷만) · far(가까운 컷에 뒤쪽 몸 방향) ·
           zone(그 프레이밍에서 안 보이는 손 자리) · outfit(옷에 주머니 · 끈 · 옷깃이 없다) · both(다른 손과 함께 하는 자세 · 동작) ·
           same(두 손이 같은 데) · chin(두 손이 다 턱) · noprop(맞는 소품 동작이 없다) · nohand(소품을 쓰는 손이 없다) · fit(그 장면엔 안 맞는 소품 동작) ·
           legs(다리가 안 보이는 컷) · feet(발 동작은 전신 · 환경만) · family(자세 계열 밖) · use(소품 동작이 시선을 정한다) ·
           body(그 몸 방향과 같이 못 고르는 머리) · support(받침이 그 손을 막는다 — 두 팔뚝이 몸을 받친다) · back(등이 카메라 쪽인데 고개를 안 돌리고 카메라를 본다) ·
           lookback(뒷모습으로 돌아보는 컷엔 얼굴 · 머리에 대는 손을 안 쓴다) ·
           raised(표 raise_one 이 있으면 — 그 프레이밍엔 두 손을 다 올리지 않는다, 떠다니는 손 · 팔 없는 몸통) ·
           required(필수 갈래 의상엔 안 쓰는 프레이밍 — 버전1 frame_rules 의 not_required) · costume(코스튬 필수 컷엔 안 쓰는 프레이밍 — 버전1 costume_required 의 not_frames) · companion(동료 묶음에서만 · 동료 묶음에선 안 쓰는 프레이밍) */
  function why(t, scene, key, value, game) {
    var f = frame(t, scene.frame), po = posture(t, scene.posture), hs = placeHas(t, scene.place), r;
    switch (key) {
      case 'era': return era(t, value) ? null : { code: 'unknown' };
      case 'place': {
        r = place(t, value);
        if (!r || !t.v2.places[value]) return { code: 'unknown' };
        if (!has(r.eras, scene.era)) return { code: 'era', eras: r.eras.slice() };
        /* 그 세계에만 있는 자리(worlds_only — 조종석은 메카, 비행선은 스팀펑크) · 그 땅의 현장(표 place_lands — 원소: 나라의 갈래가 땅을 정한다). 카드(game.world · game.land)를 모르면 안 거른다 */
        if (r.worlds_only && game && game.world && !has(r.worlds_only, game.world)) return { code: 'era', eras: r.eras.slice() };
        var lands = (t.v2.place_lands || {})[value];
        if (lands && game && game.land && !has(lands, game.land)) return { code: 'era', eras: r.eras.slice() };
        var y = scene.era === 'release' ? year(t, game) : null;
        return y && r.since && r.since > y ? { code: 'year', since: r.since, year: y } : null;
      }
      case 'weather': return by(t.v2.weather, value) ? null : { code: 'unknown' };
      case 'ofam': {
        var e = era(t, scene.era);
        if (!family(t, value)) return { code: 'unknown' };
        if (e && !has(e.outfits, value)) return { code: 'era' };
        /* 의상 계열이 설 수 있는 장소 종류(표 outfit_rules — 수영복은 물가 · 무대, 속옷 · 실내복은 사적인 실내 …, 2026-11-13 「갱도에서 수영복을 입고 누워있는 다거나」). 느슨한 조건만 */
        var orule = (t.v2.outfit_rules || {})[value];
        if (orule && scene.place && t.v2.places[scene.place]) {
          if (!placeOk(orule, hs)) return { code: 'place', needs: (orule.needs || []).concat(orule.needs_any || []) };
          if (orule.not_has && orule.not_has.some(function (x) { return has(hs, x); })) return { code: 'place', needs: [] };
        }
        return null;
      }
      case 'item': {
        r = item(t, scene.ofam, value);
        if (!r) return { code: 'unknown' };
        return (r.low || (scene.ofam !== 'game_cosplay' && LEG_ITEM.test(String(r.en || '')))) && frameRule(t, scene.frame).low === false ? { code: 'close' } : null;   /* + 다리가 특징인 옷(미니 · 반바지 · 높은 트임 · 스타킹)도 가까운 컷엔 안 고른다(2026-12-15 구도 제안 — 그 옷이 보이는 넓은 컷으로) */
      }
      case 'posture': {
        r = posture(t, value);
        if (!r) return { code: 'unknown' };
        if (!placeOk(r, hs)) return { code: 'place', needs: (r.needs || []).concat(r.needs_any || []) };
        /* 옷 특징이 있어야 하는 자세(2026-11-25 — 헤엄 · 공기매트는 수영복 swimsuit, 요가 · 조깅은 운동복 sportswear). 손 칸을 비워도(AUTO) 걸리게 자세에서 본다 */
        return r.outfit && !has(sceneFeatures(t, scene), r.outfit) ? { code: 'outfit', feature: r.outfit } : null;
      }
      case 'support': {
        r = support(t, value);
        if (!r) return { code: 'unknown' };
        if (po && !has(po.supports, value)) return { code: 'posture' };
        return placeOk(r, hs) ? null : { code: 'place', needs: (r.needs || []).concat(r.needs_any || []) };
      }
      case 'frame': {
        if (!frame(t, value)) return { code: 'unknown' };
        if (has(bannedV2(t, 'frames'), value)) return { code: 'banned' };
        if (frameRule(t, value).not_required && isRequired(t, scene)) return { code: 'required' };
        if (costumeNo(t, scene, value)) return { code: 'costume' };
        if (companionAt(t, scene.place) && has((t.v2.companion || {}).not_frames, value)) return { code: 'companion' };
        return po && !has(po.frames, value) ? { code: 'posture' } : null;
      }
      case 'body': {
        r = by(t.v2.body, value);
        if (!r) return { code: 'unknown' };
        if (has(bannedV2(t, 'body'), value)) return { code: 'banned' };
        /* 등을 대고 눕는 자세(기대 눕기 · 공기매트 · 물 위)는 뒤쪽 몸이 안 된다 — 등을 보이려면 몸을 뒤집어야 한다(2026-12-03, 자세 not_bodies) */
        if (po && has(po.not_bodies, value)) return { code: 'posture' };
        return r.far && farBanned(t, scene.frame) ? { code: 'far' } : null;
      }
      case 'head': {
        r = by(t.v2.head, value);
        if (!r) return { code: 'unknown' };
        /* 옆모습 몸에서 고개를 옆으로 돌리면 카메라 쪽 — 몸까지 돌았다(MGS 일상4) */
        if (has(r.not_bodies, scene.body)) return { code: 'body' };
        /* 누운 몸이 등을 다 보이면(back) 어깨 너머 돌아보기는 고개가 반 바퀴 넘게 꺾인다 — 뒤 3/4 에서만(2026-12-03, 자세 lookback_not_bodies) */
        return r.look_back && po && has(po.lookback_not_bodies, scene.body) ? { code: 'posture' } : null;
      }
      case 'camera': {
        r = by(t.v2.camera, value);
        if (!r) return { code: 'unknown' };
        if (r.frames && scene.frame && !has(r.frames, scene.frame)) return { code: 'frame' };   /* 크게 올려다보는 카메라(worm, 2026-11-27)는 다리까지 들어오는 컷만 */
        return r.families && po && !has(r.families, po.family) ? { code: 'family' } : null;
      }
      case 'right': case 'left': return whyHand(t, scene, key, value, game);
      case 'use': {
        r = use(t, value);
        if (!r) return { code: 'unknown' };
        if (!propSides(scene)) return { code: 'nohand' };
        return useFits(t, scene, r, null, game) ? null : { code: 'fit' };
      }
      case 'legs': {
        r = leg(t, value);
        if (!r) return { code: 'unknown' };
        if (!f || !f.legs) return { code: 'legs' };
        if (r.feet && !f.feet) return { code: 'feet' };
        if (po && !has(r.families, po.family)) return { code: 'family' };
        if (r.postures && !has(r.postures, scene.posture)) return { code: 'posture' };
        if (has(r.not_bodies, scene.body)) return { code: 'body' };
        if (r.outfit && !has(sceneFeatures(t, scene), r.outfit)) return { code: 'outfit', feature: r.outfit };   /* 옷 특징이 있어야 하는 다리(2026-11-27 — 발끝에 걸린 하이힐은 heels) */   /* 등을 보이고 걸터앉으면 다리는 난간 너머(dangle_far) — 화면 쪽으로 늘어뜨리면 허리에서 꺾인다(원소 다이아몬드 판타지 일상2, 2026-11-26) */
        return placeOk(r, hs) ? null : { code: 'place', needs: (r.needs || []).concat(r.needs_any || []) };
      }
      case 'gaze': {
        r = by(t.v2.gaze, value);
        if (!r) return { code: 'unknown' };
        /* 창밖은 창이 있는 곳, 위(하늘)는 하늘이 보이는 곳만(2026-11-13 — 금고 · 정유소 마당에서 「창밖을 본다」) */
        if (!placeOk(r, hs)) return { code: 'place', needs: (r.needs || []).concat(r.needs_any || []) };
        var u = use(t, scene.use);
        if (value === 'at_prop' && !u) return { code: 'noprop' };
        /* 들여다보기는 들여다보는 동작(망원경 · 카메라)만 */
        if (value === 'into_prop' && !(u && u.gaze === 'into_prop')) return { code: 'noprop' };
        var bd = by(t.v2.body, scene.body), hd = by(t.v2.head, scene.head);
        if (value === 'camera' && bd && bd.far && !(hd && hd.look_back)) return { code: 'back' };
        return u && u.gaze && u.gaze !== value ? { code: 'use', gaze: u.gaze } : null;
      }
    }
    return null;
  }
  /* 손 칸 — 오른손이 먼저, 왼손은 오른손을 보고 거른다(두 손 자세 · 두 손 소품 동작은 둘이 같은 값) */
  function whyHand(t, scene, side, value, game) {
    var f = frame(t, scene.frame), mate = side === 'left' ? scene.right : '', m = mate && mate !== 'prop' ? hand(t, mate) : null;
    var poH = posture(t, scene.posture), suH = support(t, scene.support);
    /* 자세 글이 팔을 쓰면(앉아 앞으로 기울이기 — 팔뚝이 탁자에, 헤엄 — 두 팔로 젓는다) 그 자세가 받는 손만 · 옆으로 눕기는 깔린 팔이 못 하는 일을 받침이 거른다(2026-11-13) */
    if (poH && poH.hands && !has(poH.hands, value)) return { code: 'posture' };
    if (suH && suH['hands_' + side] && !has(suH['hands_' + side], value)) return { code: 'support' };
    if (value === 'prop') {
      if (mate && mate !== 'prop' && m && m.both) return { code: 'both' };
      /* 오른손은 한 손 동작이 있거나, 왼손도 소품이면 두 손 동작이 있으면 된다 — 왼손이 바뀌어도 오른손 소품 동작이 남게 */
      if (side === 'right') return anyUse(t, scene, 1, game) || (scene.left === 'prop' && anyUse(t, scene, 2, game)) ? null : { code: 'noprop' };
      return anyUse(t, scene, mate === 'prop' ? 2 : 1, game) ? null : { code: 'noprop' };
    }
    var h = hand(t, value);
    if (!h || !f) return { code: 'unknown' };
    if (h.sides && !has(h.sides, side)) return { code: 'support' };
    if (h.zone === 'out') { if (!f.close) return { code: 'close' }; }
    else if (h.zone !== 'any' && !has(f.zones, h.zone)) return { code: 'zone', zone: h.zone };
    if (h.postures && !has(h.postures, scene.posture)) return { code: 'posture' };
    /* 뒷모습으로 어깨 너머 돌아보며 얼굴 · 머리에 손 — 팔이 머리 뒤를 가로질러 늘 이상했다(「난간에서 돌아보기」, 좌우를 적어도 그대로 — 사용자 2026-11-01 「그냥 지금 구도는 갈래에서 없애줘」) */
    var bdL = by(t.v2.body, scene.body), hdL = by(t.v2.head, scene.head);
    if (h.zone === 'face' && bdL && bdL.far && hdL && hdL.look_back) return { code: 'lookback' };
    if (h.companion && !companionAt(t, scene.place)) return { code: 'companion' };
    if (!placeOk(h, placeHas(t, scene.place))) return { code: 'place', needs: (h.needs || []).concat(h.needs_any || []) };
    if (h.outfit && !has(sceneFeatures(t, scene), h.outfit)) return { code: 'outfit', feature: h.outfit };
    var su = support(t, scene.support);
    if (su && su.hands && !has(su.hands, value)) return { code: 'support' };
    if (side === 'left' && mate) {
      if (m && m.both && value !== mate) return { code: 'both' };
      if (h.both && value !== mate) return { code: 'both' };
      if (mate === 'prop' && h.both) return { code: 'both' };
      if (value === mate && !h.both && h.zone !== 'out' && h.zone !== 'any') return { code: 'same' };
      if (/^chin_/.test(value) && /^chin_/.test(mate) && value !== mate) return { code: 'chin' };
      /* 한 손만 올린다 — 표 raise_one { frames, zones }(포켓몬 2026-11-09: 가슴 위 · 얼굴 클로즈업에 두 손을 다 올리면(얼굴 · 가슴 · 머리 위, 또는 소품) 한 팔이 몸에서 떨어져 떠다니거나 팔 없는 몸통이 됐다).
         표에 없으면 안 거른다 — 공방마다 같은 코드, 규칙은 표가 쥔다(2026-11-25 style-atelier shared) */
      var r1 = t.v2.raise_one;
      if (r1 && has(r1.frames, scene.frame) && !h.both && has(r1.zones, h.zone) && (mate === 'prop' || (m && !m.both && has(r1.zones, m.zone)))) return { code: 'raised' };
    }
    return null;
  }

  /* 칸 하나의 고를 거리(열쇠 목록) — 화면 · 랜덤 · 묶음 계획기가 같이 쓴다 */
  function candidates(t, scene, key) {
    switch (key) {
      case 'era': return t.v1.eras.map(function (x) { return x.key; });
      case 'place': return allPlaces(t).map(function (x) { return x.key; });
      case 'weather': return (t.v2.weather || []).map(function (x) { return x.key; });
      case 'ofam': return t.v1.outfits.map(function (x) { return x.key; });
      case 'item': { var f = family(t, scene.ofam); return f ? f.items.map(function (x) { return x.key; }) : []; }
      case 'posture': return t.v2.postures.map(function (x) { return x.key; });
      case 'support': return t.v2.supports.map(function (x) { return x.key; });
      case 'frame': return Object.keys(t.v2.frames).filter(function (k) { return k !== 'note'; });
      case 'body': case 'head': case 'camera': case 'gaze': return t.v2[key].map(function (x) { return x.key; });
      case 'right': case 'left': return t.v2.hands.map(function (x) { return x.key; }).concat(['prop']);
      case 'use': return t.v2.prop_uses.map(function (x) { return x.key; });
      case 'legs': return t.v2.legs.map(function (x) { return x.key; });
    }
    return [];
  }
  /* 그 칸의 고를 거리에 드나 — candidates 와 같은 답(옷 말고는 표가 정해 한 번만 센다) */
  function candidate(t, scene, key, v) {
    if (key === 'item') return has(candidates(t, scene, key), v);
    var box = memo(t, 'cand', key, function () { var o = {}; candidates(t, {}, key).forEach(function (x) { o[x] = true; }); return o; });
    return typeof v === 'string' ? Object.prototype.hasOwnProperty.call(box, v) : has(candidates(t, scene, key), v);
  }
  function choices(t, scene, key, game) {
    return candidates(t, scene, key).filter(function (v) { var row = key === 'item' ? item(t, scene.ofam, v) : null; return !(row && row.legacy && v !== scene.item) && !(row && v !== scene.item && winterItem(t, scene.ofam, v) && hotPlace(t, scene.place)) && !why(t, scene, key, v, game); });
  }

  /* 해방(🔓) 칸은 트리 밖 값이라도 고치지 않는다 — 버전1 과 같다 */
  function unlocked(scene, k) { return !!(scene && scene[k] && has(scene.unlocked, k)); }
  function required(scene, k) { return has(REQUIRED, k) || (k === 'use' && propSides(scene) > 0); }
  function repair(t, scene, game, pick) { return repairUntil(t, scene, game, pick, null, null); }
  /* stop(next, k) 가 참이면 그 칸에서 그만두고 null(presetOk 가 빨리 「안 된다」 를 알게 — 속도만, 2026-11-24).
     early 칸은 지금 값이 안 맞으면(해방 칸이 없을 때 — 고쳐도 그 값으로 못 돌아온다) 고를 거리를 세지 않고 바로 null */
  function repairUntil(t, scene, game, pick, stop, early) {
    var next = Object.assign({}, scene, { treeV: 2 }), first = !pick;   /* 고르는 손이 없으면 첫 값 — 목록을 다 세지 않고 첫 맞는 값만 찾는다(같은 답, 속도) */
    pick = pick || function (list) { return list[0]; };
    /* 따라 해방된 칸(unlockedAuto)은 매번 새로 정한다 — 앞 칸을 트리 안으로 되돌리면 같이 풀린다 */
    var auto = next.unlockedAuto || [];
    if (auto.length) next.unlocked = (next.unlocked || []).filter(function (k) { return auto.indexOf(k) < 0; });
    delete next.unlockedAuto;
    for (var i = 0; i < ORDER.length; i++) {
      if (step(ORDER[i]) === false) return null;
      if (stop && stop(next, ORDER[i])) return null;
    }
    function step(k) {
      if (unlocked(next, k)) return;
      if (k === 'use' && !propSides(next)) { next.use = ''; return; }
      /* 지금 값이 그대로 되면 목록을 다 거르지 않는다 · 골라도 되는 칸은 목록이 필요 없다(속도만 — 결과는 같다, 2026-11-24 계획기가 칸마다 장소 수백 곳을 다시 걸렀다) */
      if (next[k] && candidate(t, next, k, next[k]) && !why(t, next, k, next[k], game)) return;
      if (early && next[k] && has(early, k) && !(next.unlocked || []).length) return false;
      if (required(next, k)) {
        if (first) { var c = candidates(t, next, k); for (var j = 0; j < c.length; j++) if (!why(t, next, k, c[j], game)) { next[k] = c[j]; return; } }
        var list = first ? [] : choices(t, next, k, game);
        if (list.length) { next[k] = pick(list, k); return; }
        /* 앞 칸을 해방해 고를 것이 하나도 안 남으면(거실에서 헤엄 → 물 받침이 없다) 장소 받침만 빼고 맞는 값을 고르고 그 칸도 해방으로 단다 —
           비워 두면 꼭 있어야 하는 칸이 비어 복사가 막혔다 */
        var fb = (next.unlocked || []).length ? candidates(t, next, k).filter(function (v) { var w = why(t, next, k, v, game); return !w || w.code === 'place'; }) : [];
        next[k] = fb.length ? fb[0] : '';
        if (fb.length) { next.unlocked = (next.unlocked || []).concat([k]); next.unlockedAuto = (next.unlockedAuto || []).concat([k]); }
      }
      else if (next[k]) next[k] = '';
    }
    /* 두 손 자세는 두 칸이 같은 값 — 한쪽만 골랐으면(다른 쪽 AUTO) 다른 쪽도 그 값 */
    ['right', 'left'].forEach(function (s) {
      var h = hand(t, next[s]), o = other(s);
      if (h && h.both && next[o] !== next[s] && !unlocked(next, o)) next[o] = next[s];
    });
    /* 옷은 프레이밍보다 먼저 고르지만, 가까운 컷이 허리 아래 옷을 거른다 */
    if (next.item && !unlocked(next, 'item') && why(t, next, 'item', next.item, game)) next.item = '';
    return coverScene(t, next);
  }
  /* 칸 하나를 바꾼다 — 두 손 자세는 다른 손도 같은 값, 두 손 자세를 풀면 다른 손은 다시 고른다.
     두 손 소품 동작에서 한 손을 풀면 남은 손은 소품을 든 채 한 손 동작으로 바뀐다. 손 · 소품을 바꾸면 추천의 소품 꼴은 푼다 */
  function set(t, scene, key, value, game, pick) {
    if (key === 'item' && scene.cosplay) {
      var garment = item(t, scene.ofam, value), cos = Object.assign({}, scene.cosplay);
      if (garment) { cos.cut = garment.cut || String(value).replace(/^gc_(?:modest_)?/, '').split('__')[0]; if (garment.outfit) cos.outfit = JSON.parse(JSON.stringify(garment.outfit)); else delete cos.outfit; scene = Object.assign({}, scene, { cosplay: cos }); }
    }
    var next = Object.assign({}, scene), h;
    next[key] = value;
    if (key === 'right' || key === 'left') {
      var o = other(key), was = hand(t, scene[key]);
      h = hand(t, value);
      if (h && h.both) next[o] = value;
      else if (was && was.both && next[o] === scene[key]) next[o] = '';
      next.use = value === 'prop' || next[o] === 'prop' ? next.use : '';
    }
    if (key === 'right' || key === 'left' || key === 'use') delete next.kind;
    /* 다시 검사가 칸을 고친 뒤에도 추천 그대로인가 — 아니면 추천 표시를 지운다(장소를 바꿔 받침이 사라진 경우까지) */
    var r = repair(t, next, game, pick), p = preset(t, r.preset);
    if (p && !presetSame(p, r)) r.preset = '';
    return r;
  }
  function presetSame(p, scene) {
    return BODY.every(function (k) { return (p[k] || '') === (scene[k] || '') || (k === 'gaze' && !p.gaze); });
  }

  /* 자세 추천 — 칸만 채운다. 소품 꼴(kind)은 남겨 다시 검사가 그 꼴의 소품 동작을 고르게 한다 */
  function applyPreset(t, scene, k) {
    var p = preset(t, k);
    if (!p) return scene;
    var next = Object.assign({}, scene, { preset: k, use: '', kind: p.prop_kind || '' });
    BODY.forEach(function (f) { next[f] = p[f] || ''; });
    if (!next.kind) delete next.kind;
    return next;
  }
  /* 지금 시대 · 장소 · 의상에서 그대로 쓸 수 있는 추천인가(다시 검사가 칸을 하나도 안 고친다) */
  function presetOk(t, scene, k, game) {
    var p = preset(t, k);
    if (!p) return false;
    /* 세계 장면 추천(정령의 샘 · 증기 · 네온 · 무협 · 메카 …)은 그 장소 특징이 있는 곳에서만 — 자세만 맞으면 피팅룸에도 「정령의 샘에 발 담그기」 가 붙었다(2026-11-26) */
    if (scene.place && (p.needs || p.needs_any) && !placeOk(p, placeHas(t, scene.place))) return false;
    if (scene.place && p.places && !has(p.places, scene.place)) return false;   /* 그 장소 이름이 든 추천(presets[].places — 「섬 가장자리에서 구름바다」)은 그곳에서만 */
    /* 몸 칸이 고쳐지면 거기서 「안 된다」(손 둘은 뒤에서 두 손 자세가 맞춰 줄 수 있어 끝까지 본다) */
    var r = repairUntil(t, applyPreset(t, scene, k), game, null, function (next, f) { return has(BODY_FIX, f) && (next[f] || '') !== (p[f] || ''); }, BODY_FIX);
    return !!r && BODY.every(function (f) { return (r[f] || '') === (p[f] || ''); }) && (!p.prop_kind || !!r.use);
  }
  function presets(t, scene, game) { return t.v2.presets.filter(function (p) { return presetOk(t, scene, p.key, game); }); }

  /* 랜덤 — 잠근 칸(locks)은 두고, 시대 · 장소 · 의상 · 옷을 차례로, 몸 쪽은 쓸 수 있는 추천 하나(opts.preset === false 면 칸마다).
     rnd 는 0 이상 1 미만(기본 Math.random) */
  function random(t, scene, game, rnd, locks, opts) {
    rnd = rnd || Math.random; locks = locks || []; opts = opts || {};
    var pickR = function (list) { return list[Math.floor(rnd() * list.length)]; };
    var next = Object.assign({}, scene);
    ['era', 'place', 'ofam', 'item', 'use', 'preset', 'kind'].concat(BODY).forEach(function (k) { if (!has(locks, k)) next[k] = ''; });
    next = repair(t, next, game, pickR);
    if (!has(locks, 'item')) { var its = choices(t, next, 'item', game); next.item = its.length ? pickR(its) : ''; }
    var free = BODY.filter(function (k) { return !has(locks, k); });
    if (opts.preset !== false && free.length === BODY.length) {
      var list = presets(t, next, game);
      if (list.length) return repair(t, applyPreset(t, next, pickR(list).key), game, pickR);
    }
    next = repair(t, next, game, pickR);
    ['legs', 'gaze'].forEach(function (k) {
      if (has(locks, k)) return;
      var c = choices(t, next, k, game);
      next[k] = c.length && rnd() < 0.8 ? pickR(c) : '';
    });
    return repair(t, next, game, pickR);
  }

  /* 버전1 기록 — 하는 일 · 자세 · 방향이 있거나 아주 예전 갈래(cat). 화면은 지시문을 그대로 보이고, 다시 고를 때만 옮긴다 */
  function isV1(scene) { return !!scene && scene.treeV !== 2 && !!(scene.act || scene.pose || scene.orient || scene.cat); }
  function fromV1(t, scene, game) {
    var C = root.AtelierCasualTree, s = scene || {};
    if (s.cat && !s.place && C && C.fromLegacy) s = C.fromLegacy(t.v1, s);
    var L = t.v2.legacy || {}, a = by(t.v1.activities, s.act);
    /* 시대 · 장소 · 의상 · 옷 · 프레이밍 · 표정 · 알아볼 거리(prop) · 추가 연출 · 축은 그대로, 버전1 칸은 지운다 —
       버전1 camera(자유 글) · preset(버전1 추천 조합)은 버전2 의 같은 이름 칸과 뜻이 달라 버린다 */
    var next = Object.assign({}, s, { treeV: 2, era: s.era || 'now' });
    V1_ONLY.forEach(function (k) { delete next[k]; });
    if (a && (L.families || {})[a.family]) next.posture = L.families[a.family];
    [(L.acts || {})[s.act], (L.poses || {})[s.pose], (L.orients || {})[s.orient]].forEach(function (row) { if (row) Object.assign(next, row); });
    if (next.right && !next.left) { var h = hand(t, next.right); if (h && h.both) next.left = next.right; }
    return repair(t, next, game);
  }

  /* 뒤쪽 몸(far)의 카메라 쪽 팔(2026-11-25 사용자 「물건 드는거나 손동작을 지시했을때 팔이 더 생기거나 중간에 잘리는건 뭐때문이지?」 → 「응 진행해줘」) —
     등(back)엔 화면 쪽만 붙고 뒤 3/4(rear_3q)엔 아무것도 없어, 반쯤 돌아선 몸에서 모델이 손을 그리고 싶은 자리에 먼저 그리고 어깨에서 억지로 이어 팔이 하나 더 나오거나 끊겼다.
     일하는 손(소품 · 손짓 — 자연스럽게 · 옆으로 내림 · 화면 밖 말고)이 카메라 쪽 팔, 둘 다 같으면 왼쪽. 옆으로 눕기는 위의 오른쪽. 돌아보는 어깨도 이쪽(backLook) */
  function busyHand(t, scene, s) { var k = scene[s], h = k && k !== 'prop' ? hand(t, k) : null; return k === 'prop' || (!!h && h.zone !== 'any' && k !== 'down' && k !== 'out'); }
  function rearNear(t, scene) {
    if (scene.posture === 'lie_side') return 'right';
    return busyHand(t, scene, 'right') && !busyHand(t, scene, 'left') ? 'right' : 'left';
  }
  /* 뒤쪽 몸의 손 줄 끝말 — 등은 화면 쪽, 뒤 3/4 는 카메라 쪽 팔(통째로 보임) · 먼 팔(몸 뒤로 거의 숨고 손만 엉덩이 옆). 돌아선 몸이라 인물의 좌우 = 화면의 좌우 */
  function rearWhere(t, scene) {
    var bd = by(t.v2.body, scene.body); if (!bd || !bd.far) return null;
    if (bd.face_hidden) return function (s) { return "on the image's " + s + ' side, since her back is to the camera'; };
    var near = rearNear(t, scene);
    return function (s) { return s === near ? "her near arm, on the image's " + s + ' side toward the camera'
      : "her far arm, on the image's " + s + ' side, mostly hidden behind her body — at most its hand shows beside her hip'; };
  }
  /* 일하는 팔은 한 줄로(2026-11-25 같은 물음 — 퍼프 소매 · 큰 리본이 팔꿈치를 덮어 아래팔이 사라지고 바구니 든 손이 따로 나온 팔로 읽혔다).
     옆에 내려 드는 소품(쓰임 zone hips)은 몸 옆에 붙여 — 카메라 쪽으로 내밀면 몸에서 떨어진 팔을 억지로 잇는다 */
  /* 구도 몫(2026-12-15 사용자 구도 제안 「하반신 포함 75%」 → 「수정안에 묶어 진행」) — 묶음 칸 수 n 에 프레이밍을 나눈다(가장 큰 나머지).
     무게: 가까운 컷(얼굴 클로즈업 5 · 가슴 위 8 — 한 무리로 세고 그 안에서 무게대로 하나) 13 · 허리 위 22 · 무릎 위 25 · 전신 25 · 배경 전신 15 — 표 v2.frame_quota 가 있으면 그것.
     여덟 장 → 가까이 1 · 허리 2 · 무릎 2 · 전신 2 · 배경 1, 열한 장 → 1 · 2 · 3 · 3 · 2(같은 날 사용자 「전신 하나를 줄이고 허리 위를 하나 늘려줘」). old(이미 있는 컷)의 프레이밍은 빼고 남은 칸만, pool(쓸 수 있는 프레이밍) 밖은 다른 칸으로 */
  var FRAME_QUOTA = { close: 13, waist_up: 22, three_quarter: 25, full_body: 25, environmental: 15 }, CLOSE_SPLIT = { face_close: 5, chest_up: 8 };
  function frameAlloc(t, n, rnd) {
    var Q = (t && t.v2 && t.v2.frame_quota) || FRAME_QUOTA, ks = Object.keys(Q).filter(function (k) { return k !== 'note'; }), sum = ks.reduce(function (a, k) { return a + Q[k]; }, 0), out = {}, rest = n;
    ks.forEach(function (k) { out[k] = Math.floor(n * Q[k] / sum); rest -= out[k]; });
    ks.slice().sort(function (a, b) { var fa = n * Q[a] / sum - out[a], fb = n * Q[b] / sum - out[b]; return fb - fa || Q[b] - Q[a]; }).slice(0, rest).forEach(function (k) { out[k]++; });
    if (out.close) { var c = out.close; delete out.close; out.face_close = 0; out.chest_up = 0; for (var i = 0; i < c; i++) out[(rnd || Math.random)() * 13 < CLOSE_SPLIT.face_close ? 'face_close' : 'chest_up']++; }
    return out;
  }
  function frameQuota(t, n, old, pool, rnd) {
    rnd = rnd || Math.random; old = old || [];
    var want = frameAlloc(t, n + old.length, rnd), list = [];
    old.forEach(function (c) { if (c && want[c.frame] > 0) want[c.frame]--; });
    Object.keys(want).forEach(function (k) { for (var i = 0; i < want[k]; i++) list.push(k); });
    if (pool) list = list.map(function (k) { return has(pool, k) ? k : (pool.indexOf('full_body') >= 0 ? 'full_body' : pool[0]); });
    while (list.length < n) list.push(pool && pool.length ? pool[Math.floor(rnd() * pool.length)] : 'full_body');
    list = list.slice(0, n);
    /* 작은 계획(세 칸 이상)도 가까운 컷 · 먼 컷 하나씩은(계획기의 NEAR · FAR 규칙) — 몫이 넓은 쪽으로만 나오면 하나를 허리 위로, 가까운 쪽으로만 나오면 하나를 전신으로 */
    var all = old.map(function (c) { return c && c.frame; }).concat(list), NEAR = ['face_close', 'chest_up', 'waist_up'], FAR = ['full_body', 'environmental'];
    var ok = function (k) { return !pool || has(pool, k); };
    if (all.length >= 3 && !all.some(function (k) { return has(NEAR, k); }) && ok('waist_up')) { var a = list.lastIndexOf('three_quarter') >= 0 ? list.lastIndexOf('three_quarter') : list.length - 1; if (a >= 0) list[a] = 'waist_up'; }
    if (all.length >= 3 && !all.some(function (k) { return has(FAR, k); }) && ok('full_body')) { var b = list.lastIndexOf('three_quarter') >= 0 ? list.lastIndexOf('three_quarter') : list.length - 1; if (b >= 0) list[b] = 'full_body'; }
    for (var j = list.length - 1; j > 0; j--) { var m = Math.floor(rnd() * (j + 1)), tmp = list[j]; list[j] = list[m]; list[m] = tmp; }
    return list;
  }
  /* 묶음 규칙의 프레이밍 한도 — 몫보다 하나 더까지(가까운 둘은 몫 무리 수까지) */
  function frameCap(t, n, f) { var a = frameAlloc(t, n, function () { return 0.99; }), close = (a.face_close || 0) + (a.chest_up || 0); return f === 'face_close' || f === 'chest_up' || f === 'detail' ? Math.max(1, close) : (a[f] || 0) + 1; }
  /* 발이 안 보이는 구도의 옷 글(2026-12-15 지시문 검토 — 상반신 컷 Outfit 에 신발 216건): 프레이밍 feet === false 면 신발이 든 조각(쉼표 · and · with 로 나눈)을 뺀다.
     첫 조각(옷 본체)은 남긴다 — 「thigh-high boots over …」 처럼 신발이 본체인 옷은 그대로. 신발 말이 없으면 글자 그대로 */
  var FEET_RX = /\b(?:boots?(?!-cut)|booties|heels|stilettos?|pumps|sandals?|shoes?|sneakers?|trainers|loafers|flats|mules|slippers|wedges|clogs|espadrilles|brogues|oxfords|geta|zori|mary janes)\b/i;
  function fitOutfit(t, frameKey, en) {
    var f = frame(t, frameKey), s = String(en || '');
    if (!f || f.feet !== false || !FEET_RX.test(s)) return s;
    var parts = s.split(/(,\s+|\s+and\s+|\s+with\s+)/), out = [parts[0]];
    for (var i = 1; i < parts.length; i += 2) { var seg = parts[i + 1] || ''; if (!FEET_RX.test(seg)) out.push(parts[i], seg); }
    return out.join('').replace(/(?:,\s*|\s+and\s*|\s+with\s*)+$/, '').replace(/,\s+and\s+/g, ' and ');
  }
  function armText(t, scene, s) {
    if (!busyHand(t, scene, s)) return '';
    if (scene.frame === 'face_close') return '';   /* 얼굴 클로즈업 — 어깨 아래가 화면 밖이라 팔 한 줄은 그릴 데가 없다(2026-12-15 지시문 검토 191건) */
    var u = scene[s] === 'prop' && scene.use ? use(t, scene.use) : null;
    return 'one unbroken arm from shoulder to hand, its forearm never hidden by a sleeve, bow or ornament' + (u && u.zone === 'hips' ? ', the object held close against her side, not pushed toward the camera' : '');
  }

  /* 뒷모습으로 돌아보는 컷(몸 far · 머리 look_back)의 좌우 — 「어깨 너머」 만 적으면 모델이 아무 쪽으로 돌렸다. 왼쪽 어깨로 정하고,
     뒷모습이라 인물의 좌우가 화면의 좌우와 같다는 말을 손 줄에 붙인다(2026-11-01). 얼굴 · 머리에 대는 손은 이 컷에서 못 고른다(whyHand lookback) */
  function backLook(t, scene) {
    var bd = by(t.v2.body, scene.body), hd = by(t.v2.head, scene.head);
    if (!bd || !bd.far || !hd || !hd.look_back) return null;
    /* 옆으로 눕기(lie_side)는 왼쪽으로 눕는다 — 바닥에 깔린 왼 어깨 너머로는 못 돌아본다, 위의 오른 어깨로(2026-11-25 사용자 「앉아서나 누워서도 뒷태가 보이게도 해줘」) */
    var sd = rearNear(t, scene);   /* 일하는 손 쪽 어깨 너머로(카메라 쪽 팔), 옆으로 눕기는 위의 오른쪽 */
    return { side: sd, face: '', arm: '',
      /* 2026-11-25 사용자 「이렇게 뒤돌아보는 자세가 … 자연스럽게 나오는것 같지가 않아」(서서 · 난간에 기대 · 가까이 돌아보는 참고 그림 셋) — 「어깨 너머」 한 마디뿐이라 목만 꺾였다.
         턱이 가까운 어깨 위 · 그 어깨가 살짝 내려옴 · 윗등이 고개를 따라 조금 돎(날개뼈 · 등줄기가 보임) · 엉덩이는 돌아간 채를 적는다(무게 다리는 다리 칸 — 앉은 돌아보기에도 붙으므로) */
      head: 'looking back over her own ' + sd + " shoulder — the shoulder on the image's " + sd + ' side' + (scene.posture === 'lie_side' ? ', the upper one as she lies' : '') + ": her chin comes to rest just above that shoulder, which dips slightly toward the camera, and her upper back turns a little with her head so her shoulder blade and the curve of her spine show, while her hips stay turned away — a natural, unhurried glance back",
      where: function (s) { var w = rearWhere(t, scene); return w ? w(s) : ''; } };
  }

  /* 뒤쪽 몸의 비틀림 막기(2026-11-25 사용자 「몸방향 뒤, 시선 먼곳, 카메라 눈높이 일 때, 자세는 뒷모습을 보이며 걸어가는 자세인데, 상체는 카메라쪽으로 돌아있어서 기괴한 이미지들이 있네」) —
     「back to the camera」 한 마디만 두면 같은 지시문의 가슴골 · 쇄골 노출 · 「얼굴이 자연스럽게」 말에 끌려 모델이 하체는 뒤로, 상체만 앞으로 비틀었다.
     몸이 뒤쪽(far)이면 어깨 · 가슴 · 엉덩이가 한 줄로 돌아가 있다고 못 박고, 노출은 뒤에서 보이는 곳만. 돌아보는 컷(look_back)은 고개와 윗등만 조금 — 가슴이 카메라를 향하게 다 비틀지는 않는다
     (처음엔 「고개 · 목만」 이라 적었는데 등을 보인 채 카메라를 보려면 목만으론 못 돌아 억지 자세가 된다 — 같은 날 고침) */
  function backLock(t, scene) {
    var bd = by(t.v2.body, scene.body), hd = by(t.v2.head, scene.head) || {};
    if (!bd || !bd.far) return '';
    if (hd.look_back) return 'her chest stays turned away — never a full twist that squares her chest to the camera; the look-back comes from her head and a slight turn of her upper back only';
    if (bd.face_hidden) return 'seen from behind — her head, shoulders, back and hips all face away from the camera in one line, no twist at the waist; her face and chest are not shown, and any skin the outfit reveals shows only from behind (shoulders, open back, the backs of her legs)';
    return 'her shoulders, chest and hips turn away from the camera together, no twist at the waist; her chest stays turned away';
  }

  /* 옆모습(profile_face)의 좌우 — 「본인의 오른손」 이 카메라 쪽 팔인지 먼 쪽 팔인지는 몸이 화면 어느 쪽을 보느냐에 달렸는데 글이 안 정해 모델이 아무 쪽이나 골랐다
     (검수 기록의 좌우 뒤바뀜 38장이 거의 옆모습 추천, 2026-11-13). 일하는 손(소품 · 얼굴 · 가슴 · 머리 위 · 허리)이 카메라 쪽 팔이 되게 몸이 보는 쪽을 정한다 —
     오른손이 일하면 화면 오른쪽을 본다(그 사람의 오른쪽 옆이 카메라 쪽). 시선이 화면 왼쪽 · 오른쪽이면 그쪽을 본다 */
  function sideLook(t, scene) {
    var bd = by(t.v2.body, scene.body);
    if (!bd || !bd.profile_face) return null;
    var busy = function (s) { var k = scene[s], h = k && k !== 'prop' ? hand(t, k) : null; return k === 'prop' || (!!h && /^(face|chest|overhead|waist)$/.test(h.zone)); };
    var face = scene.gaze === 'screen_left' ? 'left' : scene.gaze === 'screen_right' ? 'right' : busy('right') === busy('left') && (scene.turn === 'left' || scene.turn === 'right') ? scene.turn : busy('right') || !busy('left') ? 'right' : 'left';   /* 두 손이 같으면 계획기가 나눈 좌우(scene.turn, 2026-11-20) */
    var near = face, far = other(face);
    return { face: face, near: near, far: far,
      body: 'facing the ' + face + ' of the frame, so her own ' + near + ' side is toward the camera',
      where: function (s) { return s === near ? 'her near arm, on the camera side' : 'her far arm, on the side away from the camera'; } };
  }
  /* 고개 · 몸 좌우(scene.turn — 'front' 정면 · 'left' · 'right' 코끝이 향하는 화면 쪽, 2026-11-20 사용자 「도시공방 경복궁 사이버펑크야. 고치려면 공통으로 고쳐줘」).
     GPT 검토 — 시선만 「카메라를 본다」 로 정하고 고개 좌우를 비워 두면, 모델이 붙인 대표컷의 익숙한 얼굴 각도로 채워 한 묶음 얼굴 각도가 다 같았다
     (몸 3/4 은 좌우가 없고, 옆모습은 일하는 손 쪽으로만 돌아 늘 오른쪽). 몸 3/4 · 고개 옆 · 갸웃 · 옆모습은 좌우를, 몸 정면 + 고개 따라감은 정면.
     등 · 뒤 3/4 · 어깨 너머는 따로(backLook) 정해 여기서 다루지 않는다. 계획기가 한 묶음 안에서 덜 쓴 쪽을 고른다(spreadTurns) */
  function turns(t, scene) {
    var bd = by(t.v2.body, scene.body) || {}, hd = by(t.v2.head, scene.head) || {};
    if (!scene.body || bd.far || hd.look_back || (bd.face_hidden && !hd.look_back)) return [];
    if (bd.profile_face) return ['left', 'right'];
    if (scene.body === 'front' && (!hd.key || hd.key === 'with_body')) return ['front'];
    if (scene.body === 'front' && hd.key === 'tilt') return ['front', 'left', 'right'];
    return ['left', 'right'];
  }
  /* 조립부가 COMPOSITION 줄에 싣는 글 — 몸(3/4 일 때) · 고개, 그리고 「각도는 첨부 그림이 아니라 이 줄」. 옆모습은 sideLook 이 몸 쪽을 쓰므로 null */
  function turnText(t, scene) {
    var tu = scene.turn, c = turns(t, scene); if (!tu || c.indexOf(tu) < 0) return null;
    var bd = by(t.v2.body, scene.body) || {}, hd = by(t.v2.head, scene.head) || {}, side = 'the ' + tu + ' of the frame', out = {};
    if (bd.profile_face) return null;
    if (scene.body === 'front_3q') out.body = 'body turned three-quarters, her chest angled toward ' + side;
    if (tu === 'front') out.head = 'head facing the camera straight on, both ears about equally visible';
    else if (hd.key === 'turn_side') out.head = 'head turned so the tip of her nose points toward ' + side;
    else if (hd.key === 'tilt') out.head = 'head tilted slightly, her face turned a little toward ' + side;
    else out.head = 'head turned with her body, the tip of her nose pointing toward ' + side;
    out.lock = 'her head and body angles are set by this line, not taken from the attached image';
    return out;
  }
  /* 계획기 — 한 묶음(scenes)에 좌우를 고르게. old 는 이미 있는 컷(센다). 이미 맞는 값이 있으면 둔다 */
  function spreadTurns(t, scenes, rnd, old) {
    rnd = rnd || Math.random; var used = { front: 0, left: 0, right: 0 };
    (old || []).forEach(function (c) { if (c && used[c.turn] != null) used[c.turn]++; });
    (scenes || []).forEach(function (sc) {
      if (!sc) return; var c = turns(t, sc);
      if (!c.length) { delete sc.turn; return; }
      if (sc.turn && c.indexOf(sc.turn) >= 0) { used[sc.turn]++; return; }
      var min = Math.min.apply(null, c.map(function (k) { return used[k]; })), pool = c.filter(function (k) { return used[k] === min; });
      sc.turn = pool[Math.floor(rnd() * pool.length)]; used[sc.turn]++;
    });
    return scenes;
  }
  /* 실루엣 갈래(2026-11-23 사용자 「같은 필수갈래에서는 의상들 실루엣이 거의 다 비슷」 → 「1단계부터 진행해주고 덜 쓴 것 먼저로 섞어줘」).
     옷 계열에 classes 가 있으면(수영복 · 란제리 — 비키니 · 원피스 · 조형 · 드레이프 · 코르셋 · 하네스 · 겉옷처럼 입는 란제리 …) 옷마다 cls.
     classLean — 후보 옷 가운데 덜 쓴 갈래(그 갈래 옷들의 쓴 횟수 합)의 옷만 남긴다. count(옷 열쇠) → 쓴 횟수. 갈래가 없는 계열은 그대로 */
  function itemClass(t, fam, k) { var it = item(t, fam, k); return (it && it.cls) || ''; }
  function classLean(t, fam, keys, count) {
    var f = family(t, fam); if (!f || !f.classes || !(keys || []).length) return keys || [];
    var use = {}, has = {};
    (f.items || []).forEach(function (it) { if (it.cls) use[it.cls] = (use[it.cls] || 0) + (count ? count(it.key) || 0 : 0); });
    keys.forEach(function (k) { var c = itemClass(t, fam, k); if (c) has[c] = 1; });
    /* 새로 더한 갈래(쓴 횟수 0)는 쓴 갈래들의 가운데 값에서 시작 — 안 그러면 새 갈래만 따라잡을 때까지 연달아 나온다(사용자 「화보쪽을 더 자주나오게 할 필요는 없어」) */
    var used = Object.keys(use).map(function (c) { return use[c]; }).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; });
    if (used.length) { var mid = used[Math.floor(used.length / 2)]; Object.keys(use).forEach(function (c) { if (!use[c]) use[c] = mid; }); }
    var cls = Object.keys(has); if (!cls.length) return keys;
    var min = Math.min.apply(null, cls.map(function (c) { return use[c] || 0; }));
    return keys.filter(function (k) { var c = itemClass(t, fam, k); return !c || (use[c] || 0) === min; });
  }
  /* 자세 추천 넓이(2026-11-23 사용자 「1,2,3 은 해주고」 — 두 손 모으기 · 쉿이 자주 나왔다). 소품 · 받침 · 장소 조건이 없는 추천은 거의 모든 칸의 후보라
     「덜 쓴 것 먼저」 로도 눌리지 않았다(기록에서 평균의 1.4 ~ 2.1 배). presetBreadth — 시대 × 장소 가운데 그 추천이 되는 몫(0 ~ 1, 표마다 한 번 셈).
     presetBias — log2(몫 / 가운데 값), -1 ~ 1.5 로 자름: 계획기가 무게에 2^-bias 를 곱한다(어디서나 되는 추천은 덜, 드문 곳에서만 되는 추천은 더).
     presetOnce — 표 preset_once(두 손 모으기 · 무릎 꿇고 손 모으기 · 쉿)는 한 캐릭터(세 세계 · 묶음 통틀어) 한 장까지 */
  var BREADTH = typeof WeakMap === 'function' ? new WeakMap() : null;
  function presetBreadth(t) {
    var hit = BREADTH && BREADTH.get(t.v2); if (hit) return hit;
    var n = {}, ctx = 0;
    t.v2.presets.forEach(function (p) { n[p.key] = 0; });
    choices(t, {}, 'era', null).forEach(function (era) {
      choices(t, { era: era }, 'place', null).forEach(function (pl) { ctx++; presets(t, repair(t, { era: era, place: pl }, null), null).forEach(function (p) { n[p.key]++; }); });   /* 의상 계열은 한 번만 골라 둔다 — 추천마다 같은 첫 값을 다시 골랐다(같은 답, 속도) */
    });
    var out = {}; for (var k in n) out[k] = ctx ? n[k] / ctx : 0;
    var vals = Object.keys(out).map(function (k) { return out[k]; }).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; });
    out.__median = vals.length ? vals[Math.floor(vals.length / 2)] : 1;
    if (BREADTH) BREADTH.set(t.v2, out);
    return out;
  }
  function presetBias(t, k) {
    var b = presetBreadth(t), v = b[k]; if (!v) return 0;
    return Math.max(-1, Math.min(1.5, Math.log(v / b.__median) / Math.LN2));
  }
  function presetOnce(t, k) { return !!k && ((t.v2 && t.v2.preset_once) || []).indexOf(k) >= 0; }
  /* 옷 꾸밈(2026-11-23 사용자 「같은 의상이라도 색상말고 다른 방법으로 다양화」 → 「1,3,4,5,6번까지해서 공통으로 해줘」) — 표 outfit_style.
     소재(material) · 입은 모양(wear) · 핏(fit) · 겹쳐 입기(layer) · 장신구(acc)를 컷마다 축별로 하나(또는 없음). scene.ostyle = { 축: 열쇠 }.
     styleOpts — 그 컷에서 되는 것(옷 계열 fams · 프레이밍 frames · 옷 글에 needs 가 있고 clash 가 없음 · warm 은 opts.cold(scene) 일 때 · opts.ok(en) 이 참).
     게임 코스프레(계열 cosplay) · 직접 쓴 옷 글(scene.outfit) · 자유 설계 칸(sfree · ofree · xfree)은 꾸미지 않는다 */
  var STYLE_SKIP = /^(game_cosplay)$/;
  function styleBase(t, scene) {
    var fam = family(t, scene.ofam) || {}, it = item(t, scene.ofam, scene.item) || {};
    return { fam: fam, en: [it.en || '', fam.en || ''].join(' ') };
  }
  function styleable(t, scene) {
    if (!scene || !scene.ofam || scene.sfree || scene.ofree || scene.xfree || (scene.outfit && String(scene.outfit).trim())) return false;
    var b = styleBase(t, scene); return !(b.fam.cosplay || STYLE_SKIP.test(scene.ofam));
  }
  function styleOpts(t, scene, axis, opts) {
    var S = (t.v2 && t.v2.outfit_style) || {}, A = (S.axes || {})[axis]; opts = opts || {};
    if (!A || !styleable(t, scene)) return [];
    var en = styleBase(t, scene).en, re = function (s) { return s ? new RegExp(s, 'i') : null; }, ac = re(A.clash);
    if (ac && ac.test(en)) return [];
    return (A.options || []).filter(function (o) {
      if (o.fams && o.fams.indexOf(scene.ofam) < 0) return false;
      if (o.frames && scene.frame && o.frames.indexOf(scene.frame) < 0) return false;
      if (o.eras && scene.era && o.eras.indexOf(scene.era) < 0) return false;
      if (o.worlds && !(opts.world && o.worlds.indexOf(opts.world) >= 0 && (!opts.inWorld || opts.inWorld(scene)))) return false;   /* 세계 원단(2026-12-14) — 그 세계 묶음의 세계 안 컷에서만 */
      if (!wearOk(t, scene, o)) return false;
      var n = re(o.needs), c = re(o.clash);
      if (n && !n.test(en)) return false;
      if (c && c.test(en)) return false;
      /* warm — 추운 장면만(계획기가 준 계절 · 날씨, 늘 추운 자리, 겨울 옷을 입은 컷 — 2026-12-28). cool — 더운 철 · 물가 · 목욕 자리만 빼고 */
      if (o.warm && !((opts.cold && opts.cold(scene) && !hotPlace(t, scene.place)) || coldCut(t, scene))) return false;
      if (o.cool && (hotSeason(t, scene) || hotPlace(t, scene.place))) return false;
      return !opts.ok || opts.ok(o.en, scene);
    });
  }
  /* 쓰는 것 · 걸치는 것의 조건(2026-11-27 사용자 「모자종류,안경등의 종류를 더 늘리고 쓰는것만 아니라 걸치거나 드는 장면 등도」) — 장신구 · 소품이 같이 본다.
     place_needs(다) · place_any(하나 이상) · place_not — 장소 특징(선글라스 · 밀짚모자는 하늘 아래 #sky), not_times — 시간대(밤 · 네온엔 선글라스 안 씀),
     slot — 머리(head) · 눈(eyes) 자리: 머리 연출 「모자」 · 안경 표시 · 고른 소품(props.slot)과 겹치면 안 얹는다(모자 위에 모자, 안경 위에 선글라스) */
  function slotsBusy(t, scene) {
    var out = [], u = scene.use ? use(t, scene.use) : null, p = u ? prop(t, u.prop) : null;
    if (scene.hair === 'hat') out.push('head');
    if (has(scene.ofeat, 'glasses')) out.push('eyes');
    if (p && p.slot) out = out.concat(p.slot);
    return out;
  }
  /* 소품 쪽 — 옷 글에 이미 그 자리 것(모자 · 안경)이 있거나(prop.clash), 머리 연출 「모자」 · 안경 표시 · 고른 장신구(ostyle.acc 의 slot)와 자리가 겹치면 안 든다.
     u.wear — 그 소품을 쓰고 있는 동작(선글라스를 콧등에서 내린다)은 장신구처럼 place_* · not_times 도 본다 */
  function wearFits(t, scene, p, u) {
    var en = styleBase(t, scene).en + ' ' + (scene.outfit || '');
    if (p.clash && new RegExp(p.clash, 'i').test(en)) return false;
    var busy = [], S = (t.v2 && t.v2.outfit_style) || {}, acc = scene.ostyle && scene.ostyle.acc && S.axes && S.axes.acc ? by(S.axes.acc.options, scene.ostyle.acc) : null;
    if (scene.hair === 'hat') busy.push('head');
    if (has(scene.ofeat, 'glasses')) busy.push('eyes');
    if (acc && acc.slot) busy = busy.concat(acc.slot);
    if ((p.slot || []).some(function (x) { return has(busy, x); })) return false;
    return !u.wear || wearOk(t, Object.assign({}, scene, { use: null }), u);
  }
  function wearOk(t, scene, o) {
    if (o.place_needs || o.place_any || o.place_not) {
      var hs = scene.place ? placeHas(t, scene.place) : [];
      if (!placeOk({ needs: o.place_needs, needs_any: o.place_any }, hs)) return false;
      if ((o.place_not || []).some(function (x) { return has(hs, x); })) return false;
    }
    if (o.not_times && scene.time && has(o.not_times, scene.time)) return false;
    if (o.slot) { var busy = slotsBusy(t, scene); if (o.slot.some(function (x) { return has(busy, x); })) return false; }
    return true;
  }
  /* 지시문 말 — 「styled with a soft glossy satin finish, sleeves pushed up to the elbows and a slim leather belt at the waist」. 없으면 ''.
     line 이 붙은 축(무늬 pattern — line 'color')은 여기 안 싣는다 — 옷 색 줄에 엮는다(patternText) */
  function styleText(t, scene) {
    var S = (t.v2 && t.v2.outfit_style) || {}, st = (scene && scene.ostyle) || {}, out = [];
    (S.order || []).forEach(function (ax) { var A = (S.axes || {})[ax], o = A && !A.line && st[ax] ? by(A.options, st[ax]) : null; if (o && o.en) out.push(o.en); });
    if (!out.length) return '';
    return 'styled with ' + (out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0]);
  }
  /* 무늬(2026-11-29 사용자 「갈래나 의상, 색상등을 더 늘릴 수 있음 좋을것 같아」 → 「1~5 다 해줘」 4. 무늬) — 표 outfit_style.axes.pattern(line 'color').
     옷 색 줄에 「in <색> with <무늬>」 로 엮는다 — 줄 수는 그대로. 민무늬(en 없음) · 무늬 없는 옷 · 색 묶음이 그 자체로 무늬(colorKey 'pattern')면 '' */
  function patternText(t, scene, colorKey) {
    var S = (t.v2 && t.v2.outfit_style) || {}, A = (S.axes || {}).pattern, k = scene && scene.ostyle && scene.ostyle.pattern;
    var o = A && k && colorKey !== 'pattern' ? by(A.options, k) : null;
    if (o && o.en) return o.en;
    /* 배색 위치(2026-12-14 — 표 outfit_style.axes.placement, line 'color'): 무늬가 없을 때만 같은 자리에 「with <배색>」. 묶음 색이 그 배색과 안 맞으면(not_colors — 투톤 · 블록 · 무늬 묶음) 안 싣는다 */
    var P = (S.axes || {}).placement, pk = scene && scene.ostyle && scene.ostyle.placement, po = P && pk ? by(P.options, pk) : null;
    if (!po || !po.en || (colorKey && (P.not_colors || []).indexOf(colorKey) >= 0)) return '';
    return po.en;
  }
  /* 한 묶음 — 축마다 rate 몫으로 얹고, 묶음 + 앞 기록(old)에서 덜 쓴 것부터. 맞는 꾸밈(이미 있는 scene.ostyle)은 둔다 */
  function spreadStyles(t, scenes, rnd, old, opts) {
    rnd = rnd || Math.random; opts = opts || {};
    var S = (t.v2 && t.v2.outfit_style) || {}, used = {};
    (S.order || []).forEach(function (ax) { used[ax] = {}; });
    (old || []).forEach(function (c) { var st = (c && c.ostyle) || {}; for (var ax in st) if (used[ax]) used[ax][st[ax]] = (used[ax][st[ax]] || 0) + 1; });
    (scenes || []).forEach(function (sc) {
      if (!sc) return;
      if (!styleable(t, sc)) { delete sc.ostyle; return; }
      var st = {}, prev = sc.ostyle || {};
      (S.order || []).forEach(function (ax) {
        var A = S.axes[ax], ok = styleOpts(t, sc, ax, opts);
        /* excl(2026-12-14 배색 위치) — 그 축들 가운데 글이 있는 값이 이미 얹혔으면 이 축은 안 얹는다(무늬와 배색 위치가 한 줄에 겹치지 않게) */
        if ((A.excl || []).some(function (x) { var B = S.axes[x], o = B && st[x] ? by(B.options, st[x]) : null; return !!(o && o.en); })) ok = [];
        var keys = ok.map(function (o) { return o.key; });
        if (prev[ax] && keys.indexOf(prev[ax]) >= 0) { st[ax] = prev[ax]; used[ax][st[ax]] = (used[ax][st[ax]] || 0) + 1; return; }
        if (!keys.length || rnd() >= (A.rate == null ? 0.5 : A.rate)) return;
        /* 세계 원단 몫(2026-12-14 사용자 「재질은 100% 다 그 세계쪽으로 몰기보다는 일정 비로 적용하는게 나을거 같아」) — 세계 값(worlds)이 되는 컷에서만
           world_rate 로 세계 쪽 · 공통 쪽을 먼저 가르고, 그 안에서 덜 쓴 것. 고른 쪽이 비면 다른 쪽. 세계 값이 없는 컷은 난수를 더 쓰지 않는다(옛 계획 그대로) */
        if (A.world_rate != null) {
          var wk = ok.filter(function (o) { return !!o.worlds; }).map(function (o) { return o.key; }), ck = keys.filter(function (k) { return wk.indexOf(k) < 0; });
          if (wk.length) { var toW = rnd() < A.world_rate; keys = (toW ? wk : ck).length ? (toW ? wk : ck) : (toW ? ck : wk); }
        }
        /* warm_rate(2026-12-28) — 추운 장면에서 털모자 · 목도리 · 귀마개 · 장갑이 서른 넘는 장신구에 묻히지 않게, 그 몫만큼은 warm 값 가운데서 먼저. warm 값이 없는 컷은 난수를 더 쓰지 않는다 */
        if (A.warm_rate != null) {
          var hk = ok.filter(function (o) { return !!o.warm; }).map(function (o) { return o.key; });
          if (hk.length && hk.length < keys.length) { var toH = rnd() < A.warm_rate, rest = keys.filter(function (k) { return hk.indexOf(k) < 0; }); keys = toH ? hk : rest; }
        }
        /* weight(2026-11-29 무늬 — 민무늬가 자주 나오게): 무게가 있는 축은 쓴 횟수 ÷ 무게가 가장 작은 것에서 1 안쪽인 값들 가운데 무게 비례로 뽑는다
           (새 묶음 — 다 0 — 에서도 민무늬가 무게만큼 자주, 무늬는 한 번 쓰면 다른 무늬가 먼저). 무게가 없는 축은 전과 같다(가장 덜 쓴 것 가운데 고르게) */
        var wt = function (k) { var o = by(A.options, k); return (o && o.weight > 0) ? o.weight : 1; };
        var weighted = (A.options || []).some(function (o) { return o.weight > 0; });
        var cnt = function (k) { return (used[ax][k] || 0) / wt(k); }, min = Math.min.apply(null, keys.map(cnt)), pool = keys.filter(function (k) { return weighted ? cnt(k) < min + 1 : cnt(k) === min; });
        if (weighted) { var tot = pool.reduce(function (s, k) { return s + wt(k); }, 0), x = rnd() * tot, i = 0; for (; i < pool.length - 1; i++) { x -= wt(pool[i]); if (x < 0) break; } st[ax] = pool[i]; }
        else st[ax] = pool[Math.floor(rnd() * pool.length)];
        used[ax][st[ax]] = (used[ax][st[ax]] || 0) + 1;
      });
      if (Object.keys(st).length) sc.ostyle = st; else delete sc.ostyle;
    });
    return scenes;
  }
  /* 덧붙는 표(light · spot · depth · view) — 그 장소 · 프레이밍에서 되는 열쇠. 표가 없으면 [] */
  function auxOk(t, scene, row) {
    return !!row && placeOk(row, placeHas(t, scene.place)) && (!row.frames || has(row.frames, scene.frame)) && (!row.eras || has(row.eras, scene.era));
  }
  /* 순간(2026-11-18 사용자 D — 「목욕거품을 머리 위에 올리거나 몸에 붙어 있다는 등」) — 노출과 상관없는 작은 사건, 표 moments. 그 장소 특징(needs · needs_any) ·
     프레이밍(frames — 보여야 하는 부위가 들어오는 컷) · 시대 · 날씨 · 시간대가 맞고, face 면 얼굴이 보이는 컷(등 돌린 몸이 돌아보지 않으면 안 됨)만. 손을 쓰는 순간은 표에 없다 */
  function momentOk(t, scene, r) {
    if (!auxOk(t, scene, r)) return false;
    if (r.places && !has(memo(t, 'momentPlaces', r.key, function () { return expand(t, r.places); }), scene.place)) return false;   /* 목욕 거품 · 거울은 목욕 장소만 */
    if (r.weather && !has(r.weather, scene.weather || '')) return false;
    if (r.times && !has(r.times, scene.time || '')) return false;
    if (r.outfit && !has(sceneFeatures(t, scene), r.outfit)) return false;   /* 옷 특징이 있어야 하는 순간(2026-11-27 — 막 바른 립스틱 · 벗어 던진 하이힐) */
    if (r.face) { var bd = by(t.v2.body, scene.body) || {}, hd = by(t.v2.head, scene.head) || {}; if (bd.face_hidden && !hd.look_back) return false; }
    return true;
  }
  function moments(t, scene) { return (t.v2.moments || []).filter(function (r) { return momentOk(t, scene, r); }).map(function (r) { return r.key; }); }
  /* 사건(2026-11-29 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인 … 특별한 상황에 대한 설정이 없는것 같아」 → 「5가지 다 넣어도 좋을 거 같은 아이디어네」 ·
     「다른 공방에도 적용해줘」 — 포켓몬공방 lib/casual-plan.js 에서 옮겼다). 표 events · event_templates · event_prop_skip(공방마다 data/casual-tree-v2.json).
     사건 열쇠는 표 events 의 key, 또는 틀 사건 「<틀>.<소품>」(event_templates × props — {prop} 한국어 이름 · {her} 「her <소품 — a · an · the 를 뗀 것>」 · {her_gift} 소품 영어 이름).
     조건: frames(없으면 EVENT_FRAMES — 넓은 컷) · ofams(그 의상 계열 컷만) · types(sub.types — 캐릭터 무리: pkm 타입 · 원소 갈래 …) · 장소 특징 needs · needs_any · not_has · eras(auxOk) · places(@묶음 · #특징) · weather · times · 틀은 그 장소에 있는 소품만(rx · not_rx · event_prop_skip) */
  var EVENT_FRAMES = ['environmental', 'full_body', 'three_quarter'];
  function eventRowOf(t, key) {
    var v2 = t && t.v2 ? t.v2 : t;
    if (!v2 || !key) return null;
    var r = by(v2.events || [], key);
    if (r) return r;
    var i = String(key).indexOf('.'); if (i < 0) return null;
    var tp = by(v2.event_templates || [], key.slice(0, i)), pr = tp && by(v2.props || [], key.slice(i + 1));
    if (!tp || !pr) return null;
    /* 소품 글은 첫 쉼표 앞까지(2026-12-15 지시문 검토 C433 — 「…, its brim edge glowing faintly with both hands」 처럼 꾸밈말이 손 동작과 물건 사이에 끼었다) */
    var gift = String(pr.en || pr.key).split(/,\s/)[0], noun = gift.replace(/^(a|an|the)\s+/i, ''), fillT = function (x) { return String(x).replace(/\{her\}/g, 'her ' + noun).replace(/\{her_gift\}/g, gift).replace(/\{prop\}/g, pr.ko || noun); };
    return Object.assign({}, tp, { key: key, template: tp.key, prop: pr.key, ko: fillT(tp.ko), en: fillT(tp.en), world: tp.world ? fillT(tp.world) : '' });
  }
  /* 틀에 끼울 수 있는 소품 — rx(그 꼴만) · not_rx(그 꼴은 빼고) · event_prop_skip(손에 쥐는 물건이 아닌 것 — 모든 틀) */
  function propFits(t, tp, pr) {
    var en = pr.en || '', sk = t.v2.event_prop_skip;
    return !(sk && new RegExp(sk, 'i').test(en)) && (!tp.rx || new RegExp(tp.rx, 'i').test(en)) && !(tp.not_rx && new RegExp(tp.not_rx, 'i').test(en));
  }
  /* 옷 특징 조건(2026-11-29 사용자 「일상컷 쪽에는 어떤걸 더 추가하는게 좋을까?」 → 「1~5 다 해줘」 1. 사건 다듬기) — outfit(그 특징이 다 있어야: 돌 틈에 낀 굽 = heels) ·
     not_outfit(그 특징이 하나도 없어야: 전력 질주 · 다이빙 · 정상 오르기에 하이힐 · 웨딩 X). 특징은 sceneFeatures(옷 계열 기본 + 옷마다 더하기 · 빼기) */
  function eventOutfitOk(t, c, r) {
    if (!r.outfit && !r.not_outfit) return true;
    var fs = sceneFeatures(t, c), need = [].concat(r.outfit || []);
    return need.every(function (x) { return has(fs, x); }) && !(r.not_outfit || []).some(function (x) { return has(fs, x); });
  }
  /* 아이가 곁에 나오는 사건 컷의 옷(2026-12-03 — 놀이터 일상컷 배경에 아이들 · 비치는 레오타드로 누운 여자가 같이 나왔다): 드러내는 옷 계열(표 kids_place.event_not_ofams —
     란제리 · 수영복 · 목욕 · 역할극 · 코스튬 · 코스프레 …) · 드러내는 옷 특징(event_not_features — 목선 · 핀업 · 수영복 · 속옷) · 상황 노출이 아닌 컷만. 한복 · 오피스 같은 덮인 옷은 된다 */
  function kidsOutfitOk(t, c) {
    var K = t.v2.kids_place || {}, fs = sceneFeatures(t, c);
    if (has(K.event_not_ofams, c.ofam)) return false;
    var it = item(t, c.ofam, c.item), en = c.outfit || (it && it.en) || '';   /* 옷 글에 드러내는 말(event_not_words — 크롭 · 비침 · 미니 · 홀터 …)이 있어도 안 된다 */
    if (K.event_not_words && new RegExp(K.event_not_words, 'i').test(en)) return false;
    return !c.situ && !(K.event_not_features || []).some(function (x) { return has(fs, x); });
  }
  function eventOk(t, c, r, sub) {
    if (!r || !c) return false;
    if (r.types && !(sub && (sub.types || []).some(function (x) { return has(r.types, x); }))) return false;
    if (!has(r.frames || EVENT_FRAMES, c.frame)) return false;
    if (r.ofams && !has(r.ofams, c.ofam)) return false;
    if (!eventOutfitOk(t, c, r)) return false;
    if (r.kids && !kidsOutfitOk(t, c)) return false;   /* 아이가 나오는 사건(kids, 2026-12-03) — 놀이터(k_kids)와 같은 덮인 옷만 */
    if (r.prop) { var pr = prop(t, r.prop); if (!pr || !propAt(t, pr, c.place, c.era) || !propFits(t, r, pr)) return false; }
    if (!auxOk(t, c, Object.assign({}, r, { frames: null }))) return false;
    if (r.places && !has(expand(t, r.places), c.place)) return false;
    if (r.weather && !has(r.weather, c.weather || '')) return false;
    if (r.times && !has(r.times, c.time || '')) return false;
    return true;
  }
  /* 사건 컷의 몸(2026-12-07 — 타이베이 판타지 2판 검수: 「바닥에서 미끄러지며 문틀을 잡는」 사건인데 계획 자세는 앉아 기대기(sit_lean),
     「다가가 쪼그려 손을 내미는」 사건인데 바닥에 앉기(sit_floor)로 남아 검수가 어긋났다). 지시문은 사건 컷에서 자세 · 받침 · 손 · 다리 · 시선 · 몸 방향 줄을 빼고
     EVENT · ACTION 줄이 몸을 정한다 — 계획도 그것을 그대로 적는다: eventPose 는 사건 글(또는 행의 pose 칸)이 말하는 몸 갈래, eventRepose 는 계획 자세를 그 갈래로 맞추고
     poseBy: 'event' · eventPose 를 적고, 지시문에 안 실리는 칸(좌우 · 두 손 · 소품 동작 · 다리 · 시선 — EVENT_BODY_OFF)은 비운다(받침 · 몸 방향 · 머리는 자세에 딸린 트리 필수 칸, 자세 추천은 묶음 규칙이 세는 값이라 남지만 지시문엔 안 실린다 — 검수는 EVENT 줄로).
     갈래를 못 읽으면 자세는 그대로 두고 칸만 비운다. 갈래: stand · move(서서 움직임) · crouch(쪼그림) · kneel · sit · lie · swim · float */
  var EVENT_POSE_RX = [
    ['swim', /\b(?:swim|swims|swimming|treading water|underwater|surfac(?:es|ing))\b/i],
    ['float', /\b(?:weightless|zero[- ]?g|drift(?:s|ing)? in mid-?air|float(?:s|ing)? in (?:mid-?air|the air))\b/i],
    ['lie', /\b(?:lying|lies (?:on|back|flat)|sprawl\w*|flat on her back|face-down|stretched out on)\b/i],
    ['kneel', /\b(?:kneel\w*|knelt|on her knees|(?:down )?on one knee)\b/i],
    ['crouch', /\b(?:crouch\w*|squat\w*|hunker\w*|stoop\w*)\b/i],
    ['sit', /\b(?:sitting|seated|sits|sat down|perched)\b/i],
    ['move', /\b(?:dash\w*|run|runs|running|rac(?:es|ing)|sprint\w*|lung\w*|leap\w*|jump\w*|skid\w*|slip(?:s|ping)?|stumbl\w*|trip(?:s|ped|ping)|chas(?:es|ing|ed)|hurr(?:y|ies|ying|ied)|mid-stride|mid-step|wobbl\w*|totter\w*|dancing|scrambl\w*)\b/i],
    ['stand', /\b(?:standing|stands|stood|on tiptoe|has stopped|stopped (?:in|dead|short)|steps? (?:back|forward|onto|up|aside))\b/i]
  ];
  /* 갈래 → 받는 자세(자세 열쇠 또는 자세 계열 「@계열」) · 바꿀 때 해 보는 차례 */
  var EVENT_POSE_OK = { stand: ['@stand', '@walk'], move: ['@stand', '@walk'], crouch: ['squat', 'half_kneel'], kneel: ['kneel', 'half_kneel', 'kneel_arch'],
    sit: ['@sit', 'sit_floor', 'yoga_seated'], lie: ['@lie'], swim: ['@swim'], float: ['@float'] };
  var EVENT_POSE_TRY = { stand: ['stand', 'walk', 'lean_in'], move: ['stand', 'walk'], crouch: ['squat', 'half_kneel'], kneel: ['kneel', 'half_kneel'],
    sit: ['sit_edge', 'sit_chair', 'sit_floor'], lie: ['lie_side', 'recline', 'lie_front'], swim: ['swim', 'soak'], float: ['float_zg', 'levitate'] };
  function poseOk(fam, po) { return !!po && (EVENT_POSE_OK[fam] || []).some(function (k) { return k.charAt(0) === '@' ? po.family === k.slice(1) : po.key === k; }); }
  /* 사건 컷에서 지시문에 안 실리는 칸(사건 글이 몸 · 손 · 다리 · 시선을 정한다) — 계획에서도 비운다 */
  var EVENT_BODY_OFF = { turn: '', right: '', left: '', use: '', legs: '', gaze: '' };
  function eventPose(r) {
    if (!r) return '';
    if (r.pose) return EVENT_POSE_OK[r.pose] ? r.pose : '';
    /* 그녀의 마디만 — 「a cat has just leapt …」 · 「a dried petal slipping …」 처럼 남(물건 · 동물 · 둘레 사람)이 임자인 마디는 안 본다 */
    var s = String(r.en || '').split(/\s+—\s+|;\s+|,\s+|\s+and\s+(?=(?:a|an|the|its|their|his)\s)/).filter(function (p) { return !/^(?:a|an|the|its|their|his|everyone|everybody|people|someone|somebody|passers-?by|others|all|both of)\b/i.test(p) || /\b(?:she|her (?:feet|legs|knees))\b/i.test(p); }).join(', ');
    for (var i = 0; i < EVENT_POSE_RX.length; i++) if (EVENT_POSE_RX[i][1].test(s)) return EVENT_POSE_RX[i][0];
    return '';
  }
  /* 계획 컷(scene — 그 자리에서 고친다)을 사건 몸에 맞춘다. game 은 트리 고치기(repair)에 주는 그 카드 값(없어도 된다 — 장소는 안 바뀐다). 장소 · 옷 · 프레이밍이 바뀌는 자세는 안 쓴다.
     계획기는 기질 반응을 고르기 전에(반응이 자세 꼴 — temper cutTags — 을 본다) 사건 컷마다 부른다
     돌려주는 것 { pose, from, to } — to 가 없으면 자세는 그대로 */
  function eventRepose(t, scene, r, game) {
    var out = { pose: '', from: scene && scene.posture, to: '' };
    if (!scene || !scene.event || !r) return out;
    var fam = eventPose(r), po = posture(t, scene.posture), done = function () {
      Object.keys(EVENT_BODY_OFF).forEach(function (k) { if (k in scene || EVENT_BODY_OFF[k]) scene[k] = EVENT_BODY_OFF[k]; });
      scene.poseBy = 'event'; if (fam) scene.eventPose = fam; else delete scene.eventPose;
      return out;
    };
    out.pose = fam;
    if (!fam || poseOk(fam, po)) return done();
    var tries = EVENT_POSE_TRY[fam];
    for (var i = 0; i < tries.length; i++) {
      if (!posture(t, tries[i])) continue;
      var nx = repair(t, Object.assign({}, scene, { posture: tries[i] }), game);
      if (!nx || nx.posture !== tries[i] || nx.place !== scene.place || nx.ofam !== scene.ofam || nx.item !== scene.item || nx.frame !== scene.frame) continue;
      Object.keys(scene).forEach(function (k) { if (!(k in nx)) delete scene[k]; });
      Object.assign(scene, nx);
      if (scene.aspect) scene.aspect = aspectFor(t, scene);   /* 화면비는 자세 · 프레이밍이 정한다 — 바뀐 자세로 다시 */
      out.to = tries[i];
      return done();
    }
    return done();
  }
  /* 그 컷에 되는 사건 후보 — 손으로 쓴 사건 전부 + 틀마다 하나(그 장소에 있는 소품 가운데 rnd 로). 틀이 소품 수만큼 후보를 차지하지 않게 */
  function eventCands(t, c, rnd, sub) {
    var out = (t.v2.events || []).filter(function (r) { return eventOk(t, c, r, sub); });
    (t.v2.event_templates || []).forEach(function (tp) {
      var ps = (t.v2.props || []).filter(function (pr) { return propAt(t, pr, c.place, c.era) && propFits(t, tp, pr); });
      for (var k = ps.length; k > 0; k--) { var j = Math.floor(rnd() * k), r = eventRowOf(t, tp.key + '.' + ps[j].key); if (r && eventOk(t, c, r, sub)) { out.push(r); return; } ps.splice(j, 1); }
    });
    return out;
  }
  function aux(t, scene, kind) { return (t.v2[kind] || []).filter(function (r) { return auxOk(t, scene, r); }).map(function (r) { return r.key; }); }
  /* 계획기가 한 컷의 빛 · 날씨 · 머리 · 화면 자리를 고른다(표 ambience 의 조건, 2026-11-13 — 전엔 계획기가 이 칸들을 한 번도 안 채워 그림의 빛이 한 가지였다).
     opts.times · opts.hairs — 그 공방의 시간대 · 머리 열쇠 목록, opts.used — 같은 묶음이 벌써 쓴 값({ time: { morning: 1 } … }, 덜 쓴 쪽을 고른다). 돌려주는 칸만 장면에 얹는다 */
  function ambience(t, scene, rnd, opts) {
    rnd = rnd || Math.random; opts = opts || {};
    var A = t.v2.ambience || {}, hs = placeHas(t, scene.place), pl = place(t, scene.place) || {}, used = opts.used || {}, out = {};
    /* 덜 쓴 값 — 같은 묶음의 횟수(used) + 그 공방 전체 기록의 비율(opts.global — 0 ~ 1, 많이 쓴 값이 1). 묶음 횟수가 먼저, 같으면 전체에서 덜 쓴 쪽(2026-11-18 —
       묶음 안만 봐서 전체로는 등불 · 밤이 72% 였다). global 이 없으면 전과 같다 */
    var least = function (kind, list) {
      if (!list.length) return '';
      var u = used[kind] || {}, g = (opts.global || {})[kind] || {}, sc = function (k) { return (u[k] || 0) + (g[k] || 0); };
      var min = Math.min.apply(null, list.map(sc));
      var pool = list.filter(function (k) { return sc(k) - min < 0.35; });
      return pool[Math.floor(rnd() * pool.length)];
    };
    var chance = function (kind, p) { var c = (opts.chance || {})[kind]; return rnd() < (c == null ? p : c); };
    var fixed = has(hs, 'timed'), dark = has(hs, 'night');
    var times = (opts.times || (t.v2.times || []).map(function (r) { return r.key; })).filter(function (k) {
      var r = (A.times || {})[k];
      return !!r && auxOk(t, scene, r) && (!dark || has(A.night_times || [], k));
    });
    out.time = !fixed && times.length && chance('time', 1) ? least('time', times) : '';   /* 늘 고른다(2026-11-18 사용자 B — 전엔 0.7 · 창 없는 실내 0.3 이라 절반이 비었다). 창 없는 실내도 낮 실내 · 형광등이 있다 */
    var wn = A.weather_needs_any || [], wt = A.weather_times || {};
    var ws = (t.v2.weather || []).map(function (r) { return r.key; }).filter(function (k) {
      if (fixed || (wn.length && !wn.some(function (x) { return has(hs, x); }))) return false;
      if (out.time ? !has(wt[k] || [], out.time) : dark && !has(wt[k] || [], 'night')) return false;
      return !weatherAwkward(t, k, scene.ofam, scene.item).length;
    });
    out.weather = ws.length && chance('weather', 0.35) ? least('weather', ws) : '';
    /* 짧은 머리(설계 헤어스타일이 표 ambience.short_hairs 가운데)엔 긴 머리 연출(hair.*.long — 묶음 · 땋기 · 반묶음 …)을 안 준다(2026-11-26 사용자 「일상컷 머리연출도」). opts.hairKey = 그 캐릭터 그 세계의 설계 헤어스타일 */
    var shortHair = !!opts.hairKey && has(A.short_hairs || [], opts.hairKey);
    var hairs = (opts.hairs || []).filter(function (k) {
      var r = (A.hair || {})[k];
      if (!r) return true;
      if (r.long && shortHair) return false;
      if (r.groups && !has(r.groups, pl.group)) return false;
      if (!placeOk(r, hs)) return false;
      if (r.slot) { var pu = scene.use ? use(t, scene.use) : null, pp = pu ? prop(t, pu.prop) : null; if (pp && (pp.slot || []).some(function (x) { return has(r.slot, x); })) return false; }   /* 모자 소품을 든 컷엔 머리 연출 「모자」 없음(2026-11-27) */
      return !(r.not_hands && (has(r.not_hands, scene.right) || has(r.not_hands, scene.left)));
    });
    out.hair = hairs.length && chance('hair', 0.35) ? least('hair', hairs) : '';
    var night = dark || has(A.night_times || [], out.time);
    var lights = aux(t, scene, 'light').filter(function (k) { var r = by(t.v2.light, k); return !(night && r.day) && !(!night && out.time && r.night_only); });
    out.light = lights.length && chance('light', 0.6) ? least('light', lights) : '';
    [['spot', 0.35], ['depth', 0.5], ['view', 0.2]].forEach(function (x) { var l = aux(t, scene, x[0]); out[x[0]] = l.length && chance(x[0], x[1]) ? least(x[0], l) : ''; });
    /* 추천이 구도를 못박으면(presets[].view — 「유리 너머로 물속에 떠 있기」 · 「우주 밖에서 창 너머로」) 그 구도(2026-11-27) */
    var pv = scene.preset && preset(t, scene.preset);
    if (pv && pv.view && has(aux(t, scene, 'view'), pv.view)) { out.view = pv.view; if (pv.view_depth === false) out.depth = ''; }
    /* 카메라 — 추천이 눈높이일 때 가끔 그 자세가 받는 다른 높이로(추천 47 중 34 가 눈높이였다) */
    if (scene.camera === 'eye' && chance('camera', 0.3)) {
      var cs = choices(t, scene, 'camera').filter(function (k) { return k !== 'eye'; });
      if (cs.length) out.camera = least('camera', cs);
    }
    return out;
  }

  /* 조립기가 장면 줄에 덧붙이는 글 — 세 공방 조립기가 같은 것을 쓴다. 표 · 장소가 안 받는 값은 싣지 않는다.
     indoor: 실내인가(상황 「젖은 옷」 이 비 대신 물 튐으로) · side: 옆모습의 가까운 팔 · time(표에 times 가 있을 때 — pkm) · light: 빛의 방향 ·
     comp: COMPOSITION 줄에 잇는 화면 안 자리 · 배경 깊이 · 전경 · where(side): 손 줄 끝에 붙는 말(뒷모습 — 화면 쪽, 옆모습 — 가까운 팔 · 먼 팔) */
  function extras(t, scene) {
    var hs = placeHas(t, scene.place), bl = backLook(t, scene), sl = sideLook(t, scene);
    var en = function (kind, k) { var r = k ? by(t.v2[kind] || [], k) : null; return r && auxOk(t, scene, r) ? r.en : ''; };
    /* 그 시간대의 빛이 그 장소에서 어떻게 보이나(2026-11-18 사용자 G — 「부엌의 아침 창빛 · 비 갠 오후의 젖은 바닥 반사」) — 표 ambience.looks 의 첫 맞는 줄:
       times(시간대) · has_any(장소 특징) · weather(날씨) 가 다 맞으면. 시간대 줄 뒤에 붙는다 */
    var look = scene.time ? ((t.v2.ambience || {}).looks || []).filter(function (r) {
      return has(r.times || [], scene.time) && (!r.has_any || r.has_any.some(function (x) { return has(hs, x); })) && (!r.weather || has(r.weather, scene.weather || ''));
    })[0] : null;
    var mo = scene.moment ? by(t.v2.moments || [], scene.moment) : null;
    return { indoor: has(hs, 'indoor'), side: sl, time: en('times', scene.time), look: look ? look.en : '', moment: mo && momentOk(t, scene, mo) ? mo.en : '', light: en('light', scene.light),
      comp: [backLock(t, scene)].concat(['spot', 'depth', 'view'].map(function (k) { return en(k, scene[k]); })).filter(Boolean),   /* 뒤쪽 몸 비틀림 막기(backLock)가 맨 앞 */
      where: function (side) { var rw = rearWhere(t, scene), w = [rw ? rw(side) : sl ? sl.where(side) : '', armText(t, scene, side)].filter(Boolean); return w.length ? ' — ' + w.join('; ') : ''; } };   /* 뒤쪽 몸은 rearWhere(돌아보기 아니어도), 일하는 팔은 armText */
  }

  /* 상황 노출이 그 장면에 되나(2026-11-13) — 상황 표의 줄(row: 공방 낱말 표 CASUAL.situations · SITUATIONS)에 조건이 있으면 본다:
     needs · needs_any(장소 특징) · not_has(있으면 안 되는 특징 — 바람은 실내가 아닌 곳) · groups 또는 place_rx(더운 곳 — 장소 묶음이나 장소 글) · postures · frames. 옷에 맞는지는 부르는 쪽(fit · skip) */
  function situOk(t, scene, row) {
    if (!row || coveredLevel(t, scene)) return false;   /* 덮는 옷엔 상황 노출 없음 */
    var hs = placeHas(t, scene.place), pl = place(t, scene.place) || {};
    if (!placeOk(row, hs)) return false;
    if (row.not_has && row.not_has.some(function (x) { return has(hs, x); })) return false;
    if ((t.v2.situ_not_has || []).some(function (x) { return has(hs, x); })) return false;   /* 표 situ_not_has(2026-11-25 — 아이들이 오는 놀이터 k_kids 엔 상황 노출 없음) */
    if (row.postures && !has(row.postures, scene.posture)) return false;
    if (row.frames && !has(row.frames, scene.frame)) return false;
    if (row.front && scene.body && (by(t.v2.body, scene.body) || {}).far) return false;   /* 앞에서만 보이는 상황(풀어 헤친 윗옷 · 묶은 밑단 · 느슨한 넥타이 · 걷은 소매와 한 칸 더 푼 단추 · 내려간 앞 지퍼 · 펄럭이는 목선 — 표 front)은 뒤쪽 몸(뒤 3/4 · 등) 컷에 안(2026-12-15 자세 모순 고치기 D) */
    if (row.groups || row.place_rx) {
      if (!(row.groups && has(row.groups, pl.group)) && !(row.place_rx && new RegExp(row.place_rx, 'i').test(pl.en || ''))) return false;
    }
    return true;
  }

  /* 화면비(2026-11-23 사용자 「배경이 보이니까 더 시원하네」 · 「다른 공방도 조금씩 해보자」 — 도시 파리 · 카이로 시험: 같은 지시문 · 같은 참고 그림에 Output 줄만 바꿨다).
     눕는 자세 · 환경 컷은 2:3 에서 답답하고 3:2 가 가장 좋았다. 허리 위 · 3/4 컷은 1:1 에서 인물 크기는 그대로 배경이 열렸다. 선 전신 · 가슴 위 · 얼굴 · 손 클로즈업은 2:3.
     표 aspect_rules — rules 를 차례로 보고 첫 맞는 줄(postures 나 frames 가운데 하나라도 맞으면), 없으면 default. 자유 설계 칸(sfree · ofree · xfree) · 게임 코스프레
     (계열 cosplay 또는 keep_fams)는 default. sizes — 그림 API 가 받는 크기 셋. 이미 그린 그림은 2:3 그대로(기록에 aspect 가 없으면 2:3) */
  var ASPECT_SIZES = { '2:3': [1024, 1536], '1:1': [1024, 1024], '3:2': [1536, 1024] };
  function aspectRules(t) { return (t && t.v2 && t.v2.aspect_rules) || {}; }
  function aspectSizes(t) { return aspectRules(t).sizes || ASPECT_SIZES; }
  function aspectFor(t, scene) {
    var A = aspectRules(t), S = aspectSizes(t), def = S[A['default']] ? A['default'] : '2:3', sc = scene || {};
    if (sc.sfree || sc.ofree || sc.xfree) return def;
    var fam = sc.ofam && t && t.v1 ? family(t, sc.ofam) : null;
    if ((fam && fam.cosplay) || has(A.keep_fams, sc.ofam)) return def;
    var rules = A.rules || [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if ((sc.posture && has(r.postures, sc.posture)) || (sc.frame && has(r.frames, sc.frame))) return S[r.aspect] ? r.aspect : def;
    }
    return def;
  }
  /* 화면비 → [가로, 세로]. 모르는 값은 2:3 */
  function aspectSize(t, aspect) { var S = aspectSizes(t), s = S[aspect] || S['2:3'] || ASPECT_SIZES['2:3']; return [s[0], s[1]]; }

  /* 뒤쪽 몸 컷의 코스프레 상징 줄 꼬리(2026-12-15 자세 모순 고치기 D 곁들여 — 사용자 「추천대로 진행」) — 뒤 3/4 · 등 컷에 「clearly visible」 만 있으면 앞에서만 보이는 상징(가슴 문장 · 앞 단추 …)을 몸을 비틀어 보였다.
     t 가 없으면 몸 열쇠(rear_3q · back)로 본다. 뒤쪽 몸이 아니면 빈 글 */
  var FAR_SIGN = " Her back is turned toward the camera here, so show it only through what can be seen from behind — a hair ornament, a back emblem, a cape, a carried or slung item — never by twisting her front toward the lens.";
  function farSignTail(t, scene) {
    var k = scene && scene.body, bd = t && t.v2 ? by(t.v2.body, k) : null;
    return (bd ? bd.far : k === 'rear_3q' || k === 'back') ? FAR_SIGN : '';
  }
  /* 소품 동작 글(2026-12-15 지시문 검토 C433) — 동작 글(prop_uses en)의 {prop} 자리가 문장 가운데이고 소품 글에 쉼표 · 「 — 」 꾸밈이 있으면 첫 마디만 자리에 넣고
     꾸밈은 문장 끝에 「 — 」 로 붙인다(「holds a sun hat of fibre-optic straw, its brim edge glowing faintly at chest height」 → 「holds a sun hat of fibre-optic straw at chest height — its brim edge glowing faintly」) */
  function propAction(useEn, thing) {
    var u = String(useEn || ''), t = String(thing || ''), at = u.indexOf('{prop}');
    if (at < 0) return u;
    var m = /,\s|\s—\s/.exec(t), tail = u.slice(at + 6);
    if (!m || !/\S/.test(tail.replace(/[.\s]+$/, ''))) return u.replace('{prop}', t);
    var head = t.slice(0, m.index), rest = t.slice(m.index + m[0].length).replace(/[.\s]+$/, ''), dot = /\.\s*$/.test(u) ? '.' : '';
    return u.slice(0, at) + head + tail.replace(/[.\s]+$/, '') + ' — ' + rest + dot;
  }
  /* 자유 설계 제출본(2026-12-15 — 지시문 검토 4묶음, 사용자 「4번 묶음 진행」). 채운 지시문의 FREE DESIGN 덩어리(「FREE DESIGN:」 줄 ~ 첫 「Outfit:」 줄)에서
     설계하는 쪽에게만 쓰는 줄 — 설계 주문 머리 · 피할 최근 장면 · 자주 쓴 소품 · 사건 종류 · 사건 거리 · 기질 · 옷 갈래 · 같은 묶음 옷 말고 · 열린 상황 목록 — 을 빼고 그림 모델에 보낸다.
     채운 장면 줄(Place · Activity · Pose · Framing · Outfit), 정한 시간대 · 표 상황(right now) · 세계 원단(WORLD STYLE), 맡은 쪽이 더 쓴 줄은 남는다.
     설계 요청판(채운 지시문 통째)은 기록 generation.free_prompt, 보낸 글은 generation.submitted_prompt. 덩어리가 없으면 글 그대로 */
  var FREE_SUBMIT_DROP = /^(?:FREE DESIGN: |Recent scenes to avoid: |Used often lately in this atelier|Temperament: |Event \(required|Event distance: |Outfit family \(required\): |Not the same outfit as the one already in this set: |Situation \(required\): a situational exposure moment of your own design)/;
  function freeSubmit(text) {
    var s = String(text || ''), L = s.split('\n'), i = -1, j, k;
    for (k = 0; k < L.length; k++) if (/^FREE DESIGN: /.test(L[k])) { i = k; break; }
    if (i < 0) return s;
    for (j = i + 1; j < L.length && !/^Outfit: /.test(L[j]); j++) {}
    if (j >= L.length) return s;
    return L.slice(0, i).concat(L.slice(i, j).filter(function (l) { return !FREE_SUBMIT_DROP.test(l); }), L.slice(j)).join('\n');
  }
  /* 채운 덩어리 검사 — 「…」 이 남은 설계 줄, Framing 이 Output 줄(긴 꼴은 FRAME 줄)과 다른 비율 · 방향을 말함(검토 I118 — 세로 2:3 출력에 「3:2 wide」). 틀린 것 목록.
     글은 영어로 — 이 파일은 화면도 싣는 모듈이라 한글 말을 두지 않는다(공방 tests/words.cjs 가 막는다, 2026-12-15). 도구(prompt-pack · api-draw)가 그대로 찍는다 */
  function freeCheck(text) {
    var s = String(text || ''), errs = [], out = /^(?:Output: one|FRAME: an?) (vertical|square|horizontal) (\d+:\d+)/m.exec(s), i = s.indexOf('FREE DESIGN: ');
    if (i < 0) return errs;
    var blk = s.slice(i), get = function (h) { var m = new RegExp('^' + h + ': (.*)$', 'm').exec(blk); return m ? m[1].trim() : null; };
    ['Place', 'Activity', 'Pose', 'Framing', 'Outfit'].forEach(function (h) { var v = get(h); if (v == null) errs.push('no ' + h + ' line'); else if (/^…/.test(v)) errs.push(h + ' line not filled in'); });
    var fr = get('Framing') || '';
    if (out && fr) {
      (fr.match(/\b\d{1,2}\s*:\s*\d{1,2}\b/g) || []).forEach(function (r) { if (r.replace(/\s+/g, '') !== out[2]) errs.push('Framing names ratio ' + r + ', not the output ratio ' + out[2]); });
      if (out[1] !== 'horizontal' && /\b(?:landscape|horizontal)\b/i.test(fr)) errs.push('Framing describes a horizontal image (output: ' + out[1] + ' ' + out[2] + ')');
      if (out[1] !== 'vertical' && /\bvertical\b/i.test(fr)) errs.push('Framing describes a vertical image (output: ' + out[1] + ' ' + out[2] + ')');
    }
    return errs;
  }

  root.AtelierCasualTreeV2 = { EVENT_FRAMES: EVENT_FRAMES, eventRowOf: eventRowOf, eventPose: eventPose, eventRepose: eventRepose, EVENT_POSE_OK: EVENT_POSE_OK, EVENT_BODY_OFF: EVENT_BODY_OFF, eventOk: eventOk, eventCands: eventCands, propFits: propFits, aspectFor: aspectFor, aspectSize: aspectSize, ASPECT_SIZES: ASPECT_SIZES, situOk: situOk, extras: extras, sideLook: sideLook, turns: turns, turnText: turnText, spreadTurns: spreadTurns, styleOpts: styleOpts, styleText: styleText, patternText: patternText, spreadStyles: spreadStyles, eventOutfitOk: eventOutfitOk, presetBreadth: presetBreadth, presetBias: presetBias, presetOnce: presetOnce, itemClass: itemClass, classLean: classLean, aux: aux, auxOk: auxOk, ambience: ambience, moments: moments, momentOk: momentOk, ORDER: ORDER, REQUIRED: REQUIRED, BODY: BODY, make: make, backLook: backLook, backLock: backLock, rearNear: rearNear, rearWhere: rearWhere, armText: armText, fitOutfit: fitOutfit, frameQuota: frameQuota, frameAlloc: frameAlloc, frameCap: frameCap, freeSubmit: freeSubmit, freeCheck: freeCheck, FREE_SUBMIT_DROP: FREE_SUBMIT_DROP, propAction: propAction, farSignTail: farSignTail,
    era: era, place: place, family: family, item: item, posture: posture, support: support, hand: hand, leg: leg, legText: legText, kidsOutfitOk: kidsOutfitOk, prop: prop, use: use, preset: preset,
    frame: frame, lens: lens, placeHas: placeHas, placeOk: placeOk, bannedV2: bannedV2, companionAt: companionAt, animalsAt: animalsAt, expand: expand, propAt: propAt, farBanned: farBanned, features: features, awkward: awkward,
    candidates: candidates, allPlaces: allPlaces, weatherAwkward: weatherAwkward, winterItem: winterItem, coveredLevel: coveredLevel, hotPlace: hotPlace, hotSeason: hotSeason, winterSeasons: winterSeasons, coldCut: coldCut, useFits: useFits, uses: uses, sceneFeatures: sceneFeatures, signatureHold: signatureHold, FEATURES: FEATURES, propSides: propSides, why: why, choices: choices, unlocked: unlocked, repair: repair, set: set,
    applyPreset: applyPreset, presetOk: presetOk, presets: presets, random: random, isV1: isV1, fromV1: fromV1 };
})(typeof window !== 'undefined' ? window : globalThis);
