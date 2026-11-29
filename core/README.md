# core — 공방 공통 지시문 문구

사용자 2026-11-11 「프롬포트 생성 관련 테스트나 문구관리를 하나의 공방에서 관리는 못하나. 각 공방 생성기에서도 그 문구 그대로 쓰고?」 → 「응 원소 글로 하고 core v1 만들어줘」.

- `v<N>/vocab.json` — **원본**(가장 새 판이 지금 쓰는 글, 옛 판은 얼려 둔다). 얼굴 설계 낱말(`FACE_DESIGN` — head 빼고), 표정 표(`EXPRESSION_DETAIL`), 외형 낱말(`VOCAB_EN`)의 영어 글. 한 번 낸 판은 고치지 않는다 — 바꿀 땐 `v2/` 를 새로 만든다.
- `sync.cjs` — 원본을 공방의 `lib/prompt-spec.js`(FACE_DESIGN · EXPRESSION_DETAIL) · `lib/look-spec.js`(VOCAB_EN) 끝 「core:v<N>」 블록으로 옮긴다(판을 안 주면 가장 새 판). `look-spec.js` 가 없는 공방(포켓몬 · 게임 · 책 — VOCAB_EN 이 prompt-spec.js 안)은 `prompt-spec.js` 에 셋을 한 블록으로. **공방에 이미 있는 열쇠만 덮는다** — 공통 열쇠는 core 글, 공방에만 있는 열쇠는 그 공방 글.
  - `node core/sync.cjs ../sam-atelier ../element-atelier` — 옮기기
  - `node core/sync.cjs ../sam-atelier --check` — 같은지 보기(여섯 공방 대조는 여기 `node tests/core.cjs` 한 번 — 공방마다 있던 `tests/core-sync.cjs` 는 2026-11-12 지웠다)
- 칸 꼴 틀(`FRAME`, v4~)은 블록이 `AtelierSpec.CORE_FRAME` 에 통째로 둔다 — 칸 꼴로 짓는 공방(삼국지 · 원소)의 조립부가 칸 머리 · 해부 줄 · Avoid 줄을 여기서 읽는다.
- 공방 생성기 · 도구 · 검사는 제 파일만 읽어도 core 글을 쓴다(브라우저도 node 도). 블록 안은 손으로 고치지 않는다.

v1 기준: 공방마다 다른 열쇠는 고친 쪽 글(삼국지 — 표정 표 11-03 「표정 문구가 과하게」, 나이 줄), `golden_tan` 은 원소 글(`light warm-beige skin with a golden undertone`). 지금 쓰는 공방: 삼국지 · 원소 · 포켓몬 · 게임 · 책(2026-11-11 — 셋은 표정 표 32개가 core 글로 바뀌고, 게임 · 책의 VOCAB_EN 공통 열쇠는 이미 같았다). 신화는 낱말표 · 표정 표가 없어 옮길 것이 없다. 다음: 칸 꼴 틀(`frame`) · 공통 규칙 줄(`rules`) — `docs/STRUCTURE.md` 「core」 절 · 감사 보고서 설계안.

## 판

| 판 | 날짜 | 바꾼 것 |
|---|---|---|
| v1 | 2026-11-11 | 처음 — 공방마다 다른 열쇠를 하나로(삼국지 글 기준, golden_tan 은 원소 글) |
| v2 | 2026-11-11 | `VOCAB_EN.face_shape.long` 「long face」 → 「gently long oval face」(감사 E2 · X9, 원소 금 판타지 두 쌍 시험 — 사용자 「넣어주고」). 눈 small · 인상 fierce 는 그대로(「그대로 두고」), 눈 크기 ↔ 모양 모순은 공방 설계값에서 고친다(「설계값 모순만 바꿔줘」 — 원소 23자리, 삼국지는 11-10 에 이미) |
| v3 | 2026-11-11 | `face_shape.square_soft` → 「softly squared face with a rounded jaw」, `face_shape.angular` → 「refined face with a clean, softly tapered outline」, `lips.wide_smile` → 「a wide mouth with softly upturned corners」(감사 E2 · S8 · G3 · B4, 한 쌍씩 시험에서 그림 차이는 거의 없음 — 부딪히는 말 정리, 사용자 「정리하는 김에 깔끔하게」). 원소 눈꼬리 모순은 설계값에서(삼국지와 같은 짝) |
| v4 | 2026-11-11 | `FRAME` 더함 — 칸 꼴 틀(머리말 → 1 STYLE → 2 CHARACTER → 3 {costume} — {genre} → 4 SCENE → 5 CONSTRAINTS + `Avoid: {list}.`, 해부 줄). 공방은 `AtelierSpec.CORE_FRAME` 으로 읽는다(덮지 않고 통째). 삼국지 기본 화풍 칸 꼴이 이 틀을 읽고(지시문 837개 그대로), 원소 기본 화풍이 짧은 판 → 칸 꼴(같은 열쇠, 사용자 「응 네 안대로 하고 기존 화풍 열쇠로 해줘」). 낱말은 v3 그대로 |
| v5 | 2026-11-11 | `FACE_DESIGN.mark.red_lip` 「bold red lipstick(진한 빨간 립스틱)」 → 「a soft rose-red tint on the lips(입술에 연한 장밋빛 붉은 기)」 — 사용자 「진한 빨간 입술은 다 빼거나 연하게 바꾸자」(삼국지 23명 · 원소 8명) |
| v6 | 2026-11-12 | `VOCAB_EN.body` 에 `lean_toned`(슬림 근육형 — 「lean and toned — a slim, firm waist with softly defined vertical abs …」) · `petite_voluptuous`(아담한 풍만형 — 「petite and short in stature yet voluptuous — a very full, heavy bust …」) 두 열쇠를 더함 — 삼국지 공방 글 그대로(사용자 「공통으로 다 넣어주면 돼」). 블록은 공방에 있는 열쇠만 덮으니 여섯 공방 본표 · 선택지에 두 열쇠를 먼저 넣었다(삼국지 · 원소 · 게임 · 책은 VOCAB_EN.body, 포켓몬 · 신화는 VOCAB_EN.body 를 새로 두고 체형 선택지에도). 나머지는 v5 그대로 |
| v7 | 2026-11-20 | 얼굴 낱말(`VOCAB_EN` face_shape · eyes · brows · nose · lips 스물다섯, `FACE_DESIGN.eye_size`)에서 크기 말을 빼고 모양 · 방향만 — 이목구비 크기는 자연스러운 범위, 차이는 눈꼬리 · 눈썹 곡선 · 입꼬리 · 턱선(예: `square_soft` 「soft jaw angles that taper … not wide from the front」, `broad_soft` 「soft, rounded tip and natural width」, `wide_smile` 「natural width whose corners lift easily」). 도시 공방 해치 스팀펑크 시험(아홉 장 — 각진 얼굴 · 넓은 코 · 넓은 입 · 긴 아몬드 눈이 겹쳐 넓적하게) 뒤 사용자 「이건 공통적으로 손볼 부분 같긴한데」 → 「이건 지금 고치자」 → 「옮겨주고」. 열쇠는 그대로. **2026-11-23 더함(판 그대로)** — `FACE_DESIGN.age` 나이 문장 셋, `FACE_DESIGN.impression` 열네 열쇠(seductive 섹시 · provocative 도발 · decadent 퇴폐 · femme_fatale 팜파탈 · coquettish 새침 · haughty 도도 · mischievous 여우 · dreamy 몽환 · mysterious 신비 · confident 당당 · icy 냉미녀 · shy 수줍음 · sassy 당찬 · wistful 아련함 — 사용자 「다 넣어주고 공방 다 적용해줘」). 있던 열쇠 글은 그대로라 옛 그림 기록의 글은 바뀌지 않는다 |
| v8 | 2026-11-29 | 얼굴 낱말(`VOCAB_EN` face_shape · eyes · brows · nose · lips, `FACE_DESIGN` eye_size · eye_tilt · age)에서 거의 모든 사람에게 붙던 「of natural size」 를 빼고 모양이 보이는 말로 — 예: `eyes.monolid_long` 「long monolid eyes with no visible eyelid crease」, `face_shape.heart` 「… a wider brow and cheekbones tapering to a small pointed chin」, `brows.straight_thick` 「thick, straight brows」. 넓적해지는 말(`nose.broad_soft` · 넓은 입 · 넓은 얼굴)은 v7 그대로. `eye_size.medium` 은 빈 글(조립부가 건너뛴다), 나이 줄의 「soft (smooth) contours」 · late_30s 의 「small, soft chin」 을 뺐다. 얼굴이 다 비슷하다는 말(사용자 2026-11-29 「얼굴이 다 비슷비슷한 느낌」) 뒤 네 공방 시험 A~G 72장 — 낱말만 바꾼 E 가 부작용 없이 도시에서 두 번 다 효과 → 「e로 할건데」 → 「e넣고 2번만 먼저하자」. 열쇠는 그대로 — 옛 그림 기록의 글은 바뀌지 않는다 |
| v9 | 2026-11-29 | 외형 문구 늘리기 — 새 값: `eyes` fox · doe · sleepy · double_lid, `brows` straight_short · thick_arched · faint, `nose` snub · pointed_tip, `lips` m_lip · downturned · cat_mouth, `face_shape` baby_face, `mark` sun_kissed · mole_cheek. 새 칸: `FACE_DESIGN.cheeks`(광대 high · full · lean) · `eye_spacing`(close · wide) · `eye_detail`(aegyo_sal · long_lashes · heavy_lids), `param` 셋. 시험 H(네 공방 12장 — 졸린 눈 · 고양이 입 · 사슴 눈 · 무거운 눈꺼풀이 보였다) 뒤 사용자 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」. 블록은 공방에 있는 열쇠만 덮으니 공방 표에 열쇠를 먼저 둔다. 있던 글은 v8 그대로 |
| v10 | 2026-11-29 | 머리 설계 칸 둘 — `FACE_DESIGN.parting`(center · off_center · deep_side · none) · `hair_length`(chin · shoulder · mid_back · waist), `param` 둘. 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘」. 길이는 헤어스타일 글에 길이가 없는 스타일에만, 가르마는 앞머리가 가르마를 덮지 않을 때만(공방 몫). 있던 글은 v9 그대로 |
