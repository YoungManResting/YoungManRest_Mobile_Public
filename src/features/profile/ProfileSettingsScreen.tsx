import Constants from 'expo-constants';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

/**
 * 내 정보 탭 콘텐츠 — 계정 / 앱 정보 / 지원 3개 섹션.
 *
 * 각 행의 동작(프로필 관리 화면 이동, 알림 설정, 약관 웹뷰, 캐시 삭제 등)은 백엔드 및
 * 상세 화면 구현 이후에 `onPress` 로 연결한다. 지금은 이동이 예정된 행에만 chevron 을
 * 표시해 최종 레이아웃을 그대로 유지한다.
 */

/** app.config.ts 의 `version` (예: 8.2026.001) */
const APP_VERSION = Constants.expoConfig?.version ?? '-';

export function ProfileSettingsScreen() {
  return (
    <SafeAreaView edges={{ bottom: true }} insetType="all" style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}>
        <SettingsSection title="계정">
          {/* TODO: (stacks)/profile/manage 로 이동 */}
          <SettingsRow label="프로필 관리" showChevron />
        </SettingsSection>

        <SettingsSection title="앱 정보">
          {/* TODO: 알림 설정 화면 (권한 상태 + 카테고리별 토글) */}
          <SettingsRow label="알림 관리" showChevron />
          <SettingsRow label="앱 버전" value={APP_VERSION} />
          {/* TODO: 캐시 용량 계산 후 value 로 표시, 탭하면 삭제 확인 */}
          <SettingsRow label="앱 캐시 데이터" showChevron />
        </SettingsSection>

        <SettingsSection title="지원">
          {/* TODO: expo-web-browser 로 약관/정책 문서 열기 */}
          <SettingsRow label="서비스 이용 약관" showChevron />
          <SettingsRow label="개인정보 처리방침" showChevron />
          {/* TODO: 피드백 작성 화면 또는 메일 링크 */}
          <SettingsRow label="피드백 보내기" showChevron />
        </SettingsSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: 24,
    // TabHeader / 광고 카드의 좌우 여백(20)과 정렬을 맞춘다
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
