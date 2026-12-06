# RESPAWN · 게임 후 멘탈 리셋 AI

표정(MediaPipe) × 말(텍스트·음성) × 전적(Riot API)을 함께 분석해 게임 직후 틸트·현타를 감지하고, 먼저 말을 거는 멀티모달 정서 인터랙션 웹앱입니다.

## 파일 구성
```
index.html      웹앱 (HTML 하나에 모든 화면·로직 포함)
api/riot.js     Riot API 중계 함수 (Vercel Serverless) — 전적 검색용
```

## 1. 가장 빠른 실행 (전적 검색 없이)
`index.html`을 Chrome으로 열면 됩니다. 웹캠이 안 켜지면 VS Code의 Live Server로 열어 주세요.
전적은 상단의 **데모** 또는 **직접 입력**으로 분석할 수 있습니다.

## 2. Vercel 배포 (실제 전적 검색 + 제출용 URL)
1. GitHub에 새 저장소를 만들고 이 폴더(`index.html`, `api/riot.js`, `README.md`)를 그대로 올립니다.
2. https://vercel.com 에 GitHub 계정으로 로그인 → **Add New → Project** → 방금 만든 저장소 **Import**.
3. **Environment Variables**에 다음을 추가합니다.
   - `RIOT_API_KEY` = https://developer.riotgames.com 에서 발급받은 키 (`RGAPI-...`)
4. **Deploy**를 누르면 `https://프로젝트명.vercel.app` 주소가 생깁니다. 이 주소를 보고서의 배포 URL 칸에 적습니다.

> ⚠ Riot 개발용 키는 **24시간마다 만료**됩니다. 시연·채점 전에 developer.riotgames.com에서 키를 재발급하고, Vercel → Settings → Environment Variables에서 값을 바꾼 뒤 **Redeploy** 하세요.
> 키가 만료돼도 앱은 데모/직접 입력으로 계속 동작합니다.

## 3. Gemini 연결
앱 오른쪽 위 **⚙ 설정** → Gemini API Key 입력 → **연결 테스트**.
키는 https://aistudio.google.com 의 **Get API key**에서 무료로 발급받을 수 있습니다.
(키는 내 브라우저에만 저장되며 GitHub에 올리지 마세요.)

## 개인정보 설계
- 웹캠 영상은 브라우저 안에서만 분석하고, 저장하거나 전송하지 않습니다.
- Gemini에는 감정 수치, 전적 요약 수치, 입력한 텍스트만 보냅니다. Riot ID는 보내지 않습니다.
- Riot API 키는 서버 환경변수에만 있고 브라우저에 노출되지 않습니다.

RESPAWN isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
