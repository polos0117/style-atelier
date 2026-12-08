# 인물 말고 API 로 그릴 그림 — 남은 것

사용자 2026-12-07 「인물생성 말고 지금 api 호출해서 이미지 작업해야 되는 부분이 얼마나 있는지 검토해줘」 → 「전경 이미지도 남아있지 않나?」 → 「다음에 물어봐도 대답할 수 있게 기억해줘」.
여기 숫자는 **2026-12-08 다시 셈**(12-07 과 같다 — 그사이 그린 전경 없음). 다시 물으면 아래 「다시 세기」로 세어 숫자를 고쳐 적고 답한다.
그림은 사용자가 시킬 때만 뽑는다(「이미지 허락없이 왜 계속 만들어? api 크레딧 계속 나가잖아」).

## 남은 것 — 셋

| 무엇 | 칸 | 있음 | 빔 | 화면에서 빈 칸은 |
|---|---|---|---|---|
| 도시 공방 전경(도시 × 세계, 3:2 풍경 · 사람 없음) | 45 × 3(판타지 · 스팀펑크 · 사이버펑크) = 135 | 48 | **87** | 무대 배경 없이 옛 모양 |
| 원소 공방 전경(나라 × 세계, 나라 층 궤도 배경) | 118 × 3(판타지 · 스팀펑크 · 메카) = 354 | 3(철 시험) | **351** | 궤도 배경 없음 |
| 원소 공방 월드맵 | 세계 3 | 1(판타지) | **2**(스팀펑크 · 메카) | 「준비 중」 + 주기율표 |

- 도시 전경 — 다 찬 도시 16: 서울 · 도쿄 · 베이징 · 파리 · 런던 · 로마 · 뉴욕 · 이스탄불 · 카이로 · 리우 · 부산 · 방콕 · 바르셀로나 · 시드니 · 멕시코시티 · 대전.
  빈 29 중 인물 그림은 있는데 전경만 없는 25: 베네치아 · 프라하 · 두바이 · 홍콩 · 샌프란시스코 · 빈 · 에든버러 · 교토 · 케이프타운 · 모스크바 · 부에노스아이레스 · 아바나 · 마라케시 · 레이캬비크 · 타이베이 · 리스본 · 베를린 · 경주 · 라스베이거스 · 암스테르담 · 부다페스트 · 세비야 · 하노이 · 오사카 · 자이푸르(먼저 하면 75장).
  인물 그림도 없는 4: 뉴올리언스 · 밴쿠버 · 쿠스코 · 호놀룰루. 지시문은 `city-atelier/tools/vista-prompt.cjs`, 파일 이름 `<도시>_<세계>_<화풍>_vista.webp`. 새 그림은 열린 셋째 그림 저장소 `city-atelier-img-3` 에 올린다(2026-12-08 연결).
- 원소 전경 — `element-atelier/tools/vista-prompt.cjs --todo` 가 빈 자리를 JSON 으로 낸다. 전경은 옛 판 그대로(2026-11-30 「전경은 옛 판 그대로 둬」) — 어느 판에든 있으면 찬 자리. 양이 커서 하면 나눠서.
- 원소 월드맵 — 그림만이 아니라 자리 표(`element-atelier/data/world-map.json` 의 `map.steampunk` · `map.mecha` — 대륙 상자 · 이름 자리 · 지역 점)도 새로 짜야 한다. 그림은 그림 저장소 `backgrounds/maps/`.

## 이미 다 찬 것(코드가 부르는 그림 ↔ 그림 저장소 대조)

- 삼국: 전장 지도 21(7 전장 × 3 세계) · 천하 바탕 6 · 공간 배경 9 · 화면 장식(ui) 36 · 틀 9 · 질감 9
- 원소: 공간 배경 5 · 화면 장식 20 · 궤도 · 틀
- 게임: 오락실 배경 5 · 진열장 부품 9(`arcade.webp` 는 옛 주석 이름일 뿐 안 쓴다)
- 책: 서재 배경 5(큰 · 작은 판)
- 포켓몬: 지역 지도 9(관동 ~ 팔데아) + 썸네일
- 공방 모음(polos0117.github.io): 대미궁 지도 · 방 그림 · 빛 · 깊이 그림 전부
- 그림 없이 CSS 바탕인 곳(그릴 것 없음): 도시 · 신화 · 신수 · 포켓몬의 공간 바탕. 도시 그림 저장소 `backgrounds/` 는 비었지만 부르는 코드가 없다.

## 늘릴 때만 생기는 것

- 도트 인물(sprites — still · idle · walk): 게임 2 · 신화 3 · 포켓몬 3 · 책 7. 빠진 칸은 없다.
- 확인 못 한 곳: 건담 공방(`atelier-img`) — 2026-12-07 세션에서 저장소 접근이 안 됐다.

## 다시 세기

```bash
# 도시 전경 — 도시 × 세계 중 vista 가 적힌 칸
cd city-atelier && python3 -c "
import json;d=json.load(open('data/city-design.json'));j=json.load(open('data/img.json'));W=['fantasy','steampunk','cyberpunk']
h={k:{w for s in v.get('byStyle',{}).values() for w,b in s.get('byForm',{}).items() if b.get('vista')} for k,v in j['img'].items()}
ks=[c['key'] for c in d['cities']];print(sum(len(h.get(k,set())&set(W)) for k in ks),'/',len(ks)*3)"
# 원소 전경 — 빈 자리 수
cd element-atelier && node tools/vista-prompt.cjs --todo | python3 -c "import json,sys;print(len(json.load(sys.stdin)))"
# 원소 지도 — 자리 표가 있는 세계
cd element-atelier && python3 -c "import json;print(list(json.load(open('data/world-map.json')).get('map',{})))"
# 배경 · 지도 폴더 — 그림 저장소 트리(img/ · records/ 밖)
gh api repos/polos0117/<저장소>/git/trees/main?recursive=1 --jq '.tree[]|select(.type=="blob")|.path' | grep -v '^img/\|^records/'
```
