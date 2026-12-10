# 유미독스

three.js로 만든 3D 강아지 키우기 게임입니다. 거실에서 하얀 강아지 ‘호두’를 쓰다듬고, 먹이를 주고, 빗질하고, 장난감을 던져 물어오게 하며, 말하기로 이름과 훈련(앉아·엎드려·손·발라당 등)을 가르칩니다. 마을 산책과 수영 대회에도 나갈 수 있습니다.

## 파일

- `index.html`, `game.js`, `dog.js`, `village.js`, `assets/` — 게임 본체. Claude 아티팩트로 게시되는 파일 그대로입니다.
- `dog.js` — 강아지의 뼈대 자세, 걸음, 재주, 털(셸 렌더링)을 맡습니다. `game.js`는 `dog.h`의 손잡이와 `dog.P` 값으로 강아지를 움직입니다.
- `build/dog_build.py` — 강아지 모델(`assets/dog-glb.b64.txt`)을 만드는 스크립트. numpy, scipy, scikit-image, fast-simplification이 필요합니다.
- `build/room_build.py` — 거실을 Blender(`pip install bpy`)로 만들고 Cycles로 조명을 구워 `assets/scene-glb.b64.txt`, `room_*_albedo/lm_*.webp`, `env-hdr.b64.txt`를 씁니다. 예: `python build/room_build.py --res 2048 --lm 1024 --spp 128`
- `cutscene-src/` — 장소 컷신 부분의 원본. 고친 뒤 `python3 cutbuild.py`를 실행하면 `game.js`의 컷신 구간에 다시 들어갑니다. 장면은 강아지 자세(`C.sit`·`C.down`·`C.low`·`C.up`·`C.paw`)와 입에 물기(`C.carry`)로 씁니다.
- `tools/` — Playwright 검사 스크립트와 강아지 뷰어(`dogview.html`). 저장소 루트를 `python3 -m http.server 8765`로 띄우고, three.js r147 패키지를 `lib/r147/package/`에 풀어 둔 상태에서 실행합니다.

## 참고

- three.js r147은 jsDelivr에서 불러옵니다.
- 저장, 음성 인식 등 일부 기능은 Claude 아티팩트 환경에서 동작하도록 만들어졌습니다.
- 거실과 강아지, 마을·장소·경기장의 바닥·식물·소품을 실사풍으로 새로 만들었습니다. 장소 안의 동물 친구들과 건물 뼈대는 이전 게임의 모양이 남아 있습니다.

`build/tiles_build.py` 는 마을·장소·경주장의 바닥과 벽 질감(`assets/tile_*.webp`)을 만듭니다. 실행하면 `game.js` 의 `TILES` 평균값 줄을 출력하니 그 줄로 바꿔 넣으면 됩니다.

`build/plants_build.py` 는 야외의 나무·덤불·생울타리 원형(`assets/plants-glb.b64.txt`)과 잎 그림(`assets/leaf_atlas.webp`), 나무껍질(`assets/bark.webp`)을 만듭니다. `plants.js` 가 이 원형들을 여러 그루로 복제해 심습니다(`PLANTS.grow`). 마을은 `village.js` 의 `VILLAGE.trees`(밑동 높이 `y` 포함)와 `VILLAGE.shrubs`, 수영 대회장은 `game.js` 의 `RPLANTS`·`RHEDGE` 자리에 심고, 장소들은 `ptree`·`pbush`·`pbackdrop` 이 같은 원형을 씁니다. 미리 구워 둔 옛 나무·먼 산 메시는 숨깁니다. `tools/plantview.html` 로 원형을 하나씩 볼 수 있습니다.

장소의 소품은 `game.js` 의 작은 조립 함수들로 만듭니다. 색만 준 상자·기둥(`pbx`·`pcy`)은 그 색으로 재질을 정하고(`pfin`: 갈색은 원목, 회색은 금속, 선명한 색은 유광 페인트, 밝은 색은 칠한 판자) 모서리를 둥글립니다. 울타리(`pfence`)·바위(`pstone`)·꽃(`pflower`)·부들(`preed`)·풀포기와 들꽃(`pscatter`)은 각자 제 모양을 짓습니다.
