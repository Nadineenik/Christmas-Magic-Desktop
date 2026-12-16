import React from 'react';
import { AnimationPose, CharacterId, ExpressionId } from '../data/styleGuideData';

export interface CharacterSpriteProps {
  id: CharacterId;
  pose?: AnimationPose;
  expression?: ExpressionId;
  frame?: number;
  height?: number;
  strokeWidth?: number;
  silhouetteOnly?: boolean;
  showGrain?: boolean;
  highlightColor?: string | null;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

const INK = '#3A261E';
const CRIMSON = '#A82A2A';
const CREAM = '#F3E3C3';
const SNOW = '#FAF8F4';
const PINE = '#5D823A';
const AMBER = '#B67845';
const GOLD = '#F5B841';
const BLUSH = '#E87138';

function getFrameTransforms(pose: AnimationPose, frame: number) {
  const f = ((frame % 4) + 4) % 4;

  switch (pose) {
    case 'idle': {
      const breathY = [0, -2, -3, -1][f];
      const tilt = [0, 0.8, 0, -0.8][f];
      const armAngle = [0, 3, 5, 2][f];
      return {
        bodyY: breathY,
        bodyTilt: tilt,
        leftArm: armAngle,
        rightArm: -armAngle,
        leftLeg: 0,
        rightLeg: 0,
        autoBlink: f === 2,
        scaleY: 1,
        sleeping: false,
      };
    }
    case 'walk': {
      const stride = [12, 0, -12, 0][f];
      const bodyY = [0, -5, 0, -5][f];
      const tilt = [-2.5, 0, 2.5, 0][f];
      return {
        bodyY,
        bodyTilt: tilt,
        leftArm: -stride * 1.4,
        rightArm: stride * 1.4,
        leftLeg: stride,
        rightLeg: -stride,
        autoBlink: false,
        scaleY: 1,
        sleeping: false,
      };
    }
    case 'run': {
      const stride = [20, 4, -20, -4][f];
      const bodyY = [-2, -11, -2, -11][f];
      const tilt = [5, 7, 5, 7][f];
      return {
        bodyY,
        bodyTilt: tilt,
        leftArm: -stride * 1.6,
        rightArm: stride * 1.6,
        leftLeg: stride * 1.25,
        rightLeg: -stride * 1.25,
        autoBlink: false,
        scaleY: 1,
        sleeping: false,
      };
    }
    case 'wave': {
      const breathY = [0, -3, -4, -2][f];
      const rightArm = [-14, -42, -24, -44][f];
      const leftArm = [4, 8, 5, 8][f];
      const tilt = [-1.5, 2, 1, -1][f];
      return {
        bodyY: breathY,
        bodyTilt: tilt,
        leftArm,
        rightArm,
        leftLeg: 0,
        rightLeg: 0,
        autoBlink: false,
        scaleY: 1,
        sleeping: false,
      };
    }
    case 'jump': {
      const bodyY = [4, -18, -24, 2][f];
      const scaleY = [0.94, 1.03, 1.04, 0.95][f];
      return {
        bodyY,
        bodyTilt: [0, -3, 2, 0][f],
        leftArm: [-8, 34, 42, -6][f],
        rightArm: [8, -34, -42, 6][f],
        leftLeg: [0, -8, -10, 0][f],
        rightLeg: [0, 8, 10, 0][f],
        autoBlink: false,
        scaleY,
        sleeping: false,
      };
    }
    case 'dance': {
      const tilt = [-6, 0, 6, 0][f];
      const bodyY = [0, -6, 0, -6][f];
      return {
        bodyY,
        bodyTilt: tilt,
        leftArm: [-28, 12, 26, -10][f],
        rightArm: [-10, -28, 12, -26][f],
        leftLeg: [-8, 0, 8, 0][f],
        rightLeg: [8, 0, -8, 0][f],
        autoBlink: false,
        scaleY: [0.98, 1.01, 0.98, 1.01][f],
        sleeping: false,
      };
    }
    case 'celebrate': {
      const bounce = [0, -14, -18, -5][f];
      const armUp = [-14, -46, -54, -24][f];
      const tilt = [0, -3.5, 3.5, 0][f];
      return {
        bodyY: bounce,
        bodyTilt: tilt,
        leftArm: -armUp,
        rightArm: armUp,
        leftLeg: f === 1 || f === 2 ? -6 : 0,
        rightLeg: f === 1 || f === 2 ? 6 : 0,
        autoBlink: false,
        scaleY: 1,
        sleeping: false,
      };
    }
    case 'sleep': {
      const breathY = [14, 16, 17, 15][f];
      return {
        bodyY: breathY,
        bodyTilt: [-2, -1, -2, -3][f],
        leftArm: 14,
        rightArm: -14,
        leftLeg: 0,
        rightLeg: 0,
        autoBlink: true,
        scaleY: 0.94,
        sleeping: true,
      };
    }
  }
}

function StorybookEye({
  cx,
  cy,
  r = 5.5,
  expression,
  autoBlink,
  sw,
}: {
  cx: number;
  cy: number;
  r?: number;
  expression: ExpressionId;
  autoBlink: boolean;
  sw: number;
}) {
  if (expression === 'sleepy') {
    return (
      <path
        d={`M ${cx - r} ${cy + 1} Q ${cx} ${cy + r * 0.85} ${cx + r} ${cy + 1}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.95}
        strokeLinecap="round"
      />
    );
  }
  if (expression === 'blink' || autoBlink) {
    return (
      <path
        d={`M ${cx - r} ${cy} Q ${cx} ${cy - r * 0.65} ${cx + r} ${cy}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.95}
        strokeLinecap="round"
      />
    );
  }
  if (expression === 'happy') {
    return (
      <path
        d={`M ${cx - r} ${cy + 1.5} Q ${cx} ${cy - r * 1.1} ${cx + r} ${cy + 1.5}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.95}
        strokeLinecap="round"
      />
    );
  }

  const eyeR = expression === 'surprised' ? r * 1.25 : r;
  return (
    <g>
      <circle cx={cx} cy={cy} r={eyeR} fill={INK} />
      <circle cx={cx - eyeR * 0.28} cy={cy - eyeR * 0.32} r={eyeR * 0.42} fill={SNOW} />
      <circle cx={cx + eyeR * 0.3} cy={cy + eyeR * 0.28} r={eyeR * 0.16} fill={SNOW} opacity={0.85} />
    </g>
  );
}

function MouthShape({
  cx,
  cy,
  expression,
  sw,
}: {
  cx: number;
  cy: number;
  expression: ExpressionId;
  sw: number;
}) {
  if (expression === 'surprised') {
    return <ellipse cx={cx} cy={cy + 1} rx={4.5} ry={5.5} fill={CRIMSON} stroke={INK} strokeWidth={sw * 0.7} />;
  }
  if (expression === 'happy') {
    return (
      <path
        d={`M ${cx - 10} ${cy - 1} Q ${cx} ${cy + 10} ${cx + 10} ${cy - 1} Z`}
        fill={CRIMSON}
        stroke={INK}
        strokeWidth={sw * 0.75}
      />
    );
  }
  if (expression === 'sleepy') {
    return (
      <path
        d={`M ${cx - 5} ${cy + 1} Q ${cx} ${cy + 4} ${cx + 5} ${cy + 1}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.8}
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d={`M ${cx - 9} ${cy - 1} Q ${cx} ${cy + 7} ${cx + 9} ${cy - 1}`}
      fill="none"
      stroke={INK}
      strokeWidth={sw * 0.85}
      strokeLinecap="round"
    />
  );
}

export const StorybookCharacterSprite: React.FC<CharacterSpriteProps> = ({
  id,
  pose = 'idle',
  expression = 'smile',
  frame = 0,
  height = 240,
  strokeWidth = 3,
  silhouetteOnly = false,
  showGrain = true,
  highlightColor = null,
  className = '',
  svgRef,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const t = getFrameTransforms(pose, frame);
  const resolvedExpression: ExpressionId =
    pose === 'sleep' ? 'sleepy' : pose === 'celebrate' ? 'happy' : expression;

  const viewBox = '0 0 240 280';
  const sw = strokeWidth;

  const paint = (hex: string) => (silhouetteOnly ? INK : hex);
  const opacityFor = (hex: string) => {
    if (silhouetteOnly || !highlightColor) return 1;
    return highlightColor.toLowerCase() === hex.toLowerCase() ? 1 : 0.28;
  };

  const glowActive =
    !silhouetteOnly && (pose === 'celebrate' || pose === 'wave' || pose === 'dance');

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      height={height}
      width={(height * 240) / 280}
      className={`select-none overflow-visible ${className}`}
      role="img"
      aria-label={`Персонаж ${id}`}
    >
      <defs>
        {showGrain && !silhouetteOnly && (
          <filter id={`grain-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" result="noise" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.065 0"
              in="noise"
              result="softNoise"
            />
            <feComposite in="softNoise" in2="SourceGraphic" operator="atop" result="textured" />
            <feBlend in="SourceGraphic" in2="textured" mode="multiply" />
          </filter>
        )}
      </defs>

      <g
        filter={showGrain && !silhouetteOnly ? `url(#grain-${uid})` : undefined}
        transform={`translate(0, ${t.bodyY}) rotate(${t.bodyTilt}, 120, 220) scale(1, ${t.scaleY})`}
      >
        {id === 'santa' && (
          <g stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
            {/* Gift sack behind Santa */}
            <g transform={`rotate(${t.bodyTilt * -0.5}, 72, 182)`} opacity={opacityFor(AMBER)}>
              <path
                d="M 42 152 C 26 164, 24 206, 46 218 C 66 228, 92 216, 88 186 C 84 162, 68 148, 56 144 Z"
                fill={paint(AMBER)}
              />
              <path
                d="M 48 144 C 42 134, 54 128, 60 136 C 64 128, 74 134, 66 144 Z"
                fill={paint(AMBER)}
              />
              {!silhouetteOnly && (
                <path
                  d="M 48 145 Q 57 150 66 145"
                  fill="none"
                  stroke={CRIMSON}
                  strokeWidth={sw * 1.15}
                />
              )}
            </g>

            {/* Boots */}
            <g transform={`translate(0, ${t.leftLeg * 0.4})`}>
              <path d="M 88 232 L 88 252 C 88 260, 72 262, 72 252 C 72 246, 78 242, 82 232 Z" fill={paint(INK)} />
            </g>
            <g transform={`translate(0, ${t.rightLeg * 0.4})`}>
              <path d="M 142 232 L 142 252 C 142 262, 162 260, 160 250 C 158 244, 152 240, 148 232 Z" fill={paint(INK)} />
            </g>

            {/* Left Arm */}
            <g transform={`rotate(${t.leftArm}, 80, 152)`}>
              <path
                d="M 78 148 C 58 156, 52 178, 60 190 C 66 196, 76 190, 82 174 Z"
                fill={paint(CRIMSON)}
                opacity={opacityFor(CRIMSON)}
              />
              <circle cx={62} cy={188} r={9} fill={paint(CREAM)} opacity={opacityFor(CREAM)} />
            </g>

            {/* Coat body */}
            <path
              d="M 76 132 C 62 158, 62 214, 76 232 C 98 240, 144 240, 164 232 C 176 212, 174 158, 160 132 Z"
              fill={paint(CRIMSON)}
              opacity={opacityFor(CRIMSON)}
            />

            {/* Fur hem */}
            <path
              d="M 72 224 C 98 234, 142 234, 166 224 C 170 232, 168 242, 160 242 C 138 246, 100 246, 78 242 C 70 240, 68 232, 72 224 Z"
              fill={paint(CREAM)}
              opacity={opacityFor(CREAM)}
            />

            {/* Belt + Gold Buckle */}
            <path
              d="M 68 186 Q 120 196 170 186 L 171 198 Q 120 208 67 198 Z"
              fill={paint(INK)}
              opacity={opacityFor(INK)}
            />
            <rect
              x={108}
              y={184}
              width={24}
              height={20}
              rx={5}
              fill={paint(GOLD)}
              opacity={opacityFor(GOLD)}
            />
            {!silhouetteOnly && <rect x={115} y={190} width={10} height={8} rx={2} fill={INK} />}

            {/* Right Arm */}
            <g transform={`rotate(${t.rightArm}, 158, 150)`}>
              <path
                d="M 156 146 C 178 152, 188 174, 178 188 C 170 194, 160 186, 154 170 Z"
                fill={paint(CRIMSON)}
                opacity={opacityFor(CRIMSON)}
              />
              <circle cx={177} cy={186} r={9.5} fill={paint(CREAM)} opacity={opacityFor(CREAM)} />
            </g>

            {/* Head */}
            <circle cx={120} cy={104} r={34} fill={paint(CREAM)} opacity={opacityFor(CREAM)} />

            {!silhouetteOnly && (
              <g stroke="none" opacity={opacityFor(BLUSH)}>
                <ellipse cx={100} cy={110} rx={7} ry={4.5} fill={BLUSH} opacity={0.55} />
                <ellipse cx={140} cy={110} rx={7} ry={4.5} fill={BLUSH} opacity={0.55} />
              </g>
            )}

            {!silhouetteOnly && (
              <g stroke="none">
                <StorybookEye
                  cx={107}
                  cy={98}
                  r={5}
                  expression={resolvedExpression}
                  autoBlink={t.autoBlink}
                  sw={sw}
                />
                <StorybookEye
                  cx={133}
                  cy={98}
                  r={5}
                  expression={resolvedExpression}
                  autoBlink={t.autoBlink}
                  sw={sw}
                />
              </g>
            )}

            {/* Beard */}
            <path
              d="M 86 108 C 78 134, 88 164, 110 172 C 118 175, 126 175, 134 171 C 154 162, 162 134, 154 108 C 144 118, 132 118, 120 116 C 108 118, 96 118, 86 108 Z"
              fill={paint(SNOW)}
              opacity={opacityFor(SNOW)}
            />
            {!silhouetteOnly && resolvedExpression === 'surprised' && (
              <ellipse cx={120} cy={127} rx={5} ry={6} fill={CRIMSON} stroke={INK} strokeWidth={sw * 0.7} />
            )}

            {/* Mustache + Nose */}
            <path
              d="M 120 112 C 110 108, 96 112, 94 121 C 94 127, 108 126, 120 120 C 132 126, 146 127, 146 121 C 144 112, 130 108, 120 112 Z"
              fill={paint(SNOW)}
              opacity={opacityFor(SNOW)}
            />
            <circle cx={120} cy={109} r={6.5} fill={paint(BLUSH)} opacity={opacityFor(BLUSH)} />

            {/* Santa Hat */}
            <path
              d="M 84 82 C 92 42, 136 30, 166 56 C 178 66, 182 82, 174 92 C 166 88, 158 76, 146 74 Z"
              fill={paint(CRIMSON)}
              opacity={opacityFor(CRIMSON)}
            />
            <path
              d="M 80 84 C 102 74, 138 74, 158 84 C 162 92, 156 98, 148 96 C 128 92, 110 92, 90 96 C 80 98, 76 90, 80 84 Z"
              fill={paint(CREAM)}
              opacity={opacityFor(CREAM)}
            />
            <circle cx={176} cy={90} r={10} fill={paint(SNOW)} opacity={opacityFor(SNOW)} />
          </g>
        )}

        {id === 'snowman' && (
          <g stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
            <g transform={`rotate(${t.leftArm}, 78, 148)`}>
              <path d="M 80 150 L 42 134 M 54 139 L 46 125 M 58 141 L 52 152" fill="none" strokeWidth={sw * 1.15} />
            </g>
            <g transform={`rotate(${t.rightArm}, 162, 148)`}>
              <path d="M 160 150 L 198 130 M 184 137 L 192 122 M 182 138 L 192 148" fill="none" strokeWidth={sw * 1.15} />
            </g>

            <ellipse cx={120} cy={214} rx={52} ry={42} fill={paint(SNOW)} opacity={opacityFor(SNOW)} />
            {!silhouetteOnly && (
              <path
                d="M 74 222 C 86 248, 154 248, 166 222"
                fill="none"
                stroke={CREAM}
                strokeWidth={sw * 1.8}
                opacity={opacityFor(CREAM)}
              />
            )}

            <ellipse cx={120} cy={156} rx={40} ry={34} fill={paint(SNOW)} opacity={opacityFor(SNOW)} />
            {!silhouetteOnly && (
              <g stroke="none">
                <circle cx={120} cy={148} r={4.5} fill={INK} />
                <circle cx={120} cy={166} r={4.5} fill={INK} />
                <circle cx={120} cy={204} r={4.5} fill={INK} />
              </g>
            )}

            <path
              d="M 88 122 C 106 132, 134 132, 152 122 C 156 130, 152 138, 144 138 C 128 142, 112 142, 96 138 C 88 138, 84 130, 88 122 Z"
              fill={paint(PINE)}
              opacity={opacityFor(PINE)}
            />
            <path
              d="M 134 132 L 154 166 C 156 172, 146 178, 138 174 L 122 138 Z"
              fill={paint(PINE)}
              opacity={opacityFor(PINE)}
            />
            {!silhouetteOnly && (
              <g stroke="none">
                <rect x={103} y={127} width={8} height={12} rx={2} fill={CRIMSON} opacity={opacityFor(CRIMSON)} />
                <rect x={127} y={127} width={8} height={12} rx={2} fill={CRIMSON} opacity={opacityFor(CRIMSON)} />
                <path d="M 130 148 L 144 146 L 148 155 L 134 157 Z" fill={CRIMSON} opacity={opacityFor(CRIMSON)} />
              </g>
            )}

            <circle cx={120} cy={96} r={32} fill={paint(SNOW)} opacity={opacityFor(SNOW)} />

            {!silhouetteOnly && (
              <g>
                <ellipse cx={98} cy={104} rx={6.5} ry={4} fill={BLUSH} stroke="none" opacity={0.48 * opacityFor(BLUSH)} />
                <ellipse cx={142} cy={104} rx={6.5} ry={4} fill={BLUSH} stroke="none" opacity={0.48 * opacityFor(BLUSH)} />
                <StorybookEye cx={107} cy={90} r={5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                <StorybookEye cx={133} cy={90} r={5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                <MouthShape cx={120} cy={113} expression={resolvedExpression} sw={sw} />
              </g>
            )}

            <path
              d="M 118 96 C 118 92, 144 98, 146 102 C 146 106, 120 107, 118 103 Z"
              fill={paint(BLUSH)}
              opacity={opacityFor(BLUSH)}
            />

            <path
              d="M 94 70 L 100 38 C 112 34, 128 34, 140 38 L 146 70 Z"
              fill={paint(INK)}
              opacity={opacityFor(INK)}
            />
            <path
              d="M 96 62 Q 120 67 144 62 L 145 70 Q 120 75 95 70 Z"
              fill={paint(CRIMSON)}
              opacity={opacityFor(CRIMSON)}
            />
            <ellipse cx={120} cy={71} rx={38} ry={7.5} fill={paint(INK)} opacity={opacityFor(INK)} />
          </g>
        )}

        {id === 'tree' && (
          <g stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 106 218 L 102 250 C 112 254, 128 254, 138 250 L 134 218 Z"
              fill={paint(AMBER)}
              opacity={opacityFor(AMBER)}
            />

            <path
              d="M 120 128 C 86 154, 52 192, 46 214 C 72 228, 168 228, 194 214 C 188 192, 154 154, 120 128 Z"
              fill={paint(PINE)}
              opacity={opacityFor(PINE)}
            />
            <path
              d="M 120 88 C 92 114, 66 146, 60 166 C 84 178, 156 178, 180 166 C 174 146, 148 114, 120 88 Z"
              fill={paint(PINE)}
              opacity={opacityFor(PINE)}
            />
            <path
              d="M 120 56 C 98 78, 80 104, 76 122 C 96 132, 144 132, 164 122 C 160 104, 142 78, 120 56 Z"
              fill={paint(PINE)}
              opacity={opacityFor(PINE)}
            />

            {!silhouetteOnly && (
              <g fill="none" stroke={GOLD} strokeWidth={sw * 0.9} opacity={opacityFor(GOLD)}>
                <path d="M 86 116 Q 120 132 154 116" />
                <path d="M 70 158 Q 120 180 170 158" />
                <path d="M 56 204 Q 120 226 184 204" />
              </g>
            )}

            {!silhouetteOnly && (
              <g>
                {glowActive && (
                  <g stroke="none" opacity={frame % 2 === 0 ? 0.55 : 0.85}>
                    <circle cx={96} cy={142} r={14} fill={GOLD} />
                    <circle cx={146} cy={150} r={14} fill={GOLD} />
                    <circle cx={78} cy={196} r={15} fill={GOLD} />
                    <circle cx={120} cy={42} r={24} fill={GOLD} opacity={0.35} />
                  </g>
                )}
                <circle cx={96} cy={142} r={7.5} fill={CRIMSON} opacity={opacityFor(CRIMSON)} />
                <circle cx={146} cy={150} r={7.5} fill={GOLD} opacity={opacityFor(GOLD)} />
                <circle cx={78} cy={196} r={8.5} fill={GOLD} opacity={opacityFor(GOLD)} />
                <circle cx={162} cy={194} r={8.5} fill={CRIMSON} opacity={opacityFor(CRIMSON)} />
                <circle cx={120} cy={196} r={7.5} fill={SNOW} opacity={opacityFor(SNOW)} />
                <g stroke="none">
                  <StorybookEye cx={108} cy={104} r={4.5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                  <StorybookEye cx={132} cy={104} r={4.5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                </g>
                <MouthShape cx={120} cy={115} expression={resolvedExpression} sw={sw} />
              </g>
            )}

            <g transform={`rotate(${t.bodyTilt * 1.5}, 120, 44)`}>
              <path
                d="M 120 22 L 126 35 L 140 37 L 129 47 L 132 61 L 120 54 L 108 61 L 111 47 L 100 37 L 114 35 Z"
                fill={paint(GOLD)}
                opacity={opacityFor(GOLD)}
              />
            </g>
          </g>
        )}

        {id === 'reindeer' && (
          <g stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 98 68 C 86 48, 78 32, 82 22 M 88 46 L 72 40 M 84 36 L 94 26"
              fill="none"
              strokeWidth={sw * 1.25}
            />
            <path
              d="M 142 68 C 154 48, 162 32, 158 22 M 152 46 L 168 40 M 156 36 L 146 26"
              fill="none"
              strokeWidth={sw * 1.25}
            />

            <path
              d="M 88 78 C 66 72, 60 88, 76 96 C 82 98, 88 92, 92 86 Z"
              fill={paint(AMBER)}
              opacity={opacityFor(AMBER)}
            />
            <path
              d="M 152 78 C 174 72, 180 88, 164 96 C 158 98, 152 92, 148 86 Z"
              fill={paint(AMBER)}
              opacity={opacityFor(AMBER)}
            />

            <g transform={`translate(${t.leftLeg * 0.4}, 0)`}>
              <path d="M 92 204 L 88 248 C 88 254, 102 254, 104 248 L 106 204 Z" fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
              <path d="M 88 242 L 104 242 L 104 252 C 98 255, 92 255, 88 252 Z" fill={paint(INK)} />
            </g>
            <g transform={`translate(${t.rightLeg * 0.4}, 0)`}>
              <path d="M 134 204 L 136 248 C 136 254, 152 254, 152 248 L 148 204 Z" fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
              <path d="M 136 242 L 152 242 L 152 252 C 146 255, 140 255, 136 252 Z" fill={paint(INK)} />
            </g>

            <ellipse cx={120} cy={176} rx={44} ry={42} fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
            <ellipse cx={120} cy={180} rx={26} ry={28} fill={paint(CREAM)} opacity={opacityFor(CREAM)} />

            <g transform={`rotate(${t.leftArm}, 86, 156)`}>
              <path d="M 86 154 C 66 164, 62 182, 72 188 C 80 192, 88 180, 92 168 Z" fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
            </g>
            <g transform={`rotate(${t.rightArm}, 154, 156)`}>
              <path d="M 154 154 C 174 164, 178 182, 168 188 C 160 192, 152 180, 148 168 Z" fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
            </g>

            <path
              d="M 88 134 Q 120 148 152 134 L 154 146 Q 120 160 86 146 Z"
              fill={paint(CRIMSON)}
              opacity={opacityFor(CRIMSON)}
            />
            <circle cx={120} cy={156} r={10} fill={paint(GOLD)} opacity={opacityFor(GOLD)} />
            {!silhouetteOnly && <circle cx={120} cy={158} r={2.2} fill={INK} stroke="none" />}

            <circle cx={120} cy={100} r={35} fill={paint(AMBER)} opacity={opacityFor(AMBER)} />
            <ellipse cx={120} cy={116} rx={22} ry={15} fill={paint(CREAM)} opacity={opacityFor(CREAM)} />

            {!silhouetteOnly && (
              <g>
                <ellipse cx={96} cy={106} rx={6} ry={4} fill={BLUSH} stroke="none" opacity={0.55 * opacityFor(BLUSH)} />
                <ellipse cx={144} cy={106} rx={6} ry={4} fill={BLUSH} stroke="none" opacity={0.55 * opacityFor(BLUSH)} />
                <StorybookEye cx={105} cy={92} r={5.5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                <StorybookEye cx={135} cy={92} r={5.5} expression={resolvedExpression} autoBlink={t.autoBlink} sw={sw} />
                <MouthShape cx={120} cy={121} expression={resolvedExpression} sw={sw} />
              </g>
            )}

            <circle cx={120} cy={110} r={7.5} fill={paint(CRIMSON)} opacity={opacityFor(CRIMSON)} />
            {!silhouetteOnly && <circle cx={117.5} cy={107.5} r={2.3} fill={SNOW} stroke="none" />}
          </g>
        )}

        {/* Sleep Zzz floating glyph */}
        {!silhouetteOnly && t.sleeping && (
          <g fill={INK} stroke="none" fontFamily="Fraunces, serif" fontWeight="700" fontSize="18">
            <text x="166" y={54 - (frame % 4) * 3} opacity="0.75">
              z
            </text>
            <text x="180" y={38 - (frame % 4) * 4} fontSize="22" opacity="0.55">
              Z
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
