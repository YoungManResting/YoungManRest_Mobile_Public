import { StyleSheet, View } from 'react-native';

/**
 * 목록 행 우측의 이동 표시(>) — SwiftUI `NavigationLink` 의 disclosure indicator 대체.
 *
 * 아이콘 라이브러리(@expo/vector-icons 등)를 쓰지 않고 정사각형 View 의 인접한 두 변만
 * 남긴 뒤 45도 회전시켜 그린다. 폰트/에셋 의존이 없어 어떤 플랫폼에서도 동일하게 렌더된다.
 */

export type ChevronProps = {
  color: string;
  /** 꺾쇠의 한 변 길이 (기본 7 — 본문 17pt 기준 iOS 지시자와 비슷한 크기) */
  size?: number;
  /** 선 두께 */
  thickness?: number;
};

export function Chevron({ color, size = 7, thickness = 1.8 }: ChevronProps) {
  return (
    <View
      // 회전 후 대각선 폭만큼만 자리를 차지하도록 감싼다
      style={[styles.box, { height: size * Math.SQRT2, width: size }]}>
      <View
        style={{
          borderColor: color,
          borderRightWidth: thickness,
          borderTopWidth: thickness,
          height: size,
          transform: [{ rotate: '45deg' }],
          width: size,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
