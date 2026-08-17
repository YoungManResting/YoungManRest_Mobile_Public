import Constants from 'expo-constants';
import { Paths } from 'expo-file-system';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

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
 * 알림 관리는 네이티브 화면(`/profile/notification`)으로 push 한다. 앱 캐시는 앱의 cache 디렉터리를
 * 기준으로 표시·삭제한다.
 */

/** app.config.ts 의 `version` (예: 8.2026.001) */
const APP_VERSION = Constants.expoConfig?.version ?? '-';

function formatCacheSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProfileSettingsScreen() {
  const router = useRouter();
  const [cacheSize, setCacheSize] = useState<number | null>(null);
  const openWeb = (slug: ProfileWebviewSlug) => () => router.push(profileWebviewHref(slug));

  const refreshCacheSize = useCallback(() => {
    // `size`는 네이티브 파일 시스템이 계산한 cache 디렉터리 전체 용량이다.
    setCacheSize(Paths.cache.size ?? 0);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshCacheSize();
    }, [refreshCacheSize]),
  );

  const clearCache = useCallback(() => {
    Alert.alert('앱 캐시 데이터를 삭제하시겠습니까?', '임시로 저장된 파일이 삭제됩니다.', [
      { style: 'cancel', text: '취소' },
      {
        style: 'destructive',
        text: '삭제',
        onPress: () => {
          try {
            // cache 루트 자체는 유지하고, 내부 항목만 삭제한다.
            Paths.cache.list().forEach((item) => item.delete());
            setCacheSize(0);
          } catch {
            Alert.alert('캐시 삭제 실패', '캐시 데이터를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.');
            refreshCacheSize();
          }
        },
      },
    ]);
  }, [refreshCacheSize]);

  return (
    <>
      <SettingsSection title="계정">
        <SettingsRow label="프로필 관리" onPress={openWeb('mypage')} />
        <SettingsRow label="포트폴리오" onPress={openWeb('portfolio')} />
      </SettingsSection>

      <SettingsSection title="앱 정보">
        <SettingsRow label="알림 관리" onPress={() => router.push('/profile/notification')} />
        <SettingsRow label="앱 버전" value={APP_VERSION} />
        <SettingsRow
          label="앱 캐시 데이터"
          value={cacheSize === null ? '계산 중…' : formatCacheSize(cacheSize)}
          onPress={clearCache}
        />
      </SettingsSection>

      <SettingsSection title="지원">
        <SettingsRow label="서비스 이용 약관" onPress={openWeb('terms')} />
        <SettingsRow label="개인정보 처리방침" onPress={openWeb('privacy')} />
        <SettingsRow label="피드백 보내기" onPress={openWeb('support')} />
      </SettingsSection>
    </>
  );
}
