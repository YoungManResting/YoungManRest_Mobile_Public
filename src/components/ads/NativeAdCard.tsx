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
import { CARD_BORDER_RADIUS, useNativeAdColors, type NativeAdColors } from '@/theme';

/**
 * Google AdMob 네이티브 광고 공통 컴포넌트.
 *
 * 레이아웃
 * - 세로폭 90 고정 (좌측 텍스트 + 우측 이미지 썸네일의 가로형 컴팩트 카드)
 * - 미디어는 카드 내부 가용 영역 안에서 원본 종횡비를 유지하고, 잘림 없이 표시한다.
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
 * 표시할 광고가 없으면(로드 전·실패) 카드 내용만 비우고, 탭 레이아웃은 같은 높이를 유지한다.
 */

/** 카드 세로폭 고정값. 리스트에서 자리를 예약할 때도 이 값을 쓴다. */
export const NATIVE_AD_CARD_HEIGHT = 90;

const CARD_PADDING = 8;
const CARD_RIGHT_PADDING = 12;
const MEDIA_SCALE = 0.9;
/**
 * 100pt 카드에서 150×84pt 영역을 쓰는 iOS 레이아웃을 현재 90pt 카드의
 * 내부 가용 높이에 맞춘 뒤, 카드 경계와 여유를 두도록 90%로 축소한 미디어 최대 영역.
 */
const MEDIA_MAX_HEIGHT = (NATIVE_AD_CARD_HEIGHT - CARD_PADDING * 2) * MEDIA_SCALE;
const MEDIA_MAX_WIDTH = Math.round(150 * (MEDIA_MAX_HEIGHT / 84));
const ICON_SIZE = 15;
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

  return (
    <View style={[style, styles.slot, { backgroundColor: colors.surface }]}>
      {nativeAd ? (
        <NativeAdView
          key={renderKey}
          nativeAd={nativeAd}
          style={[styles.card, { backgroundColor: colors.surface }, styles.fixedHeight]}>
          <NativeAdCardContent colors={colors} nativeAd={nativeAd} />
        </NativeAdView>
      ) : null}
    </View>
  );
});

function NativeAdCardContent({ colors, nativeAd }: { colors: NativeAdColors; nativeAd: NativeAd }) {
  const headline = nativeAd.headline.trim();
  const advertiser = nativeAd.advertiser?.trim() ?? '';
  const callToAction = nativeAd.callToAction.trim();
  const iconUrl = nativeAd.icon?.url;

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

      <View style={styles.content}>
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
        </View>

        <View style={[styles.mediaFrame, { backgroundColor: colors.media }]}>
          <NativeMediaView collapsable={false} resizeMode="contain" style={styles.media} />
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
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  slot: {
    borderRadius: CARD_BORDER_RADIUS,
    height: NATIVE_AD_CARD_HEIGHT,
    overflow: 'hidden',
  },
  card: {
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
  },
  content: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    padding: CARD_PADDING,
    paddingRight: CARD_RIGHT_PADDING,
  },
  /** 외부 style 로도 덮이지 않도록 마지막에 합성한다 */
  fixedHeight: {
    height: NATIVE_AD_CARD_HEIGHT,
  },
  mediaFrame: {
    borderRadius: 2,
    height: MEDIA_MAX_HEIGHT,
    overflow: 'hidden',
    width: MEDIA_MAX_WIDTH,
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
    // 카드 좌측 상단에 여백 없이 붙이고, 카드의 overflow 로 외곽 곡률을 함께 따른다.
    left: 0,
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
    borderBottomRightRadius: 4,
    borderTopLeftRadius: CARD_BORDER_RADIUS,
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
