# HOLY365 iOS

킹제임스 성경(KJV)을 한 절씩 따라 쓰는 영어 필사 앱. Expo SDK 58 · React Native · Expo Router.

- 서버: `artinfo-server` 의 `/holy365` API (운영 `https://api-artinfokorea.com`)
- 로그인: Sign in with Apple, Google (`/auths/apple`, `/auths/google/native`)
- 번들 ID: `com.artinfokorea.holy365` · Apple 팀 `D7RV3R6ALY` · EAS 프로젝트 `@ddoniel/holy365`

## 개발

```bash
npm install
EXPO_PUBLIC_API_URL=http://localhost:4000 npx expo run:ios   # 로컬 서버로 시뮬레이터 실행
npx tsc --noEmit && npx expo lint
```

## 배포 (TestFlight)

```bash
npx eas-cli build -p ios --profile production --auto-submit
```

Copyright © artinfo. All rights reserved.
