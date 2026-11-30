# whitewall 프로젝트 설명서

하얀 벽에 키보드로 입력한 글자를 총으로 쏘아 박는 1인칭 인터랙티브 디지털 아트 프로젝트입니다.
React와 JavaScript, CSS만으로 만들었으며, 추가 3D 라이브러리는 쓰지 않았습니다.

- 저장소: https://github.com/Locked-Key/whitewall
- 실행 위치: `app/` 폴더

---

## 1. 개발 과정

### 1단계: 환경 설정
- Node.js(26.13.1)와 npm으로 Vite + React(JavaScript) 프로젝트를 만들었습니다.
- `npm run dev`로 개발 서버를, `npm run build`로 배포용 빌드를, `npm run lint`로 린트를 실행합니다.
- 루트에 `.gitignore`를 두어 `opencode.json`을 Git에서 제외했습니다.

### 2단계: 벽, 총, 기본 발사
- 흰 벽 화면, 하단 중앙의 총, 마우스로 정하는 목표 좌표를 만들었습니다.
- 키 입력 한 글자마다 목표 좌표에 글자를 박습니다.
- 한글은 조합이 끝나야 글자가 확정되므로, "감" 다음 "ㅈ"을 누를 때 "감"을 발사하도록 처리했습니다.
- 발사 후 같은 방향으로 옆(또는 아래)으로 이어 쓰고, 벽 끝에 닿으면 다음 줄로 넘어갑니다.

### 3단계: 탄흔과 잔상
- 글자마다 탄흔 이미지를 붙이고, 설정한 유지 시간 뒤에 사라지게 했습니다.
- 글자도 탄흔과 함께 사라집니다. 사라진 항목은 목록에서 지워 화면 요소 수를 줄였습니다.

### 4단계: 효과
- 화면 흔들림: 벽 요소의 transform을 짧게 흔듭니다.
- 파편과 불꽃: 캔버스 2D로 그린 파티클이 중력과 상승을 받아 움직입니다.
- 총구 불꽃과 반동: 총을 쏠 때 3D 총이 뒤로 밀리고, 총구에 불빛이 잠깐 켜집니다.

### 5단계: 설정 패널
- 오른쪽 하단이 아니라 왼쪽 하단의 톱니바퀴 버튼으로 엽니다.
- 방향, 글자 간격, 폰트, 글자 각도(고정/무작위), 탄흔 크기, 잔상 유지·사라짐 시간, 흔들림 세기, 불꽃·파편 개수, 붙여넣기 간격, 디버그 패널 표시를 설정합니다.
- 설정은 저장하지 않으며 새로고침하면 기본값으로 돌아갑니다.

### 6단계: 총을 3D로
- 처음에는 2D 회전으로 만들었다가, CSS 3D(perspective, preserve-3d)로 권총 모양을 만들었습니다.
- 마우스 위치를 향하도록 각도(yaw, pitch)를 계산합니다.
- 총은 목표 좌표를 향하고, 글자가 이어 쓰일 때 함께 움직입니다.

### 7단계: 입력과 붙여넣기
- 숨겨진 `<input>`으로 키 입력을 받습니다. 입력창에 포커스를 유지하는 것이 핵심입니다.
- 붙여넣기는 한꺼번에 나가면 과부하가 생기므로, 설정한 간격(기본 50ms)마다 하나씩 발사합니다.

### 8단계: 마무리
- 조준선(목표 박스)은 원 바깥쪽 선만 남긴 모양입니다.
- 벽 위에서는 마우스 커서를 숨기고, 설정 패널에서만 보이게 했습니다.
- 주석 추가, 템플릿 파일 정리, 메모이제이션 적용 후 마무리했습니다.

---

## 2. 사용된 기술

| 분류 | 기술 | 사용 목적 |
|---|---|---|
| 언어 | JavaScript (JSX) | 모든 로직과 화면 |
| UI 라이브러리 | React 19 | 컴포넌트, 상태 관리 |
| 빌드 도구 | Vite | 개발 서버, 빌드 |
| 린트 | oxlint | 코드 검사 (`npm run lint`) |
| 스타일 | CSS | 레이아웃, 애니메이션, 3D 장면 |
| 그래픽 | HTML Canvas 2D | 파편과 불꽃 파티클 |
| 버전 관리 | Git, GitHub | 소스 관리와 제출 |

외부 라이브러리는 React와 Vite(개발 도구)뿐입니다.

---

## 3. 사용된 React 문법과 함수

### 훅(Hook)
- `useState`: 상태 저장. 예) `hits`(발사된 글자 목록), `settings`(설정값), `shotCount`(발사 횟수)
- `useRef`: 다시 렌더링하지 않고 값을 기억. 예) `targetRef`, `runRef`, `frameRef`, `pasteQueueRef`
- `useEffect`: 렌더링 뒤에 실행. 이벤트 리스너 등록과 해제, 타이머 정리에 사용
- `useCallback`: 함수를 고정해서 `memo` 컴포넌트가 불필요하게 다시 그리지 않도록 함

### 기타 React 기능
- `memo`: 같은 props면 다시 그리지 않음 (`Hit`, `Box3D`)
- `Fragment`(`<>...</>`): 여러 요소를 감싸되 DOM을 늘리지 않음
- `key`: 목록의 각 항목을 구분. `key={hit.id}`, `key={shot}`(발사마다 반동 요소 재생성)
- 조건부 렌더링: `{settingsOpen && <SettingsPanel ... />}`
- props 펼치기: `<Gun {...getGunAim(target)} />`

### JavaScript 문법
- 화살표 함수, 구조 분해 할당(`const { value } = e.target`), 나머지 연산자(`[...prev, item]`)
- 템플릿 문자열: `` `translate(${x}px)` ``
- 옵셔널 체이닝 `?.`, 널 병합 `??`
- `Array.from`, `map`, `filter`, `find`, `slice`, `shift`, `push`
- 삼항 연산자, 논리 연산자
- 수학: `Math.atan2`(각도), `Math.hypot`(거리), `Math.random`(무작위), `Math.pow`
- 비동기: `setTimeout`, `clearTimeout`, `requestAnimationFrame`, `cancelAnimationFrame`
- 시간: `performance.now()`
- 정규식: `text.replace(/[\r\n]/g, '')` (줄바꿈 제거)

### 브라우저 API
- 이벤트: `addEventListener`, `mousemove`, `pointerdown`, `keydown`, `focus`
- 입력: `input`, `compositionend`, `e.nativeEvent.isComposing`, `e.nativeEvent.inputType`
- 요소: `document.activeElement`, `element.focus()`, `element.blur()`
- 애니메이션 끝: `onAnimationEnd` (글자가 사라지면 목록에서 제거)
- 화면 크기: `window.innerWidth`, `window.innerHeight`, `devicePixelRatio`

---

## 4. 사용된 CSS 문법

- 레이아웃: `position: fixed/absolute`, `inset`, `flex`, `transform`
- 3D: `perspective`, `perspective-origin`, `transform-style: preserve-3d`, `transform-origin`, `backface-visibility`, `translate3d`, `rotateX/Y`, `translateZ`
- 애니메이션: `@keyframes`, `animation`(지속 시간, 지연, `forwards`), `transition`
- CSS 변수: `var(--hold)`, `var(--fade)`로 JS에서 값을 넘김
- 효과: `mix-blend-mode: multiply`(흰 배경 없애기), `text-shadow`(글자 음각 효과), `radial-gradient`, `linear-gradient`, `filter: brightness()`
- 의사 요소: `::before`, `::after` (조준선)
- 기타: `inset`, `min()`, `calc()`, `pointer-events: none`, `cursor: none`

---

## 5. Canvas 2D 주요 함수

- `canvas.getContext('2d')`: 그리기 도구 얻기
- `clearRect(x, y, w, h)`: 지우기
- `save()` / `restore()`: 상태 저장과 복구
- `translate`, `rotate`: 좌표계 이동과 회전
- `fillRect`, `arc`, `fill`: 사각형과 원 그리기
- `globalAlpha`: 투명도
- `globalCompositeOperation = 'lighter'`: 겹치는 부분을 밝게 (불꽃)
- `setTransform(dpr, 0, 0, dpr, 0, 0)`: 고해상도 화면에 맞춤

---

## 6. 파일별 기능

### 루트
| 파일 | 기능 |
|---|---|
| `README.md` | 프로젝트 소개, 실행 방법, 조작법, 구현 상태 |
| `.gitignore` | Git 제외 목록 (`opencode.json`) |

### app 폴더
| 파일 | 기능 |
|---|---|
| `package.json` | 의존성과 실행 스크립트(`dev`, `build`, `lint`) |
| `vite.config.js` | Vite 설정 (React 플러그인) |
| `index.html` | 기본 HTML 틀, 탭 제목 `whitewall` |
| `public/bullet-hole.png` | 탄흔 이미지 |
| `public/settings-icon.png` | 톱니바퀴 아이콘 |
| `public/favicon.svg` | 탭 아이콘 |

### app/src
| 파일 | 기능 |
|---|---|
| `main.jsx` | React를 HTML에 연결하는 시작점 |
| `App.jsx` | 전체 화면 구성, 상태 관리, 발사 처리, 조준 계산, 붙여넣기 큐 |
| `App.css` | 벽, 글자, 탄흔, 조준선, 총 3D 장면, 반동, 설정 패널 스타일 |
| `index.css` | 전역 스타일 (배경, 여백, 글꼴) |
| `config.js` | 기본 설정값, 방향/폰트 선택지, 효과 상수 |

### app/src/components
| 파일 | 기능 |
|---|---|
| `Gun.jsx` | 권총 3D 장면. 조준 회전과 반동 래퍼 관리 |
| `Box3D.jsx` | 6면 직육면체 하나를 만드는 컴포넌트 (총 부품용) |
| `Hit.jsx` | 글자 하나 (글자 + 탄흔을 묶음). 사라짐이 끝나면 제거 알림 |
| `Impact.jsx` | 탄흔 이미지. 무작위 회전과 좌우 반전 |
| `SettingsPanel.jsx` | 설정 패널 UI (슬라이더, 선택 상자, 체크박스) |

### app/src/hooks
| 파일 | 기능 |
|---|---|
| `useTypingFire.js` | 숨김 입력창의 입력을 글자 발사로 바꿈. 한글 조합, 붙여넣기 분리 |
| `useScreenShake.js` | 화면 흔들림 (벽 요소 transform 직접 조작) |
| `useImpactParticles.js` | 파편과 불꽃 파티클을 캔버스에 그림 |

---

## 7. 핵심 함수 설명

### App.jsx
- `randomTarget()`: 엔터를 누르면 여백 안쪽의 무작위 좌표를 반환
- `nextPosition(pos, direction, spacing)`: 다음 글자 위치를 계산. 방향(오른쪽/아래)에 따라 이어 쓰고, 벽 끝이면 줄넘김
- `getGunAim(target)`: 목표 좌표를 향하는 총의 `yaw`(좌우), `pitch`(상하) 각도 계산
  1. 목표 좌표를 벽 위의 3D 점으로 옮김 (원근 비율 `(PERSPECTIVE + WALL_DEPTH) / PERSPECTIVE`)
  2. 노리쇠에서 그 점까지의 방향 벡터 `(dx, dy, dz)`를 구함
  3. `yaw = atan2(dx, √(dy² + dz²))`, `pitch = atan2(dy, -dz)`
- `fire(char)`: 글자 하나 발사. 목록 추가, 흔들림, 파편과 불꽃, 발사 횟수 증가, 다음 위치 계산
- `moveTarget(pos)`: 기준 좌표를 바꾸고 이어 쓰기 상태를 초기화
- `pumpPaste()` / `startPaste(text)`: 붙여넣은 글자를 큐에 넣고 설정 간격마다 하나씩 발사
- `removeHit(id)`: 사라진 글자를 목록에서 제거
- `updateSetting(key, value)`: 설정 값 하나를 바꿈

### useTypingFire.js
- `useTypingFire(onFire, onPaste)`: `inputRef`, `handleInput`, `handleCompositionEnd` 반환
- `fireUpTo(value, end)`: 아직 발사하지 않은 글자를 순서대로 `onFire`에 전달
- `handleInput(e)`: 입력 종류에 따라 처리
  - 붙여넣기(`insertFromPaste`): `onPaste`로 넘기고 입력창 비움
  - 한글 조합 중: 마지막 글자는 보류
  - 그 외: 모든 글자 발사 후 입력창 비움

### useScreenShake.js
- `shake(intensity)`: 세기가 0보다 크면 흔들림을 시작. 시간이 지날수록 약해짐
- `elementRef`: 흔들릴 벽 요소에 연결

### useImpactParticles.js
- `emitImpact(x, y, debrisCount, flameCount)`: 파편과 불꽃을 생성하고 애니메이션 시작
- `tick(now)`: 매 프레임 파티클 위치와 상태를 갱신하고 그림. 파티클이 없으면 멈춤
- `createDebris`, `createFlame`: 파티클 초기 값 생성
- `drawDebris`, `drawFlame`: 캔버스에 파티클 그리기

### Gun.jsx / Box3D.jsx
- `Gun({ yaw, pitch, shot })`: `rotateX(pitch) rotateY(-yaw)`로 전체 회전. `shot`이 바뀌면 반동 래퍼를 새로 만듦
- `Box3D({ width, height, depth, x, y, z, rotate, color })`: 6면을 각각 배치. 면끼리 1px 겹쳐서 틈을 막음

### Impact.jsx
- 탄흔 이미지를 무작위 회전과 좌우 반전으로 표시. 크기, 유지 시간, 사라짐 시간을 props로 받음

### SettingsPanel.jsx
- `SliderRow`, `SelectRow`, `CheckRow`: 설정 항목 한 줄씩 그리는 작은 컴포넌트
- `SettingsPanel`: 모든 설정 항목을 배치. 배경 클릭이나 × 버튼으로 닫음

---

## 8. 설정 항목 정리 (`config.js`의 `DEFAULT_SETTINGS`)

| 키 | 설명 | 기본값 |
|---|---|---|
| `direction` | 글자 방향 (`right`, `down`) | `right` |
| `charSpacing` | 글자 간격(px) | 56 |
| `font` | 폰트 (`gothic`, `batang`, `gungsuh`, `mono`, `brush`) | `gothic` |
| `angle` | 고정 글자 각도(도) | 0 |
| `randomAngle` | 무작위 각도 사용 여부 | false |
| `randomAngleRange` | 무작위 각도 범위(±도) | 30 |
| `impactSize` | 탄흔 크기(px) | 120 |
| `holdMs` | 잔상 유지 시간(ms) | 3000 |
| `fadeMs` | 잔상 사라짐 시간(ms) | 1500 |
| `shakeIntensity` | 화면 흔들림 세기 (0이면 끔) | 4 |
| `flameCount` | 불꽃 개수 (0이면 끔) | 10 |
| `debrisCount` | 파편 개수 (0이면 끔) | 12 |
| `pasteIntervalMs` | 붙여넣기 발사 간격(ms) | 50 |
| `showDebug` | 디버그 패널 표시 | true |

---

## 9. 조작 방법

| 동작 | 결과 |
|---|---|
| 글자 입력 | 목표 좌표(또는 다음 위치)에 글자 발사 |
| 한글 입력 | 다음 글자를 누를 때 앞 글자 발사 |
| 마우스 이동 | 목표 좌표가 마우스 위치로 바뀌고 총이 그쪽을 봄 |
| 엔터 | 목표 좌표가 랜덤 위치로 바뀜 |
| 붙여넣기 | 설정한 간격마다 한 글자씩 연속 발사 |
| 왼쪽 하단 톱니바퀴 | 설정 패널 열기 |
| Esc 또는 배경 클릭 | 설정 패널 닫기 |

---

## 10. 실행 방법

```
cd app
npm install
npm run dev
```

브라우저에서 터미널에 표시된 주소(보통 `http://localhost:5173`)를 엽니다.

---

## 11. 알려진 한계와 개선 아이디어

- 설정은 저장되지 않습니다. `localStorage`를 쓰면 새로고침 후에도 유지됩니다.
- 폰트는 사용자 PC에 설치된 글꼴을 씁니다. Mac 등에서는 모양이 다를 수 있습니다.
- 글자 음각 효과는 CSS 그림자로 흉내 낸 것이라 실제 3D 음각과 다릅니다.
- 총과 벽은 원근 계산을 단순화한 값(`PERSPECTIVE`, `WALL_DEPTH`)에 의존합니다. 두 값을 바꾸면 조준이 달라집니다.
- 긴 텍스트를 붙여넣으면 발사가 끝날 때까지 시간이 걸립니다.
