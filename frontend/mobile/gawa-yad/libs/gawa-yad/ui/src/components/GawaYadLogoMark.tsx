import Svg, { Circle, Polygon } from 'react-native-svg';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export function GawaYadLogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Circle cx="256" cy="256" r="236" fill={FLAT_TOKENS.colors.surface} />
      <Circle
        cx="256"
        cy="256"
        r="232"
        fill="none"
        stroke={FLAT_TOKENS.colors.gold}
        strokeWidth="14"
      />
      <Circle
        cx="256"
        cy="256"
        r="220"
        fill="none"
        stroke={FLAT_TOKENS.colors.navy}
        strokeWidth="10"
      />
      <Polygon
        points="256,122 392,258 392,312 256,176 120,312 120,258"
        fill={FLAT_TOKENS.colors.navy}
      />
      <Polygon
        points="256,214 392,350 392,372 360,372 256,268 152,372 120,372 120,350"
        fill={FLAT_TOKENS.colors.gold}
      />
    </Svg>
  );
}
