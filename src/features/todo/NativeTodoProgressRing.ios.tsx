import Svg, { Circle } from 'react-native-svg';

import { systemAccent } from '@/theme';

type NativeTodoProgressRingProps = {
  progress: number;
};

export function NativeTodoProgressRing({ progress }: NativeTodoProgressRingProps) {
  const value = Math.max(0, Math.min(1, progress));
  const radius = 11;
  const circumference = 2 * Math.PI * radius;

  return (
    <Svg
      accessibilityLabel={`할 일 ${Math.round(value * 100)}% 완료`}
      accessibilityRole="progressbar"
      height={28}
      role="img"
      viewBox="0 0 28 28"
      width={28}
    >
      <Circle
        cx={14}
        cy={14}
        fill="none"
        r={radius}
        stroke="#e5e5ea"
        strokeWidth={3}
      />
      <Circle
        cx={14}
        cy={14}
        fill="none"
        r={radius}
        rotation={-90}
        origin="14, 14"
        stroke={systemAccent}
        strokeDasharray={[circumference, circumference]}
        strokeDashoffset={circumference * (1 - value)}
        strokeLinecap="round"
        strokeWidth={3}
      />
    </Svg>
  );
}
