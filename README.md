# RESPAWN · 표정 · 말 · 전적으로 읽는 게임 후 멘탈 리셋 AI

> **2026학년도 2학기 감성컴퓨팅 기말 과제**
> 바이브코딩을 활용한 멀티모달 웹 기반 능동적 정서 인터랙션 AI 프로젝트

| 구분 | 링크 |
|---|---|
| 🌐 배포 URL | https://respawn-affective-ai.vercel.app |
| 💻 GitHub | https://github.com/Seoback-1117/respawn-affective-ai |
| 🎬 시연 영상 | (추가 예정) |
| 🔑 Riot API | ✅ **Riot 개발자 포털 승인 Personal API Key** (Status: Approved) – 만료 없이 실시간 전적 조회 |

---

## 1. 프로젝트 소개

**RESPAWN**은 리그 오브 레전드(League of Legends) 경기를 막 마친 플레이어의 **틸트(Tilt: 패배 후 분노·좌절로 판단력이 흐려진 상태)** 를 감지하고, AI가 먼저 말을 걸어 감정을 리셋하도록 돕는 멀티모달 정서 인터랙션 웹앱입니다.

게이머는 지고 나서도 "괜찮아 ㅋㅋ"라고 말하는 경우가 많아, 텍스트만 보는 챗봇은 실제 감정을 놓칩니다. RESPAWN은 세 가지 신호를 함께 비교합니다.

| 모달리티 | 입력 | 분석 |
|---|---|---|
| 😐 **표정** (비언어) | 웹캠 | MediaPipe 52 Blendshape → 6종 감정 → Valence·Arousal |
| 💬 **말** (언어) | 음성 · 텍스트 | 게이머 한국어 감성 사전 + Gemini 재평가 |
| 🎮 **전적** (상황 맥락) | Riot ID | 최근 10경기 → 평가 이론(Appraisal) 기반 맥락 정서 |

> LoL을 하지 않는 분은 화면 상단의 **예시 ID** 또는 **데모: 연패 세션** 버튼으로 바로 체험할 수 있습니다.

**타겟 페르소나:** "서OO"(2004년생, 대학생, 솔로랭크 에메랄드). 시험 기간에도 밤마다 몰래 랭크 게임을 하고, 지면 "그래도 본전은 찾자"는 마음에 계속 큐를 돌리다 연패한다. 친구들이 전적을 보고 놀리거나 물어보면 "ㅋㅋ 괜찮아"라며 웃어넘긴다.

## 2. 주요 기능

### 실시간 멀티모달 감정 인식
- **표정 인식:** 478 랜드마크 오버레이, 개인 무표정 기준선 보정, 6종 감정 Softmax(τ=0.1) + EMA 평활
- **Russell 2D 정서 모델:** 감정 확률 × 원형 좌표 가중합으로 V·A 계산. 사분면은 🔥캐리 모드 / 💢틸트 / 🫠현타 / 🌿리셋 완료로 해석
- **전적 기반 맥락 평가:** 연패·승률·평소 대비 KDA·데스·피로도로 맥락 정서(cV, cA)와 틸트 위험도 계산
- **멀티모달 융합:** `통합 V·A = (1−w)·표정 + w·전적`, `멘탈 HP = 100 − 통합 틸트`

### 3자 불일치 탐지 (Tri-Modal Sync)
| 연결 | 불일치 예 | 해석 |
|---|---|---|
| 표정 ↔ 말 | 슬픈 표정 + "완전 괜찮아" | 마스킹 ("괜찮은 척") |
| 표정 ↔ 말 | 웃는 표정 + "망했다" | 자조 · 반어 |
| 말 ↔ 전적 | 4연패 + "괜찮아" | 힘든 상황에서 괜찮다고 말함 |
| 표정 ↔ 전적 | 패배 직후 밝은 표정 | 해탈 · 억제 가능 |

### 능동적 AI 챗봇 (Gemini)
- 매 발화마다 감정 변수를 **동적 System Prompt**에 주입 (화면 하단 DEV CONSOLE에서 실시간 확인)
- 상황에 따라 5종 페르소나 자동 전환: 🪞심층 공감 / 🧊쿨다운 코치 / 🤝위로 서포터 / ⚡하이텐션 팀원 / 🧘차분한 코칭
- **먼저 말 걸기:** 3연패 이상 전적 로드, 멘탈 HP ≤ 40이 6초 지속, 현타 상태가 10초 지속할 때 (60초 쿨다운)
- 🎙 음성 입력(Web Speech API) · 🔊 음성 응답

### 정서 전환 스킬 (단축키)
| 키 | 스킬 | 목적 |
|---|---|---|
| Q | 🫁 쿨다운 호흡 | 4-4-4-4 박스 호흡으로 각성 낮추기 |
| W | 🎲 한판 더 체크 | 틸트·연패·피로로 GO / 휴식 / 오늘은 GG 판정 |
| E | 🎧 ISO 플레이리스트 | 현재 감정에서 평온으로 이동하는 4단계 음악 추천 |
| R | 📓 리플레이 감정 일기 | 세션 감정·전적 기반 일기 자동 작성 |
| D | 🙆 손목·눈 리셋 | 20-20-20 눈 휴식 + 스트레칭 |
| F | 🎨 드로잉 리셋 | 오리지널 그림 따라 그리기, 윤곽 유사도(F1) 채점 |

### Affective Loop 추적
- 1초 간격 통합 V·A, 멘탈 HP 세션 그래프 + 개입 이벤트(◆) 마커
- 첫 개입 전 vs 최근 30초 비교, 스킬 실행 후 효과 자동 측정, CSV 내보내기

## 3. 기술 스택

| 영역 | 사용 기술 |
|---|---|
| Frontend | HTML5, Vanilla JavaScript (ES Modules), CSS |
| Vision | MediaPipe Tasks Vision 0.10.14 – Face Landmarker |
| Audio | Web Speech API (SpeechRecognition, SpeechSynthesis) |
| LLM | Google Gemini API (기본 gemini-3.8-flash, 모델 지원 종료·한도 초과 시 자동 전환, JSON 구조화 출력) |
| Game Data | Riot Games API (account-v1, match-v5) via Vercel Serverless |
| Visualization | Chart.js 4, HTML5 Canvas |
| Deploy | GitHub + Vercel |

```
respawn-affective-ai/
├── index.html      # 웹앱 전체 (UI · 표정 인식 · 정서 모델 · 챗봇 · 스킬)
├── api/riot.js     # Riot API 중계 함수 (API 키를 서버에만 보관)
└── README.md
```

## 4. 실행 방법

### 배포 사이트에서 바로 사용
1. https://respawn-affective-ai.vercel.app 접속 → 안내 확인 후 **웹캠으로 시작** (또는 카메라 없이 시작)
2. 정면 무표정으로 **무표정 보정**
3. 오른쪽 위 **⚙ 설정**에서 Gemini API Key 입력 → **연결 테스트** (키 발급: https://aistudio.google.com)
4. LoL Riot ID로 **전적 검색** (또는 예시 ID / 데모 버튼)
5. 대화하고, 추천 스킬(★)을 사용한 뒤 세션 그래프에서 감정 변화 확인

> Gemini 키 없이도 동작하며, 이 경우 페르소나별 기본 응답을 사용합니다.

### 직접 배포하기
1. 이 저장소를 Fork → Vercel에서 Import
2. Environment Variables에 `RIOT_API_KEY` = https://developer.riotgames.com 에서 발급받은 키
3. Deploy

> ✅ **본 배포 사이트는 Riot 개발자 포털에 제품을 등록해 승인받은 Personal API Key를 사용합니다.** 24시간마다 만료되는 개발용(Development) 키와 달리 만료가 없어, 언제 접속해도 실시간 전적 조회가 가능합니다. (요청 한도: 1초 20회 · 2분 100회)
>
> ⚠ 직접 Fork해 배포하는 경우 본인의 Riot 키가 필요합니다. 개발용 키는 **24시간마다 만료**되므로, 개발자 포털 첫 화면의 **Register Product → Personal API Key**로 등록하는 것을 권장합니다. 키가 없어도 데모 / 직접 입력으로 전적 분석을 체험할 수 있습니다.

## 5. 개인정보 · 윤리 설계

- **On-Device 처리:** 웹캠 영상은 브라우저 메모리에서만 분석되며 저장·전송되지 않습니다.
- **최소 전송:** Gemini에는 감정 수치, 전적 요약 수치, 입력 텍스트만 전달하며 Riot ID와 얼굴 이미지는 보내지 않습니다.
- **키 보호:** Riot API 키는 서버 환경변수에만 있고, Gemini 키는 사용자 브라우저에만 저장됩니다.
- **정식 등록:** Riot 개발자 포털에 비상업 학교 과제로 제품을 등록하고 승인(Approved)받은 키만 사용합니다.
- **명시적 동의:** 시작 전 동의 창에서 데이터 처리 방식을 안내합니다.
- **한계 고지:** 본 서비스는 정서 보조 도구이며 의학적 진단이나 전문 심리상담을 대체하지 않습니다. 힘든 마음이 계속되면 자살예방상담전화 **109**, 정신건강위기상담 **1577-0199**에 연락하세요.
- **IP 준수:** Riot Games 팬 프로젝트 정책에 따라 드로잉 미니게임의 기준 그림은 오리지널 라인아트로 제작했습니다.

## 6. 생성형 AI 활용

본 프로젝트는 생성형 AI(Claude)를 코딩 어시스턴트로 활용한 **바이브코딩** 방식으로 개발했습니다. 컨셉·페르소나 설정, LoL 전적 연동 아이디어, UI 방향, 미니게임 기획 및 기능 선택, 배포와 테스트는 작성자가 직접 결정·수행했습니다.

---

RESPAWN isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
