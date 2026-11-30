# 로마 복원 공정도 (2D 진행 지도)

게임 데이터에서 위에서 본 실측 평면 지도를 자동으로 그립니다.

1. 저장소 루트에서 정적 서버 켜기: `python3 -m http.server 8765`
2. `node tools/map/dump.js` 게임(real.html)을 헤드리스로 열어 지은 건물, 길, 지형을 state.json에 저장
3. `node tools/map/make.js --png 경로.png` plan.json(남은 기록 건물, 용도 구역)과 합쳐 rome_map_data.json을 만들고 그림 저장
4. map.html이 rome_map_data.json을 읽어 그림. 공정도 아티팩트는 이 두 파일을 같은 주소로 다시 발행

새 건물을 지으면 2와 3만 다시 돌리면 됩니다. 계획 목록의 건물은 같은 id로 게임에 들어가면 저절로 지은 쪽으로 옮겨집니다.
