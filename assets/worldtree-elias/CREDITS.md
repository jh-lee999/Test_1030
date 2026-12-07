현재187 실행판의 주요 NPC는 기존61 제작 원본을128픽셀로 다시 포장한 `worldtree-plush/native187/npcs.webp`를 사용한다. 원본 출처는 아래61 기록과 같으며, 새 그림 생성은 없다. [187 포장·출처](../worldtree-plush/native187/CREDITS.md).

# 지팡이 기본 공격 · staff70

기존 버터 전신 시트와 여섯 보물의 지팡이 그림을 유지했다. 새 공격은 그 보물 그림을 손 근처에서 회전시키고 기존 전신 포즈·보행과 함께 표시한 팬게임 동작이다. 원작에서 별도의 지팡이 공격 클립을 추출한 것이 아니며, 얼굴·팔다리·원본 이미지를 재생성하거나 승인 마스터를 변경하지 않았다.

# NPC 스프라이트 통일 · companions61

현재 `worldtree.html`의 가비아·나이아·이프리트·벨리타·포셔·메죵·사리·베루·겨우살이·에슈르는 `journey-npcs.webp`를 사용한다. 버터의 `butter-plush-64.png`와 에르핀의 `journey-erpin-home.webp`를 실제 그림체 참고로 넣고, 아래 원작 초상을 함께 확인해 이미지 생성 도구로 제작한 팬 스프라이트다. 원작 게임에서 추출한 네 방향 도트가 아니다. 기존 버터와 에르핀 원본은 수정하지 않았다.

- 가비아·나이아·이프리트·벨리타·포셔·메죵·사리·베루·에슈르: [trickcaltool 원작 캐릭터 초상](https://github.com/Triple3T/trickcaltool/tree/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas)의 `Gabia`, `Naia`, `Ifrit`, `Belita`, `Posher`, `Maison`, `Sari`, `Veroo`, `Ashur`.
- 겨우살이: [Noone 대화 초상](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/sprites/rawsprites/dialogue/herohead/noone/Noone.png). 초상에서 보이지 않는 하체와 후면은 팬게임 각색이다.
- [제작 원본과 체크섬](../../tools/sprite-sources/worldtree-npcs61/sources.json) · [시트 패킹 코드](../../tools/pack-worldtree-npcs.py) · [공통 렌더러](../../worldtree-npc-art.js).

64×64 셀 120개. 열은 정면·왼쪽·오른쪽·뒤, 각 인물의 세 행은 대기·눈 깜빡임/작은 표정 변화·대화 손짓이다. 유령은 원작처럼 앞머리로 눈을 가린다. 인물마다 한 배율과 32색 팔레트를 공유하고, 같은 방향의 자세는 고정된 크롭과 발 기준 59를 쓴다. 포셔의 수레와 프롤로그 피난 장면은 이 전신 자세에 작은 상하 움직임을 더한 연출이며, 별도 보행 애니메이션을 제작했다는 뜻은 아니다. 보물과 수의 레이어·가구·대화·충돌·획득 조건·저장 형식은 유지한다. 아래 기존 시트 제작 기록은 이전 버전의 자료다.

# 엘리아스 필드 에셋

에르핀과 신전의 적 여섯 종의 현재 스프라이트는 버터 인형 시트의 비율과 트릭컬 캐릭터의 특징을 참고해 새로 제작했다. 캐릭터마다 64×64 셀 안에 기본 자세와 표정·동작 변화가 있다. 이전 inhabitants.webp 시트는 저장소에 있는 원작 Idle 포즈를 참고용으로 모은 것이다. 원작 그림과 캐릭터의 권리는 에피드게임즈 등 각 권리자에게 있다. 원본 데이터와 추출 출처는 [에르핀](../trickcal-elites71/CREDITS.md), [막을레용·드론 S형·지원할레용·수인 광전사](../trickcal-enemies43/CREDITS.md), [이불령·셰이디아 열혈팬](../trickcal-stage37/CREDITS.md)에 기록되어 있다.

건물, 수목, 실내 가구 시트는 에르피엔 삽화의 둥근 수관, 흰 회랑, 초록 지붕을 참고한 팬게임 그림이다. 건물은 64픽셀, 정원과 가구는 48픽셀, 길과 신전의 소품은 40픽셀 셀에 담았다. 엘드르, 요정 왕국 에르피엔, 세계수 교단, 네르와 수양록의 배경은 [트릭컬 리바이브 공식 소개](https://trickcal.com/revive/about#story)를 참고했다.

신전과 보물을 잇는 길, 세력별 건축과 적 배치, 버터의 원정은 이 게임의 각색이다. 보물 명칭의 참고 자료는 [여섯가지 보물](https://namu.wiki/w/여섯가지%20보물)이다.

cast-turns.webp는 에르핀과 일곱 주민, 일반 몬스터 여섯 종, 우로스의 방향 원화와 주민의 호흡·인사 자세를 담은 64픽셀 시트다. 주민과 일반 몬스터는 apostles.png와 elias-cast-64.png의 정면 그림을 기준으로 이미지 생성 도구로 옆모습과 뒷모습을 그린 뒤, 기존 팔레트와 발 위치에 맞춰 픽셀을 정리했다.

최종 보스의 외형은 엘리아스 프론티어의 「세상을 집어삼킨 뱀 우로스」를 참고했다. 붉은 눈과 흰 땋은 머리, 공중에 뜬 옷자락과 활의 실루엣을 기준으로 이미지 생성 도구를 사용해 네 방향과 기절 자세를 제작하고 64픽셀로 정리했다. 뒷모습과 돌진·기절 동작은 이 팬게임의 각색이다. [공식 프론티어 PV](https://www.youtube.com/watch?v=09AKy9xYSfY) · [외형 참고 장면](https://bbs.ruliweb.com/community/board/300143/read/75332214)

foe-turns.webp에는 일곱 몬스터의 네 방향마다 12가지 전투 자세가 있다. 머리, 장비, 옷자락과 발의 움직임을 각 방향에 맞춰 적용했다. 각 셀은 여백을 포함해 80×80이다. [전투 동작 시트 제작 코드](../../tools/build-worldtree-foe-poses.mjs)

필드 소품 시트에는 길가의 이정표, 다리 상판, 장비 상자, 화로, 신전 장치와 여섯 보물을 위한 48개 셀이 있다. 버터 인형과 에르피엔 건물을 참고해 팬게임용으로 제작했다.

wayside.webp에는 지역 소품과 신전 장치 그림 32종이 들어 있다. 이 팬게임의 필드 미술을 참고해 이미지 생성 도구로 원화를 만들고 48픽셀 셀에 맞춰 색과 크기를 정리했다. 우편새와 횃대, 압착기와 나사, 풍경 세 개, 수액통은 움직일 부분을 분리해 같은 시트에 담았다.

현재 실내의 네르, 슈팡, 에슈르, 엘레나, 다야, 포셔, 루포는 버터와 같은 64×64 셀에 맞춰 제작한 팬게임 스프라이트다. apostles.png에 들어 있다. 원작 캐릭터의 한국어 이름, 옷과 머리 실루엣의 참고 자료는 trickcaltool의 캐릭터 이미지와 이름 자료다. 지역별 배치와 거래 품목, 대사는 이 팬게임의 각색이다. [캐릭터 이미지](https://github.com/Triple3T/trickcaltool/tree/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas) · [한국어 이름](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/src/locale/ko-KR.json)

room-props.webp에는 이 게임용으로 제작한 독서대, 오븐, 포장 수레, 손님 침대, 약초 온실, 선박 작업대 등 가구 28종이 있다. 실내의 창, 벽, 타일과 판재는 각 방의 색상으로 그린다. 각 방의 도면이 가구 정렬, 이동과 상호작용에 함께 쓰인다.

가지검, 장비, 보물, 우로스 전투와 필드 환경 효과는 이 팬게임용으로 그린 도트 애니메이션이다. effects.webp에는 64×64 셀에 담긴 8프레임 동작 37종이 있다. 그중 18종은 여섯 몬스터의 공격 예고, 타격, 파편을 위해 제작했다. [효과 시트 제작 코드](../../tools/build-worldtree-effects.py)


들길과 신전 작업장의 일반 몬스터는 트릭컬 리바이브의 불효자손(MagicFork), 라쿤아치(FoodScavenger), 동석(Golem), 호바깅(Pumpkin), 머곰(GluttonBear), 루파루(Lupalu)다. 이름은 한국어 몬스터 목록과 대조했고, 교단 기록소 그림에서 갈퀴의 리본, 기운 자루, 석재 주먹, 호박의 분리된 손, 고기 꼬치, 꽃이 든 물방울을 확인했다. 지역 배치와 전투 수치는 이 팬게임의 각색이다. [한국어 몬스터 목록](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/src/locale/ko-KR.json#L6670) · [교단 기록소 그림](https://bbs.ruliweb.com/community/board/300143/read/72227958)

여섯 잡몹은 원작의 생김새와 소품을 참고해 버터의 64픽셀 도트에 맞춘 팬 스프라이트다. 이미지 생성으로 정면·측면·후면과 공격 원화를 만든 뒤, 버터의 갈색 윤곽과 종별 색상표로 픽셀을 정리했다. 게임은 네 방향의 기본·이동·공격·피격 자세를 사용한다. 원작 캐릭터의 권리는 에피드게임즈 등 각 권리자에게 있다. [원작 캐릭터 참고 자료](https://github.com/ccommit/Trickcal_Revive/tree/5770cd18444a0716dad6c228fa54548866228fa6/Assets/Game/Content/Characters/Monsters) · [제작용 도트 원화](../../tools/sprite-sources/worldtree-field-profiles.png) · [시트 제작 코드](../../tools/build-worldtree-small-foes.py)

마카샤 지팡이의 첫 버전은 사용자가 제공한 일러스트를 참고해 23×54 도트로 새로 그렸다. 먹색 가로 머리와 분홍 테, 은빛 가시가 감긴 자루를 같은 그림으로 손과 장비 슬롯에 표시한다. [게임용 지팡이](../worldtree-plush/makasha-staff.png)


## 세계수의 여섯 보물

마카샤의 지팡이, 나무 고무줄총 모양의 활과 붉은 밧줄 등은 아래 삽화와 사용자가 제공한 지팡이 그림을 보고 새로 그렸다. 같은 원화에서 손·오두막 선반·장비 칸에 쓰는 64픽셀 도트와 수첩에 펼치는 128픽셀 도트를 뽑는다. 수첩의 큰 그림은 보물 탭을 처음 펼칠 때 불러온다. 원작 캐릭터와 삽화의 권리는 에피드게임즈 등 각 권리자에게 있다. [원작 보물 비교](https://namu.wiki/w/여섯가지%20보물) · [여섯 보물 한눈에 보기](../../docs/worldtree-treasures.webp) · [필드 도트](treasures.png) · [수첩 원화](treasure-studies.webp) · [제작 코드](../../tools/build-worldtree-treasures.py)

| 보물 | 그림에서 살린 부분 | 참고 자료 |
| --- | --- | --- |
| 눈 감은 계몽의 지팡이 | 마카샤가 든 먹색 가로 머리, 분홍 테와 은빛 가시 자루 | 사용자 제공 마카샤 일러스트와 [보물 삽화](https://namu.wiki/w/여섯가지%20보물) |
| 낯선 자의 활 | 나무 몸체 위의 노란 고무줄, 빈 손울과 꺾인 손잡이 | [네티가 유물을 집는 삽화](https://story.cheeky.tsuncloud.com/korea/107077/107077006) · [불과 같이 각오한 길 14화](https://story.cheeky.tsuncloud.com/korea/101208/101208014) |
| 이프리트의 검 | 불빛을 머금은 주황 칼날과 양쪽으로 벌어진 같은 빛깔의 검막이 | [엘리아스 오디세이아 4화](https://story.cheeky.tsuncloud.com/korea/107004/107004004) |
| 놔주지 않는 권리의 밧줄 | 붉게 꼰 두 겹의 줄과 한쪽으로 빠진 짧은 끝 | [홀로 선 존재는 어디에도 없이 2화](https://story.cheeky.tsuncloud.com/korea/107075/107075002) |
| 주인 될 자의 수의 | 삽화에 그려진 둥근 어깨깃, 테두리의 짙은 얼룩, 가운데 갈라진 옷섶. 종이 위 단색 도안에 상아색과 회갈색을 입혔다. | [기억 속 떠도는 나그네의 수의 삽화](https://namu.wiki/w/여섯가지%20보물#s-3.4) |
| 애도하는 희망의 왕관 | 에르핀이 이마에 얹은 낮은 금띠, 중앙의 마름모와 양옆의 작은 보석 | [원작 에르핀 도상](https://namu.wiki/w/여섯가지%20보물#s-3.1) |

## 여섯 보물 캠페인의 필드와 인물

엘드르와 초대 인간이 머물던 집의 초가지붕, 돌기둥, 인간 체격에 맞춘 가구와 여섯 나침반은 네티 일행이 유적을 조사하는 테마극장의 묘사를 따랐다. 버터가 만나는 탐사 흔적은 기둥의 스케치와 안방의 나침반이다. 창고에서 지팡이를 비췄을 때 나타나는 장난은 란이 회상한 고무줄총 이야기에서 가져왔다. 발굴 기록의 그림과 두 찻잔, 버터의 방문과 정비교로 통하는 샛길은 팬게임 각색이다. [엘드르와 인간을 기억하는 란](https://story.cheeky.tsuncloud.com/korea/101208/101208014) [지하 동굴](https://story.cheeky.tsuncloud.com/korea/107077/107077002) · [오두막](https://story.cheeky.tsuncloud.com/korea/107077/107077004) · [나침반](https://story.cheeky.tsuncloud.com/korea/107077/107077005) · [창고의 유물](https://story.cheeky.tsuncloud.com/korea/107077/107077006) · [네티 게임 도트](journey-neti.webp)

프롤로그 세 장은 마녀 도서관의 목조 회랑과 사다리, 벨리티엔의 모자 지붕과 가시 등잔, 버터가 나중에 검을 들고 돌아오는 무너진 입구를 그린 팬게임 배경이다. 책에서 일어서는 우로스는 보스전과 같은 은발 궁수 시트를 사용한다. 겨우살이는 대화 초상의 처진 붉은 눈, 한쪽이 긴 가지뿔, 양쪽 땋은 머리와 겹친 망토 소매를 보고 앞·뒤·양옆 열두 자세를 새로 그렸다. [마녀 도서관](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_library_afternoon.webp) · [벨리티엔 거리](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_town_afternoon.webp) · [겨우살이 대화 초상](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/sprites/rawsprites/dialogue/herohead/noone/Noone.png) · [배경 도트](journey-story-plates.webp) · [인물 제작 코드](../../tools/worldtree_mistletoe.py)

겨우살이는 원작 대화 일러스트의 땋은 연두색 머리, 붉은 눈, 가지 장식과 짙은 망토를 참고해 버터와 같은 64픽셀 칸에 네 방향으로 그렸다. 에르핀과 우로스의 초기 자세는 기존 팬 스프라이트에서 옮겼다. 현재 캠페인의 왕관과 프론티어 우로스는 아래의 원작 그림을 기준으로 그렸다. [겨우살이 등장 장면](https://story.cheeky.tsuncloud.com/korea/101209/101209008) · [겨우살이 대화 일러스트 원본](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/sprites/rawsprites/dialogue/herohead/noone/Noone.png) · [캐릭터 시트](journey-cast.webp)

에르피엔 왕궁의 청록 지붕, 교단의 높은 색유리창, 벨리티엔의 굽은 첨탑과 마녀 도서관의 둥근 서가는 트릭컬 리바이브 이야기 배경을 참고해 게임 시점에 맞춰 그렸다. [요정 왕국](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_kingdom_afternoon.webp) · [세계수 교단](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_temple_afternoon.webp) · [마녀 도시](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_town_afternoon.webp) · [마녀 도서관](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_library_afternoon.webp)

모나티엄의 철제 구조물과 발전소 색상을 발굴장에 옮겼다. 분기 선로, 광차, 제동 장치와 다리는 팬게임의 퍼즐에 맞춰 설계했다. 새 그림은 아래 제작 스크립트에서 다시 만들 수 있다. [모나티엄](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_monatium_afternoon.webp) · [발전소](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_thermalpowerplant_afternoon.webp) · [필드 도트](journey-scenery.png) · [프롤로그 배경](journey-opening.png) · [도트 제작 코드](../../tools/build-worldtree-scenery.py)

정령호수의 나이아는 꽃을 단 넓은 모자, 하늘색 양 갈래 머리와 원피스를 살렸다. 이프리트는 금빛 뿔과 불꽃 머리, 가슴의 마름모 문양과 등에 멘 검을 참고했다. 두 인물은 네 방향과 세 자세로 직접 그렸다. 라쿤아치·동석·루파루는 위에 기록한 기존 필드 몬스터 시트의 걷기, 공격 준비, 타격 자세를 사용한다. 여울과 물안개 길, 검으로 미는 수문, 피난처의 쪽지는 팬게임 각색이다. [나이아 참고 그림](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Naia.png) · [이프리트 참고 그림](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Ifrit.png) · [정령 스프라이트](journey-spirits.webp) · [제작 코드](../../tools/build-worldtree-spirits.py)


### 길가와 피난처

마녀 왕국의 굽은 지붕과 달 장식을 탈출구와 피난처에 이어 그렸다. 빵수레, 침상과 등잔, 서가, 수문 돌추, 광산 공구, 수변 식생과 작은 풀의 스프라이트는 팬게임용 도트다. 원작 도상의 참고 자료는 위의 요정 왕국과 마녀 도시 배경이다. [스프라이트 시트](journey-fieldcraft.png) · [제작 코드](../../tools/build-worldtree-fieldcraft.py)

### 벨리티엔과 유령 늪

벨리타의 긴 백발, 비대칭 뿔, 이마의 마름모와 붉은 옷, 색이 다른 두 눈을 참고해 네 방향과 세 자세를 그렸다. 포셔는 기존 주민 시트에서 네 방향과 세 자세를 원래 크기로 옮겼다. [벨리타 도상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Belita.png) · [포셔 도상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Posher.png) · [캐릭터 시트](journey-witches.webp)

재의 골목에는 마녀 도시의 보랏빛 지붕과 호박색 창, 왕궁에는 마녀 회관의 원형 등잔과 약병 선반을 옮겼다. 늪의 뒤틀린 나무와 낮은 물안개는 유령 마을 배경을 참고했다. 두 갈래로 눕히는 책장과 밧줄로 붙드는 발판은 팬게임에서 설계했다. [마녀 도시](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_town_afternoon.webp) · [마녀 회관](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_hall_afternoon.webp) · [유령 마을](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/ghost_town_afternoon.webp) · [지역 시트](journey-witch-town.png) · [제작 코드](../../tools/build-worldtree-belitien.py)

### 유령 재봉소

메죵의 검붉은 머리끝과 손에 감은 붕대, 사리의 청록색 머리와 흰 원피스, 베루의 남빛 머리와 검은 옷을 원작 초상에서 확인했다. 눈을 덮는 앞머리와 해골 머리핀을 공통으로 두고 버터와 같은 발 위치에 네 방향과 세 자세를 그렸다. 수의를 입으면 원작 도상의 얼룩진 모피 깃과 두 자락을 별도 레이어로 버터의 어깨에 두른다. [메죵 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Maison.png) · [사리 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Sari.png) · [베루 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Veroo.png) · [재봉소 캐릭터와 수의](journey-ghosts.webp) · [제작 코드](../../tools/build-worldtree-ghosts.py)

유령 마을 원경에 있는 풍차, 뒤틀린 나무뿌리, 수면 가까이에 깔린 안개를 염색 마당의 길과 가림막에 옮겼다. 풍차 안의 베틀과 안개 방죽의 감시 나무는 팬게임에서 설계했다. [원작 유령 마을 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/ghost_town_afternoon.webp)

### 에르피엔 왕궁과 세계수 교단

안뜰의 오래된 나무, 햇빛이 대각선으로 드는 돌 회랑, 붉은 계단 위의 금빛 왕좌는 원작의 안뜰·회랑·알현실 그림을 참고했다. 교단의 연한 석재와 높고 좁은 색유리창은 원작 교단 배경을 바탕으로 그렸다. 왕관을 건넨 뒤의 에르핀은 기존 네 방향 스프라이트에서 금띠에 가려진 머리 부분을 복원했다. 버터에게 건네는 왕관은 보물 도감과 같은 도상이다. [왕궁 안뜰](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_innercourt_ruins.webp) · [알현실](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_throne_ruins.webp) · [궁정 회랑](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_corridor_ruins.webp) · [세계수 교단](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_temple_afternoon.webp) · [왕궁 스프라이트](journey-court.png) · [제작 코드](../../tools/build-worldtree-court.py)

### 교단 지하와 프론티어 우로스

교단 지하의 벽감과 낮은 연속 아치는 불탄 지하실, 세계수의 방 바닥과 드러난 뿌리는 요정 동굴 폐허의 원경을 참고했다. 돌림목, 샘과 성수잔, 상처 난 그루터기와 새눈은 32픽셀 타일의 발 위치에 맞추어 그렸다. 우로스는 위의 프론티어 자료를 보고 제작한 기존 보스 도트에서 네 방향 열두 자세를 같은 크기로 옮겼다. 금빛 화살 반격, 꽃비, 뿌리 파동과 교단 귀환로는 팬게임 각색이다. [지하실](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_cellar_fire.webp) · [동굴 폐허](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_cave_ruins.webp) · [공식 프론티어 PV](https://www.youtube.com/watch?v=09AKy9xYSfY) · [뿌리와 수로 도트](journey-roots.png) · [우로스 동작](journey-uros.webp) · [제작 코드](../../tools/build-worldtree-roots.py)

### 에르피엔 광장과 에슈르 베이커리

광장에서 보이는 왕궁 정문과 교단에는 각각 왕궁의 청록 기와와 교단의 나무 모양 색유리를 그렸다. 에슈르 베이커리에는 원작 배경에 있는 초록 창틀, 둥근 식료품실 문, 나무 진열대와 화덕을 넣었다. 에슈르는 기존 네 방향 주민 도트의 머리와 옷을 그대로 사용했다. 숲의 과실수와 활엽수, 물가의 오리나무, 탄 침엽수는 지역별 지면에 맞춰 새로 그렸다. [요정 왕국](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_kingdom_afternoon.webp) · [에슈르 베이커리](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_bakery_afternoon.webp) · [에슈르 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Ashur.png) · [건물과 가게 스프라이트](journey-village.webp) · [나무 도트 제작 코드](../../tools/worldtree_groves.py)

### 남쪽 성벽, 화물 수로, 물레 여울과 등불 나루

모나티엄 원경의 고가 선로, 발전소 냉각탑 아래의 붉은 삼각 지지대, 요정 왕국의 청록 지붕, 유령 마을의 뒤틀린 줄기와 낮은 안개를 네 들길의 표식에 옮겼다. 과수원 돌다리, 철교와 돌림통, 물레통과 홈통, 갈대배와 등잔은 팬게임용 도트다. 불효자손과 머곰은 위에 출처를 기록한 기존 트릭컬 몬스터 시트에서 네 방향의 행동을 읽는다. [모나티엄](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_monatium_afternoon.webp) · [발전소](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_thermalpowerplant_afternoon.webp) · [유령 마을](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/ghost_town_afternoon.webp) · [들길 도트](journey-trails.webp) · [제작 코드](../../tools/worldtree_trail_pieces.py)

### 모나티엄 발굴장과 광석 승강기

발전소 냉각탑 아래의 붉은 삼각 철골, 회녹색 금속판과 누런 작업로를 지하 공사 현장의 재료로 삼았다. 광차, 광석통, 기계식 압력계, 철제 승강기, 걸쇠, 도르래와 작업대는 필드 크기에 맞춰 그렸다. 전환기는 광차의 실제 바퀴가 갈림목에 닿을 때 작동한다. [모나티엄 시가지](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_monatium_afternoon.webp) · [발전소](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_thermalpowerplant_afternoon.webp)


## 가비아의 동굴과 이프리트의 보금자리

가비아는 원작 초상의 처진 눈매, 갈색 머리와 떠 있는 돌조각, 금빛 주름옷, 갈라진 지팡이를 기준으로 64픽셀 네 방향에 세 자세씩 그렸다. 동굴 배경의 돌얼굴은 걷는 지면 바깥 절벽에 박히고, 이프리트의 굴로 갈수록 현무암 사이에 붉은 열기가 보인다. 모래를 다지는 돌판과 회복 샘물은 팬게임에서 설계했다. [가비아 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Gabia.png) · [가비아의 동굴 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/soul_cave_afternoon.webp) · [이프리트의 보금자리 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/soul_lavacave_afternoon.webp) · [동굴 소품](journey-cavern.webp) · [가비아 도트 제작 코드](../../tools/worldtree_gabia.py)


## 정령호수의 나이아와 이프리트

나이아의 땋은 머리, 챙 한쪽이 접힌 모자와 연노랑 꽃, 이프리트의 둥글게 말린 뿔과 불꽃 볏, 가슴의 붉은 보석을 원작 초상에 맞춰 네 방향으로 그렸다. 이프리트가 버터에게 건네는 검은 수첩과 같은 스프라이트를 들려준다. 호숫물에 비치는 봉우리와 침엽수 숲은 정령호수 배경을 참고했다. 나이아를 따라가는 물고기 떼는 동굴로 가는 길을 알려준다. [나이아](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Naia.png) · [이프리트](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Ifrit.png) · [정령호수 원작 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/soul_soullake_afternoon.webp) · [정령 도트](journey-spirits.webp) · [호숫가 소품](journey-spiritbanks.webp)


## 드론 S형과 막을레용

foundry68의 「폭주한 드론 S형」은 기존 드론 필드 시트를 그대로 사용하고, 장갑 판·방열등·충전대는 Canvas 도형으로 추가한 팬게임 전투 변형이다. 명칭과 전투 순서, 최대 체력 보상은 팬게임의 설계이며 원작에 존재하는 별도 보스라고 주장하지 않는다.

원작 전투 이미지의 두 고리 날개와 청록 카메라, 자주색 갓과 띠의 삼각무늬, 손바닥만 한 방패를 보고 필드용 네 방향을 그렸다. 두 날개는 몸체가 조준을 유지하는 중에도 돈다. 원작의 공격 자세를 참고해 모나티엄 마당에서는 발밑을 겨누는 두 발과 앞면만 막는 방패로 각색했다. [원작 전투 에셋 출처](../trickcal-enemies43/CREDITS.md) · [드론 원형](../trickcal-enemies43/drone-poster.png) · [막을레용 원형](../trickcal-enemies43/guard-poster.png) · [필드 스프라이트](journey-patrols.webp) · [제작 코드](../../tools/build-worldtree-patrols.py)

### 모나티엄 지상 검수 선로

발전소의 콘크리트 냉각탑과 붉은 삼각 지지대, 푸른 압력통을 지상 발굴장에 그렸다. 모나티엄의 고가도로가 검수 선로 뒤로 지나간다. 검류계 두 개가 있는 배전반, 절연체와 전선 릴, 드론 축전지, 두 쪽으로 접히는 철교는 팬게임용이다. [원작 발전소](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_thermalpowerplant_afternoon.webp) · [모나티엄 시가지](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/elf_monatium_afternoon.webp) · [도트 시트](journey-switchyard.webp) · [제작 코드](../../tools/worldtree_switchyard.py)

### 유령 늪의 풍차와 수의 수선

메죵이 입가에 댄 손, 사리의 띠와 잔머리, 베루의 붕대, 세 유령의 해골 머리핀이 향하는 쪽을 초상에 맞춰 그렸다. 젖은 천이 드리우는 그늘과 바퀴 달린 건조대는 팬게임 장치다. 풍차 문과 안쪽 작업대에는 같은 손잡이와 나무 색을 썼다. 베틀에 펼친 옷감은 보물 원화에 있는 둥근 깃, 어깨의 반점과 앞의 두 자락을 세 폭으로 나눈 그림이다. [메죵](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Maison.png) · [사리](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Sari.png) · [베루](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Veroo.png) · [유령 마을 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/ghost_town_afternoon.webp) · [베틀의 수의](journey-loomwork.webp)

### 포셔의 임시 약방

약방 앞 둥근 등과 굽은 지붕은 마녀 도시를, 원형 천장 등과 병 선반은 마녀 회관을 참고했다. 벨리타의 작은 옆날개와 이마 장식은 초상에 맞춰 다시 그렸다. 포셔는 기존 주민 그림에 약수레 손잡이를 잡는 팔과 손을 덧그렸다. 약병을 피난처까지 옮기는 이야기는 이 팬게임에서 만든 선택 동선이다. [마녀 도시](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_town_afternoon.webp) · [마녀 회관](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_hall_afternoon.webp) · [벨리타](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Belita.png) · [포셔](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Posher.png) · [약방과 수레 시트](journey-apothecary.webp)

### 정령산 돌길의 두 몬스터

지원할레용의 깃 장식과 굽은 지팡이, 수인 광전사의 보랏빛 머리와 짧은 도끼는 원작 전투 그림을 참고했다. 기존 네 방향 도트에서 두 종의 자세만 분리해 읽고, 구슬과 도끼는 손의 방향과 공격 시점에 맞춰 그린다. 고갯돌을 깨고 치료 구슬을 가로채는 동작은 팬게임 규칙이다. 먼 산등성이의 밝은 단층과 큰 나무는 정령산 정상 배경을 참고했다. [원작 전투 포즈와 출처](../trickcal-enemies43/CREDITS.md) · [정령산 정상](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/soul_soulmountaintop_afternoon.webp) · [새 지역 시트](journey-cloudpass.webp)

crag76의 비탈 돌판은 위 `journey-cloudpass.webp`의 기존 바위 조각을 같은 팔레트의 받침 홈과 함께 재사용한다. 바닥의 끌린 자국, 굴림·먼지·충돌 조각은 Canvas로 그린 팬게임 표현이며, 돌판으로 적을 튕기는 규칙도 팬게임 설계다. 캐릭터 원본 시트를 새로 생성하거나 변경하지 않는다.


### 프론티어 우로스

원작 전투 일러스트에서 세 갈래 왕관, 흰 앞머리 아래의 가느다란 붉은 눈, 양옆으로 땋은 머리와 떠 있는 붉은 결정을 확인해 네 방향으로 그렸다. 흰 가시 두 갈래와 손잡이는 몸에서 분리해 손에 쥘 때와 던질 때 같은 그림을 쓴다. 세계수의 방 뒤편에 보이는 일식은 전투 화면을 참고했다. 왕관으로 탄환을 되비추거나 권리의 밧줄로 지팡이를 그루터기에 묶는 방식은 이 팬게임에서 만든 전투 규칙이다. [전투 일러스트](https://i3.ruliweb.com/img/26/05/26/19e644b9bff4a2f9c.webp) · [원작 전투 화면](https://i1.ruliweb.com/img/26/05/26/19e647aaaf64a2f9c.webp) · [이미지 게시글](https://bbs.ruliweb.com/community/board/300143/read/75332214) · [네 방향 전투 시트](journey-uros.webp)

### 에르핀의 금띠와 안뜰의 겹유리

에르핀의 초상에서 이마에 낮게 걸치는 금띠, 청백색 보석, 붉은 눈과 지팡이의 오팔을 확인했다. 광장과 알현실에서 같은 네 방향 몸을 쓰며, 버터가 수의 자락을 내밀면 손바닥 위로 실제 금띠를 풀어 준다. 두 창을 받치는 석조 회랑과 바닥으로 비스듬히 드는 볕은 원작 왕궁 안뜰과 회랑을 참고했다. 바퀴 달린 겹유리와 두 갈래로 나뉘는 볕은 팬게임의 장치다. [에르핀 초상](https://github.com/Triple3T/trickcaltool/blob/d15bb4c1f3f6d363939f851a434226bff9a77557/public/charas/Erpin.png) · [원작 왕궁 안뜰](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_innercourt_ruins.webp) · [원작 채광 회랑](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_corridor_ruins.webp) · [에르핀의 자세](journey-erpin-home.webp)


### 에르피엔에서 유령 늪까지의 길 표식

에슈르 가게의 천과 나무 진열대, 벨리티엔의 굽은 모자 장식을 참고해 빵수레와 피난처 등잔을 그렸다. 과수원의 사과 길표, 모나티엄 운행표, 수위 말뚝, 나루의 등과 계류 기둥은 팬게임 필드에 맞춰 만든 소품이다. 64픽셀 셀에서 버터와 같은 방향으로 빛을 받고 물건의 받침이 충돌 칸에 놓인다. [에슈르 베이커리 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/fairy_bakery_afternoon.webp) · [마녀 왕국 배경](https://cheeky.tsuncloud.com/deploy/com.epidgames.trickcalrevive/story/assets/background/witch_hall_afternoon.webp) · [도트 제작 소스](../../tools/worldtree_waygoods.py) · [게임 화면 비교](../../docs/worldtree-wayside.webp)

### 빵집의 보온 보자기

보온 보자기는 팬게임에서 설계한 일상 장비다. 기존 빵집의 크림색 천·녹색 배색에 맞춘 접힌 천과 매듭을 `worldtree-pantry-art.js`에서 그리며, 필드 진열품과 구입 화면에 같은 그림을 쓴다. 새 동전함 두 개는 기존 동굴 동전함의 그림·열림 동작을 재사용한다. 캐릭터와 여섯 보물 원본은 유지한다. [설계와 실제 입력 검증](../../docs/worldtree-provisions75.md)
