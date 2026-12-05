import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'search'
  | 'all'
  | 'home'
  | 'building'
  | 'profile'
  | 'projects'
  | 'approve'
  | 'heart'
  | 'heart-filled';

export function AppIcon({
  name,
  color,
  size = 20,
}: {
  name: IconName;
  color: string;
  size?: number;
}) {
  const common = { stroke: color, strokeWidth: 1.8, fill: 'none' as const };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {name === 'search' && (
        <>
          <Circle cx="10.5" cy="10.5" r="6.5" {...common} />
          <Path d="M15.5 15.5 21 21" {...common} strokeLinecap="round" />
        </>
      )}
      {name === 'all' && (
        <Path
          d="m14 5 2-2 5 5-2 2-1.5-1.5-3 3-2-2 3-3L14 5ZM12.5 9.5 4 18v2h2l8.5-8.5"
          {...common}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === 'home' && (
        <Path
          d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"
          {...common}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === 'building' && (
        <Path
          d="M4 20h16M6 20V5h9v15M15 10h3v10M9 8h3M9 11h3M9 14h3M9 17h3"
          {...common}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === 'profile' && (
        <>
          <Circle cx="12" cy="8" r="3.5" {...common} />
          <Path
            d="M5 20c0-4 3-6 7-6s7 2 7 6"
            {...common}
            strokeLinecap="round"
          />
        </>
      )}
      {name === 'projects' && (
        <>
          <Rect x="4" y="6" width="16" height="14" rx="2" {...common} />
          <Path d="M8 6V4h8v2M4 11h16" {...common} strokeLinecap="round" />
        </>
      )}
      {name === 'approve' && (
        <>
          <Circle cx="12" cy="12" r="8" {...common} />
          <Path
            d="m8 12 2.5 2.5L16 9"
            {...common}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {(name === 'heart' || name === 'heart-filled') && (
        <Path
          d="M12 20s-8-4.9-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.1-8 10-8 10Z"
          {...common}
          fill={name === 'heart-filled' ? color : 'none'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}
