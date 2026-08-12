import Constants from 'expo-constants';
import { useRouter } from 'expo-router';

import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';
import { profileWebviewHref, type ProfileWebviewSlug } from './webview-pages';

/**
 * 내 정보 탭 콘텐츠 — 계정 / 앱 정보 / 지원 3개 섹션.
 *
 * 스크롤 컨테이너와 좌우 여백·섹션 간 여백(12)은 공통 셸 `TabScreen` 이 갖고 있으므로
 * 여기서는 섹션만 순서대로 나열한다.
 *
 * 웹 문서로 처리하는 항목(프로필 관리·포트폴리오·약관·정책·피드백)은 `/profile/<슬러그>` 웹뷰로 push 한다.
 * 알림 관리·앱 캐시 데이터는 네이티브 구현이 필요하므로 레이아웃만 잡아둔 상태다.
 */

/** app.config.ts 의 `version` (예: 8.2026.001) */
const APP_VERSION = Constants.expoConfig?.version ?? '-';

export function ProfileSettingsScreen() {
  const router = useRouter();
  const openWeb = (slug: ProfileWebviewSlug) => () => router.push(profileWebviewHref(slug));

  return (
    <>
      <SettingsSection title="계정">
        <SettingsRow label="프로필 관리" onPress={openWeb('mypage')} />
        <SettingsRow label="포트폴리오" onPress={openWeb('portfolio')} />
      </SettingsSection>

      <SettingsSection title="앱 정보">
        {/* TODO: 알림 설정 화면 (권한 상태 + 카테고리별 토글) */}
        <SettingsRow label="알림 관리" showChevron />
        <SettingsRow label="앱 버전" value={APP_VERSION} />
        {/* TODO: 캐시 용량 계산 후 value 로 표시, 탭하면 삭제 확인 */}
        <SettingsRow label="앱 캐시 데이터" showChevron />
      </SettingsSection>

      <SettingsSection title="지원">
        <SettingsRow label="서비스 이용 약관" onPress={openWeb('terms')} />
        <SettingsRow label="개인정보 처리방침" onPress={openWeb('privacy')} />
        <SettingsRow label="피드백 보내기" onPress={openWeb('support')} />
      </SettingsSection>
    </>
  );
}
