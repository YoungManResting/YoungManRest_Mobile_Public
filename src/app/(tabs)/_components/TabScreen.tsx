import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, View, type ViewStyle } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { useAppColors } from '@/theme';

import { TabHeader } from './TabHeader';

/**
 * 탭 메인 화면 공통 셸.
 *
 * 구성: 헤더 → 메인 영역(네이티브 광고 → 화면 콘텐츠)
 *
 * 광고는 메인 영역의 첫 요소이며 콘텐츠와 함께 스크롤된다. 헤더 아래 고정 배너처럼 남지 않게
 * 스크롤 컨테이너를 이 셸이 소유하고 광고를 그 안에 넣는다.
 *
 * 스크롤을 네이티브 리스트가 소유하는 화면(할 일 — SwiftUI List / Compose LazyColumn)은
 * `scrollable={false}` 로 두고, 그 경우에만 광고가 리스트 위 고정 슬롯에 남는다.
 *
 * 광고를 `_layout.tsx` 가 아니라 이 셸에 두는 이유
 * - `NativeTabs` 는 네이티브 탭 컨트롤러가 화면을 호스팅하므로 레이아웃에서 화면 내부에
 *   공통 UI 를 끼워 넣을 수 없다.
 * - 레이아웃은 한 번만 렌더되므로 광고 인스턴스가 5개 탭에 공유되어 탭별 노출 집계가 깨진다.
 * - 이 셸은 화면마다 마운트되므로 탭별로 독립된 광고 슬롯을 갖고, 포커스된 탭에서만 요청한다.
 */

/** TabHeader 의 좌우 여백과 같은 값 — 광고·콘텐츠가 헤더 타이틀과 같은 선에 정렬된다 */
const CONTENT_INSET = 20;

export type TabScreenProps = {
  /** 헤더에 표시할 탭 타이틀 */
  title: string;
  /** 헤더 우측 액션 */
  headerRight?: ReactNode;
  /**
   * 메인 영역 스크롤을 이 셸이 담당할지 여부 (기본 true).
   * 콘텐츠가 자체 스크롤 뷰를 갖는 화면은 false 로 두어 중첩 스크롤을 피한다.
   */
  scrollable?: boolean;
  /** `scrollable` 일 때 기본 contentContainerStyle 에 덧씌운다 */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** 광고를 콘텐츠 안에 직접 배치하는 화면은 공통 광고 슬롯을 숨긴다. */
  showAd?: boolean;
  /** 광고 아래에 놓이는 화면 본문 */
  children?: ReactNode;
};

export function TabScreen({
  title,
  headerRight,
  scrollable = true,
  contentContainerStyle,
  showAd = true,
  children,
}: TabScreenProps) {
  const colors = useAppColors();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <TabHeader title={title} right={headerRight} />

      {scrollable ? (
        <View style={styles.main}>
          <ScrollView
            contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
            contentInsetAdjustmentBehavior="automatic">
            {/* 메인 영역의 첫 요소 — 로드된 광고가 없으면 렌더링되지 않는다 */}
            {showAd ? <NativeAdCard /> : null}
            {children}
          </ScrollView>
        </View>
      ) : (
        <>
          {showAd ? <NativeAdCard style={styles.fixedAd} /> : null}
          <View style={styles.main}>{children}</View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  main: {
    flex: 1,
  },
  scrollContent: {
    // 광고 카드와 콘텐츠 블록 사이 기본 리듬
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: CONTENT_INSET,
  },
  fixedAd: {
    marginHorizontal: CONTENT_INSET,
  },
});
