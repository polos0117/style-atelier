# 패치 기록

파일을 고친 쪽이 직접 한 칸 적는다. 한 칸은 `##` 으로 시작하고 `날짜 · 누가 · 무엇을 바꿨나` 를 가운뎃점으로 나눈다.
그 아래 `-` 줄에 `파일 — 왜/무엇` 을 하나씩. 날짜는 `2026-11-10` 꼴, 누가는 `claude` 또는 `gpt`, 새 칸이 위로 간다.

## 2026-12-29 · gpt · 일상컷 필수 의상 36벌과 공방 체험 세 곳
- shared/data/casual-common.json — 란제리풍·역할극·수영복 각 12벌, 종이 마블링·모자이크 쟁반·겨울 장식 세 곳과 사건 9개, 소품과 동작 4쌍을 더했다.

## 2026-12-29 · gpt · 겨울 옷의 노출 단계 유지
- shared/lib/casual-tree-v2.js · tests/shared.cjs — winter_wear.covered에 등록된 옷도 선택한 노출 단계와 상황 노출 · 드러내기 · 데니어를 유지한다.

## 2026-12-29 · claude · 필수 갈래 옷 — 겨울 · 연말 역할극 열둘 · 수영복 넷
- shared/data/casual-common.json — 사용자 「일상쪽 의상을 변형해서 필수 갈래 의상쪽에 추가할 수 있는지도 검토해줘」 → 「둘 다 넣기」. 역할극 열둘(산타 셋 · 루돌프 · 눈의 여왕 · 북극곰 · 눈토끼 · 호두까기 병정 · 진저브레드 제빵사 · 빙판 공연 · 요정 조수 · 새해 전야)과 수영복 넷. 역할극 열둘과 있던 크리스마스 파티 옷은 겨울 옷 규칙에 넣었다
- shared/sync-casual.cjs — 옷의 실루엣 종류 cls · 빼는 특징 drop 도 옮긴다
- tests/shared.cjs — 역할극 갈래 · drop 확인
- shared/README.md — 위 내용
- shared/lib/casual-tree-v2.js — 덮는 옷(표 winter_wear.covered)은 노출 단계를 낮추고 상황 노출을 뺀다(북극곰 점프수트에 「깊은 목선」 글이 붙던 것)

## 2026-12-29 · claude · 공통 일상컷 1순위 — 직업 체험 장소 · 사건 · 소품
- shared/data/casual-common.json — 사용자 「각 공방만의 컷들중에 공통 일상컷으로 만들만한 장면들이 있으면 검토해줘」 → 「main 올리고 1순위도 진행」. 장소 열(직조 · 염색 공방, 대장간, 보석 세공, 인형 수선실, 목공방, 시계방, 유리 공방, 약초방, 라디오 부스, 조향실 — 세계 글 여섯씩), 사건 스물(장소마다 하나 + 포켓몬 것에서 옮긴 열), 소품 열하나와 동작 열여덟
- shared/sync-casual.cjs — 사건 · 소품 · 세계 소품 사전 · 비슷한 곳도 옮긴다. 이미 제 것이 있는 공방은 skip
- tests/shared.cjs — 공통 사건 · 소품을 본다(과한 표정 글 · laughing 표정 없음 규칙도 원본에서 먼저)
- shared/README.md — 위 내용

## 2026-12-28 · claude · 공통 일상컷 옷 · 꾸밈 · 옷 색 늘리기, 겨울 옷 자리
- shared/data/casual-common.json — 사용자 「일상컷 의상이랑 색상등도 더 늘려줘. … 드레스, 털옷,털모자,목도리,귀마개,장갑 등등」. 옷 69 · 꾸밈 42 · 옷 색 61 과 겨울 자리 표(winter_wear)
- shared/lib/casual-tree-v2.js — 겨울 옷은 물가 · 목욕 · 사막 자리에서 안 뽑고, 겨울 소품은 추운 장면이나 겨울 옷에만(winterItem · hotPlace · hotSeason · coldCut · winterSeasons, 꾸밈 축 warm_rate)
- shared/sync-casual.cjs — 꾸밈 · 겨울 자리 · 옷 색도 옮긴다(색은 공방 코드 끝 casual-colors 블록)
- tests/shared.cjs — 꾸밈 · 색 열쇠 겹침, 진짜 털 말 없음, 겨울 표시 빠짐을 본다
- shared/README.md — 위 내용

## 2026-12-22 · claude · 공통 일상컷 장소 아홉 — GPT 세션이 자주 지은 곳
- shared/data/casual-common.json — 사용자 「각 공방의 gpt 세션 작업 일상컷 내용을 검토해서, 많이 사용됐거나, 독특한 느낌의 장면이 있으면 우리 일상컷 계획기로 옮기는 안 검토해줘.」 → 「셋 다 진행」. 아침 식탁 창가 · 페리 대합실 · 인형극장 · 푸니쿨라 · 바다 풀 · 음악 감상실 · 식당칸 · 미니 골프 · 조각 공원(세계 글 여섯씩). 삼국 · 포켓몬 · 원소 · 도시 · 신수에 맞췄다 — 게임 · 책 · 신화 공방은 이 세션에 없어 아직(그 저장소에서 node shared/sync-casual.cjs)

## 2026-12-17 · claude · 자세 모순 검사에 방향형 컷 규칙(G)
- shared/tests/pose-scan.cjs — 신수 공방 일상컷 반복 줄이기 4단계(방향형 컷 — 손 · 다리 · 기대는 곳을 그림 모델에 맡기고 몸 방향 · 머리 · 카메라 · 시선은 계획기가 다시 뽑는다. 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 → 그려 본 뒤 「응 4단계도 진행해줘」)에 맞춰 규칙 G: 방향형 컷(scene.staging)엔 STAGING 줄 하나 · 두 손 · 다리 · 받침 줄과 그 줄을 가리키는 글(「in PROP」 · 가까운 팔 · 먼 팔 · 「이것만 든다」) 없음, 고정형 컷엔 STAGING 줄 없음. staging 칸을 안 쓰는 공방은 뒤쪽만 본다. 삼국 · 원소 · 도시 · 신수에서 통과

## 2026-12-15 · claude · 검사 고르개 — 바꾼 파일에 걸린 검사만(사용자 「검사 비율 줄여줘」)
- shared/tools/check.cjs — 새 공용 도구(원본). 공방에서 `node tools/check.cjs` 한 줄로 바꾼 파일에 걸린 검사만 골라 돌린다: 검사 글에 적힌 파일 이름을 따라가 걸린 파일을 찾고(따라 들어간 코드의 주석은 뺀다 · 쪼개 적은 이름도 잡는다), 같은 입력으로 이미 통과한 것은 건너뛰고, 무거운 검사는 바뀐 파일의 짝(같은 이름 · pair · 읽는 무거운 검사 둘 이하)일 때만 돌린다. 의존만으로 고르면 트리 표 같은 핵심 자료는 거의 모든 검사가 읽어 줄지 않아서 무게를 나눴다 — 삼국 트리 표 하나에 473초 → 57초. 다섯 공방의 검사가 실제로 읽는 파일을 추적해 견줬다(놓친 파일 없음)
- shared/manifest.json — tools/check.cjs 를 삼국 · 원소 · 도시 · 신수 · 포켓몬에
- shared/README.md — 도구 한 줄
- tests/check-tool.cjs — 새 검사: 임시 저장소에서 고르기 · 주석 · 쪼개 적은 이름 · 무거운 검사 미룸 · 짝 · 환경 변수 · 통과 기억 · 실패 · 기록 파일 · 폴더 통째 · 도우미

## 2026-12-15 · claude · 검사 손질 — 줄 찾기 색인 · freeCheck 글(사용자 「검사 수정 실제로 진행해줘」)
- shared/lib/casual-tree-v2.js — `by()` 가 표 배열(줄이 열둘 넘는 것)을 처음 볼 때 열쇠 → 자리 색인을 지어 둔다. 계획기 · 조립부가 줄 하나 찾을 때마다 배열을 처음부터 훑던 것 — 네 공방(삼국 · 원소 · 도시 · 신수) 계획 · 지시문 927 파일이 고치기 전과 글자 그대로 같고, 삼국 세 세계 계획이 8 ~ 10초 → 4 ~ 6초. 같은 열쇠가 둘이면 앞의 것(전과 같다), 줄 수가 바뀐 배열은 색인을 다시 짓는다
- shared/lib/casual-tree-v2.js — `freeCheck` 의 틀린 것 글을 영어로. 화면이 싣는 모듈에 한글 문장이 들어가 공방 넷의 tests/words.cjs 가 깨져 있었다(도구 prompt-pack · api-draw 는 그 글을 그대로 찍는다)

## 2026-12-15 · claude · 자세 모순 고치기 5 — 직업컷 시선 검사(C-7)(사용자 「남은것 작업해줘」)
- shared/tests/own-check.cjs — C-7 시선 규칙(자세 추천 시선 카메라 · 든 것 · 위 ↔ 글의 watching · surveying · looking over · looking down) · 하이픈 낱말 제외 · PASS 글에 시선. 맞춤 5곳(sam · element · city · bestiary · pkm)

## 2026-12-15 · claude · 자세 모순 고치기 4 — 쥐는 법(G) · 뒷모습 코스프레 상징 줄 · jog_env 이름(사용자 「추천대로 진행」)
- shared/data/temper.json — held.placed(G)
- shared/lib/casual-tree-v2.js — farSignTail(코스프레 상징 줄 뒷모습 꼬리)
- shared/tests/own-check.cjs — jog_env 도 한글 이름 방향 검사

## 2026-12-15 · claude · 자세 모순 고치기 3 — 직업컷 글 · 소품 동작(C-3 · C-4 · C-5) · 재발 방지 검사와 일하는 법(H-1 · H-3 · H-4)(사용자 작업 지시문 「자세-모순-고치기」)
- shared/sync-casual.cjs — v2 prop_uses(소품 동작)도 옮긴다
- shared/data/casual-common.json — prop_uses sig_work(own_only), curtain_open_waist · conduct_beat_three 한글 이름에 「(어깨 너머 돌아보기)」
- shared/lib/casual-tree-v2.js — useFits: own_only 동작은 직업컷(ownProp)만
- shared/tests/own-check.cjs · shared/manifest.json — 직업컷 글 × 자세 추천 대조 검사(H-1 · H-3)를 원본으로, 다섯 공방 tests/ 로. 고치기 전 데이터에 돌리면 삼국 37 · 포켓몬 55 · 원소 4 · 도시 1 · 신수 40줄이 걸렸다, 지금 0

## 2026-12-15 · claude · 자세 모순 고치기 2 — 뒷모습 상황(D) · 옆모습 카메라 쪽 소품(E) · 이것만 든다 × 반응 물건(F) · 조립 지시문 검사(H-2)(사용자 작업 지시문 「자세-모순-고치기」)
- shared/lib/casual-tree-v2.js — situOk 의 front 줄 · useFits 의 카메라 쪽 동작(옆모습 컷 안)
- shared/lib/temper.js · shared/data/temper.json — givesAway · tags.gives(gives_note)
- shared/tests/pose-scan.cjs · shared/manifest.json — 조립 지시문 대조 검사(H-2)를 원본으로 두고 삼국 · 원소 · 도시 · 신수 tests/ 로 옮긴다
- tests/shared.cjs — 자세 모순 규칙(A-1 뒤쪽 몸 반응 손 · A-2 · B 방향 · F 새 물건 · D 뒤쪽 몸 상황) 단위 검사
- 표본(삼국 1008 · 원소 700 · 도시 738 · 신수 1404장): D 5 · 5 · 2 · 10 → 0, E 1 · 1 · 0 · 0 → 0, F 7 · – · 12 · – → 0

## 2026-12-15 · claude · 자세 모순 고치기 1 — 기질 반응 방향 · 뒤쪽 몸 손(A · B) · 직업컷 반응 몸만(C-6) · 직업컷 글 맞추기(C-1 · C-2)(사용자 작업 지시문 「자세-모순-고치기」)
- shared/lib/temper.js — 7판: nearArm · dirOk, sidesOf · freeHands · dropSides 가 공방 표(tree2)를 받으면 뒤쪽 몸은 카메라 쪽 팔만, cutTags 방향 꼬리표(square · headfront · angled · rear · lookback — 고개 정면은 계획의 turn 으로, 공용 turnText 와 같은 셈), assignCuts 직업컷(own)은 손 0
- shared/data/temper.json — version 4, tags.dir_note · dir_square · dir_look_back · dir_turn(428행 중 57행이 걸린다). 행 글은 그대로. 참고: tools/temper-table.py 가 지금 표와 어긋나 있다(2판 이후 손으로 고친 칸 — reaction_event · own_things · still · busy 의 both …) — 표는 이 파일을 직접 고친다

## 2026-12-15 · claude · 새 다리 자세 열 — 공통 v2 자세 · 장소 특징 · 추천(사용자 「새 다리 자세 진행」)
- shared/data/casual-common.json — v2 자세 열(leg_kick_back · stepping_stones · puddle_hop · hammock_lie · bench_lie · spin_twirl · jump_up · run · wade_kick · shoe_change), has 넷(stones · hammock · bench · wade)과 place_has, hand_postures(balance_both · shoe_on), 추천 열 — 지시문 검토 구도 제안(하반신이 보이는 컷에 다리 동작이 서기 · 걷기뿐)

## 2026-12-15 · claude · 지시문 검토 5묶음 — 시간 · 날씨 · 재질 · 소품 글 순서(사용자 「응 진행해줘」)
- shared/lib/casual-tree-v2.js — propAction(소품 동작 글 꾸밈은 문장 끝으로), 사건 틀 소품 글은 첫 쉼표 앞까지(검토 C433 「…, its brim edge glowing faintly with both hands」)
- tests/shared.cjs — propAction 검사

## 2026-12-15 · claude · 지시문 검토 4묶음 — 자유 설계 제출본 분리 · 비율 · 구도 규칙(사용자 「4번 묶음 진행」)
- shared/lib/casual-tree-v2.js — freeSubmit · freeCheck · FREE_SUBMIT_DROP(자유 설계 제출본 — 보고서 533건, 실제 기록에서 32~46% 짧아짐)
- tests/shared.cjs — 제출본이 설계 주문 줄만 빼는지 · 비율 · 방향 · 긴 꼴 FRAME 줄 검사

## 2026-12-15 · claude · shared/README — 기질 공용화 · 구도 몫 설명
- shared/README.md — 맞추는 표에 temper.js · temper.json(도시 · 삼국 · 원소 · 포켓몬)과 버전2 의 신수, 2묶음 기질 공용화 · 3묶음 구도 몫(frameQuota · frameAlloc · frameCap · fitOutfit · LEG_ITEM) 설명

## 2026-12-15 · claude · 지시문 검토 3묶음 — 구도 범위 + 구도 비율(사용자 「3번 묶음 진행」 · 구도 제안 · 「전신 하나를 줄이고 허리 위를 하나 늘려줘」)
- shared/lib/casual-tree-v2.js — frameQuota · frameAlloc · frameCap(구도 몫), fitOutfit(신발 조각), armText 얼굴 클로즈업 없음, LEG_ITEM(다리가 특징인 옷은 가까운 컷 제외 — 코스프레 빼고)
- shared/lib/temper.js — dropSides 가 얼굴 클로즈업을 표시하고 reactionLine 은 그때 팔 줄을 안 붙인다

## 2026-12-15 · claude · 지시문 검토 2묶음 — 눈 · 손 · 기질 반응(사용자 「2번 묶음 진행」)
- shared/lib/temper.js · shared/data/temper.json — 네 공방(삼국 · 원소 · 도시 · 포켓몬) 같은 사본이던 기질 엔진을 공용 원본으로, 위 6판 규칙(own_things · 손 메모 · 두 손 금지)
- shared/manifest.json — temper.js · temper.json 두 줄

## 2026-12-14 · claude · 동물 무늬 · 가죽 · 페이크 퍼 옷 열일곱(사용자 「레오파드 가죽이랑 털옷 넣어줘. 비슷한 계열 옷 더 넣어도 좋을거 같은데」)
- shared/data/casual-common.json — 레오파드 아홉(퍼 롱코트 · 가죽 미니 원피스 · 가죽 바이커 · 퍼 크롭 재킷 · 퍼 파카 · 비키니 · 새틴 브라렛 · 바디콘 · 60년대 스윙코트) + 지브라 가죽 펜슬 · 파이톤 슬릿 드레스 · 스네이크 가죽 미니 · 크록 가죽 트렌치 · 타이거 니트 가디건 · 카우 퍼 Y2K · 화이트 폭스 숄 · 밍크 코트(털은 다 faux-fur, 치마가 실루엣인 둘은 low) — 옷 48
- tests/shared.cjs — 공통 옷 갈래에 파티 · 겨울 · 동탄 · 화보 · 서브컬처
- shared/README.md — 옷 48

## 2026-12-14 · claude · 공통 옷 11 · 장소 4 · 자세 · 세계 원단 · 배색 위치(사용자 xlsx 검토 「응 순서대로 진행해줘」 2번)
- shared/data/casual-common.json — 장소 넷(등대 나선 계단 · 천창 바다 동굴 · 천창 다락방 · 지휘대) · 옷 열하나(아래 실루엣 옷은 low) 더해 장소 20 · 옷 31, v2 칸(자세 7 · 손 5 · 추천 14 · 장소 특징 podium · blocks) — 버전2 다섯 공방에만
- shared/sync-casual.cjs — 새 장소 · 옷에 start_median(새 열쇠가 묶음마다 몰리지 않게, 12-13 넣은 36개에 빠져 있던 것도), v2 칸 열쇠 단위 합치기(공방에 없는 장소는 추천에서 걸러 냄)
- shared/lib/casual-tree-v2.js — 옷 꾸밈 값 worlds(그 세계 · 세계 안 컷만) · 축 world_rate(세계 쪽 · 공통 쪽 먼저 가르기, 사용자 「재질은 100% 다 그 세계쪽으로 몰기보다는 일정 비로」) · 축 excl · patternText 가 무늬 없을 때 배색 위치(placement)를 옷 색 줄에
- shared/README.md — 위 셋 설명
- tests/shared.cjs — 공통 옷 갈래 아홉(12-14 여섯 더함) · v2 칸 열쇠 겹침

## 2026-12-13 · claude · 공방 공통 일상컷 장소 · 옷 원본과 합치기 도구
- shared/data/casual-common.json — 새 원본. 장소 16(여섯 세계 글 · 장소 특징 · 하는 일) · 옷 20(작업복 8 · 실내복 6 · 평상복 6), 공방마다 시대 · 세계 · 갈래 바꿔 부르기 · 표 밖 세계 글(ateliers). 사용자 「공통 배경이랑 의상도 다른 공방에 넣어줘」
- shared/sync-casual.cjs — 새 도구. 원본을 각 공방 casual-tree.json · casual-tree-v2.json 에 열쇠 단위로 합친다(--check 대조). 공방마다 시대 · 세계 글 · 옷 갈래 · 특징 낱말이 달라 shared/sync.cjs 처럼 통째로 못 옮긴다
- tests/shared.cjs — 공통 원본 모양(열쇠 겹침 · 세계 글 여섯 · 하는 일 · 네온 말)과 옆 공방 표 = 원본(sync-casual --check)
- shared/README.md — 공통 일상컷 장소 · 옷 절
- docs/STRUCTURE.md — shared 절에 공통 일상컷 한 줄
- AGENTS.md — 10번에 sync-casual 한 줄

## 2026-12-09 · claude · 즐겨찾기 removeMany · restore — 공방 모음의 골라서 빼기

- shared/lib/favorites.js — 화풍공방 shared 원본에서 맞춤(sync.cjs). 여러 칸을 한 번에 빼고(한 번 읽고 한 번 쓴다 · 사건 한 번) 되돌리는 removeMany · restore 를 더했다. 허브 favorites.html 「골라서 빼기」 가 쓴다 — 공방 도감 동작은 그대로

## 2026-12-08 · claude · 원소 전경 다 참

- docs/IMAGE_BACKLOG.md — 원소 전경 351(118 나라 × 세 세계)을 그려 등록(빈 자리 0) — 남은 것 없음으로

## 2026-12-08 · claude · 도시 전경 다 참

- docs/IMAGE_BACKLOG.md — 도시 전경 87(남은 29 도시 × 세 세계)을 그려 등록(135 / 135) — 남은 것에서 빼고 「이미 다 찬 것」 으로. 남은 것은 원소 전경 351 하나

## 2026-12-08 · claude · 원소 월드맵 다 참

- docs/IMAGE_BACKLOG.md — 원소 월드맵(스팀펑크 · 메카)을 그려 남은 것에서 빼고 「이미 다 찬 것」 으로. 남은 것은 도시 전경 87 · 원소 전경 351 둘

## 2026-12-08 · claude · 그림 남은 것 다시 셈

- docs/IMAGE_BACKLOG.md — 사용자 「전경이 어디어디 남았지?」 로 다시 셈. 도시 전경 87 · 원소 전경 351 · 원소 월드맵 2, 12-07 과 같다. 도시 새 그림은 셋째 그림 저장소(img-3)로 간다는 줄 더함

## 2026-12-07 · claude · 세계 의상 변형 · 일상컷 의상 꾸밈 되돌림

- shared/lib/casual-tree-v2.js · shared/README.md — 공용 원본을 꾸밈 패치 전으로, shared/lib/outfit-variations.js · world-wardrobe.js · data 두 표 · sync 두 개 · docs 두 문서 · 검사 세 개 지움
- 왜 — 사용자 「일상컷, 세계컷 다 되돌리고」. 시험 그림(공방 화풍 · 2.6)에서 마감 문구가 그림에 안 드러나고, 새 꾸밈이 옛 꾸밈(outfit_style — 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구 · 무늬)을 밀어내 새 계획에 안 쓰였다. 위 두 gpt 칸은 기록으로 남긴다. 코스튬 재단 연결(같은 날 06:00)은 그대로

## 2026-12-07 · gpt · 세계 의상 구성과 마감 선택

- `shared/data/world-wardrobe.json`, `shared/lib/world-wardrobe.js`, `shared/world-wardrobe-sync.cjs` — 세계/재료/기존 지정에 맞는 구성 12종·마감 13종, 스냅샷 재현과 여섯 공방 동기화.
- `shared/wardrobe-sync.cjs` — 다른 generated 블록을 지우지 않도록 교체 범위를 한정.
- `tests/world-wardrobe*.cjs`, `docs/WORLD_WARDROBE.md` — 원문 보존·충돌·기록/화면 대조 및 사용 계약.

## 2026-12-07 · claude · 남은 API 그림(인물 밖) 기억해 두기
- docs/IMAGE_BACKLOG.md — 인물 말고 API 로 그릴 그림 검토(2026-12-07 기준): 도시 전경 87 · 원소 전경 351 · 원소 지도 2 남음, 다 찬 배경 · 지도 목록, 다시 세는 방법. CLAUDE.md 에서 가리킨다.

## 2026-12-07 · gpt · 기본 의상을 유지하는 꾸밈과 저장 호환
- 의상별 보호 정보와 21개 마감·솔기·테두리·기존 부품 꾸밈을 연결했다. 새 계획은 최대 두 개(정체성 의상은 하나), 같은 축·부위 중복과 형태 변경을 제외한다.
- 새 ostyle 스냅샷에 의상 설명·특징·꾸밈 문구를 저장한다. 옛 기록은 유지하고 의상 변경 시 이전 꾸밈을 지운다.
- 기존 의상 목록·코스튬 후보는 보존했다. 공통 원본·동기화·검사 계약은 style-atelier/docs/OUTFIT_VARIATIONS.md.

## 2026-12-07 · gpt · 코스튬 재단과 실제 의상 후보 연결
- shared/lib/casual-tree-v2.js — 기존 사건 자세 런타임을 보존하며 코스튬 후보 선택·저장 의상 특징·옛 의상 선택 호환을 추가.
- tests/shared.cjs — 원격 manifest의 이물공방 동기화 설정을 유지하고 원본과 다섯 공방 사본의 일치를 확인.

## 2026-12-07 · claude · 공용 casual-tree-v2.js 원본을 사본에 맞춤(사건 자세)
- shared/lib/casual-tree-v2.js — 오늘 사건 행동 ↔ 기질 고침(eventPose · eventRepose)을 공방 사본에만 넣었다 — 원본이 옛 판이라 다음 sync 가 덮을 뻔했다. 사본과 같게. shared/sync.cjs --check 같음 36 · 다름 0, tests/shared.cjs 통과

## 2026-12-06 · claude · core v15 — 나이 baby_faced(동안)
- 사용자 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘. 다른 공방도 마찬가지야」
- core/v15/vocab.json(새) · core/README.md — FACE_DESIGN.age 에 baby_faced(동안). v14 파일은 들여쓰기만 v13 꼴(한 칸)로. 일곱 공방 sync(?v=core15)

## 2026-12-06 · claude · core v14 — 나이 nineteen(열아홉 성인)
- 사용자 「성인 나이 지시에 nineteen years old adult 도 만들어줘」
- core/v14/vocab.json(새) · core/README.md — FACE_DESIGN.age 에 nineteen 「AGE: nineteen years old adult — a fresh, youthful adult face; no facial lines.」. 일곱 공방 sync(prompt-spec.js?v=core14)

## 2026-12-05 · claude · 공용 즐겨찾기 — 신수 공방도 받는다
- shared/manifest.json — lib/favorites.js 받는 곳에 bestiary-atelier(신수 도감 크게 보기의 즐겨찾기, 사용자 「응 옮겨서 만들어줘」)

## 2026-12-05 · claude · 공용 일상컷 모듈을 신수 공방도 받는다
- shared/manifest.json — casual-tree.js · casual-tree-v2.js 받는 곳에 bestiary-atelier 를 더했다(신수 공방 일상컷 계획 — 사용자 2026-12-05 결정). 사본은 바이트 그대로, node tests/shared.cjs 통과

## 2026-12-03 · claude · 공용 일상컷 모듈 — 누운 자세 다리 글 · 누운 몸 방향 · 아이 사건 옷
- shared/lib/casual-tree-v2.js — `legText`(누운 자세는 다리 칸 by_posture · 비면 자세 legs_en · 몸 방향마다 legs_turn), why body 에 자세 not_bodies · why head 에 자세 lookback_not_bodies, 사건 kids 는 드러내는 옷 계열 · 특징 · 상황 노출 컷엔 안 고름(`kidsOutfitOk`). 사용자 「몸은 뒤를 보고 누웠는데 … 다리도 이상하네」 → 「아 정확히는 다리가 이상한거네」(삼국 유선 일상7). node shared/sync.cjs 로 네 공방(삼국 · 원소 · 도시 · 포켓몬)에 옮김

## 2026-12-02 · claude · core v13 — 갈색 눈
- 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「응 대전 먼저 올리고 눈 색 작업해줘」
- core/v13/vocab.json(새) · core/README.md · tests/core.cjs — 눈 색 dark_brown 글 고침 · chestnut_brown · black_brown · soft_brown · grey_brown 새 열쇠(「not amber or gold」), hazel 「green-brown, not yellow」. 일곱 공방 sync

## 2026-11-30 · claude · core v12 — 길고 가는 눈은 뜬 눈으로
- 사용자 「이거봐봐 완전 못생겼잖아」(GPT 세션 베이징 사이버펑크 · 제갈량 메카 1안 — 긴 홑꺼풀 눈이 실눈 · 눈 감은 웃음으로) → 「응 고쳐서 다시 그리는데 gpt 세션에서도 그려봐야겠어」
- core/v12/vocab.json(새) · core/README.md · tests/core.cjs — 눈 monolid_long · fox · phoenix 에 「fully open with the (whole) iris visible, not squinting」, EXPRESSION_DETAIL.half_smile 「eyes open」, FACE_DESIGN.impression.decadent 「heavy-lidded eyes」 → 「a cool, unhurried gaze with eyes fully open」. 일곱 공방 sync

## 2026-11-30 · claude · 일상컷 확장 — 사건 다듬기 · 사건 · 갈래 · 색 · 무늬 · 옷 결
- shared/lib/casual-tree-v2.js — 사용자 「일상컷 쪽에는 어떤걸 더 추가하는게 좋을까? … 사건을 추가했더니 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아. 그리고 갈래나 의상, 색상등을 더 늘릴 수 있음 좋을것 같아.」 → 「1~5 다 해줘.」(2026-11-29). 사건 옷 특징 조건 `outfit` · `not_outfit`(eventOutfitOk — eventOk 가 본다), 무늬 축(`line` 이 붙은 축은 styleText 에서 빼고 patternText 로 옷 색 줄에), spreadStyles 의 값 무게 `weight`(쓴 횟수 ÷ 무게). 표에 그 칸이 없으면 전과 같다.
- sync — 도시 · 삼국지 · 원소 · 포켓몬 네 공방 사본(공방마다 표 · 조립부 · 검사는 그 공방 커밋). shared/README.md — 「일상컷 확장」 한 줄.

## 2026-11-30 · claude · 체형 · 헤어 core v11
- core/v11/vocab.json — 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고」. 체형 여섯 · 헤어스타일 열둘
- core/README.md — v11 줄 · tests/core.cjs — v11 열쇠
- sync — 일곱 공방 블록 v11(네 공방은 세계컷 확장 커밋에서 표에 열쇠를 넣었다)

## 2026-11-29 · claude · 머리 설계 칸 core v10 — 가르마 · 머리 길이
- core/v10/vocab.json — 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘」. FACE_DESIGN.parting · hair_length · param 둘
- core/README.md — v10 줄 · tests/core.cjs — v10 칸
- sync — 일곱 공방 블록을 v10 으로(공방 표에 열쇠가 있어야 들어간다)

## 2026-11-29 · claude · 일상컷 사건 — 풀이를 공용 모듈로
- shared/lib/casual-tree-v2.js — 사용자 「다른 공방에도 적용해줘」(일상컷 사건). 포켓몬공방 lib/casual-plan.js 의 사건 풀이 · 조건 · 후보를 공용 모듈로 옮겼다: EVENT_FRAMES · eventRowOf(표 events 열쇠 · 틀 사건 「<틀>.<소품>」) · propFits · eventOk(frames · ofams · types · 장소 특징 · places · weather · times · 틀 소품) · eventCands(손으로 쓴 사건 + 틀마다 하나). 네 공방(pkm · element · sam · city)에 sync.

## 2026-11-29 · claude · 외형 문구 늘리기 core v9
- core/v9/vocab.json — 사용자 「e넣고 2번만 먼저하자」 → 시험 H 12장 → 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」. 새 값(눈 fox · doe · sleepy · double_lid, 눈썹 straight_short · thick_arched · faint, 코 snub · pointed_tip, 입 m_lip · downturned · cat_mouth, 얼굴형 baby_face, 표식 sun_kissed · mole_cheek)과 새 칸 FACE_DESIGN cheeks · eye_spacing · eye_detail
- core/README.md — v9 줄 · tests/core.cjs — v9 글 · 보조개 없음
- sync — 일곱 공방 블록을 v9 로(공방 표에 열쇠가 있어야 들어간다 — 삼국지부터)

## 2026-11-29 · claude · 얼굴 낱말 core v8
- core/v8/vocab.json — 사용자 2026-11-29 「얼굴이 다 비슷비슷한 느낌」 → 네 공방 시험 A~G(72장) → 「e로 할건데」 → 「e넣고 2번만 먼저하자」. 얼굴 낱말에서 「of natural size」 를 빼고 모양이 보이는 말로(눈 · 눈썹 · 코 · 입 · 얼굴형), 넓적해지는 말은 v7 그대로, 눈 크기 보통은 빈 글, 나이 줄의 soft contours 뺌. 열쇠는 그대로
- core/README.md — v8 줄
- tests/core.cjs — v8 글 · 블록 대조에 도시 공방 더함
- sync — 삼국지 · 원소 · 도시 · 포켓몬 · 게임 · 책 · 신화 블록을 v8 로

## 2026-11-29 · claude · 장소 판정에 not_has(공용 모듈)
- shared/lib/casual-tree-v2.js — 사용자 「고쳐줘」(새 도시 설계 에이전트가 남긴 공용 틀 문제 셋): placeOk 가 not_has(있으면 안 되는 장소 특징)도 본다 — 배 위(aboard)에선 물에 몸 담그기 · 물에 뜨기 · 의자 거꾸로 앉기 자세가 안 나온다. 네 공방에 나눔

## 2026-11-27 · claude · 카메라 높이에 프레이밍 조건(공용 모듈)
- shared/lib/casual-tree-v2.js — 사용자 「전신샷인데 카메라가 아래에서 위로 찍는 구도가 없었나?」 → 「응 넣어줘. 그리고 뒷태구도도 완전 뒤로 나오는 비율을 줄이고, 살짝 틀은 뒷태가 더 많이 나오게 해줘.」 카메라 표에 frames(그 프레이밍에서만 — 크게 올려다보는 worm 은 3/4 · 전신 · 풍경 속). 네 공방에 나눔

## 2026-11-27 · claude · 일상컷 핀업 자세 · 옷 입고 벗기 — 다리 · 순간도 옷 특징으로 거른다(공용 모듈)
- shared/lib/casual-tree-v2.js — 사용자 「뭔가 도발적이고 뇌쇄적인 포즈나 의상등이 없을까」 → 「1~4다 넣어주고, 순간중에 스타킹, 신발 등을 신고 벋는 다거나, 속옷이 있는채로 윗옷을 입거나 벋는 다거나 그런것도 있을테고. 별개로 소품이나 동작중에 악기가 없는거 같아.」 옷 특징에 allure(란제리 · 수영복 · 목욕 · 저녁 · 화보 · 드레이프 · 역할극) · undies(속옷 위로 윗옷) · heels · legwear. 다리(legs)와 순간(moments)도 outfit 칸으로 거른다(발끝에 걸린 하이힐 · 막 바른 립스틱). 네 공방에 나눔

## 2026-11-27 · claude · 일상컷 모자 · 안경 — 쓰는 것 · 걸치는 것 · 드는 것의 조건(공용 모듈)
- shared/lib/casual-tree-v2.js — 사용자 「응 모자종류,안경등의 종류를 더 늘리고 쓰는것만 아니라 걸치거나 드는 장면 등도 넣으면 좋을거 같아.」 장소 목록에 #특징(그 특징이 있는 모든 장소) · !#특징 · !@묶음. 장신구(outfit_style.acc) 선택지에 eras · place_needs · place_any · place_not · not_times · slot(head · eyes) — 머리 연출 「모자」 · 안경 표시 · 고른 소품의 자리와 겹치면 안 얹는다. 소품에 slot · clash(옷 글에 이미 모자 · 안경이 있으면 안 든다), 동작의 wear(쓰고 있는 동작은 장소 · 시간대 조건도). 머리 연출에 slot(모자 소품을 든 컷엔 「모자」 없음). 네 공방(sam · element · city · pkm)에 나눔

## 2026-11-27 · claude · 공용 casual-tree-v2.js — 추천이 구도(view)를 못박는다
- shared/lib/casual-tree-v2.js — 사용자 「응 만들어줘. 우주공간이나 다른 장면에서도 될 거 같은데. 우주 엘리베이터나 우주공간 밖에서 안에 떠 있는 사람을 본다거나 그런거」(앞서 GPT 자유 설계 — 베이징 이화원 사이버펑크 일상10, 수중 관찰창 너머): presets[].view 가 있으면 ambience 가 그 구도를 고른다(그 장소에서 되는 구도일 때). node shared/sync.cjs 로 네 공방에

## 2026-11-26 · claude · 공용 casual-tree-v2.js — 추천이 장소 · 소품 동작을 못박는다 · 돌아보기 글
- shared/lib/casual-tree-v2.js — 사용자 「두 가지 장소가 등장하는 경우와, 선반 위 카메라 처럼 실제로는 쓸 수 있는데, 조건을 세게 잡아서 안쓰이는 구도 및 자세가 있는지 검토해서 수정해줘. 그리고 한 장면에서 신체구조적으로 안되는 자세, 중복된 손동작으로 인한 추가팔 생성, 다리 움직임, 신체구조의 비틀림 등이 발생하는 자세 등도 찾아서 수정해줘.」: presets[].places(그 장소에서만) · presets[].uses(그 소품 동작만 — useFits 가 scene.preset 을 본다). 돌아보기 글의 「the upper one as she lies」 가 옆으로 눕기가 아닌 앉은 자세에도 붙던 것(오른 어깨면 늘) → 옆으로 눕기일 때만. node shared/sync.cjs 로 네 공방에

## 2026-11-26 · claude · 공용 casual-tree-v2.js — 추천에 장소 특징(needs)
- shared/lib/casual-tree-v2.js — 사용자 「피티룸에 정령의 숲 발담구기가 왜 나와?」(원소 — 옷가게 피팅룸에 추천 mg_spring 「정령의 샘에 발 담그기」: 추천은 자세 조합뿐이라 걸터앉을 데만 있으면 어디서나 골라졌다): presetOk 가 추천의 needs · needs_any 를 그 장소 특징으로 본다(장소가 정해졌을 때). node shared/sync.cjs 로 네 공방에

## 2026-11-26 · claude · 공용 casual-tree-v2.js — 다리에도 몸 방향 막기(not_bodies)
- shared/lib/casual-tree-v2.js — 사용자 「이렇게 뒷모습 걸터앉는 씬에서 다리 연결이 부자연스러운데 어떻게 해?」(원소 다이아몬드 판타지 일상2 — 추천 edge_rear: 등을 보이고 걸터앉아 다리를 늘어뜨리고 전신 「발까지 프레임 안」 이라, 난간 너머로 가야 할 다리를 화면 쪽으로 끌어내려 허리에서 꺾였다): 다리 칸이 not_bodies 를 본다(머리 칸과 같게). node shared/sync.cjs 로 네 공방에

## 2026-11-26 · claude · 공용 casual-tree.js — 세계 장면 장소는 옷과 상관없이 세계 안 갈래
- shared/lib/casual-tree.js — 사용자 「응 세계 줄에 무협 분위기도 넣어줘. 그리고 삼국지공방은 필수컷으로 그 세계의 장소 컷이 있는데, 지금 추가한 세계별 장면들을 거기에 포함시키면 될 것 같아.」(삼국지): isRequired 가 required.world.scene_places 를 본다. 그 칸이 없는 공방은 전과 같다. node shared/sync.cjs 로 일곱 공방에

## 2026-11-26 · claude · 일상컷 머리 연출 13가지 · 짧은 머리 거르기
- shared/lib/casual-tree-v2.js — 사용자 「일상컷 머리연출도」: ambience 가 짧은 머리엔 긴 머리 연출(묶음 · 땋기 · 반묶음 …)을 거른다(opts.hairKey · 표 short_hairs · hair.*.long). sync 로 네 공방에

## 2026-11-25 · claude · 팔이 더 생기거나 잘리는 것 막기 — 카메라 쪽 팔 · 한 줄 팔
- shared/lib/casual-tree-v2.js — 사용자 「물건 드는거나 손동작을 지시했을때 팔이 더 생기거나 중간에 잘리는건 뭐때문이지?」 → 「응 진행해줘」: rearNear · rearWhere · armText — 뒤 3/4 몸의 카메라 쪽 팔 · 먼 팔, 일하는 팔은 한 줄로, 옆 소품은 몸에 붙여. sync 로 네 공방에

## 2026-11-25 · claude · 앉은 · 누운 뒷태
- shared/lib/casual-tree-v2.js — 사용자 「앉아서나 누워서도 뒷태가 보이게도 해줘. 모든 의상에서」: backLook — 옆으로 누운 돌아보기는 오른 어깨(위쪽) 너머로. sync 로 네 공방에

## 2026-11-25 · claude · 자연스러운 돌아보기 · 뒷태 · 카메라 쪽으로 숙인 상체
- shared/lib/casual-tree-v2.js — 사용자 「이렇게 뒤돌아보는 자세가 지금은 없나? 있어도 뭔가 자연스럽게 나오는것 같지가 않아」: 돌아보기 머리 줄을 그림처럼(턱 · 어깨 · 윗등 · 날개뼈 · 엉덩이), 돌아보는 컷 고정 문장은 「가슴을 다 비틀지 않는다」 로. sync 로 네 공방에

## 2026-11-25 · claude · 뒷모습 상체 비틀림 막기
- shared/lib/casual-tree-v2.js — 사용자 「몸방향 뒤, 시선먼곳, 카메라 눈높이 일 때, 자세는 뒷모습을 보이며 걸어가는 자세인데, 상체는 카메라쪽으로 돌아있어서 기괴한 이미지들이 있네」: backLock — 몸이 뒤쪽(far)이면 COMPOSITION 줄 맨 앞(extras.comp)에 「어깨 · 가슴 · 엉덩이가 한 줄로 돌아가 있다, 허리 비틀림 없음」. 뒤(back)는 얼굴 · 가슴이 안 보이고 노출은 뒤에서 보이는 곳만, 뒤 3/4 는 가슴이 돌아가 있음, 돌아보는 컷(look_back)은 고개 · 목만 돈다. sync 로 네 공방에

## 2026-11-25 · claude · 일상컷 트리 v2 — 소품 동작 · 자세의 옷 특징, 소품 동작 not_has, 상황 노출 situ_not_has
- shared/lib/casual-tree-v2.js — 네 공방 일상컷 몸짓 · 운동 · 놀이 더하기(가슴 사이 물건은 목선이 열린 옷 cleavage, 헤엄 · 공기매트는 swimsuit, 요가 · 조깅은 sportswear, 삼국지 갑옷 손질은 underlayer): useFits 가 소품 동작의 outfit · not_has(놀이터 k_kids)를, why posture 가 자세의 outfit 을, situOk 가 표 situ_not_has 를 본다. 표에 칸이 없으면 안 거른다. FEATURES 에 넷 더함. sync 로 도시 · 삼국지 · 원소 · 포켓몬.

## 2026-11-25 · claude · 즐겨찾기 알림 말 — 공용 파일에서 빼서 낱말 표로
- shared/lib/favorites.js · tests/shared.cjs — 공용 favorites.js 에 박혀 「화면 코드에 한글 금지」 검사(words)를 깨던 가득 · 저장 공간 알림 말을 빼고, 공방은 낱말 표, 공방 모음은 setMessages 로 준다

## 2026-11-25 · claude · 허브 즐겨찾기 — 크게 보기 꽉 채우기 · 가로 보기 · 한도
- shared/lib/fill-core.js(새) — 꽉 채우기 몸통: fitBox · wide · MARGIN · makeTap(두 번 누르기) · attach(화면 틀 없는 크게 보기에 붙이기). 공방 모음 즐겨찾기가 attach 로 쓴다
- shared/lib/fill-view.js — 셈 · 두 번 누르기를 fill-core.js 에서 가져다 쓴다(동작 같음, 네 공방 fill-view 검사 통과)
- shared/lib/favorites.js(새 원본 — 공방 모음 favorites.js 에서 옮김) — MAX 500 → 3000, 넘치면 오래된 것을 몰래 빼던 것을 「가득이면 거절」로, error() · message() · room(), QuotaExceededError 를 'quota' 로(담아 둔 칸 그대로)
- shared/manifest.json · sync.cjs — 받는 쪽에 건담(atelier) · 공방 모음(polos0117.github.io), 자리가 다른 곳은 dests
- tests/shared.cjs — 받는 쪽 이름 · dests · 즐겨찾기 가득 거절 · 저장 공간
- shared/README.md · AGENTS.md 10번

## 2026-11-25 · claude · 공용 파일 한 곳에서 — style-atelier shared · sync
- shared/lib/casual-tree.js · casual-tree-v2.js · fill-view.js · splash.js · splash.css — 공방들이 손으로 옮겨 쓰던 파일의 원본(도시 사본에서). casual-tree-v2.js 는 포켓몬 사본에만 있던 「가슴 위 · 얼굴 클로즈업에 두 손을 다 올리지 않기」 를 표 `raise_one` 으로 읽는다(표가 없으면 안 거른다). 사용자 「추천 순서대로 1번부터 진행해줘」 4번
- shared/manifest.json · shared/sync.cjs · shared/README.md — 파일마다 원본 · 자리 · 공방, `node shared/sync.cjs [--check] [<공방 폴더> …]` 가 바이트 그대로 쓴다/대조한다. 일상컷 버전2 는 도시 · 삼국지 · 원소 · 포켓몬, 버전1 은 게임 · 책 · 신화까지(게임 · 책 · 신화 버전2 는 그 공방 검사기와 어긋나 밖)
- tests/shared.cjs — manifest 꼴 · 옆 공방 사본 = 원본(없는 폴더는 건너뜀) · 포켓몬 raise_one 이 걸리고 표를 빼면 안 걸림
- docs/STRUCTURE.md 「shared」 절 · AGENTS.md 10

## 2026-11-23 · claude · 인상 열네 개 더함 — 섹시 · 도발 · 퇴폐 · 팜파탈 · 새침 · 도도 · 여우 · 몽환 · 신비 · 당당 · 냉미녀 · 수줍음 · 당찬 · 아련함
- core/v7/vocab.json — FACE_DESIGN.impression 에 열네 열쇠(seductive · provocative · decadent · femme_fatale · coquettish · haughty · mischievous · dreamy · mysterious · confident · icy · shy · sassy · wistful). 있던 열일곱 글은 그대로라 판은 v7 그대로 두고 열쇠만 더했다. 사용자 2026-11-23 「인상중에 뭔가 섹시,도발, 퇴폐 느낌이 없네」 → 「다른 인상도 더 있을까?」 → 「다 넣어주고 공방 다 적용해줘. 설계 있는거에서도 옮겨주고」
- core/v7/vocab.json — 웃음 규칙(입 벌린 웃음 · 비웃음 없음, 삼국지 표정 꼬리 「no sneer … smirk-pulled cheek or chin lifted to look down」)에 맞춰 두 글만 손봄: provocative 「a knowing smirk」 → 「a knowing closed-lip smile」, haughty 「chin slightly raised, looking down her nose」 → 「a cool, superior gaze and a proud, straight-backed poise」
- tests/core.cjs — 인상 31열쇠 · seductive 글 · 인상 글에 smirk/laugh/open-mouth 없음 단언
- core/README.md — v7 줄에 오늘 더한 것(나이 문장 · 인상 열넷)
- node core/sync.cjs 로 일곱 공방(도시 · 삼국지 · 원소 · 포켓몬 · 게임 · 책 · 신화) 블록을 옮김 — 블록은 공방에 있는 열쇠만 덮어서 도시 · 삼국지 · 원소 본표에 열네 열쇠를 먼저 넣었다(게임 · 책 · 신화는 얼굴 설계 표가 없어 블록만, 포켓몬은 제 분위기 표 IMPRESSION_VIBES)

## 2026-11-23 · claude · core v7 나이 문장 — 20대 초 youthful · 중반 young-adult · 후반 clear adult
- core/v7/vocab.json — FACE_DESIGN.age early_20s 「a youthful face」 · mid_20s 「a young-adult face」 · late_20s 「a clear adult face」(사용자 2026-11-23 「20대초를 youthful, 20대중반을 young adult, 20대 후반을 clear adult 로」), 일곱 공방에 옮김

## 2026-11-13 · claude · core v6 — 체형 두 열쇠(슬림 근육형 · 아담한 풍만형)
- core/v6/vocab.json — v5 그대로에 VOCAB_EN.body.lean_toned · petite_voluptuous(삼국지에서 만든 글 그대로). 사용자 「다른 공방에도 아까 만든 축융체형이랑 지금 만든 체형 추가할 수 있는지 검토해줘」 → 「공통으로 다 넣어주면 돼」
- core/README.md · docs/STRUCTURE.md — 판 표 · 구조에 v6 한 줄
- tests/core.cjs — v6 두 글 단언
- node core/sync.cjs 로 여섯 공방(삼국지 · 원소 · 포켓몬 · 게임 · 책 · 신화) 블록을 v6 으로 — 블록은 공방에 있는 열쇠만 덮어서 공방 본표 · 선택지에 두 열쇠를 먼저 넣었다(mecha atelier 는 core 블록이 없어 그대로)

## 2026-11-12 · claude · 공방마다 있던 core-sync 검사 지움 — 대조는 여기 tests/core.cjs 하나
- 사용자 「각 공방별로 필요없고 쓸데없이 시간만 잡아먹는 검사들 좀 없애줘.」 — 여섯 공방 tests/core-sync.cjs 는 여기 tests/core.cjs 와 같은 대조라 지웠다. docs/STRUCTURE.md · core/README.md 글 맞춤.

## 2026-11-12 · claude · 공방 지도의 문에서 넘어올 때 페이드
- index.html — 머리(`<title>` 바로 아래)에 한 줄: `@view-transition { navigation: auto; }`(동작 줄이기면 꺼진다)와, 여기서 나갈 때는 전환을 그만두는 `pageswap` · 끊긴 전환의 콘솔 오류를 받아 두는 `pagereveal` 한 마디씩. 공방 지도(polos0117.github.io)의 대미궁에서 문을 누르면 이 페이지가 페이드로 들어온다 — 공방 안에서 쪽을 옮길 때는 전과 같다. 문서 간 전환을 모르는 브라우저도 전과 같다
- 사용자 2026-11-12 「각 공방 저장소에도 한 줄 넣고 VT_READY 에 더해줘」 — 약속은 공방 지도 README 「방에 들어가는 연출」

## 2026-11-11 · claude · core v5 — 진한 빨간 립스틱을 연하게
- FACE_DESIGN.mark.red_lip 「bold red lipstick(진한 빨간 립스틱)」 → 「a soft rose-red tint on the lips(입술에 연한 장밋빛 붉은 기)」 — 삼국지 23명 · 원소 8명. 나머지는 v4 그대로
- 사용자 2026-11-11 「진한 빨간 입술은 다 빼거나 연하게 바꾸자」

## 2026-11-11 · claude · 4단계(일상컷 칸 자리) 미룸
- 일상컷 지시문은 공방마다 지금 꼴 그대로(원소 짧은 판, 나머지 다섯 긴 꼴 계열) — docs/STRUCTURE.md core 절에 적음
- 사용자 2026-11-11 「일상컷은 미뤄둘까?」

## 2026-11-11 · claude · 3단계 끝 — 여섯 공방이 칸 꼴
- 포켓몬(메카) · 게임 · 책 · 신화도 core 칸 틀(CORE_FRAME)로 짓는다 — 글은 그대로 자리만, 공방마다 스위치(끄면 옛 꼴) · tests/prompt-sections.cjs(옛 꼴과 마디마다 견줘 잃은 지시 0 · 달라진 마디는 표)
- tests/core.cjs 가 신화까지 옆 공방 여섯 곳 블록을 대조, docs/STRUCTURE.md core 절
- 시험(2.6): 게임 테트리스 · 책 마션 · 신화 묠니르 · 포켓몬 꼬부기 옛 꼴 · 칸 꼴 한 쌍씩 8장(출력 9,056) — 캐릭터 · 화풍 같음
- 사용자 2026-11-11 「초안 없이 다 진행해줘」

## 2026-11-11 · claude · core v4 — 칸 꼴 틀
- core/v4/vocab.json 에 FRAME(칸 머리 1~5 · 해부 줄 · Avoid 줄) — 블록이 AtelierSpec.CORE_FRAME 으로 통째 둔다(sync.cjs). 낱말은 v3 그대로
- 삼국지 칸 꼴이 이 틀을 읽고(지시문 그대로), 원소 기본 화풍이 짧은 판 → 칸 꼴(같은 열쇠). 시험: 원소 금 판타지 한 쌍(2.6, 출력 2,264)
- tests/core.cjs FRAME 칸 · README 판 표 · STRUCTURE 3단계
- 사용자 2026-11-11 「다른거 먼저 3단계 진행해줘」 → 「응 네 안대로 하고 기존 화풍 열쇠로 해줘」

## 2026-11-11 · claude · core v3 — 각진 얼굴 · 광대 · 웃는 입 글
- core/v3/vocab.json: v2 에서 VOCAB_EN.face_shape.square_soft · face_shape.angular · lips.wide_smile 셋만. v2 는 얼려 둠. tests/core.cjs · core/README.md 판 표 · docs/STRUCTURE.md
- 시험(2.6, 10장, 출력 11,320): 장료 square · 장합 angular · 나트륨 wide_smile · 녹슨 갑옷 눈꼬리 · 타임머신 카메라 한 쌍씩 — 낱말 넷은 차이 거의 없음, 카메라는 그대로 두기로(장면 중심). 사용자 「정리하는 김에 깔끔하게 하는게 낫지?」

## 2026-11-11 · claude · 카메라 높이는 공방 몫으로 둔다
- 감사 S4 · B2 · G2 · X3(낮은 카메라 · 가슴 높이) — core 로 맞추지 않는다. 삼국지는 확정 화풍 시험 글, 책 · 게임은 장면 중심 연출
- 사용자 2026-11-11 「책, 게임은 카메라 쓰는게 달라. 케릭터보다는 장면에 포커스가 있다보니」. 시험: 타임머신 발단 지금 · 눈높이 한 쌍(2.6) — 눈높이가 몸 비율을 고르게 했지만 그대로

## 2026-11-11 · claude · core v2 — 긴 얼굴 글
- core/v2/vocab.json: v1 에서 VOCAB_EN.face_shape.long 「long face」 → 「gently long oval face」 하나만. v1 은 얼려 둠
- sync.cjs 는 판을 안 주면 가장 새 판, tests/core.cjs 는 판마다 꼴 · v2 글 · 옆 공방 다섯 곳 = v2 를 본다, core/README.md 판 표
- 시험: 원소 금 판타지 지금 · 새 글 두 쌍, 문앙 fierce 두 쌍, 위연 눈 small 한 쌍(2.6, 10장, 출력 11,320) — 사용자 「넣어주고(긴 얼굴), 그대로 두고(fierce), 설계값 모순만 바꿔줘(눈 small)」

## 2026-11-11 · claude · core v1 — 포켓몬 · 게임 · 책도 쓴다
- core/sync.cjs: look-spec.js 가 없는 공방은 prompt-spec.js 에 FACE_DESIGN · EXPRESSION_DETAIL · VOCAB_EN 을 한 블록으로
- 세 공방은 표정 표 32개가 core 글로 바뀌고, 게임 · 책 VOCAB_EN 공통 열쇠는 이미 같았다. 신화는 낱말표 · 표정 표가 없어 옮길 것 없음
- tests/core.cjs 가 옆 공방 다섯 곳 블록을 대조, core/README.md · docs/STRUCTURE.md 갱신
- 사용자 2026-11-11 「응 1번부터 진행해줘」

## 2026-11-11 · claude · core v1 — 공방 공통 외형 · 표정 낱말
- 사용자 「프롬포트 생성 관련 테스트나 문구관리를 하나의 공방에서 관리는 못하나」 → 「응 원소 글로 하고 core v1 만들어줘」 — core/v1/vocab.json(FACE_DESIGN 머리 줄 빼고 · EXPRESSION_DETAIL · VOCAB_EN): 공방마다 다른 열쇠는 삼국지 글(표정 32 · 나이 둘 · 외형 7), golden_tan 은 원소 글, 한쪽에만 있는 열쇠는 합침
- core/sync.cjs — 공방 lib/prompt-spec.js · look-spec.js 끝 「core:v1」 블록으로 옮김(이미 있는 열쇠만 덮음, --check). core/README.md, tests/core.cjs(원본 꼴 · 옆 공방 블록 대조, CI). 삼국지 · 원소에 적용

## 2026-11-11 · claude · 철 복사본 — 얼굴 말 둘 빼기(안 가) · 원소 화풍 기준 그림
- 사용자 「우선 가로 바꾸고, 지금 원소공방 화풍으로 스팀펑크로 만들어줘」 — data/subjects/el.fe.overrides.json: character 「moderately sized, realistically proportioned eyes — 」 · head 「 with defined cheekbones」 빼기(원소 공방 설계는 그대로). 원소 공방 지금 판(ece957c)으로 다시 가져옴, 한글 이름 철 되돌림
- 기준 그림: 원소 공방 jp_paint_anime 철 스팀펑크 지시문 그대로(얼굴 말 둘만 뺌) 2.6 API 2장 · 출력 2,264 — style-atelier-img/ref/el.fe/(색인 밖)

## 2026-11-11 · claude · 17차 평가 — 칠 셋 후보로
- 사용자 「17차 평가 올렸어」 — 겹친 붓질(bl3) · 글로시(gd2) · 매끈(sm3) 판정 「좋다」, 유화 붓(ob3) · 대조군은 평가 없음
- recipes.json 에 kr_drawn_layered_rim · kr_drawn_glossy_rim · kr_drawn_smooth_rim, confirmed.json 후보 칸에 셋(무협 한 장씩 — 반복 · 다른 세계는 아직)

## 2026-11-11 · claude · 판타지 · 메카 일상컷 12장 · 확정 카드 일상컷 묶음
- 사용자 「응 다 그려주고, 묶음에도 붙여줘」 — j0093(판타지, 옷 자유 9 리퀴드 크롬 슬립) · j0094(메카, 옷 자유 10 스테인드글라스 뷔스티에), 2.6 API 첨부 그림, 출력 13,584. 메카 10 가면무도회장은 무협 12 와 장소가 겹친다(계획기가 세 세계 겹침으로는 묶음을 못 찾음)
- confirmed.json kr_drawn_brush_rim.casuals — 일상컷 · 몸 피부 물광 18장(세계마다 여섯), 카드에 세계별 줄(폰 3칸) · 누르면 묶음 넘겨 보기, 검사

## 2026-11-11 · claude · 일상컷 첫 길 — 확정 화풍 + 피부 물광, 2.6 API 6장
- 사용자 「확정화풍에서 피부 광 효과 추가한 버전으로 일상컷도 만들어줘. 여기서 만들어주면 돼」 — tools/casual-job.cjs(삼국지 일상컷 계획을 읽어 STYLE 줄만 조합 화풍 문단 + SKIN FINISH + AVOID 로), draw-api 첨부 그림(images/edits) · 연결 끊김 다시, 기록 ref · casual, 화면 「일상 N」 표시, 검사
- 18차 j0092-r18-casual — 문앙 무협 일상컷 7~12(삼국지 계획 --fresh, 옷 자유 12 는 미러 시퀸 가면무도회 룩), 첨부 물광 무협 세계 그림, 출력 6,792 · 입력 장당 약 3,100

## 2026-11-11 · claude · 칠 부품 넷 새 판 — 칠한 결 펼치기 · 17차 일감
- 사용자 「응 일감 만들어줘」 — oil_brush v3(굵은 방향 붓 자국 · 장식은 붓질로 암시 · 덜 그림), brush_layered v3(겹친 붓질 · 얼굴만 또렷 · 바깥은 풀어짐), glossy_digital v2(큰 반사광 · 면은 단순 · 디테일 중간), smooth v3(에어브러시 · 붓 자국 없음 · 의상은 큰 모양만). 각 avoid
- 17차 j0091-r17-paint — 확정 화풍에서 칠만 바꾼 넷(km2-il2-ob3/bl3/gd2/sm3-rg2-x01) + 대조군 확정 화풍 #5

## 2026-11-11 · claude · 취향 메모 — 셀 · 매트 아님
- 사용자 「셀이랑 매트는 취향이 아니야」 — 16차 cg3 · ms3 은 방법 확인용으로만, 후보에 안 올림. 확정 10개는 칠한 결 쪽에서 보이는 흔적 꼴로 벌린다

## 2026-11-11 · claude · 16차 결과 — 보이는 흔적 꼴이 먹었다
- 사용자 「3번은 평소처럼, 1,2번은 셀 애니처럼 나왔어」 — cel_gradient v3 · matte_soft v3 로 가챠 · 매트 애니가 셀 애니로 벌어졌다(12차 cg2 · ms2 는 한국 게임 일러 동네). 대조군 그대로. STRUCTURE.md 「잘 먹는 지시의 꼴」 에 결과

## 2026-11-11 · claude · 칠 부품 새 판 — 보이는 흔적 · 디테일 기준 · 16차 일감
- 사용자 「응 가줘」 — cel_gradient v3(고른 외곽선 · 두 단계 명암 · 칼같은 그림자 · 작은 하이라이트 · 갑옷 · 천 · 장식은 깔끔한 평면, 칠한 일러보다 훨씬 덜 그림; avoid painterly texture · soft airbrushed gradients), matte_soft v3(얇은 외곽선 · 넓은 평면 색 · 그림자 한 톤 · 무광, 디테일 덜; avoid glossy · dense surface detail). medium 칸도 새 판에
- 16차 j0088-r16-visible — ja2-ag2-cg3-hp2-xs1 · jn2-aa2-ms3-oc1-x01 한 장씩 + 대조군 확정 화풍 #4

## 2026-11-11 · claude · 14차 평가 — 화풍 세기는 못 벌림
- 가챠 붓 칠(ja2-ag2-ba3) 없음 · B 취향 4 좋다 「1,3번이 잘나온듯」, 매트 애니 A 「너무 흐릿해서 별로」 내리기. 여섯 장 다 확정 화풍과 같은 동네 — 같은 말을 세게 하는 건 효과 없음, 보이는 흔적으로 쓰는 쪽으로

## 2026-11-11 · claude · 문서 — 잘 먹는 지시의 꼴
- 사용자 「이런 지시는 생각보다 잘먹네」 → 「응 적어줘」 — STRUCTURE.md 새 절: 보이는 것 · 좁은 범위 · 비교 기준 · 이름 붙은 한 줄 · Avoid, 부품 새 판 쓰는 법 다섯 줄, 14차 화풍 세기와 견줄 것

## 2026-11-11 · claude · 확정 화풍 카드 — 배경 + 피부 변주
- 사용자 「오 올려줘」 — kr_drawn_brush_rim.variants 셋째: canvas_rough@v2 + dewy_body@v1(15차 ~cr2=dw1 api26 세 장), 「화풍 문장 + 배경 · 피부 줄 복사」

## 2026-11-11 · claude · 배경 + 피부 함께 얹기 · 2.6 API 3장
- 사용자 「응 둘 다 얹은 것도 3장 그려줘」 — j0085-r15-canvas-dewy: 확정 화풍 × canvas_rough@v2 + dewy_body@v1(칸 꼬리 ~cr2=dw1), 문앙 무협 · 판타지 · 메카, 출력 3,396

## 2026-11-11 · claude · 확정 화풍 카드 — 피부 변주
- 사용자 「응 변주 붙여줘. 피부에 입체감이 더 생겼네」 — kr_drawn_brush_rim.variants 에 dewy_body@v1(15차 =dw1 api26 세 장)
- 변주가 bg · skin 둘 다 받는다(둘을 함께 얹어도 된다). 복사는 화풍 문단 → 피부 줄 → Light → 배경 줄 → Avoid. 검사도 피부 꼬리(=dw1)까지

## 2026-11-11 · claude · 피부 마감 층 · 몸 피부 물광(2.6 API 3장)
- 사용자 「인물의 피부쪽에만 물광같은 효과」 · 「얼굴은 빼고」 → 「응 3장 그려줘」 — data/skins.json dewy_body(dw) v1: 1칸 끝 Skin finish 줄(어깨 · 팔 · 쇄골 · 다리, 얼굴은 자연스럽게), avoid 얼굴 광 · 땀 · 기름 · 플라스틱 피부
- build skin() · 칸 이름 =dw1 · make-job --skin · 기록 skin · 색인 skin 열 · 화면 표시 · 검사
- 15차 j0084-r15-dewy — 확정 화풍 × 문앙 무협 · 판타지 · 메카, api26 3장 · 출력 3,396

## 2026-11-11 · claude · 화풍 세기 층 · 14차 시험 일감
- 12차 평가 — 9 kg 가챠 글로시 4 · 10 확정 + 로우키 4 · 5 2.3D 일러 3 좋다, 1 가챠 셀 「선명보다 살짝 거칠게」, 8 3D 칠 · 6 유화 프로모 2. 열 장이 한 동네로 모였다 — 화풍 문단이 지시문의 10% 남짓
- data/boosts.json — restate(+ra1, 5칸 끝 다시 말하기) · head_medium(+hm1, 머리말 「character image」 → 채색 medium). parts 채색 brush_anime v3 · matte_soft v2 · cel_gradient v2 에 medium 칸. build/make-job --boost · 기록 boost · 색인 boost 열 · 화면 표시 · 검사
- 14차 j0083-r14-boost(5장) — ja2-ag2-ba3-hp2-xs1(가챠 붓 칠) 없음 · A · B, jn2-aa2-ms2-oc1-x01(매트 애니) A · B(없음은 12차 #1)

## 2026-11-11 · claude · 확정 화풍 카드 — 배경 변주
- 사용자 「확정 화풍 카드에 배경 변주로 붙여줘」 — confirmed.json kr_drawn_brush_rim.variants: canvas_rough@v2, 대표 그림 무협 · 판타지 · 메카(13차 ~cr2 api26)
- 카드에 「변주 — 배경 · 거친 유화 붓질 캔버스」: 그림 셋(누르면 상세) · 배경 줄 · 화풍 문장 + 배경 줄 복사. 검사에 변주(판 고정 · 그림 칸 끝 ~cr2) 더함

## 2026-11-11 · claude · 배경 처리 canvas_rough v2 · 2.6 API 3장
- v1 은 판타지 · 메카에서 배경이 꼼꼼하게 그려져 효과가 약했다 → v2 「loosely blocked in with thick, rough oil brushstrokes and palette-knife marks, canvas weave showing through thin passages; the background stays less detailed than the figure」(사용자 「응 그려줘」)
- 13차 j0079-r13-canvas2 — 같은 세 장(~cr2), 출력 3,396. 하늘 · 행성 · 성벽에 두꺼운 붓 · 나이프 자국이 또렷, 인물 화풍은 그대로

## 2026-11-11 · claude · 배경 처리 층 · 확정 화풍 + 거친 유화 캔버스 배경(2.6 API 3장)
- 사용자 「우리 확정한 화풍에 뒷 배경을 유화캔버스위에 붓질을 거칠게한 느낌으로 세계이미지 만들어줘. 2.6api로」 — data/backgrounds.json 첫 항목 canvas_rough(cr) v1, 장면 Light 줄 뒤 「Background treatment: …」. 이펙트 축은 발광 · 블룸만이라 따로 층으로
- build.js background() · slotName/parseSlot 끝 ~cr1, make-job --bg, 기록 background · 색인 bg 열, 화면 상세 「배경 처리」 · 카드 표시, 검사 더함
- 13차 j0078-r13-canvas — kr_drawn_brush_rim × 문앙 무협 · 판타지 · 메카, api26 3장 · 출력 3,396

## 2026-11-11 · claude · 12차 펼치기 일감
- 사용자 「10개정도는 만들까했지」 → 「응 일감 만들어줘」 — 확정 화풍 10개를 목표로, 서로 먼 대표 10개를 한 장씩(j0077-r12-spread): anime_gloss_jp · anime_matte_jp · semi_paint_jp · semi_smooth · illus_23d · oil_hikey · anime_brush_kr · kk1-si1-p31-cl1(새) · kg2-ag2-gd1-rg2-xs1(새) · km2-il2-ba3-cl1(확정 화풍 + 로우키, 5차 한 장 뒤 #2)

## 2026-11-11 · claude · 확정 화풍 탭 — 범위 · 후보
- 사용자 「범위표시랑 후보칸 만들어줘」 — 카드마다 범위 표(캐릭터 × 세계, 그 조합 · 판 그림 수, 그림 색인에서 셈)
- 후보 칸 — confirmed.json candidates: kr_semi_oil_rim(km2-sp3-og4-rg2) · ln_drawn_oil(jl1-il2-og4-gs1) · kr_anime_brush(km2-aa2-ba3-gs1), 마지막 넷 중 확정 아닌 셋. 조합표 · 문장은 접어 둠. 검사도 후보까지

## 2026-11-11 · claude · 확정 화풍 — kr_drawn_brush_rim · 탭
- 사용자 「kr_drawn_brush_rim 으로 하고. 메뉴하나 더 만들어서 '확정화풍' 이라고 해서 키값,화풍명, 이미지 보이게」 — data/confirmed.json 첫 항목: kr_drawn_brush_rim = km2-il2-ba3-rg2-x01(판 고정), 대표 그림 무협 5차 #1 · 판타지 · 메카 11차 #1
- 화면 「확정 화풍」 탭 — 열쇠 · 화풍 이름 · 조합 이름 · 대표 그림 셋(누르면 상세) · 조합표 · 화풍 문장 복사 · 평가 평균. 검사에 확정 화풍 칸(판 고정 · 내린 부품 · 모순 · 대표 그림 이름) 더함

## 2026-11-11 · claude · 11차 — 등록한 화풍 넷을 문앙 판타지 · 메카로
- 사용자 「1번은 패스하고 2번부터 보자」 → 「응」 — 1단계 j0076-r11-worlds: ln_drawn_oil · kr_anime_brush · kr_drawn_brush_rim · kr_semi_oil_rim × 문앙 판타지 · 메카(노출 slit) 한 장씩 8장
- 문앙 복사본 판타지 의상 「a plumed helm or circlet」 → 「a circlet with a single white plume」(머리 장식 고정, 무협과 같은 까닭)
- 초점 밖 일감 표시 — REQUEST.md 첫머리 · NEXT.md 표 이름 칸에 「초점 밖 · 사용자가 정함」, NEXT.md 첫 줄에 예외 문장. 없으면 GPT 세션이 「문앙 무협만」 규칙에 걸려 멈춘다

## 2026-11-11 · claude · 10차 평가 — 반실사 v3 확정
- km2-sp3-og4-rg2 #3 · #4 반복 4 · 4, #4 취향 5 · 유지 5, #3 「얼굴이 달라진거 외에는 그림체는 통일된듯」 → 반실사 sp v3 확정. 대조군 애니 붓 반복 5 「그림체는 일정한듯. 나머지는 인물 외모 설계차이일듯」
- 남은 흔들림은 화풍이 아니라 캐릭터 얼굴(외모 설계) 쪽 — 화풍 비교 범위 밖으로 따로 다룬다

## 2026-11-11 · claude · 9차 평가 · 10차 일감 — 반실사 v3 만
- 9차 — 유화 v4 반복 4 · 4 「화풍 유지는 잘 된듯」 → 유화 v4 확정. 대조군 애니 붓 4 · 4(하늘 말 빼니 기준 돌아옴). 「구도가 앞으로 땅겨지고 하관이 길게」 는 라노벨 표지 방향(jl1) 쪽 짐작 — 지켜본다
- 사용자 「응 만들어줘」 — j0075-r10-semi: kr_semi_oil_rim(km2-sp3-og4-rg2) #3 · #4(하늘 말 없이), 대조군 kr_anime_brush #6

## 2026-11-11 · claude · 9차 일감 — 유화 v4 만
- 사용자 「응 9차 만들어줘」 — j0072-r9-oil: ln_drawn_oil(jl1-il2-og4-gs1 — 그린 얼굴 v2 + 유화 v4) × 2, 대조군 kr_anime_brush × 1. 시간 말 없음 · 머리 장식 고정

## 2026-11-11 · claude · 시간 말 빼기 · 그린 얼굴 v2 로 되돌림
- 8차 평가 — il3 「얼굴 느낌이 너무 이상해졌어」(취향 1) → il current v2, v3 은 dropped 로 기록만. 대조군 애니 붓이 하늘만 바뀌었는데 「얼굴 마다 느낌이 달라져서 애매함」 — 하늘 · 시간대가 그림 전체 톤을 바꿔 화풍 차이처럼 보였다
- 사용자 「시간 말은 빼긴 해야하는데」 — 문앙 무협 장면의 시간대 덮어쓰기를 지웠다(1~6차와 같은 조건). 머리 장식 고정은 그대로
- 앞으로 한 차수에 한 가지만 바꾸고 대조군(애니 붓) 한 장을 같이 그린다

## 2026-11-10 · claude · 얼굴 · 유화 부품 새 판 · 8차 일감
- 7차 둘째 평가 — 하늘은 맞았는데 얼굴이 「2d로 간 얼굴」 · 「2d-3d 왔다갔다」. 캐릭터 잡음을 걷어 낸 뒤라 원인은 부품 문장 — 유화가 얼굴 말(fine detail kept for the face)로 얼굴 축과 줄다리기, 얼굴 문장은 추상적. 사용자 「응 그렇게 해줘」
- 유화 og v4 — 얼굴 말 빼고 장신구만. 반실사 sp v3 — realistic proportions · softly modelled volume · refined slightly beyond life, avoid photographic skin texture · flat anime-style features. 그린 얼굴 il v3 — features reduced to clean, readable shapes · soft painted shading(눈 · 코 · 입 말은 얼굴 축 범위 검사에 걸려 뺐다 — 생김새는 캐릭터 몫)
- 문앙 무협 하늘 「clear daytime under a pale blue sky」 → 「soft hazy daylight under a pale, lightly clouded sky」(사용자 「오일쪽은 쨍한 오전보다는 5번 그림같은 분위기가 나은듯」)
- 8차 j0069-r8-face(6장) — 유화 두 조합 새 판 × 2, kr_drawn_brush_rim 새 il v3 × 1, kr_anime_brush × 1(장면만 바뀐 대조)

## 2026-11-10 · claude · 문앙 무협 시간대 고정 · 7차 둘째 일감
- 7차 평가 — 머리 장식은 잡혔고 남은 차이는 색감(낮 하늘 · 노을빛 배경). 장면에 시간 · 하늘 말이 없었다
- 사용자 A2 「응」 — 문앙 복사본 무협 World 줄 끝에 「seen in clear daytime under a pale blue sky」. 삼국지 공방은 그대로
- j0065-r7-daytime — 유화 두 조합 × 2장(#6 · #7)

## 2026-11-10 · claude · 문앙 머리 장식 고정 · 7차 반복 일감
- 6차 반복 평가(사용자 「평가 올렸어. 애매한건 놔뒀어」) — 붓 채색 조합은 반복 4~5, 유화(og3) 두 조합은 3 · 메모 「머리스타일 · 체형 · 얼굴」. 머리 차이는 캐릭터 문장의 「투구 또는 머리띠」 · 「details are free」 탓이라 화풍 비교를 흐렸다
- 사용자 「응 A 먼저 해줘」 — 문앙 복사본(무협만) 의상 줄 「a plumed helmet or a war headband」 → 「a war headband with a single white plume」. 삼국지 공방은 그대로. overrides 의 replace 에 worlds(그 세계만) 를 더했다
- make-job --times N(칸마다 N 장을 한 일감에), --merge 는 --dry 를 받으면 멈춘다(묶기가 바로 일어나던 것)
- 7차 j0064-r7-headband — 유화 두 조합(ln_drawn_oil · kr_semi_oil_rim) × 2장, 머리 장식 고정 뒤 반복 유지 보기

## 2026-11-10 · claude · 5차로 고른 화풍 넷 등록 · 6차는 반복(같은 문장 두 번 더)
- 사용자 「지금 한것도 5차지? 평가올렸어 그리고 이거 좋다. km2-il2-ba3-rg2-x01」 — 조명 새 판(muted v2 · rim_gloss v2)에서 파란 자국이 사라졌다(rim_gloss v2 는 두 조합에서 후보), 전역광은 네 조합 다 후보
- `data/recipes.json` — ln_drawn_oil(라이트노벨 · 그린 얼굴 · 유화 글레이즈 · 전역광) · kr_anime_brush(MMORPG · 애니 · 2D 붓질 · 전역광) · kr_drawn_brush_rim(MMORPG · 그린 얼굴 · 2D 붓질 · 림 라이트 — 사용자가 짚은 그림) · kr_semi_oil_rim(MMORPG · 반실사 · 유화 글레이즈 · 림 라이트)
- 6차 — 넷을 같은 문장으로 두 번 더(2 · 3번째 장, 노출 slit) — 반복 유지 평가용

## 2026-11-10 · claude · 조명 muted · rim_gloss 새 판 — 눈가 파란 자국
- 사용자 5차 평가 「고칠 것 — 눈 옆에 생긴 멍 같은 파란자국」 · 「이쁜데 얼굴 눈가에 생긴 파란색 색조」
- `data/parts.json` light/muted v2 · rim_gloss v2 — 얼굴 그림자는 따뜻하고 중성적으로(muted), 피부는 깨끗한 따뜻한 윤기 · 반사는 금속 · 장신구에(rim_gloss), avoid 「a blue or bruise-like tint on the skin around the eyes」
- j0058 보류 — 넷째 조합 일곱 + 셋째 조합 따뜻한 빛을 새 판으로, 앞 세 조합의 muted · rim_gloss 도 새 판으로 다시(고침 확인)

## 2026-11-10 · claude · 노출 slit(다리 라인) · 5차 — 4차 후보 넷 × 조명 일곱
- 사용자 「체크했어. 1차때처럼 다리라인 좀 더 보여야겠어」
- `data/subjects/sam.wenyang.overrides.json` — 문앙 세 세계에 노출 단계 slit(쇄골 · 팔 + 높은 트임으로 한쪽 다리 허벅지까지, 1차 bold 의 깊은 목선 · 맨어깨는 빼고). `data/focus.json` moderate → slit, `index.html` 섞어보기에 slit
- `tools/make-job.cjs` — 초점 노출은 그 캐릭터 · 세계에 그 단계가 있을 때만(철에는 slit 이 없다). 5차: 4차 후보(라이트노벨 · 그린 얼굴 · 유화 글레이즈 / MMORPG · 애니 · 2D 붓질 / MMORPG · 그린 얼굴 · 2D 붓질 / MMORPG · 반실사 · 유화 글레이즈) × 조명 muted + 2차 후보 여섯 — 28칸

## 2026-11-10 · claude · 화풍 비교 노출 moderate · 4차 작은 교차(방향 2 × 얼굴 3 × 렌더링 3)
- 사용자 「노출은 너무 low로 했나봐. 피부결 다리나 흉부쪽에 조금 보였으면 해」 · 「2d 쪽은 거의 편차가 없어서 좋은거 위주로만 했어」
- `data/focus.json` exposure low → moderate. 검사 · 문서
- 4차 — 2 · 3차 평가에서 두 기준 다 후보였던 것: 방향 kr_mmorpg · jp_light_novel × 얼굴 semi_paint · illustrated · anime_adult × 렌더링 oil_glaze · oil_brush · brush_anime, 조명 muted · 이펙트 미지정 고정 — 18칸. glossy_digital 은 반실사 내리기 · 애니 후보라 내리지 않았다(축 사이 영향)

## 2026-11-10 · claude · 2차 평가로 부품 다섯 내림 · 3차는 애니 기준에서 축 훑기
- 사용자 「우선 내릴것만 몇 개 체크해서 저장했어. 다음 일감 만들어줘」 — 2차 「내리기」 다섯: 방향 cinematic_cgi, 렌더링·채색 impasto · photoreal_cgi · photo · render3d
- `data/parts.json` — 다섯 내림 + photo_still(붙을 렌더링이 안 남아). `data/recipes.json` — cgi_hikey · photo_real · styl3d_jp · styl3d_kr 내림. 말 되는 조합 64,350. `tests/ingest.py` 내린 조합을 쓰던 시험을 살아 있는 조합으로
- 3차 — 기준 anime_gloss_jp(일본 가챠 · 가챠 애니 얼굴 · 2D 셀~그라데이션 · 하이키 파스텔 · 이펙트 부드럽게)에서 축 하나씩, 노출 low — 같은 부품이 반실사(2차)일 때와 애니일 때 어떻게 다르게 먹는지

## 2026-11-10 · claude · 재검토안(c432626) 반영 — 섞어보기 노출 · 평가 대기 보존 · 보류 일감 빈 칸 · 문장 넷 · 검사 범위
- 사용자 재검토안 「style-atelier 구조 개편 재검토안」(검토 기준 c432626) → 「이 내용 봐줄래? 다 안되어 있나?」 — 지적 셋(R1~R3) · 문장 넷 · 검사 범위가 다 맞았다
- R1 `index.html` 섞어보기 — 선택창과 조립에 같은 노출(고른 값 → focus → 캐릭터 기본값, 전엔 선택창 low · 지시문 bold). R2 — 평가 업로드를 차례로, 끝나면 보낸 값과 같은 대기만 지운다(전엔 대기 전체를 비워 올리는 중 저장 · 실패한 평가가 사라졌다). R3 `tools/find.cjs` --gaps 가 보류 · 합쳐진 일감을 세지 않는다
- `data/parts.json` — oil_glaze v3(Oil painting with smooth glazes), brush_anime v3(2D painting …), real_natural v3(not stylised → avoid), hikey_natural v2(never wash out → avoid). `tests/build.cjs` 담당 범위 검사를 살아 있는 부품의 지금 판 전부에(v1 도, 예외 없이), `tests/ingest.py` R3

## 2026-11-10 · claude · 평가 칸 — 그림 상세에서 다섯 항목 · 판정 · 메모, 코드 저장소 data/evals.json 에
- 사용자 「응 평가 칸 붙여줘」 — 검토안 7.5 의 다섯 항목(취향 · 의도 반영 · 캐릭터 유지 · 다른 특징 변화 · 반복 유지) + 판정(후보 · 고칠 것 · 축 사이 · 내리기) · 메모
- `lib/evals.js`(항목 · 검사 · 짧은 표시) · `data/evals.json` · `index.html` 상세 「평가」(GitHub 토큰이면 바로 커밋, 없으면 이 기기 대기 → 대기분 올리기), 카드 · 축 비교 칸 밑 표시
- `tools/find.cjs` --rated · --unrated · --verdict, 줄 끝에 평가. `tests/build.cjs` · `docs/STRUCTURE.md` 4.1절

## 2026-11-10 · claude · 노출 줄은 원래 Exposure 꼴로 되돌리고, 화풍 비교 노출은 low
- 사용자 「화풍쪽에는 바로 바꿔달라는게 아니라 이런 형식으로 쓰면 어떨까 물어본거였어 … 화풍공방쪽은 skin shown low 로 낮춰줘」 → 「아 잠깐만 미안. 그냥 exposure 로 쓰자」
- `data/subjects/sam.wenyang.overrides.json` — Skin shown 노출 덮어쓰기를 뺐다(문앙 노출 줄은 원래 Exposure (bold|moderate|low) 그대로). 조립부의 exposureConstraint 칸은 남겨 둔다(쓰는 복사본 없음)
- `data/focus.json` exposure none → low. 2차 일감(none)을 보류하고 low 로 다시. 삼국지 · 원소의 노출 줄은 바꾸지 않았다(고치던 것을 되돌림)

## 2026-11-10 · claude · 노출 줄을 「Skin shown:」 꼴로 — 드러나는 부위만, 지킴 말은 제약으로
- 사용자 「Skin shown: 이 지금 용도에 잘 맞습니다 … Skin shown: shoulders, arms, upper chest, and one thigh through a side slit. 이런식으로 쓰자」 — 「Exposure (bold)」 이름표는 사진 노출(밝기)로도 읽힌다
- `data/subjects/sam.wenyang.overrides.json` exposure · exposureConstraint — 문앙 세 세계 bold · moderate · low 를 부위 나열로, 「중요 부위 가림 · 갑옷 그대로 · 재질 · 색 그대로」 는 노출을 넣을 때만 5칸에(원본은 original.exposure)
- `tools/import-subject.cjs` 노출 덮어쓰기 · `lib/build.js` exposureConstraint · `tests/build.cjs`. 2차 일감(노출 none) 49칸 지시문은 그대로(해시 확인)

## 2026-11-10 · claude · 화풍 비교는 노출 줄 없이 — 노출 none
- 사용자 「bold 를 화풍비교에선 빼자. 이거는 의상이나 나중에 옵션으로 넣어도 화풍에는 영향이 없는 말이잖아」
- `lib/build.js` — 노출 none 이면 노출 줄을 넣지 않는다(칸 이름 끝 -none). `data/focus.json` exposure none — make-job · find --gaps · 화면 축 비교 · 섞어보기 기본값
- 2차 일감 아홉(bold)을 보류하고 노출 없이 다시 만든다. `tests` · `AGENTS.md` 0 · `docs/STRUCTURE.md` 0절

## 2026-11-10 · claude · 광택 부품 셋 — 유광 디지털 페인팅 · 핸드페인팅 텍스처 3D · 림 라이트 강한 하이라이트
- 사용자 「기존에 있던 gloosy 는 어떻게 대체 된거지?」 → 「응 셋 다 넣을거고」 — 삼국지 글로시 · MMORPG CG · 한국 MMORPG 프로모의 광택이 화풍공방에 거의 없었다
- `data/parts.json` — 렌더링·채색 glossy_digital · painted_3d, 조명·색조 rim_gloss. 2차 축 훑기에 세 칸 더(일감 하나)

## 2026-11-10 · claude · 일감 칸을 고르게 나눈다 · 2차 축 훑기 일감
- `tools/make-job.cjs` — 칸이 --size 를 넘으면 고르게(12칸 → 6 · 6, 10 · 2 가 아니라). `tests/ingest.py`
- 2차(새 문앙 공통 문구 · 부품 v2) 기준 semi_smooth 에서 축 하나씩 — 방향 12 · 얼굴 8 · 렌더링·채색 11 · 조명·색조 11 · 이펙트 4(기준 칸 1 포함 46칸, 일감 여덟). 실사 영화 방향은 기준 렌더링(디지털 페인팅)과 모순이라 빠졌다

## 2026-11-10 · claude · 부품 v2 — 축 담당 범위대로 문장 정리, 방향 둘 내리고 둘 더함, 짝은 추천 · 모순으로
- 사용자 v2 표 → 「classical, fantasy_paint는 내리자. 그리고 kr_game_keyart 추가해주고. jp_light_novel 을 키로 Japanese light novel cover artwork. 일본 라이트노벨 표지 추가해줘」
- `data/parts.json` — 방향 10 · 얼굴 8 · 렌더링 12 · 조명 6 부품에 v2(표현 방식은 렌더링·채색으로, 나이 · 크기 · 생김새는 캐릭터로, 부정 말은 avoid 로), 판마다 ko. 방향 classical · fantasy_paint 내림(조합 semi_oil_classic · semi_impasto 도), 새 방향 kr_game_keyart · jp_light_novel, 이펙트 off(없음 — avoid 억제), only → pairs(추천) · requires(모순)
- `lib/build.js` — clashes 는 requires 만, untested(추천 짝 밖 알림), recipeNameOf(판 무관 조합 이름). `index.html` 섞어보기에 검증 전 짝 · 조합 이름 찾기. `tools/make-job.cjs` 일감 기록에 pairs · requires · untested
- `tests/build.cjs` — 담당 범위 검사(방향에 재료 · 표현 방식 · 수식어, 얼굴에 나이 · 크기 · 생김새, 조명에 재료 · 표면, 부정 말 없음), 이펙트 없음, 모순 · 추천 짝. 말 되는 조합 78,840

## 2026-11-10 · claude · 검토안 1 · 2 · 5단계 — 문앙 공통 문구 · 축 담당 범위 · 기록 보완
- 사용자 검토안(docs/AXIS_REVIEW.md) → 「1. 크고 둥근 눈으로. 2. 삼국지 설계표도 다 수정해줘. 3. 그 순서로 진행해줘」
- `data/subjects/sam.wenyang.json` — sam-atelier 89ab31a(눈 모순 고친 설계표)에서 다시 가져옴. `sam.wenyang.overrides.json` — 머리말 character image · 얼굴 비율 줄 in this style 빼기(원본은 original 에). `tools/import-subject.cjs` 덮어쓰기 칸
- `data/parts.json` axes — 방향 · 얼굴 표현 · 렌더링·채색 · 조명·색조 · 이펙트와 담당 범위(rule). `tools/make-job.cjs` — 일감 기록에 부품의 그 판 한글 이름 · 짝 규칙 · 캐릭터 덮어쓰기
- `docs/AXIS_REVIEW.md`(검토안 원문) · `docs/STRUCTURE.md` 0.1절 · `tests/build.cjs`

## 2026-11-10 · claude · 나라 말 없는 애니 · 3D 애니메이션을 내리고 3D 도 일본 · 한국으로
- 사용자 「애니 나라없음은 빼자」 → 「아 3d 애니메이션도 지정을 일본,한국 나눠서 해줘. 지금 없음값 내려주고」
- `data/parts.json` — 방향 anime · film3d 에 retired(이미 받은 그림이 가리켜 지우지 않는다), 새 방향 jp_film3d(일본 3D 애니메이션) · kr_film3d(한국 3D 애니메이션)
- `data/recipes.json` — anime_brush · anime_matte · styl3d 에 retired, 새 조합 styl3d_jp · styl3d_kr. 말 되는 조합 9,264 → 8,832
- `lib/build.js` live · liveRecipes · retiredIn — 내린 부품 · 조합은 말 되는 조합 · make-job(거절) · find --gaps · 섞어보기 · 축 비교 · 기준 조합에서 빠지고, 그림 찾기 · 상세(「내림」 표시)에는 남는다. 검사 둘

## 2026-11-10 · claude · 초점 — 지금은 문앙 무협만 그린다
- 사용자 「네가 내 의도를 잘못파악하고 있는거 같으니까 다시 얘기할게. 지금 의도가 화풍비교가 우선이지? 그러려면 케릭터 통일성이 중요하겠지? 그러니까 문앙 무협으로만 그리도록 지시해줘」
- `data/focus.json`(sam.wenyang · samguk) — `tools/make-job.cjs` 기본값, 그 밖은 `--off-focus` 없이 안 만든다. `--hold <일감> --why`(손대지 않은 일감 내리기 — 지우지 않고 retired · hold)
- `tools/ingest.py` NEXT.md 첫 줄에 「지금은 문앙 · 무협만」, `index.html` 축 비교 · 섞어보기 기본값. `AGENTS.md` 0 · `docs/STRUCTURE.md` 0절 · `tests/ingest.py`

## 2026-11-10 · claude · 일감을 크게 — 칸 10개까지, 손대지 않은 일감 다시 묶기
- 사용자 「우선 지금 2번까지는 맡겨놨는데 4장보다 한 번에 맡기는 양 더 늘려도 돼」
- `tools/make-job.cjs` — 기본 칸 수 4 → 10, `--merge all`(예약 · 그림이 없는 일감을 차수 · 모델 · 캐릭터별로 고르게 다시 묶고 옛 일감엔 retired · merged_into), 합쳐진 일감의 REQUEST.md 는 안내 한 줄
- `tools/ingest.py` — retired 일감은 NEXT.md · 수거에서 뺀다. `tests/ingest.py` · `docs/STRUCTURE.md` 3절

## 2026-11-10 · claude · 수거 워크플로를 inbox 그림에만 — 예약 직후 main 을 밀어 세션이 멈췄다
- 사용자 「두개다 멈춰있어. 그리고 여기 작업은 codex 세션이 아니라 일반 gpt chat 세션이야」 — 세션이 CLAIM.md 를 올리자 수거 워크플로(jobs/** 에도 돌았다)가 곧바로 NEXT.md 를 고쳐 main 을 밀었고, 세션의 다음 커밋(GitHub 앱)이 거절 → 재시도 → Too many requests 로 보인다(커밋 차례로 본 짐작). 원소 쪽 워크플로는 img/*.webp 에만 돈다
- 그림 저장소 `.github/workflows/ingest.yml` — paths 를 inbox/** 만. `docs/STRUCTURE.md` 3절 — NEXT.md 예약 칸은 다음 수거 때 바뀐다, 진짜 잠금은 CLAIM.md

## 2026-11-10 · claude · 일감 문서 — 다른 공방처럼 WebP 로 바꿔 한 커밋에
- 사용자 「이미 다른 공방들은 chatGPT 세션에서 이미지 잘만 올리고 있는데 … 한번에 10장씩 올려도 안막히는데」 — 세션이 PNG 원본(장당 2~3MB)을 올리다 Too many requests 로 멈췄다. 삼국지 · 원소 GPT 세션은 WebP(수백 KB)를 한 커밋에 올린다
- `tools/make-job.cjs` REQUEST.md — WebP(품질 90, 1024×1536)로 바꿔 `inbox/<이름>.webp`, 칸을 다 그린 뒤 한 커밋(예약만 따로). 바로 앞에 넣은 「한 칸마다 push · 30초 쉬기 · 429 기다리기」 는 뺐다(속도 제한이 원인이라던 내 짐작이 틀렸다)
- `docs/STRUCTURE.md` 3절. 열린 일감 열둘 `--rewrite all`

## 2026-11-10 · claude · 일감 문서 — 묻지 않고 끝까지 · 크기 지정 · 한 칸씩 바로 올리기
- 사용자 「gpt쪽 작업이 둘 다 채팅창에 멈춰서 진행이 안되고있어」 — 삼국지 GPT 세션 안내(docs/IMAGE_AUTOMATION.md 0 · 4절)에 있던 말이 화풍공방 일감 문서엔 없었다
- `tools/make-job.cjs` REQUEST.md — 진행 방식(묻지 않고 끝까지 · 확인 기다리지 않기 · 올릴 수 없는 환경이면 예약 없이 바로 말하고 끝), 그리기(image_gen 크기 1024×1536 지정 · 칸 하나에 호출 한 번 · 한 칸마다 바로 push). 열린 일감 열둘을 `--rewrite all`
- `tools/ingest.py` NEXT.md 첫 줄에 「묻지 않고 끝까지」

## 2026-11-10 · claude · 애니 방향을 일본 · 한국으로 나눴다
- 사용자 「애니도 jp애니, kr애니 따로 구분해줘」
- `data/parts.json` — 방향 jp_anime(일본 애니) · kr_anime(한국 애니) · kr_gacha(한국 가챠 애니 — jp_gacha 의 짝). 옛 anime(나라 말 없음)은 비교 기준으로 남김(열린 일감이 쓴다). 방향 차례를 애니끼리 붙였다
- `data/recipes.json` — anime_brush_jp · _kr, anime_matte_jp · _kr, anime_gloss_kr(방향만 바꾼 것). 말 되는 조합 9,264

## 2026-11-10 · claude · 실사 축 — 시네마틱 CGI · 실사 사진 부품과 조합 둘
- 사용자 「방향이나 갈래에 실사축은 아예 없네」
- `data/parts.json` — 방향 cinematic_cgi · photo_still, 얼굴 cgi_ideal · real_natural, 채색 photoreal_cgi · photo, 빛 cine_hikey · cine_lowkey(삼국지 kv_cgi_hikey 문장을 축별로 끊은 것 + 사진). 짝 규칙으로 실사끼리만, 반실사 부드러운 얼굴은 포토리얼 CGI 표면과도(사이 칸)
- `data/recipes.json` — cgi_hikey · photo_real. 말 되는 조합 6,240 → 8,016

## 2026-11-10 · claude · 그림 보기 — 「N차 › 캐릭터」 검색 조건 · 상세(그림 아래 조합표)
- 사용자 「검색조건에 1차 > 문앙 , 2차 > 문앙, 1차 > 철 이런식으로해서 이미지 있는거 보여주고, 이미지 누르면 상세 내역을 보여줘 … 이미지랑 하단에 조합표」
- `index.html` — 검색 조건 칩(그림이 있는 차수 × 캐릭터만, 캐릭터 → 차수 차례) · 더 거르기 접음 · 상세 화면(그림 크게, 아래 조합표 · 그림 정보 · 지시문 전문, ‹ › · ← → · Esc, 주소 #img=)
- `tools/make-job.cjs` `--round` · `tools/ingest.py` 색인 `round` 열 · NEXT.md 차수 칸 · `tests/ingest.py` · `docs/STRUCTURE.md`

## 2026-11-10 · claude · 일감 예약 — CLAIM.md 로 같은 일감을 두 세션이 잡지 않게
- 사용자 「job 예약기능도 필요하겠다. 한 세션 끝날쯔음에 다른데서 시켰더니 같은 잡을 가져가네」
- `tools/make-job.cjs` — REQUEST.md 맨 앞에 예약 단계(`jobs/<일감>/CLAIM.md` 를 새 파일로, 있으면 다른 일감 · 이어받기는 끝에 두 줄), `--rewrite all` 로 옛 일감 REQUEST 를 새 꼴로
- `tools/ingest.py` — NEXT.md 에 「예약」 칸(— · 예약 중 · 예약 만료 120분, 시각은 그 파일 커밋 시각), 예약 중인 일감은 아래로
- `tests/ingest.py` · `docs/STRUCTURE.md` 3절 · `AGENTS.md` 3절

## 2026-11-10 · claude · 화면 머리에 공방 지도로 돌아가는 길
- `index.html` — 「← 공방 지도」(허브 이미지 공방 방의 둘째 문 · 모든 공방 아래 줄에서 들어온다, 사용자 「style 공방도 허브에서 들어갈 수 있게 메뉴 만들어줘」)

## 2026-11-10 · claude · API 로 일감 그리기 — draw-api 와 생성 정보 기록
- 사용자 「키는 클로드코드의 여러 세션에서 gpt api 도구를 위한 키야. 여기서도 쓰니까 넣어둔거고」 — `tools/draw-api.cjs`(api26 · api25 일감의 빈 칸을 OPENAI_API_KEY 로, 막히면 한 번 더 → .blocked.txt)
- `tools/ingest.py` — inbox 의 `<그림>.gen.json` 을 기록 `generation` 으로, NEXT.md 는 GPT 세션에게 chatgpt 일감만
- `tests/ingest.py` · `AGENTS.md` 7절 · `docs/STRUCTURE.md` 3절 · README

## 2026-11-10 · claude · 화풍공방을 세웠다 — 부품 · 조합 · 시험 캐릭터 · 일감 · 수거 · 색인 · 화면
- 사용자 「구조화 방안 좀 생각해줘. 확장성을 고려해서」 → 「만드는 의의는 지금 부품구조를 테스트 해보려고 … 저장구조와 검색구조에 신경을 써야되는데」 → 「응 그렇게 만들어줘」
- `data/parts.json` — 축 다섯(방향 8 · 얼굴 7 · 채색 10 · 빛 10 · 이펙트 4), 삼국지 공방 새 화풍 열(2026-11-10)을 축별로 끊었다. 짝 규칙(only)으로 말 되는 조합 6,240
- `data/recipes.json` — 그 열 화풍을 조합으로. `data/subjects/` — 문앙(sam-atelier@4bc7624) · 철(element-atelier@74eb6d8) 복사본(읽기만)
- `lib/build.js` 조립부 · `tools/import-subject.cjs` · `tools/make-job.cjs` · `tools/ingest.py` · `tools/find.cjs` · `index.html` · `tests/` · `docs/STRUCTURE.md`
