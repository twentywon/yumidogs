# 유미독스

three.js로 만든 3D 강아지 키우기 게임입니다. 처음에 목소리로 이름을 지어 준 하얀 강아지를 거실에서 쓰다듬고, 먹이를 주고, 빗질하고, 욕조에서 목욕시키고, 장난감을 던져 물어오게 하며, 말하기로 이름과 훈련(앉아·엎드려·손·발라당 등)을 가르칩니다. 마을 산책과 수영 대회에도 나갈 수 있습니다.

처음 켜면 로고와 제목이 나오는 시작 화면이 보이고, 이름 짓기 → 이름 가르치기 → 밥 주기 → 목욕 → 놀아 주기를 팝업 메시지로 차례차례 안내합니다(팝업을 닫으면 왼쪽 위에 작은 알림으로 남고, 누르면 다시 열립니다). 친밀도가 40이 되면 훈련하는 법을 안내합니다. 훈련 수첩에는 배운 훈련만 하는 방법이 적히고, 아직 못 배운 훈련은 이름만 보입니다.

- 사료는 방 안의 밥그릇에 부어 줍니다(붓는 장면이 나온 뒤 강아지가 달려가 먹습니다). 다른 간식은 바닥에 놓아 줍니다.
- 강아지를 부르면 지금 보고 있는 화면의 한가운데로 옵니다. 불러 놓고 몇 초 동안 아무것도 하지 않으면 알아서 놀러 갑니다.
- 낮과 밤은 실제 시각을 따릅니다. 집 안은 늘 불이 켜져 있고(창으로 드는 햇빛만 달라집니다), 바깥은 밤이 되면 어두워지며 별이 뜨고 산책로의 가로등이 켜집니다.
- 효과음은 모두 CC0(퍼블릭 도메인) 녹음입니다. 출처는 `assets/sfx-credits.md` 에 있습니다.

## 파일

- `index.html`, `game.js`, `dog.js`, `village.js`, `assets/` — 게임 본체. Claude 아티팩트로 게시되는 파일 그대로입니다.
- `dog.js` — 강아지의 뼈대 자세, 걸음, 재주, 털(셸 렌더링)을 맡습니다. `game.js`는 `dog.h`의 손잡이와 `dog.P` 값으로 강아지를 움직입니다.
- `build/dog_build.py` — 강아지 모델(`assets/dog-glb.b64.txt`)을 만드는 스크립트. numpy, scipy, scikit-image, fast-simplification이 필요합니다.
- `build/room_build.py` — 거실을 Blender(`pip install bpy`)로 만들고 Cycles로 조명을 구워 `assets/scene-glb.b64.txt`, `room_*_albedo/lm_*.webp`, `env-hdr.b64.txt`를 씁니다. 예: `python build/room_build.py --res 2048 --lm 1024 --spp 128`
- `cutscene-src/` — 장소 컷신 부분의 원본. 고친 뒤 `python3 cutbuild.py`를 실행하면 `game.js`의 컷신 구간에 다시 들어갑니다. 장면은 강아지 자세(`C.sit`·`C.down`·`C.low`·`C.up`·`C.paw`)와 입에 물기(`C.carry`)로 씁니다.
- `tools/` — Playwright 검사 스크립트와 강아지 뷰어(`dogview.html`). 저장소 루트를 `python3 -m http.server 8765`로 띄우고, three.js r147 패키지를 `lib/r147/package/`에 풀어 둔 상태에서 실행합니다.
- `android/` — 휴대폰 앱(안드로이드). 위의 게임 파일을 그대로 담아 전체 화면 웹뷰로 보여 주는 가로 화면 앱입니다. three.js r147과 Jua 글꼴은 `android/vendor/`에 넣어 두고 앱이 네트워크 대신 건네주므로 인터넷 없이도 실행됩니다. 빌드: Android SDK(platform 35, build-tools 35)와 JDK 17 이상을 두고 `cd android && gradle assembleRelease`. `YUMI_KEYSTORE`(키 별칭 `yumidogs`)·`YUMI_KEYSTORE_PASS` 환경 변수를 주면 그 키로, 없으면 디버그 키로 서명합니다. 서명 키는 저장소에 두지 않습니다. 말하기 버튼은 휴대폰의 음성 인식(마이크 권한을 처음 누를 때 묻습니다)으로 듣고, 쓸 수 없으면 글로 적습니다. 뒤로 가기를 누르면 종료할지 먼저 묻습니다.
- `dist/yumidogs.apk` — 빌드해 둔 안드로이드 앱. 휴대폰에서 내려받아 설치합니다(출처를 알 수 없는 앱 설치 허용 필요).
- `assets/sfx.b64.txt` — 효과음 묶음(한 줄에 `이름 base64(mp3)`). `game.js` 의 `SND` 가 풀어서 재생하고, 풀리기 전에는 합성음으로 대신합니다. 출처는 `assets/sfx-credits.md`.
- `assets/icon.png` — 앱 아이콘(게임 속 강아지의 얼굴). Claude 데스크톱 앱에서 “앱으로 설치”했을 때의 아이콘으로도 씁니다.

## 참고

- three.js r147은 jsDelivr에서 불러옵니다.
- 저장, 음성 인식 등 일부 기능은 Claude 아티팩트 환경에서 동작하도록 만들어졌습니다.
- 거실과 강아지, 마을·장소·경기장의 바닥·식물·소품을 실사풍으로 새로 만들었습니다. 장소 안의 동물 친구들과 건물 뼈대는 이전 게임의 모양이 남아 있습니다.

`build/tiles_build.py` 는 마을·장소·경주장의 바닥과 벽 질감(`assets/tile_*.webp`)을 만듭니다. 실행하면 `game.js` 의 `TILES` 평균값 줄을 출력하니 그 줄로 바꿔 넣으면 됩니다.

`build/plants_build.py` 는 야외의 나무·덤불·생울타리 원형(`assets/plants-glb.b64.txt`)과 잎 그림(`assets/leaf_atlas.webp`), 나무껍질(`assets/bark.webp`)을 만듭니다. `plants.js` 가 이 원형들을 여러 그루로 복제해 심습니다(`PLANTS.grow`). 마을은 `village.js` 의 `VILLAGE.trees`(밑동 높이 `y` 포함)와 `VILLAGE.shrubs`, 수영 대회장은 `game.js` 의 `RPLANTS`·`RHEDGE` 자리에 심고, 장소들은 `ptree`·`pbush`·`pbackdrop` 이 같은 원형을 씁니다. 미리 구워 둔 옛 나무·먼 산 메시는 숨깁니다. `tools/plantview.html` 로 원형을 하나씩 볼 수 있습니다.

장소의 소품은 `game.js` 의 작은 조립 함수들로 만듭니다. 색만 준 상자·기둥(`pbx`·`pcy`)은 그 색으로 재질을 정하고(`pfin`: 갈색은 원목, 회색은 금속, 선명한 색은 유광 페인트, 밝은 색은 칠한 판자) 모서리를 둥글립니다. 울타리(`pfence`)·바위(`pstone`)·꽃(`pflower`)·부들(`preed`)·풀포기와 들꽃(`pscatter`)은 각자 제 모양을 짓습니다.
