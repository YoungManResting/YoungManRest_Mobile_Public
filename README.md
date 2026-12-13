# 쉬었음닷컴 · 모바일

Expo와 React Native로 만든 스터디 앱입니다. 홈과 스터디는 웹뷰로 연결하고, 할 일은 네이티브 화면에서 관리합니다.

## 개발 환경

```sh
npm ci
cp .env.example .env.development
npm run typecheck
```

기기에서 접근할 수 있는 로컬 웹과 API 주소를 입력하세요. 네이티브 빌드 전 iOS와 Android의 AdMob 앱 ID를 설정해야 합니다. 개발용 광고에는 [Google 테스트 앱 ID](https://developers.google.com/admob/android/quick-start)를 사용하세요. EAS를 사용할 때는 본인의 프로젝트 ID와 해당 빌드 환경 변수를 설정하세요.

`npm run ios` 또는 `npm run android`로 개발 빌드를 실행합니다. `EXPO_PUBLIC_` 변수는 앱에 포함되므로 인증 정보를 넣지 마세요.
