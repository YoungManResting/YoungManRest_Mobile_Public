import { Stack } from 'expo-router';

/**
 * 탭 위로 push 되는 하위 화면들의 스택.
 * 라우팅 골격만 잡아둔 상태이며, 각 섹션 폴더에 파일을 추가하면
 * `/<섹션>/<파일명>` 경로로 자동 등록된다.
 *
 * 주의: 섹션 폴더에 `index.tsx` 를 두면 `(tabs)/<섹션>.tsx` 와 경로가 충돌한다.
 */
export default function StacksLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackButtonDisplayMode: 'minimal',
      }}
    />
  );
}
