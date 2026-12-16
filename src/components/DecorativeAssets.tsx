import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import { DECORATIVE_ASSETS, DecorativeId } from '../data/styleGuideData';
import { downloadSvgAsTransparentPng, downloadSvgElement } from '../utils/exportAssets';
import { playSoftTap } from '../utils/soundFx';

const INK = '#3A261E';
const CRIMSON = '#A82A2A';
const CREAM = '#F3E3C3';
const SNOW = '#FAF8F4';
const PINE = '#5D823A';
const AMBER = '#B67845';
const GOLD = '#F5B841';
const BLUSH = '#E87138';

export const DecorativeSprite: React.FC<{
  id: DecorativeId;
  size?: number;
  svgRef?: React.Ref<SVGSVGElement>;
}> = ({ id, size = 96, svgRef }) => {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className="select-none overflow-visible"
      role="img"
      aria-label={id}
    >
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {id === 'snowflake' && (
          <g>
            <g stroke={INK} strokeWidth={5.5}>
              <line x1={60} y1={16} x2={60} y2={104} />
              <line x1={22} y1={38} x2={98} y2={82} />
              <line x1={22} y1={82} x2={98} y2={38} />
            </g>
            <g stroke={SNOW} strokeWidth={3}>
              <line x1={60} y1={16} x2={60} y2={104} />
              <line x1={22} y1={38} x2={98} y2={82} />
              <line x1={22} y1={82} x2={98} y2={38} />
            </g>
            <circle cx={60} cy={60} r={10} fill={SNOW} />
            <circle cx={60} cy={16} r={5} fill={SNOW} />
            <circle cx={60} cy={104} r={5} fill={SNOW} />
            <circle cx={22} cy={38} r={5} fill={SNOW} />
            <circle cx={98} cy={82} r={5} fill={SNOW} />
            <circle cx={22} cy={82} r={5} fill={SNOW} />
            <circle cx={98} cy={38} r={5} fill={SNOW} />
          </g>
        )}

        {id === 'sparkles' && (
          <g>
            <path
              d="M 52 16 Q 54 44 82 46 Q 54 48 52 76 Q 50 48 22 46 Q 50 44 52 16 Z"
              fill={GOLD}
            />
            <path
              d="M 88 64 Q 89 78 102 79 Q 89 80 88 94 Q 87 80 74 79 Q 87 78 88 64 Z"
              fill={GOLD}
            />
            <circle cx={32} cy={86} r={6} fill={CREAM} />
            <circle cx={86} cy={28} r={4.5} fill={SNOW} />
          </g>
        )}

        {id === 'gift' && (
          <g>
            <rect x={24} y={46} width={72} height={54} rx={8} fill={CRIMSON} />
            <rect x={20} y={34} width={80} height={18} rx={6} fill={CRIMSON} />
            <rect x={53} y={34} width={14} height={66} fill={GOLD} />
            <rect x={24} y={64} width={72} height={12} fill={GOLD} />
            <path d="M 60 34 C 42 16, 28 24, 38 34 Z" fill={GOLD} />
            <path d="M 60 34 C 78 16, 92 24, 82 34 Z" fill={GOLD} />
            <circle cx={60} cy={34} r={6} fill={CREAM} />
          </g>
        )}

        {id === 'candycane' && (
          <g transform="rotate(-12, 60, 60)">
            <path
              d="M 42 46 C 42 20, 82 20, 82 46 L 82 98 C 82 106, 68 106, 68 98 L 68 46 C 68 34, 56 34, 56 46 C 56 54, 42 54, 42 46 Z"
              fill={SNOW}
            />
            <path d="M 68 58 L 82 52 L 82 64 L 68 70 Z" fill={CRIMSON} stroke="none" />
            <path d="M 68 78 L 82 72 L 82 84 L 68 90 Z" fill={CRIMSON} stroke="none" />
            <path d="M 52 24 L 64 34 L 56 40 L 44 30 Z" fill={CRIMSON} stroke="none" />
            <path
              d="M 42 46 C 42 20, 82 20, 82 46 L 82 98 C 82 106, 68 106, 68 98 L 68 46 C 68 34, 56 34, 56 46 C 56 54, 42 54, 42 46 Z"
              fill="none"
            />
          </g>
        )}

        {id === 'ornament' && (
          <g>
            <circle cx={60} cy={22} r={7} fill="none" stroke={GOLD} strokeWidth={3} />
            <rect x={51} y={27} width={18} height={11} rx={3} fill={GOLD} />
            <circle cx={60} cy={69} r={34} fill={CRIMSON} />
            <path d="M 30 62 Q 60 76 90 62" fill="none" stroke={GOLD} strokeWidth={4} />
            <path d="M 33 78 Q 60 90 87 78" fill="none" stroke={CREAM} strokeWidth={3} />
            <ellipse cx={46} cy={52} rx={6} ry={10} transform="rotate(-24, 46, 52)" fill={SNOW} stroke="none" opacity={0.65} />
          </g>
        )}

        {id === 'pinecone' && (
          <g>
            <path d="M 20 82 Q 54 64 98 34" fill="none" stroke={AMBER} strokeWidth={5} />
            <path d="M 34 74 C 24 54, 34 36, 48 44 C 46 60, 42 70, 34 74 Z" fill={PINE} />
            <path d="M 58 58 C 54 34, 70 22, 82 36 C 76 50, 68 56, 58 58 Z" fill={PINE} />
            <path d="M 64 62 C 84 62, 100 72, 92 86 C 78 86, 68 76, 64 62 Z" fill={PINE} />
            <ellipse cx={48} cy={78} rx={15} ry={19} transform="rotate(24, 48, 78)" fill={AMBER} />
            <path d="M 40 70 Q 48 76 56 72 M 38 80 Q 48 86 58 82" fill="none" stroke={INK} strokeWidth={2.5} />
            <circle cx={72} cy={52} r={5} fill={CRIMSON} />
            <circle cx={81} cy={56} r={4.5} fill={CRIMSON} />
          </g>
        )}

        {id === 'bell' && (
          <g>
            <path d="M 32 76 C 34 40, 46 28, 60 28 C 74 28, 86 40, 88 76 L 96 86 L 24 86 Z" fill={GOLD} />
            <circle cx={60} cy={92} r={9} fill={AMBER} />
            <path d="M 48 28 C 36 18, 46 12, 60 24 C 74 12, 84 18, 72 28 Z" fill={CRIMSON} />
            <ellipse cx={48} cy={52} rx={4} ry={12} transform="rotate(14, 48, 52)" fill={CREAM} stroke="none" opacity={0.75} />
          </g>
        )}

        {id === 'frostpuff' && (
          <g>
            <path
              d="M 28 74 C 16 74, 14 54, 28 50 C 30 34, 52 28, 64 40 C 76 34, 96 42, 94 58 C 104 64, 98 78, 84 78 L 34 78 C 30 78, 28 76, 28 74 Z"
              fill={SNOW}
            />
            <circle cx={96} cy={40} r={6} fill={SNOW} />
            <circle cx={24} cy={42} r={4} fill={CREAM} />
          </g>
        )}

        {id === 'gloworb' && (
          <g stroke="none">
            <circle cx={60} cy={60} r={38} fill={GOLD} opacity={0.22} />
            <circle cx={60} cy={60} r={24} fill={GOLD} opacity={0.48} />
            <circle cx={60} cy={60} r={13} fill={CREAM} stroke={INK} strokeWidth={2.5} />
            <circle cx={34} cy={34} r={5} fill={GOLD} />
            <circle cx={90} cy={84} r={4} fill={BLUSH} />
          </g>
        )}
      </g>
    </svg>
  );
};

interface DecorativeAssetsSectionProps {
  soundEnabled: boolean;
}

export const DecorativeAssetsSection: React.FC<DecorativeAssetsSectionProps> = ({
  soundEnabled,
}) => {
  const svgRefs = useRef<Record<string, SVGSVGElement | null>>({});

  return (
    <section id="decor" aria-labelledby="decor-heading" className="scroll-mt-24">
      <div className="mb-4">
        <h2 id="decor-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E]">
          Декоративные элементы и эффекты
        </h2>
        <p className="text-[14px] text-[#6E4B32] mt-0.5">
          Векторные ресурсы в единой storybook-стилистике: скачивайте в PNG с прозрачным фоном или в SVG.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DECORATIVE_ASSETS.map((item) => (
          <div
            key={item.id}
            className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] overflow-hidden flex flex-col justify-between"
          >
            <div className="p-4 flex items-center gap-4">
              <div className="w-24 h-24 rounded-[10px] alpha-checkerboard border border-[#E6D8C3] flex items-center justify-center shrink-0">
                <DecorativeSprite
                  id={item.id}
                  size={74}
                  svgRef={(el) => {
                    svgRefs.current[item.id] = el;
                  }}
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#3A261E]">{item.name}</h3>
                <p className="text-[12px] text-[#6E4B32] mt-1 leading-snug">{item.usage}</p>
                <div className="font-mono text-[11px] text-[#6E4B32] mt-1.5 tabular-nums">
                  Масштаб: {item.sizeHint}
                </div>
              </div>
            </div>

            <div className="px-4 py-2.5 bg-[#FBF6EC]/80 border-t border-[#E6D8C3] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const svg = svgRefs.current[item.id];
                  if (svg) {
                    playSoftTap(soundEnabled);
                    downloadSvgElement(svg, `decor_${item.id}.svg`);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold bg-[#FFFDF8] text-[#3A261E] border border-[#E6D8C3] rounded-md hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>SVG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const svg = svgRefs.current[item.id];
                  if (svg) {
                    playSoftTap(soundEnabled);
                    downloadSvgAsTransparentPng(svg, `decor_${item.id}_256.png`, 256, 256);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold bg-[#3A261E] text-[#FAF8F4] rounded-md hover:bg-[#52372C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>PNG (альфа)</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
