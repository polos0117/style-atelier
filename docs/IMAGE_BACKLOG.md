# 인물 말고 API 로 그릴 그림 — 남은 것

사용자 2026-12-07 「인물생성 말고 지금 api 호출해서 이미지 작업해야 되는 부분이 얼마나 있는지 검토해줘」 → 「전경 이미지도 남아있지 않나?」 → 「다음에 물어봐도 대답할 수 있게 기억해줘」.
여기 숫자는 **2026-12-08 다시 셈**(같은 날 원소 월드맵 2 · 도시 전경 87 을 그려 다 찼다). 다시 물으면 아래 「다시 세기」로 세어 숫자를 고쳐 적고 답한다.
그림은 사용자가 시킬 때만 뽑는다(「이미지 허락없이 왜 계속 만들어? api 크레딧 계속 나가잖아」).

## 남은 것 — 하나

| 무엇 | 칸 | 있음 | 빔 | 화면에서 빈 칸은 |
|---|---|---|---|---|
| 원소 공방 전경(나라 × 세계, 나라 층 궤도 배경) | 118 × 3(판타지 · 스팀펑크 · 메카) = 354 | 3(철 시험) | **351** | 궤도 배경 없음 |

- 원소 전경 — `element-atelier/tools/vista-prompt.cjs --todo` 가 빈 자리를 JSON 으로 낸다. 전경은 옛 판 그대로(2026-11-30 「전경은 옛 판 그대로 둬」) — 어느 판에든 있으면 찬 자리. 양이 커서 하면 나눠서.

## 이미 다 찬 것(코드가 부르는 그림 ↔ 그림 저장소 대조)

- 삼국: 전장 지도 21(7 전장 × 3 세계) · 천하 바탕 6 · 공간 배경 9 · 화면 장식(ui) 36 · 틀 9 · 질감 9
- 도시: 전경 135(45 도시 × 3 세계 — 48 은 2026-11-24 옛 판 `kr_drawn_rim_dewy`, 87 은 2026-12-08 새 판 `kr_drawn_rim_dewy_r2` · 셋째 그림 저장소 img-3). 새 도시를 더하면 그 도시 셋이 빈다 — 지시문 `city-atelier/tools/vista-prompt.cjs`, 파일 이름 `<도시>_<세계>_<화풍>_vista.webp`, 그림은 열린 그림 저장소에
- 원소: 공간 배경 5 · 화면 장식 20 · 궤도 · 틀 · 월드맵 3(판타지 2026-11-24, 스팀펑크 · 메카 2026-12-08 — 판타지 지도를 참고 그림으로 같은 땅이라 자리 표도 판타지 그대로)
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
