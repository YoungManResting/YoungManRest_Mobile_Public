import { memo } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  type NativeAd,
} from 'react-native-google-mobile-ads';

import { useNativeAd } from '@/ads/use-native-ad';
import { useNativeAdColors, type NativeAdColors } from '@/theme';

/**
 * Google AdMob 네이티브 광고 공통 컴포넌트.
 *
 * 레이아웃
 * - 세로폭 90 고정 (좌측 텍스트 + 우측 이미지 썸네일의 가로형 컴팩트 카드)
 * - 이미지 크리에이티브만 들어오는 것을 전제로 하며, 미디어 영역은 고정 크기·직각이다.
 * - CTA 는 썸네일 우측 하단 오버레이("더보기")로 배치한다.
 *
 * 배경색 규칙 (src/theme 의 `nativeAdColors`)
 * - 다크 모드  : 흰색 (#FFFFFF)
 * - 라이트 모드: 애플 시스템 기본 회색 (systemGray6, #F2F2F7)
 *
 * 정책상 필수 요소
 * - "AD" 배지 (광고임을 명확히 표기) — 카드 좌측 상단 오버레이. AdChoices 와 같은 높이에 둔다.
 * - 아이콘 / 헤드라인 / CTA 를 `NativeAsset` 으로 등록해 클릭이 정상 집계되도록 함
 * - 미디어는 `NativeMediaView` 로만 렌더링
 * - AdChoices 는 SDK 가 카드 우측 상단(= 썸네일 우측 상단)에 직접 그린다
 *
 * 표시할 광고가 없으면(로드 전·실패) 아무것도 렌더링하지 않는다.
 */

/** 카드 세로폭 고정값. 리스트에서 자리를 예약할 때도 이 값을 쓴다. */
export const NATIVE_AD_CARD_HEIGHT = 90;

const CARD_PADDING = 8;
/** 미디어 썸네일 크기 (세로는 카드 높이 - 상하 패딩) */
const MEDIA_HEIGHT = NATIVE_AD_CARD_HEIGHT - CARD_PADDING * 2;
const MEDIA_WIDTH = 128;
const ICON_SIZE = 16;
/** 광고 표기 배지 문구 (AdMob 정책: 광고임을 명확히 표기) */
const AD_BADGE_LABEL = 'AD';
/** CTA 표기 문구 — 실제 광고의 CTA 문구 대신 통일된 카피를 쓴다 */
const CALL_TO_ACTION_LABEL = '더보기';
/**
 * "광고" 배지와 "더보기" 칩이 공유하는 반투명 검정 배경.
 * 배지는 밝은 카드 면 위에, 칩은 이미지 위에 올라가므로 흰 글자 가독성을 위해 0.55 를 쓴다.
 * (0.4 는 흰 배경 위에서 대비가 3:1 미만으로 떨어진다)
 */
const CHIP_BACKGROUND_COLOR = 'rgba(0, 0, 0, 0.55)';
const CHIP_TEXT_COLOR = '#FFFFFF';

export type NativeAdCardProps = {
  /** 기본값: 플랫폼별 네이티브 광고 단위 ID (개발 빌드는 TestIds.NATIVE) */
  unitId?: string;
  /** 카드 외곽 스타일 (margin, borderRadius 등). 높이는 고정이므로 덮어쓰지 않는다. */
  style?: StyleProp<ViewStyle>;
};

export const NativeAdCard = memo(function NativeAdCard({ style, unitId }: NativeAdCardProps) {
  const colors = useNativeAdColors();
  const { nativeAd, renderKey } = useNativeAd({ unitId });

  if (!nativeAd) return null;

  return (
    <NativeAdView
      key={renderKey}
      nativeAd={nativeAd}
      style={[styles.card, { backgroundColor: colors.surface }, style, styles.fixedHeight]}>
      <NativeAdCardContent colors={colors} nativeAd={nativeAd} />
    </NativeAdView>
  );
});

function NativeAdCardContent({ colors, nativeAd }: { colors: NativeAdColors; nativeAd: NativeAd }) {
  const headline = nativeAd.headline.trim();
  const advertiser = nativeAd.advertiser?.trim() ?? '';
  const callToAction = nativeAd.callToAction.trim();
  const iconUrl = nativeAd.icon?.url;
  // 이미지 전용 요청이지만, 미디어가 없는 크리에이티브도 있어 존재 여부는 확인한다.
  const hasMedia = (nativeAd.mediaContent?.aspectRatio ?? 0) > 0;

  return (
    <>
      {/*
        "AD" 배지는 SDK 가 그리는 AdChoices 아이콘(카드 우측 상단, 상단 경계에 붙어 렌더링)과
        같은 높이 대역에 놓기 위해 카드 좌측 상단에 오버레이로 띄운다.
        (텍스트 흐름에 두면 세로 중앙 정렬된 텍스트 컬럼을 따라 카드 중앙쯤으로 내려간다)
        광고 클릭 영역을 가로막지 않도록 터치 이벤트는 통과시킨다.
      */}
      <View pointerEvents="none" style={styles.badgeOverlay}>
        <Text maxFontSizeMultiplier={1.1} style={styles.badge}>
          {AD_BADGE_LABEL}
        </Text>
      </View>

      <View style={styles.textColumn}>
        {iconUrl || advertiser ? (
          <View style={styles.badgeRow}>
            {iconUrl ? (
              <NativeAsset assetType={NativeAssetType.ICON}>
                <Image
                  accessibilityIgnoresInvertColors
                  source={{ uri: iconUrl }}
                  style={[styles.icon, { backgroundColor: colors.media }]}
                />
              </NativeAsset>
            ) : null}
            {advertiser ? (
              <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                <Text
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={1}
                  style={[styles.advertiser, { color: colors.textMuted }]}>
                  {advertiser}
                </Text>
              </NativeAsset>
            ) : null}
          </View>
        ) : null}

        {headline ? (
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text
              lineBreakStrategyIOS="hangul-word"
              maxFontSizeMultiplier={1.1}
              numberOfLines={2}
              style={[styles.headline, { color: colors.text }]}>
              {headline}
            </Text>
          </NativeAsset>
        ) : null}

        {/* 미디어가 없으면 오버레이를 올릴 곳이 없으므로 텍스트 링크로 대체한다 */}
        {callToAction && !hasMedia ? (
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.callToActionLink, { color: colors.ctaBackground }]}>
              {CALL_TO_ACTION_LABEL}
            </Text>
          </NativeAsset>
        ) : null}
      </View>

      {hasMedia ? (
        <View style={[styles.mediaFrame, { backgroundColor: colors.media }]}>
          <NativeMediaView resizeMode="cover" style={styles.media} />
          {callToAction ? (
            <View pointerEvents="box-none" style={styles.mediaFooterOverlay}>
              <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.callToActionChip}>
                  {CALL_TO_ACTION_LABEL}
                </Text>
              </NativeAsset>
            </View>
          ) : null}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 10,
    overflow: 'hidden',
    padding: CARD_PADDING,
  },
  /** 외부 style 로도 덮이지 않도록 마지막에 합성한다 */
  fixedHeight: {
    height: NATIVE_AD_CARD_HEIGHT,
  },
  mediaFrame: {
    // 라운딩 없음 (직각). AdChoices 아이콘은 SDK 가 이 영역 우측 상단에 겹쳐 그린다.
    height: MEDIA_HEIGHT,
    overflow: 'hidden',
    width: MEDIA_WIDTH,
  },
  media: {
    height: '100%',
    width: '100%',
  },
  textColumn: {
    flex: 1,
    gap: 2,
    justifyContent: 'center',
    minWidth: 0,
    // 시스템 글자 크기를 키운 경우에도 90 을 넘지 않도록 (텍스트는 maxFontSizeMultiplier 로 제한)
    overflow: 'hidden',
  },
  badgeOverlay: {
    // AdChoices(우측 상단)와 같은 높이에 오도록 카드 상단 경계에 붙인다.
    // 좌측은 라운드 코너(14)를 피해 패딩만큼 들여쓴다.
    left: CARD_PADDING,
    position: 'absolute',
    top: 0,
    zIndex: 1,
  },
  badgeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  badge: {
    backgroundColor: CHIP_BACKGROUND_COLOR,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    color: CHIP_TEXT_COLOR,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
    overflow: 'hidden',
    paddingHorizontal: 4,
  },
  icon: {
    borderRadius: 3,
    height: ICON_SIZE,
    width: ICON_SIZE,
  },
  advertiser: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
  headline: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  callToActionLink: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  /** 썸네일 우측 하단 오버레이 (AdChoices 는 우측 상단이라 겹치지 않는다) */
  mediaFooterOverlay: {
    alignItems: 'flex-end',
    bottom: 4,
    position: 'absolute',
    right: 4,
  },
  callToActionChip: {
    backgroundColor: CHIP_BACKGROUND_COLOR,
    borderRadius: 10,
    color: CHIP_TEXT_COLOR,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
