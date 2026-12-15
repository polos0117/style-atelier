/* 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」). pkm · sam · element · city 네 공방이 글자 하나 다르지 않은 사본을 쓴다 —
   표 data/temper.json 과 이 파일. 공방마다 다른 것은 캐릭터 기질(data/temper-cast.json { <계획기 캐릭터 id>: { base, second, src } })과 부르는 자리(계획기 · 조립부)뿐.
   한 곳에서 고치면 넷 다 고친다.

   캐릭터는 기질 둘(base 기본 · second 둘째)을 가진다. 컷마다 그 둘에 맞는 반응 하나(REACTION 줄)가 고정 손 · 시선 · 표정 줄을 대신한다 — 덧붙이면 고정 줄에 졌다(3차 시험).
   - 자리(situation): camera(브이 손이 있는 컷) · stranger(남들 앞) · familiar(자기 소품 · 취미 · 집) · event:<종류>(표 event_kinds — 다섯 갈래로) · world:<든 것>(세계컷 weapon · tool · empty)
   - 이끄는 쪽: base 0.7 · second 0.3, 남들 앞 · 만남 · 실수 갈래면 base 쪽 +0.2, familiar · 그 캐릭터 사건이면 second 쪽 +0.3, camera 는 반반, 사건 줄의 lead 칸이 있으면 그것.
     열두 컷에 한 컷쯤 기분 반전(gap — 그 기질과 반대인데 그럴 법한 반응). 씨앗으로, 한 묶음 안에서 같은 행 되풀이 없음.
   - base 가 이끌면 그 행(몸)에 둘째의 덧손(accent — 소품 · 따로 된 손 하나)을 반쯤 붙인다. second 가 이끌면 그 기질의 행(없으면 base 로 돌아온다)
   - 손: 반응이 쓰는 손({hand} · {other})은 대신할 수 있는 손 줄(브이 · 빈손 — 표 hands)에서. 사건 컷은 손이 사건 줄 몫이라 몸만 된 행(손 0 — 상체 · 어깨 · 고개)만. 손이 모자라는 행은 고르지 않는다(앉거나 손이 다 찬 컷도 몸만 된 행)
   2판(2026-12-03 실제 묶음 시험 — 사용자 「응 고쳐주고」): 행의 needs · forbid 를 컷의 꼴(cutTags — 자세 · 받침 · 프레이밍 · 옆얼굴 · 돌아보기 · 두 손 · 사건 글의 움직임 · 입 · 조용함 · 사람)과 맞춰 부딪히는 행은 안 고른다.
     렌즈를 보는 컷도 camera, 날씨 사고 · 당하는 장난은 실수 갈래(표 event_rules), 거는 장난은 ev.prank. 한 묶음 안 되풀이 없음(두 기질의 안 쓴 행을 다 본 뒤 얼굴 행 · 되풀이).
     표 rate.casual(0.7 — 사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」) 몫만 반응, 나머지는 reaction: null · reactionWhy 'rate'(표정 · 시선 줄 그대로).
   3판(2026-12-03 다시 그리기 시험 — 사용자 「응 고쳐주고」): 사건 글 빼기가 「… and she is.」 처럼 끊기지 않게(stripList — 남의 말은 안 빼고 뺀 자리만 마디째 고르기),
     반응 없는 사건 컷의 표정은 그 사건 exprs 안에서(assignCuts), 세계컷 그릇 · 작은 물건 쥐는 법은 높이 낱말(표) · 든 것 글이 자리를 정하면 쥐는 법 없이(heldKind placed),
     「as she works」 같은 하는 일 행은 소품을 쓰는 컷(cutTags work)에서만.
   4판(2026-12-03 다시 그리기 — 사용자 「그렇게 해줘」): 세계컷 쥐는 법이 들어가면 든 것 줄의 받침 · 수평 말(표 strip_prop — 「… glowing softly beneath it」 · 「balanced on her palm」)을 빼고(stripProp),
     눈에 기대는 기질(표 strip_face — 졸린 · 수줍은 · 시크)이면 얼굴 줄의 어긋나는 눈 말(「eyes fully open」 · 「bright eyes」)을 뺀다(worldFace). 부르는 자리는 공방 조립부.
   5판(2026-12-07 타이베이 판타지 2판 검수 — 「사건 행동과 기질 반응이 물리적으로 충돌하지 않도록」): 몸을 쓰는 사건 컷(cutTags busy)에서는 「안 움직임」 을 말하는 행(표 tags.still —
     「has not moved at all」 · 「gone completely still」 · 「turns only her head」 …)을 고르지 않는다 — 기질은 얼굴 행 · 사건에 맞는 몸 행으로 남는다(fits).
     사건 컷의 REACTION 줄은 「사건 동작을 멈추지 않고 그 위에 얹는다」 는 틀(표 lines.reaction_event — dropSides 가 event 를 적는다).
   브라우저(window.AtelierTemper — 화면이 표 · 기질을 받아 use 로 넣는다)와 node(module.exports — 표 · 기질을 data/ 에서 읽는다)가 같이 쓴다. 기질이 없거나 그 캐릭터가 없으면 아무것도 안 한다(지시문 그대로) */
(function (root) {
  'use strict';
  var TABLE = null, CAST = null, LOADED = false;
  function has(a, x) { return (a || []).indexOf(x) >= 0; }
  function load() {
    if (LOADED) return; LOADED = true;
    if (typeof require !== 'function' || typeof __dirname === 'undefined') return;
    var fs = require('fs'), path = require('path'), rd = function (f) { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8')); } catch (e) { return null; } };
    if (!TABLE) TABLE = rd('temper.json');
    if (!CAST) CAST = rd('temper-cast.json');
  }
  /* 표 · 기질 넣기 — 화면(fetch 한 것) · 검사(임시 기질). 준 칸만 바꾼다(null 은 비우기) */
  function use(o) { o = o || {}; LOADED = true; if (o.table !== undefined) TABLE = o.table; if (o.cast !== undefined) CAST = o.cast; return api; }
  function table() { load(); return TABLE; }
  function castAll() { load(); return CAST; }
  /* 캐릭터 기질 — 열쇠가 표에 있어야 한다(second 는 둘째 열쇠 또는 자기 것 아닌 base 열쇠). 없거나 틀리면 null */
  function castOf(id) {
    var T = table(), C = castAll(), c = T && C && id != null && C[String(id)];
    if (!c || !T.base[c.base]) return null;
    var s = c.second && c.second !== c.base && (T.second[c.second] || T.base[c.second]) ? c.second : '';
    return { base: c.base, second: s };
  }
  function sameCast(a, b) { return !!(a && b && a.base === b.base && (a.second || '') === (b.second || '')); }

  /* 씨앗 난수 — 같은 씨앗이면 같은 차례(mulberry32 · fnv) */
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* 자리 → 갈래(표 families) — 'event:<종류>' 는 ev.<갈래>, 'world:<든 것>' 은 world.<든 것> */
  function familyOf(situation) {
    var T = table(), s = String(situation || ''), m;
    if ((m = /^event:(.+)$/.exec(s))) { var f = Object.keys(T.families).filter(function (k) { return has(T.families[k].kinds, m[1]); })[0]; return f || 'ev.wonder'; }
    if ((m = /^world:(.+)$/.exec(s))) return 'world.' + m[1];
    return s;
  }
  /* 사건 줄 → 종류(2판 — 표 event_rules 가 종류보다 먼저: 날씨 사고 「우산이 뒤집혔다」 는 실수 갈래) */
  function eventKind(row) {
    var T = table(); if (!row || !row.kind) return '';
    var hit = (T.event_rules || []).filter(function (r) { return (!r.kinds || has(r.kinds, row.kind)) && (!r.rx || new RegExp(r.rx, 'i').test(String(row.en || '') + ' ' + String(row.key || ''))); })[0];
    return hit ? (T.families[hit.family] && (T.families[hit.family].kinds || [])[0]) || row.kind : row.kind;
  }
  /* 갈래의 행 — 그 자리 행(0), 두루(any — 1), 얼굴(face — 2, 몸 행이 다 막힐 때). 세계컷 · 덧손은 그 자리만 */
  function tierOf(r, fam) { return r.sit === fam || r.sit === 'ev' ? 0 : r.sit === 'any' ? 1 : 2; }
  function rowsOf(trait, fam) {
    var T = table(), ev = /^ev\./.test(fam), any = ev || fam === 'stranger' || fam === 'familiar', face = any || fam === 'camera';
    return T.rows.filter(function (r) { return r.trait === trait && (r.sit === fam || (ev && r.sit === 'ev') || (any && r.sit === 'any') || (face && r.sit === 'face')); });
  }
  function rowById(id) { var T = table(); return T ? T.rows.filter(function (r) { return r.id === id; })[0] || null : null; }
  /* 행이 컷의 꼴에 맞나 — needs 는 다 있어야, forbid 는 하나도 없어야(2판). tags 가 없으면(옛 부름) 다 맞다 */
  function stillRow(r) { var T = table(), G = (T && T.tags) || {}; return !!(G.still && new RegExp(G.still, 'i').test(String((r && r.en) || ''))); }
  function fits(r, tags) {
    if (!tags) return true;
    if (has(tags, 'busy') && stillRow(r)) return false;   /* 5판 — 몸을 쓰는 사건에 「안 움직임」 반응을 얹지 않는다 */
    var G = (table() || {}).tags || {};
    if (G.own_things && new RegExp(G.own_things, 'i').test(String(r.en || '')) && !has(tags, 'hold') && !has(tags, 'work')) return false;   /* 6판(2026-12-15 지시문 검토 P001 · 101건) — 「her own thing(s)」 행은 소품을 들거나 쓰는 컷만(없으면 가리킬 것이 없다) */
    if (!dirOk(r, tags, G)) return false;
    if (givesAway(r, tags, G)) return false;
    return (r.needs || []).every(function (x) { return has(tags, x); }) && !(r.forbid || []).some(function (x) { return has(tags, x); });
  }
  /* 7판(2026-12-15 자세 모순 고치기 A-2 · B) — 반응 글의 몸 · 고개 방향이 구도 줄과 부딪히지 않게(표 tags.dir_*). 방향 꼬리표(square · angled · rear · lookback)가 없는 컷(사건 · 옛 부름)은 그대로 */
  var DIR_RX = {};
  function dirRx(G, k) { if (!G[k]) return null; if (!DIR_RX[k] || DIR_RX[k].src !== G[k]) DIR_RX[k] = { src: G[k], re: new RegExp(G[k], 'i') }; return DIR_RX[k].re; }
  function dirOk(r, tags, G) {
    var dir = ['square', 'headfront', 'angled', 'rear', 'lookback'].filter(function (x) { return has(tags, x); })[0];
    if (!dir) return true;
    var en = String(r.en || ''), t = function (k) { var re = dirRx(G, k); return !!re && re.test(en); };
    if (t('dir_look_back')) return dir === 'lookback';   /* 어깨 너머 · 돌아보는 글은 돌아보는 컷만 */
    if (t('dir_square') && dir !== 'square') return false;   /* 렌즈를 정면으로 마주하는 글은 몸 · 고개 정면 컷만 */
    if (t('dir_turn') && (dir === 'square' || dir === 'headfront' || dir === 'rear')) return false;   /* 몸 · 어깨 · 고개를 돌리는 글 — 정면 컷(구도 줄이 정면이라고 한다) · 뒤 3/4 컷(이미 돌아서 얼굴이 안 보인다) 말고 */
    if (dir === 'rear' && r.sit === 'face') return false;   /* 얼굴이 거의 안 보이는 뒤 3/4 컷에 표정만 말하는 행은 안 */
    return true;
  }
  /* 7판(F) — 소품을 든 컷(hold · work — 「it is all she holds」)에 다른 물건을 쥐여 주는 행 · 덧손(표 tags.gives)은 안 */
  function givesAway(r, tags, G) { var re = dirRx(G, 'gives'); return !!re && !!tags && (has(tags, 'hold') || has(tags, 'work')) && re.test(String((r && r.en) || '')); }
  /* 7판(A-1) — 뒤쪽 몸(far, 등 말고)의 카메라 쪽 팔. 공용 모듈 casual-tree-v2.js rearNear 와 같은 셈(일하는 손이 카메라 쪽, 둘 다 같으면 왼쪽, 옆으로 눕기는 오른쪽) — 반응은 이 팔만 쓴다(먼 팔은 몸 뒤로 거의 숨는다) */
  function nearArm(cut, tree2) {
    if (!cut || !tree2) return null;
    var find = function (list, k) { return (list || []).filter(function (x) { return x.key === k; })[0] || null; };
    var bd = find(tree2.body, cut.body); if (!bd || !bd.far || bd.face_hidden) return null;
    if (cut.posture === 'lie_side') return 'right';
    var busy = function (s) { var k = cut[s], h = k && k !== 'prop' ? find(tree2.hands, k) : null; return k === 'prop' || (!!h && h.zone !== 'any' && k !== 'down' && k !== 'out'); };
    return busy('right') && !busy('left') ? 'right' : 'left';
  }

  /* 컷의 꼴(2판) — 행의 needs · forbid 와 맞춰 본다. o = { tree2, eventRow(그 컷 사건 줄), situation, companion(동료가 같이 — pkm) }.
     자세 갈래(stand · sit · lie · float — 표 tags.families) · upright(서거나 앉아 몸이 선 컷) · rest(팔꿈치 · 턱을 받칠 데 — 앉음 · 누움 · 기댐 · 앞 받침) · surface(몸을 걸칠 앞 받침) · lean(기댈 데) ·
     close(얼굴 · 손 가까이 — 몸이 안 나온다) · profile(옆얼굴) · back(뒤 3/4 · 어깨 너머 돌아보기) · both(대신할 손이 없다 — 두 손이 다 찬 컷) · v(브이 손) · event ·
     busy · mouth · quiet(사건 글 · 소품 동작에서 — 바삐 움직임 · 입이 찼음 · 조용히 하는 일) · perp(장난을 거는 쪽) · person(곁 사람) · crowd(둘레 사람 — 남들 앞 자리 포함) ·
     work · hold(3판 — 소품 동작이 쓰는 것인가 들기만인가, 표 tags.hold_use) */
  function cutTags(cut, o) {
    var T = table(), G = (T && T.tags) || {}, t2 = (o && o.tree2) || {}, out = [], add = function (x) { if (x && !has(out, x)) out.push(x); };
    if (!cut || !T) return out;
    var find = function (list, k) { return (list || []).filter(function (x) { return x.key === k; })[0] || null; };
    var po = find(t2.postures, cut.posture), fam = po && po.family;
    Object.keys(G.families || {}).forEach(function (k) { if (has(G.families[k], fam)) add(k); });
    if (has(['stand', 'walk', 'sit', 'low'], fam) && cut.posture !== 'recline') add('upright');
    if (has(G.surface, cut.posture)) { add('surface'); add('rest'); }
    if (has(['sit', 'low', 'lie'], fam)) add('rest');
    if (has(G.lean, cut.posture) || has(G.lean_supports, cut.support)) { add('lean'); add('rest'); }
    if (has(G.close, cut.frame)) add('close');
    var bd = find(t2.body, cut.body), hd = find(t2.head, cut.head);
    if ((bd && bd.profile_face) || cut.head === 'turn_side') add('profile');
    if ((bd && (bd.turned_face || bd.face_hidden)) || (hd && hd.look_back)) add('back');
    if (cut.event) add('event');
    else if (!sidesOf(cut, true, t2).length) add('both');
    if (!cut.event) {   /* 7판 — 몸 · 고개 방향(dirOk). 고개 정면은 구도 줄과 같은 셈 — 계획의 좌우(turn)가 front 면 「head facing the camera straight on」(공용 모듈 turnText), 좌우가 없으면 고개가 몸을 따를 때 */
      var headFront = !(bd && bd.profile_face) && (cut.turn ? cut.turn === 'front' : (!cut.head || cut.head === 'with_body') && cut.body === 'front');
      add(bd && bd.far ? (hd && hd.look_back ? 'lookback' : 'rear') : (hd && hd.look_back) ? 'lookback' : headFront ? (cut.body === 'front' ? 'square' : 'headfront') : 'angled');
    }
    var H = T.hands || {}; if (has(H.v, cut.right) || has(H.v, cut.left)) add('v');
    if (has(H.face, cut.right) || has(H.face, cut.left)) add('face_hand');   /* 손이 얼굴 · 머리에(2026-12-03 — 어깨로 얼굴 가리는 반응과 엉킨다) */
    var ev = o && o.eventRow, u = cut.use ? find(t2.prop_uses, cut.use) : null;
    var evText = ev ? String(ev.en || '') + ' ' + String(ev.world || '') : '', text = evText + (u ? ' ' + String(u.en || '') : '');
    var rx = function (k, t) { return G[k] && new RegExp(G[k], 'i').test(t); };
    if (rx('busy', evText)) add('busy');   /* 바삐 움직임은 사건 글만(소품을 들고만 있는 컷은 몸 행이 된다) */
    if (u) add(rx('hold_use', String(u.en || '')) ? 'hold' : 'work');   /* 3판 — 소품을 쓰는 컷(work)만 「as she works」 · 「her task」 행을 받는다. 들기만(hold) · 소품 없음은 안 */
    if (rx('mouth', text) || (u && u.space === 'mouth')) add('mouth');
    if (rx('quiet', text)) add('quiet');
    if (ev) {
      if (rx('person', evText)) add('person');
      if (rx('crowd', evText)) add('crowd');
      if (familyOf('event:' + eventKind(ev)) === 'ev.prank') add('perp');
    }
    if (o && o.situation === 'stranger') { add('crowd'); add('person'); }   /* 남들 앞 — 둘레 사람 · 「화면 밖 누군가」 */
    if (o && o.companion) add('companion');
    return out;
  }

  /* 고르기 — o = { cast:{base,second}, situation, rng, used:{ids,exprs} | [ids], free(대신할 수 있는 손 수 — 기본 2), own(그 캐릭터 사건), lead('base' | 'second' — 사건 줄의 lead),
     tags(컷의 꼴 — cutTags, 2판), exprOk(표정 열쇠 → 이 컷 장부에 맞나) }.
     돌려주는 것 { id, ids, lead, gap, row, en(틀 — {hand} · {other} 그대로), ko, expr, replaces, hands, keepV } 또는 null(표 · 기질 · 자리 없음 · 맞는 행 없음) */
  function pickReaction(o) {
    var T = table(), c = o && o.cast;
    if (!T || !c || !T.base[c.base] || !o.situation) return null;
    var R = o.rng || Math.random, fam = familyOf(o.situation), L = T.lead, world = /^world\./.test(fam), tags = o.tags || null;
    if (!T.families[fam]) return null;
    var used = Array.isArray(o.used) ? { ids: o.used, exprs: [] } : (o.used || {}), uIds = used.ids || [], uEx = used.exprs || [];
    var free = o.free == null ? 2 : o.free, exprOk = o.exprOk || function () { return true; };
    /* 브이 손은 브이를 다시 짓는 행(keepV)만 맡는다 — 다른 행 · 덧손은 빈손(idle)만(2판 — 덧손이 화면 밖 손을 불러냈다) */
    var idle = o.idle == null ? free : Math.min(o.idle, free), room = function (r) { return r.keepV ? free : idle; };
    /* fresh — 아직 안 쓴 행만(다 썼으면 null — 다른 기질 행을 먼저 본다). 아니면 되풀이도. maxTier — 그 층까지만(얼굴 행은 두 기질의 몸 행을 다 본 뒤) */
    var choose = function (list, fresh, maxTier) {
      var a = list.filter(function (r) { return (r.hands || 0) <= room(r) && fits(r, tags) && (maxTier == null || tierOf(r, fam) <= maxTier); });   /* 손이 모자라거나 컷의 꼴과 부딪히면 그 행은 안 된다 */
      var u = a.filter(function (r) { return !has(uIds, r.id); }); if (u.length) a = u; else if (fresh) return null;   /* 한 묶음 안 되풀이 없음 */
      if (!a.length) return null;
      var t0 = Math.min.apply(null, a.map(function (r) { return tierOf(r, fam); })); a = a.filter(function (r) { return tierOf(r, fam) === t0; });   /* 그 자리 행 먼저, 두루(any), 얼굴(face) 차례 */
      var ok = a.filter(function (r) { return !r.expr || exprOk(r.expr); }); if (ok.length) a = ok;   /* 이 컷 장부에 맞는 표정 먼저(기록 표정 = 반응 표정) */
      var d = a.filter(function (r) { return !r.expr || !has(uEx, r.expr); }); if (d.length) a = d;
      return a[Math.floor(R() * a.length)];
    };
    var pick = function (lead, row, gap) {
      var acc = null, sec = c.second;
      /* 덧손 — 두 손이 다 찬 컷 · 누운 컷 · 돌아보는 컷 · 사건 컷엔 안 붙인다(덧손이 이끄는 반응을 지웠다 — 2026-12-03 sam 7번) */
      var noAcc = tags && ['both', 'lie', 'back', 'event', 'float'].some(function (x) { return has(tags, x); });
      /* 덧손도 한 묶음 안 되풀이 없음(2026-12-07 — 둘째 기질의 덧손은 한 줄뿐이라 묶음의 열에 하나 꼴로 두 번 붙었다). 씨앗 차례(R())는 그대로, 이미 쓴 덧손만 안 붙인다 */
      if (lead === 'base' && !gap && !world && !noAcc && sec && (row.hands || 0) + 1 <= room(row) && (row.hands || 0) < 2 && R() < L.accent) { acc = rowsOf(sec, 'accent')[0] || null; if (acc && (has(uIds, acc.id) || givesAway(acc, tags, (T && T.tags) || {}))) acc = null; }
      var en = row.en + (acc ? '; ' + acc.en : '');
      return { id: row.id + (acc ? '+' + acc.id : ''), ids: [row.id].concat(acc ? [acc.id] : []), lead: lead, gap: !!gap, row: row, en: en,
        ko: row.ko + (acc ? ' · ' + acc.ko : ''), expr: row.expr || '', replaces: row.replaces.concat(acc ? acc.replaces : []).filter(function (x, i, a) { return a.indexOf(x) === i; }),
        hands: (row.hands || 0) + (acc ? 1 : 0), keepV: !!row.keepV, grip: row.grip || '' };
    };
    if (world) { var w = choose(rowsOf(c.base, fam)); return w ? pick('base', w, false) : null; }
    /* 기분 반전 — 열두 컷에 한 컷쯤(그 갈래 · 컷에 맞는 gap 행이 있을 때만 — 몸만 된 행도 있어 손이 안 비어도 된다) */
    var gaps = rowsOf(c.base, 'gap').filter(function (r) { return (has(r.fits, fam) || (/^ev\./.test(fam) && has(r.fits, 'ev'))) && (r.hands || 0) <= room(r) && fits(r, tags) && !has(uIds, r.id); });
    var g = R();
    if (gaps.length && g < L.gap) return pick('base', gaps[Math.floor(R() * gaps.length)], true);
    /* 이끄는 쪽 */
    var p = fam === 'camera' ? L.camera : L.base;
    if (fam === 'stranger' || has(L.base_events, fam)) p += L.to_base;
    if (fam === 'familiar' || o.own) p -= L.to_second;
    if (o.lead === 'base') p = 1; else if (o.lead === 'second') p = 0;
    p = Math.max(0, Math.min(1, p));
    var lead = !c.second || R() < p ? 'base' : 'second', other = lead === 'base' ? 'second' : 'base';
    var traitOf = function (side) { return side === 'base' ? c.base : c.second; };
    /* 이끄는 쪽의 안 쓴 몸 행 → 다른 쪽의 안 쓴 몸 행 → 얼굴 행(이끄는 쪽 · 다른 쪽) → 되풀이(2판 — 캐릭터만의 컷이 앞 컷과 같은 행을 되풀이했다) */
    var tries = [[lead, true, 1], [other, true, 1], [lead, true], [other, true], [lead, false], [other, false]];
    for (var i = 0; i < tries.length; i++) {
      var tr = traitOf(tries[i][0]); if (!tr) continue;
      var row = choose(rowsOf(tr, fam), tries[i][1], tries[i][2]);
      if (row) return pick(tries[i][0], row, false);
    }
    return null;
  }
  /* 행 id(「a+b」 — 이끄는 행 + 덧손)로 다시 짓기 — 조립부가 계획의 reaction.id 를 표에서 다시 읽는다(주소로 임의 글이 들어오지 않게). 틀린 id 면 null */
  function compose(id) {
    var parts = String(id || '').split('+'), rows = parts.map(rowById);
    if (!parts[0] || rows.some(function (r) { return !r; }) || rows.length > 2 || (rows[1] && rows[1].sit !== 'accent') || rows[0].sit === 'accent') return null;
    var r = rows[0], a = rows[1];
    return { id: String(id), ids: parts, row: r, en: r.en + (a ? '; ' + a.en : ''), ko: r.ko + (a ? ' · ' + a.ko : ''), expr: r.expr || '',
      replaces: r.replaces.concat(a ? a.replaces : []).filter(function (x, i, l) { return l.indexOf(x) === i; }), hands: (r.hands || 0) + (a ? 1 : 0), keepV: !!r.keepV, grip: r.grip || '' };
  }

  /* 컷의 손 — 반응이 대신할 수 있는 쪽(브이 손은 camera 반응만, 빈손은 누구나). both 는 두 손 한 줄(BOTH HANDS — 대신하지 않는다) */
  function sidesOf(cut, keepV, tree2) {
    var T = table(), H = T.hands, out = [];
    if (!cut || (cut.right && cut.right === cut.left && !has(H.idle, cut.right))) return out;
    if (keepV) ['right', 'left'].forEach(function (s) { if (has(H.v, cut[s])) out.push(s); });
    ['right', 'left'].forEach(function (s) { if (has(H.idle, cut[s]) && !has(out, s)) out.push(s); });
    var near = nearArm(cut, tree2); if (near) out = out.filter(function (s) { return s === near; });   /* 7판(A-1) — 뒤쪽 몸은 카메라 쪽 팔만(tree2 를 받은 부름만) */
    return out;
  }
  /* 대신할 수 있는 손 수 — 고르기의 free(사건 컷은 0 — 손은 사건 줄 몫) */
  function freeHands(cut, situation, tree2) { return /^event:/.test(String(situation)) ? 0 : sidesOf(cut, String(situation) === 'camera', tree2).length; }
  /* 반응이 대신하는 손 줄 — { drop:[쪽], hand, other } */
  function dropSides(r, cut, event, tree2) {   /* tree2 — 공방 표(data/casual-tree-v2.json, 조립부의 t.v2). 주면 뒤쪽 몸은 카메라 쪽 팔만(7판 A-1 — 계획기 assignCuts 와 같은 셈) */
    if (event) return { drop: [], hand: '', other: '', event: true };   /* 5판 — 사건 컷 표시(reactionLine 이 사건 틀을 쓴다) */
    if (!r || !has(r.replaces, 'hand')) return { drop: [], hand: '', other: '' };
    var s = sidesOf(cut, r.keepV, tree2).slice(0, r.hands || 0), en = String(r.en || '');
    /* 글에 나오는 손 자리({hand} · {other}) 차례대로 빈 손을 준다 — 몸만 된 행 + 둘째 덧손이면 {other} 가 첫 빈 손 */
    if (en.indexOf('{hand}') < 0 && en.indexOf('{other}') >= 0) return { drop: s, hand: '', other: s[0] || '', close: !!cut && cut.frame === 'face_close' };
    return { drop: s, hand: s[0] || '', other: s[1] || '', close: !!cut && cut.frame === 'face_close' };
  }
  /* {hand} · {other} 풀기 — 쪽을 모르면(사건 컷) 「one hand」 · 「her other hand」 */
  function resolve(en, sides) {
    sides = sides || {};
    return String(en || '').replace(/\{hand\}/g, sides.hand ? 'her ' + sides.hand + ' hand' : 'one hand').replace(/\{other\}/g, sides.other ? 'her ' + sides.other + ' hand' : 'her other hand');
  }
  /* REACTION 줄 — 반응 글 + 팔 한 줄(일을 맡은 손 줄을 대신했으면) + 얼굴 지킴 */
  function reactionLine(r, sides, opt) {
    var T = table(), Ln = T.lines, d = sides || {}, en = resolve(r.en, d), arm = '';
    var job = (d.drop || []).filter(function (s) { return (s === d.hand && /\{hand\}/.test(r.en)) || (s === d.other && /\{other\}/.test(r.en)); });
    if (!job.length && (d.drop || []).length === 2 && r.hands === 2 && !/\{hand\}|\{other\}/.test(r.en)) job = d.drop;   /* 「both hands」 행 */
    if (d.close) job = [];   /* 얼굴 클로즈업 — 팔 한 줄은 화면 밖(2026-12-15 지시문 검토) */
    if (job.length === 2) arm = Ln.arm_both; else if (job.length === 1) arm = Ln.arm.replace('{side}', job[0]);
    var guard = opt && opt.guard === false ? '' : Ln.guard;
    return ((d.event && Ln.reaction_event) || Ln.reaction).replace('{en}', en) + (arm ? ' ' + arm : '') + (guard ? ' ' + guard : '');
  }
  /* 정규식 목록 빼기 + 남은 구두점 고르기.
     3판(2026-12-03 — 사건 글이 「… toward the front row and she is.」 처럼 끊겼다):
     - 남의 말은 안 뺀다 — 뺄 말 바로 앞(또는 그 안)에 is · are · was · were 가 있으면 그 말의 임자가 she 일 때만(「the people … are staring at her」 · 「the whole room is grinning」 · 「the child … and is staring」 은 그대로)
     - 뺀 자리(표시 \u0001)에서만 꼬리를 고른다 — 뒤에 아무것도 없거나 구두점이 오면 앞의 이음말(and · then · while · as · or · but · so · with)과 임자 · 조동사(「and she is」 · 「and is」)를 같이 빼고,
       남이 임자인 마디가 조동사로 끝나면 그 마디를 통째로 뺀다. 「and · and」 는 하나로. 그래도 기능어로 끝나면(원글은 안 그랬는데) 마지막 마디를 뺀다.
     - 뺀 데가 없는 글은 예전 고르기 그대로(구두점 · 빈칸) */
  var CUT = '\u0001', AUX = /\b(?:is|are|was|were)\s*$/i, FUNC_END = /\b(?:and|then|or|but|while|as|so|with|is|are|was|were|has|have|had|she|the|a|an|to|of|into|toward|towards|at|from|by|for|its|their)\s*$/i;
  /* 그 말의 임자가 she 인가 — pre(뺄 말 앞 글), m(뺄 말). 조동사가 안 붙은 말(「with a squeak」 · 「, staring back」)은 그 마디의 임자(anchorShe)로 본다 */
  function herSubject(pre, m) {
    if (/^[\s,—]*(?:(?:and|then)\s+)?she\b/i.test(m)) return true;   /* 「— she is blinking hard …」 */
    var lead = /^[\s,]*(?:(?:and|then)\s+)?(?:is|are|was|were)\s/i.exec(m);
    if (lead) return anchorShe(pre);   /* 「and is staring」 */
    if (/(?:^|[,—;]\s*)(?:all|both|each|everyone|everybody|they)\s*$/i.test(pre)) return false;   /* 「…, all looking up at her」 — 둘레 것들의 몸짓 */
    if (!AUX.test(pre)) return anchorShe(pre);   /* 「…, looking straight at her」 — 그 마디 임자가 사슴이면 그대로 */
    var w = pre.replace(AUX, '').trim().split(/\s+/).pop() || '';
    if (/^she$/i.test(w)) return true;
    if (/^and$/i.test(w)) return anchorShe(pre.replace(AUX, '').replace(/\s*\band\s*$/i, ''));
    return false;   /* 「the people at the next table are」 · 「who is」 */
  }
  /* 뺄 말의 임자 — 그 앞 글에서 가장 가까운 임자(「she …」 · 「her lips are …」(제 몸) · 「<임자> has/is …」). 「and has …」 · 「who was …」 는 임자를 앞에서 이어 받으니 건너뛰고,
     「as if it were」 도 건너뛴다. 그 마디에 없으면 앞 마디로, 끝내 안 보이면 she */
  var HER_PART = /^(?:lips|eyes|cheeks|face|mouth|brows|eyebrows|shoulders|hands?|fingers|arms?|head|hair|ears|knees|legs|feet)$/i;
  function anchorShe(pre) {
    var parts = String(pre).split(/—|;/);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i], re = /(?:^|[\s,])(she)\b|(?:^|[\s,])([^\s,]+)\s+(?:has|have|had|is|are|was|were)\b/gi, x, last = null;
      while ((x = re.exec(p))) {
        re.lastIndex = x.index + x[0].length;
        var w = x[1] ? 'she' : x[2], before = p.slice(0, x.index + (x[0].length - x[0].replace(/^[\s,]+/, '').length));
        if (/^(?:and|then|but|or|also|just|now|still|so|who|which|that)$/i.test(w) || /\bif\s*$/i.test(before)) continue;
        last = HER_PART.test(w) && /\bher\s*$/i.test(before) ? 'she' : w;
      }
      if (last) return /^she$/i.test(last);
    }
    return true;
  }
  function tidyCut(t, orig) {
    var prev, n = 0;
    do {
      prev = t;
      t = t.replace(/\s*\u0001(?:\s*\u0001)*\s*/g, ' ' + CUT + ' ');
      t = t.replace(/\b(?:and|then)\s+\u0001\s+(?=(?:and|then)\b)/gi, CUT + ' ');   /* 「and ⌫ and」 */
      t = t.replace(/,?\s*\b(?:and|then|or|but|while|as|so|with)\s+\u0001\s*(?=$|[,;.—])/gi, ' ' + CUT);   /* 이음말만 남음 */
      t = t.replace(/(?:,?\s*\b(?:and|then|while|as)\s+)?\bshe\s+(?:is|was|has|had)(?:\s+(?:just|been|now|still))*\s+\u0001\s*(?=$|[,;.—])/gi, ' ' + CUT);   /* 「and she is ⌫」 */
      t = t.replace(/,?\s*\b(?:and|then)\s+(?:is|was|has|had)(?:\s+(?:just|been|now|still))*\s+\u0001\s*(?=$|[,;.—])/gi, ' ' + CUT);   /* 「and is ⌫」 */
      t = t.replace(/[^—;,\u0001]*\b(?:is|are|was|were|has|have|had)(?:\s+(?:just|been|now|still))*\s+\u0001\s*(?=$|[,;.—])/gi, ' ' + CUT);   /* 남이 임자인 마디가 조동사로 끝남 — 마디째 */
    } while (t !== prev && ++n < 8);
    t = t.split(CUT).join(' ');
    t = t.replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/—\s*,\s*/g, '— ').replace(/,\s*—/g, ' —').replace(/—\s*—/g, '—').replace(/\s*[,—;]\s*$/, '').replace(/^\s*[,—]\s*/, '').replace(/\s{2,}/g, ' ').trim();
    /* 그래도 기능어로 끝나면(원글은 안 그랬다) 마지막 마디 · 낱말을 뺀다 */
    for (var k = 0; k < 4 && FUNC_END.test(t) && !FUNC_END.test(String(orig).trim()); k++) {
      var cut = Math.max(t.lastIndexOf(','), t.lastIndexOf('—'), t.lastIndexOf(';'));
      t = (cut > 0 ? t.slice(0, cut) : t.replace(FUNC_END, '')).replace(/\s*[,—;]\s*$/, '').trim();
    }
    return t;
  }
  function stripList(text, list) {
    var t = String(text || ''), orig = t;
    (list || []).forEach(function (rx) {
      t = t.replace(new RegExp(rx, 'gi'), function (m) { var a = arguments, i = a.length - 1; if (typeof a[i] !== 'string') i--; var s = a[i], off = a[i - 1]; return herSubject(s.slice(0, off), m) ? CUT : m; });
    });
    if (t.indexOf(CUT) >= 0) return tidyCut(t, orig);
    return t.replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/—\s*,\s*/g, '— ').replace(/,\s*—/g, ' —').replace(/\s*[,—;]\s*$/, '').replace(/^\s*[,—]\s*/, '').replace(/\s{2,}/g, ' ').trim();
  }
  /* 사건 글에서 기질 말 빼기(표 strip — 반응이 있을 때만 부른다). r(반응)이 눈을 감는 반응이면 시선 말(표 strip_gaze)도 뺀다(2판 — 「staring at it」 과 감은 눈이 부딪혔다) */
  function stripEvent(text, r) {
    var T = table(), list = (T.strip || []).slice(), base = stripList(text, list);
    if (!(r && T.strip_gaze_when && new RegExp(T.strip_gaze_when, 'i').test(String(r.en || '')))) return base;
    /* 시선 말이 사건의 몸통이면(「she is peering up at a dim little light bulb …」 — 빼면 「at the old fire station」 만 남는다) 시선 말은 그대로 둔다 */
    var g = stripList(text, list.concat(T.strip_gaze || []));
    return g.length >= 0.5 * base.length ? g : base;
  }
  /* Scene note 에서 기분 말 빼기(2판 — 「swinging her legs happily」 · 「shyly ready to help」 가 반응과 부딪혔다). 반응이 있을 때만 */
  function stripScene(text) { var T = table(); return stripList(text, (T.strip || []).concat(T.strip_scene || [])); }
  /* ACTION 줄의 사건 표정 말(표 lines.event_face) 빼기 — 반응이 표정을 대신할 때 */
  function stripAction(text) { var T = table(), f = T.lines && T.lines.event_face; return f ? String(text || '').split(f).join('') : String(text || ''); }
  /* 정규식 목록 빼기(임자 따지기 없이 — 설계 글 조각용) + 구두점 고르기(4판) */
  function stripPlain(text, list) {
    var t = String(text || ''), orig = t;
    (list || []).forEach(function (rx) { t = t.replace(new RegExp(rx, 'gi'), ''); });
    if (t === orig) return orig;
    return t.replace(/\s+([,;.])/g, '$1').replace(/,\s*,/g, ',').replace(/;\s*;/g, ';').replace(/,\s*;/g, ';').replace(/—\s*,\s*/g, '— ').replace(/,\s*—/g, ' —').replace(/—\s*([;.])/g, '$1')
      .replace(/\s*[,—;]\s*$/, '').replace(/^\s*[,—]\s*/, '').replace(/\s{2,}/g, ' ').trim();
  }
  /* 든 것 줄(Prop · SIGNATURE ITEM 의 물건 글)에서 받침 · 수평 말 빼기(4판 — 표 strip_prop). 세계컷 기질 쥐는 법이 들어갈 때만 부른다(worldGrips) */
  function stripProp(text) { var T = table(); return T && T.strip_prop ? stripPlain(text, T.strip_prop) : String(text || ''); }
  /* 쥐는 법이 실제로 붙었나 — 행에 grip 이 있고 든 것 글이 자리를 정하지 않았고(placed) 빈손이 아님(heldKind 결과 hk) */
  function worldGrips(r, hk) { return !!(r && r.grip && hk && hk.kind && hk.kind !== 'empty' && !hk.placed); }
  /* 얼굴 글에서 그 기질과 어긋나는 눈 말 빼기(4판 — 표 strip_face.<기질>). 목록이 없는 기질은 그대로 */
  function stripFace(text, trait) { var T = table(), L = T && T.strip_face && T.strip_face[trait]; return L && L.length ? stripPlain(text, L) : String(text || ''); }
  /* 지시문(여러 줄)의 얼굴 줄(표 strip_face_lines 로 시작하는 줄)만 stripFace — r 은 세계컷 반응(worldFor) 또는 기질 열쇠 */
  function worldFace(text, r) {
    var T = table(), trait = r && typeof r === 'object' ? r.row && r.row.trait : r;
    if (!T || !T.strip_face || !T.strip_face[trait] || !T.strip_face_lines) return String(text);
    var head = new RegExp(T.strip_face_lines);
    return String(text).split('\n').map(function (l) { return head.test(l) ? stripFace(l, trait) : l; }).join('\n');
  }
  /* 자유 장면(GPT 설계 칸) 한 줄 — 쌍 이름 + 몸 동작 하나로 */
  function pairLine(cast) {
    var T = table(); if (!T || !cast || !T.base[cast.base]) return '';
    var w = function (k) { var v = T.base[k] || T.second[k]; return v ? v.word : ''; };
    return cast.second ? T.lines.pair.replace('{base}', w(cast.base)).replace('{second}', w(cast.second)) : T.lines.pair.replace('{base}', w(cast.base)).replace(/, with a streak of \{second\}/, '');
  }

  /* 컷의 자리 — o = { tree2(공방 표 data/casual-tree-v2.json), eventRow(그 컷 사건 줄 — 없으면 null), own(그 캐릭터 사건이면 참) }.
     자유 장면(sfree · xfree)은 'free', 얼굴이 안 보이는 뒷모습은 null(반응 없음) */
  function situationOf(cut, o) {
    var T = table(); o = o || {};
    if (!T || !cut) return null;
    if (cut.sfree || cut.xfree) return 'free';
    if (cut.event) return o.eventRow && o.eventRow.kind ? 'event:' + eventKind(o.eventRow) : null;   /* 2판 — 표 event_rules(날씨 사고 → 실수 · 당하는 장난 → 실수) */
    var t2 = o.tree2 || {}, bd = (t2.body || []).filter(function (b) { return b.key === cut.body; })[0], hd = (t2.head || []).filter(function (h) { return h.key === cut.head; })[0];
    if (bd && bd.face_hidden && !(hd && hd.look_back)) return null;
    if (cut.own) return 'familiar';
    if (has(T.hands.v, cut.right) || has(T.hands.v, cut.left)) return 'camera';
    if (cut.gaze === 'camera') return 'camera';   /* 2판 — 렌즈를 보는 컷도 카메라 앞(브이 없는 카메라 행) */
    var u = cut.use && (t2.prop_uses || []).filter(function (x) { return x.key === cut.use; })[0];
    if (u && u.role) return 'familiar';
    var pl = ((t2.places || {})[cut.place]) || [];
    if (pl.some(function (k) { return has(T.places.stranger, k); }) && !pl.some(function (k) { return has(T.places.familiar, k); })) return 'stranger';
    return 'familiar';
  }

  /* 계획기 손 — 한 캐릭터 묶음의 컷마다 기질 · 반응을 적는다(o.cuts 를 고친다).
     o = { cast, cuts, seed, tree2, eventRowOf(key), isCharEvent(row), avoid(cut, field, value), used(앞서 쓴 행 id — 캐릭터만의 컷이 묶음의 행을 본다), companion(cut → 참이면 동료가 같이) }.
     얼굴이 보이는 컷의 표정(expr)은 반응의 표정으로 — 묶음 안에서 같은 표정이 겹치면 원래 표정, 그것도 겹치면 비운다(장부 「표정은 서로 다르게」). 남겨 둔 컷(kept)은 그대로.
     2판 — 표 rate.casual 몫만 반응을 받는다(씨앗으로 고른다 — 안 받는 컷은 reaction: null · reactionWhy 'rate', 표정 · 시선 줄 그대로). rate.by_situation 이 있으면 그 자리는 그 몫 */
  function rateOf(fam) { var T = table(), Rt = T.rate || {}, b = Rt.by_situation || {}; return b[fam] != null ? b[fam] : Rt.casual != null ? Rt.casual : 1; }
  var HAND_MEMO = /\b(?:hands?|palms?|fingers?|fingertips?|fists?)\b/i;
  function assignCuts(o) {
    var c = o && o.cast; if (!c || !table()) return o && o.cuts;
    var R = rng(o.seed || 'temper'), cuts = o.cuts || [], ids = (o.used || []).slice(), taken = cuts.map(function (x) { return x.expr; }).filter(Boolean);
    var avoid = o.avoid || function () { return false; };
    var combos = [];
    cuts.forEach(function (x) { if (x.kept && x.reaction && x.reaction.id) { ids = ids.concat(String(x.reaction.id).split('+')); combos.push(String(x.reaction.id)); } });
    /* 손이 덜 빈 컷(사건 · 두 손이 찬 컷 — 몸만 된 행만 된다)부터 — 몇 안 되는 몸 행을 먼저 나눠 한 묶음 되풀이를 줄인다 */
    var todo = cuts.filter(function (x) { return !x.kept; }).map(function (x, i) {
      var ev = x.event && o.eventRowOf ? o.eventRowOf(x.event) : null, sit = situationOf(x, { tree2: o.tree2, eventRow: ev });
      var tags = sit && sit !== 'free' ? cutTags(x, { tree2: o.tree2, eventRow: ev, situation: sit, companion: !!(o.companion && o.companion(x)) }) : null;
      var memo = !!x.own || HAND_MEMO.test(String(x.scene || ''));   /* 7판(2026-12-15 자세 모순 C-6) — 직업컷(own)은 장면 메모가 손을 정하는 컷: 손 낱말이 없어도(「wrapping grip tape around her wrist」) 반응은 몸 · 얼굴 행만, 덧손도 없이 */   /* 6판 — 장면 메모(직업컷 activity)가 손을 말하면 손 줄은 그 몫: 몸만 된 행만(검토 P001 — 「한 손 허리」 메모 위에 반응이 손을 바꿨다) */
      return { x: x, i: i, ev: ev, sit: sit, tags: tags, free: sit && sit !== 'free' ? (memo ? 0 : freeHands(x, sit, o.tree2)) : 9, idle: sit && sit !== 'free' ? (x.event || memo ? 0 : sidesOf(x, false, o.tree2).length) : 9 };
    });
    /* 몫 — 같은 몫(rate)인 컷끼리 씨앗으로 섞어 round(n × (1 − rate)) 컷은 반응 없이 */
    var Q = rng((o.seed || 'temper') + '|rate'), groups = {};
    todo.forEach(function (t) { if (t.sit && t.sit !== 'free') { var k = String(rateOf(familyOf(t.sit))); (groups[k] = groups[k] || []).push(t); } });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k].slice(), n = Math.round(g.length * (1 - Number(k)));
      for (var j = g.length - 1; j > 0; j--) { var m = Math.floor(Q() * (j + 1)), tmp = g[j]; g[j] = g[m]; g[m] = tmp; }
      g.slice(0, Math.max(0, n)).forEach(function (t) { t.skip = true; });
    });
    todo.sort(function (a, b) { return a.free - b.free || a.i - b.i; });
    /* 반응 없는 사건 컷의 표정(3판 2026-12-03 — pkm 핑복 11번: 사건 글은 「bright closed-lip smile」 인데 EXPRESSION 은 앞 반응이 남긴 짜증 얼굴이었다).
       반응이 표정 줄을 대신하지 않으니 표정은 그 사건 줄의 exprs 안에서 — 지금 표정이 거기 없으면 묶음이 안 쓴 · 공방이 막지 않은(avoid) 첫 것, 없으면 비운다(사건 글이 표정을 정한다) */
    var evExpr = function (x, ev) {
      var ex = (ev && ev.exprs) || [];
      if (!ex.length || !x.expr || has(ex, x.expr)) return;
      var i = taken.indexOf(x.expr); if (i >= 0) taken.splice(i, 1);
      x.expr = ex.filter(function (e) { return !has(taken, e) && !avoid(x, 'expr', e); })[0] || '';
      if (x.expr) taken.push(x.expr);
    };
    todo.forEach(function (t) {
      var x = t.x, ev = t.ev, sit = t.sit;
      if (!sit) return;
      x.temper = { base: c.base, second: c.second };
      if (sit === 'free') return;
      if (t.skip) { x.reaction = null; x.reactionWhy = 'rate'; evExpr(x, ev); return; }
      var r = null, others = taken.filter(function (e) { return e !== x.expr; });
      var exprOk = function (e) { return !has(others, e) && !avoid(x, 'expr', e); };
      for (var k = 0; k < 6 && (!r || has(combos, r.id)); k++)   /* 행을 다 써 되풀이할 땐 덧손을 달리해 같은 반응(행 + 덧손)은 피한다 */
        r = pickReaction({ cast: c, situation: sit, rng: R, used: { ids: ids, exprs: others }, free: t.free, idle: t.idle, tags: t.tags, exprOk: exprOk,
          own: !!(ev && o.isCharEvent && o.isCharEvent(ev)), lead: ev && ev.lead });
      if (!r) { x.reaction = null; x.reactionWhy = 'no_row'; evExpr(x, ev); return; }
      combos.push(r.id);
      ids = ids.concat(r.ids);
      var i = taken.indexOf(x.expr); if (x.expr && i >= 0) taken.splice(i, 1);
      if (r.expr && !has(taken, r.expr) && !avoid(x, 'expr', r.expr)) x.expr = r.expr;
      else if (x.expr && has(taken, x.expr)) x.expr = '';
      if (x.expr) taken.push(x.expr);
      var d = dropSides(r, x, !!x.event);
      x.reaction = { id: r.id, sit: familyOf(sit), lead: r.lead, gap: r.gap, ko: r.ko, en: resolve(r.en, d), expr: r.expr || '' };
      delete x.reactionWhy;
    });
    return cuts;
  }
  /* 조립부 손 — 장면(sc)의 반응이 지금 캐릭터 기질과 맞을 때만 다시 지은 반응. 옛 저장값 · 다른 캐릭터 값 · 틀린 id 는 null(지시문 그대로) */
  function forScene(sc, id) {
    var cast = castOf(id);
    if (!cast || !sc || !sc.reaction || !sc.reaction.id || !sameCast(sc.temper, cast)) return null;
    var r = compose(sc.reaction.id);
    if (!r || (r.row.trait !== cast.base && r.row.trait !== cast.second)) return null;
    return r;
  }
  /* 자유 장면 한 줄 — 장면의 기질이 지금 캐릭터 기질과 맞을 때만 */
  function pairFor(sc, id) { var cast = castOf(id); return cast && sc && sameCast(sc.temper, cast) ? pairLine(cast) : ''; }
  /* 세계컷 — 그 캐릭터 base 의 world.<든 것> 행(씨앗은 캐릭터 id — 다시 지어도 같다). held 는 weapon · tool · vessel · item · empty */
  function worldFor(id, held) {
    var cast = castOf(id); if (!cast) return null;
    return pickReaction({ cast: { base: cast.base, second: '' }, situation: 'world:' + (held || 'empty'), rng: rng('world|' + id) });
  }
  /* 든 것 가르기(2판) — text(든 것 글) · isWeapon(공방이 먼저 — 무기 낱말). 돌려주는 것 { kind: weapon|tool|vessel|item|empty, noun(「her cup」 같은 이름), placed? }.
     placed(3판 2026-12-03) — 든 것 글이 손 높이 · 자리를 스스로 정하면(표 held.placed — 「held up between her fingers」 · 「a long saber resting on her shoulder」 · 「hung at her belt」) 참: 세계컷 자세는 쥐는 법을 안 붙인다(물건 줄과 부딪히지 않게) */
  function heldKind(text, isWeapon) {
    var T = table(), Hd = (T && T.held) || {}, N = Hd.nouns || {}, t = String(text || '').trim();
    var noun = function (k, w) { return String(N[k] || ('her ' + k)).replace('{word}', w || ''); };
    if (!t) return { kind: 'empty', noun: noun('empty') };
    var placed = Hd.placed && new RegExp(Hd.placed, 'i').test(t) ? { placed: true } : {};
    if (isWeapon && isWeapon(t)) return Object.assign({ kind: 'weapon', noun: noun('weapon') }, placed);
    /* 머리 낱말(앞 꾸밈말 · 「with / of …」 꼬리 앞)의 마지막 것 — 「a white feather fan with bamboo ribs」 는 fan, 「a sceptre topped with crystal」 은 도구(꾸밈은 안 본다).
       머리가 묶음 말(「a pair of …」 · 「a set of …」)이면 그다음 토막 */
    var segs = t.split(/\s(?:on|with|of|topped|holding|showing|that|which|whose|hung|carried|sprouting|in|from|and|crowned|tipped|set)\s|[,;:(—]/), head = segs[0];
    if (/\b(?:pair|set|bundle|handful|bunch|stack|sprig|spray|cluster|string|coil|roll|sheaf|brace)$/i.test(head.trim()) && segs[1]) head = segs[1];
    /* 머리 낱말 — 뒤에 다른 이름씨가 오지 않는 첫 것(「a glass sphere」 의 glass 는 꾸밈말, 「a folding fan」 의 fan · 「a brush trailing …」 의 brush 는 머리) */
    var hit = function (k) {
      if (!Hd[k]) return null; var re = new RegExp(Hd[k], 'gi'), x;
      while ((x = re.exec(head))) { var after = head.slice(x.index + x[0].length); if (/^(?:\s*$|[,;:(—.]|\s+[a-z]+(?:ing|ed)\b)/i.test(after)) return { k: k, w: x[0], at: x.index }; }
      return null;
    };
    var hv = hit('vessel'), hi = hit('item'), h = hv && hi ? (hv.at < hi.at ? hv : hi) : hv || hi;
    return Object.assign(h ? { kind: h.k, noun: noun(h.k, h.w.toLowerCase()) } : { kind: 'tool', noun: noun('tool') }, placed);
  }
  /* 세계컷 자세 글 — {held} 를 「her weapon/tool/open hand + 쥐는 법」 으로(gripElsewhere 면 쥐는 법은 다른 줄이 맡는다 — pkm 타입 효과 줄). noun 이 있으면 그 이름(「her cup」 — heldKind).
     placed(heldKind — 든 것 글이 자리를 정함)면 쥐는 법 없이 이름만.
     basePose(2026-12-04 「기본서기도 이전 자세로 해줘. 정면보는 포즈말고」) — 행의 {pose} 자리에 그 공방이 기질 전에 쓰던 기본 자세 글을 그대로(끝 「;」 「.」 는 뺀다). 안 주면 WORLD_POSE_FALLBACK */
  var WORLD_POSE_FALLBACK = 'standing confidently, her body turned slightly while her face looks toward the viewer';
  function worldPose(r, held, gripElsewhere, noun, placed, basePose) {
    var T = table(), N = (T.held && T.held.nouns) || {};
    var nm = noun || String(N[held || 'empty'] || { weapon: 'her weapon', tool: 'her tool', empty: 'her open hand' }[held || 'empty'] || 'her open hand').replace('{word}', 'things');
    var bp = String(basePose || WORLD_POSE_FALLBACK).trim().replace(/[;.,\s]+$/, ''); bp = bp.charAt(0).toLowerCase() + bp.slice(1);
    var en = String(r.en).replace('{pose}', bp).replace('{held}', nm + (gripElsewhere ? ' casting the type effect below' : r.grip && !placed ? ' ' + r.grip : ''));
    return T.lines.world.replace('{en}', en);
  }

  var api = { use: use, table: table, castAll: castAll, castOf: castOf, sameCast: sameCast, rng: rng, hash: hash, familyOf: familyOf, rowsOf: rowsOf, rowById: rowById,
    pickReaction: pickReaction, stillRow: stillRow, compose: compose, sidesOf: sidesOf, freeHands: freeHands, dropSides: dropSides, nearArm: nearArm, dirOk: dirOk, resolve: resolve, reactionLine: reactionLine,
    stripEvent: stripEvent, stripScene: stripScene, stripAction: stripAction, stripProp: stripProp, stripFace: stripFace, worldFace: worldFace, worldGrips: worldGrips, cutTags: cutTags, eventKind: eventKind, rateOf: rateOf, heldKind: heldKind, fits: fits, pairLine: pairLine, situationOf: situationOf, assignCuts: assignCuts, forScene: forScene, pairFor: pairFor, worldFor: worldFor, worldPose: worldPose };
  root.AtelierTemper = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
