import React, { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  CHARACTER_SPECS,
  CharacterId,
  DRAWING_RULES,
  EXPRESSION_OPTIONS,
  ExpressionId,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import {
  downloadSvgAsTransparentPng,
  downloadSvgElement,
} from '../utils/exportAssets';
import { playSoftTap } from '../utils/soundFx';

interface ScaleAndRulesSectionProps {
  selectedSwatchHex: string | null;
  soundEnabled: boolean;
}

export const ScaleAndRulesSection: React.FC<ScaleAndRulesSectionProps> = ({
  selectedSwatchHex,
  soundEnabled,
}) => {
  const [resolutionPreset, setResolutionPreset] = useState<128 | 256 | 512>(256);
  const [silhouetteOnly, setSilhouetteOnly] = useState(false);
  const [showGrain, setShowGrain] = useState(true);
  const [alphaBackdrop, setAlphaBackdrop] = useState(false);
  const [scaleMultiplier, setScaleMultiplier] = useState(100);

  // Individual Character Variant & Expression Studio
  const [studioCharId, setStudioCharId] = useState<CharacterId>('santa');
  const [variantIndex, setVariantIndex] = useState(0);
  const [customExpression, setCustomExpression] = useState<ExpressionId | null>(null);

  const charExportRef = useRef<SVGSVGElement | null>(null);
  const sheetRefs = useRef<Record<string, SVGSVGElement | null>>({});

  const activeStudioChar =
    CHARACTER_SPECS.find((c) => c.id === studioCharId) || CHARACTER_SPECS[0];
  const activeVariant =
    activeStudioChar.variants[variantIndex] || activeStudioChar.variants[0];
  const resolvedExpression = customExpression ?? activeVariant.expression;

  const stageBasePx = resolutionPreset === 128 ? 116 : resolutionPreset === 256 ? 196 : 264;
  const strokeForSize = resolutionPreset === 128 ? 3.5 : resolutionPreset === 256 ? 3.0 : 2.7;

  const handleDownloadCharacterSheetPng = async () => {
    playSoftTap(soundEnabled);
    // Compose all 4 character SVGs into a single transparent PNG/SVG Character Sheet
    const entries = CHARACTER_SPECS.map((spec) => ({
      spec,
      svg: sheetRefs.current[spec.id],
    })).filter((e): e is { spec: (typeof CHARACTER_SPECS)[number]; svg: SVGSVGElement } => Boolean(e.svg));

    if (entries.length === 0) return;

    const cellW = 260;
    const sheetH = 340;
    const totalW = cellW * entries.length;
    const groups = entries
      .map(({ spec, svg }, idx) => {
        const scale = spec.scalePercent / 100;
        const charH = 280 * scale;
        const yOffset = 300 - charH;
        const xOffset = idx * cellW + (cellW - 240 * scale) / 2;
        return `<g transform="translate(${xOffset}, ${yOffset}) scale(${scale})">${svg.innerHTML}</g>`;
      })
      .join('\n');

    const sheetSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${sheetH}" viewBox="0 0 ${totalW} ${sheetH}">
${groups}
</svg>`;

    const svgBlob = new Blob([sheetSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = totalW * 2;
      canvas.height = sheetH * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const dlUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = dlUrl;
            a.download = 'christmas_magic_character_sheet.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(dlUrl);
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <section id="characters" aria-labelledby="rules-heading" className="scroll-mt-24 space-y-6">
      {/* Drawing & Animation Rules Grid */}
      <div>
        <h2 id="rules-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E] mb-3">
          Правила отрисовки и анимации
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DRAWING_RULES.map((group) => (
            <div
              key={group.id}
              className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] p-4 sm:p-5"
            >
              <h3 className="text-[16px] font-semibold text-[#A82A2A] mb-2.5">
                {group.title}
              </h3>
              <ul className="space-y-2 text-[14px] text-[#3A261E] list-disc pl-5">
                {group.items.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <strong className="font-bold">{item.lead}</strong> — {item.body}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Character Sheet & Scale Comparator */}
      <div className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] overflow-hidden">
        <div className="p-4 sm:p-5 border-b-[1.5px] border-[#E6D8C3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-[17px] font-semibold text-[#3A261E]">
              Общий Character Sheet · Масштаб и силуэт
            </h3>
            <p className="text-[13px] text-[#6E4B32] mt-0.5">
              Единая коллекция в одном стиле: проверьте читаемость на 128–512 px и скачайте общий лист.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg"
              role="group"
              aria-label="Эталонный размер персонажа"
            >
              {([128, 256, 512] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setResolutionPreset(size);
                    playSoftTap(soundEnabled);
                  }}
                  className={`px-2.5 py-1 text-[12px] font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    resolutionPreset === size
                      ? 'bg-[#FFFDF8] text-[#3A261E]'
                      : 'text-[#6E4B32] hover:text-[#3A261E]'
                  }`}
                >
                  {size} px
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSilhouetteOnly((v) => !v);
                playSoftTap(soundEnabled);
              }}
              aria-pressed={silhouetteOnly}
              className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                silhouetteOnly
                  ? 'bg-[#3A261E] text-[#FAF8F4] border-[#3A261E]'
                  : 'bg-[#FFFDF8] text-[#3A261E] border-[#E6D8C3] hover:border-[#3A261E]'
              }`}
            >
              Силуэт
            </button>

            <button
              type="button"
              onClick={() => {
                setShowGrain((v) => !v);
                playSoftTap(soundEnabled);
              }}
              aria-pressed={showGrain}
              className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showGrain
                  ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                  : 'bg-[#FFFDF8] text-[#6E4B32] border-[#E6D8C3] hover:border-[#3A261E]'
              }`}
            >
              Зернистость
            </button>

            <button
              type="button"
              onClick={() => {
                setAlphaBackdrop((v) => !v);
                playSoftTap(soundEnabled);
              }}
              aria-pressed={alphaBackdrop}
              className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                alphaBackdrop
                  ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                  : 'bg-[#FFFDF8] text-[#6E4B32] border-[#E6D8C3] hover:border-[#3A261E]'
              }`}
            >
              Альфа-фон
            </button>

            <button
              type="button"
              onClick={handleDownloadCharacterSheetPng}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#3A261E] text-[#FAF8F4] rounded-lg hover:bg-[#52372C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Character Sheet PNG</span>
            </button>
          </div>
        </div>

        <div
          className={`relative px-4 sm:px-8 pt-8 pb-6 transition-colors ${
            alphaBackdrop ? 'alpha-checkerboard' : 'bg-[#FBF6EC]/70'
          }`}
        >
          <div className="max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            {CHARACTER_SPECS.map((char) => {
              const effectiveRatio = (char.scalePercent / 100) * (scaleMultiplier / 100);
              const renderedHeight = Math.round(stageBasePx * effectiveRatio);
              const targetScreenPx = Math.round((char.targetHeightPx * scaleMultiplier) / 100);

              return (
                <div key={char.id} className="flex flex-col items-center">
                  <div className="w-full flex items-end justify-center min-h-[140px] sm:min-h-[240px] border-b border-dashed border-[#E6D8C3] pb-2">
                    <StorybookCharacterSprite
                      id={char.id}
                      height={renderedHeight}
                      strokeWidth={strokeForSize}
                      silhouetteOnly={silhouetteOnly}
                      showGrain={showGrain}
                      highlightColor={selectedSwatchHex}
                      pose="idle"
                      frame={0}
                      svgRef={(el) => {
                        sheetRefs.current[char.id] = el;
                      }}
                    />
                  </div>
                  <div className="mt-3 text-center">
                    <div className="text-[15px] font-bold text-[#3A261E]">{char.name}</div>
                    <div className="text-[12px] font-mono text-[#6E4B32] tabular-nums mt-0.5">
                      {char.scalePercent}% · ~{targetScreenPx} px
                    </div>
                    <p className="text-[12px] text-[#6E4B32] mt-1 leading-snug max-w-[200px]">
                      {char.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-[#FFFDF8] border-t-[1.5px] border-[#E6D8C3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <label htmlFor="master-scale-slider" className="text-[12px] font-semibold text-[#3A261E] whitespace-nowrap">
              Масштаб оверлея:
            </label>
            <input
              id="master-scale-slider"
              type="range"
              min={60}
              max={115}
              step={5}
              value={scaleMultiplier}
              onChange={(e) => setScaleMultiplier(Number(e.target.value))}
              className="w-full accent-[#A82A2A] cursor-pointer"
            />
            <span className="font-mono text-[12px] font-semibold text-[#3A261E] tabular-nums w-12 text-right">
              {scaleMultiplier}%
            </span>
          </div>

          <div className="text-[12px] text-[#6E4B32] font-mono tabular-nums">
            Толщина контура #3A261E: {strokeForSize.toFixed(1)} px при базе {resolutionPreset} px
          </div>
        </div>
      </div>

      {/* Individual Character Poses & Expressions Studio (Section 3 & 8.2, 8.3 of TЗ) */}
      <div className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E6D8C3]">
          <div>
            <h3 className="text-[17px] font-semibold text-[#3A261E]">
              Варианты поз и эмоции персонажей (Individual Assets &amp; Expressions)
            </h3>
            <p className="text-[13px] text-[#6E4B32] mt-0.5">
              Выберите героя, позу из ТЗ и эмоцию лица, чтобы скачать отдельный прозрачный PNG или SVG.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg self-start"
            role="group"
            aria-label="Выбор персонажа в студии"
          >
            {CHARACTER_SPECS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setStudioCharId(c.id);
                  setVariantIndex(0);
                  setCustomExpression(null);
                  playSoftTap(soundEnabled);
                }}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  studioCharId === c.id
                    ? 'bg-[#FFFDF8] text-[#3A261E]'
                    : 'text-[#6E4B32] hover:text-[#3A261E]'
                }`}
              >
                {c.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-stretch">
          <div className="lg:col-span-5 alpha-checkerboard border border-[#E6D8C3] rounded-[12px] p-5 flex flex-col items-center justify-between min-h-[280px]">
            <div className="w-full flex items-center justify-between text-[12px] text-[#6E4B32]">
              <span className="font-semibold text-[#3A261E]">{activeStudioChar.name}</span>
              <span>{activeVariant.label}</span>
            </div>

            <div className="my-3">
              <StorybookCharacterSprite
                id={studioCharId}
                pose={activeVariant.pose}
                expression={resolvedExpression}
                frame={1}
                height={200}
                strokeWidth={3}
                svgRef={charExportRef}
              />
            </div>

            <div className="w-full flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (charExportRef.current) {
                    playSoftTap(soundEnabled);
                    downloadSvgElement(
                      charExportRef.current,
                      `${studioCharId}_${activeVariant.pose}_${resolvedExpression}.svg`
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#FFFDF8] text-[#3A261E] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>SVG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (charExportRef.current) {
                    playSoftTap(soundEnabled);
                    downloadSvgAsTransparentPng(
                      charExportRef.current,
                      `${studioCharId}_${activeVariant.pose}_${resolvedExpression}_256.png`,
                      220,
                      256
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#FFFDF8] text-[#3A261E] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] cursor-pointer tabular-nums"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PNG 256 px</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (charExportRef.current) {
                    playSoftTap(soundEnabled);
                    downloadSvgAsTransparentPng(
                      charExportRef.current,
                      `${studioCharId}_${activeVariant.pose}_${resolvedExpression}_512.png`,
                      440,
                      512
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#3A261E] text-[#FAF8F4] rounded-lg hover:bg-[#52372C] cursor-pointer tabular-nums"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PNG 512 px</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold text-[#6E4B32] mb-2">
                Характер: {activeStudioChar.traits.join(' · ')}
              </div>
              <div className="text-[13px] font-bold text-[#3A261E] mb-2">
                Варианты позы по ТЗ:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeStudioChar.variants.map((variant, idx) => {
                  const active = idx === variantIndex;
                  return (
                    <button
                      key={variant.label}
                      type="button"
                      onClick={() => {
                        setVariantIndex(idx);
                        setCustomExpression(null);
                        playSoftTap(soundEnabled);
                      }}
                      className={`text-left px-3 py-2 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                          : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3] hover:text-[#3A261E]'
                      }`}
                    >
                      {idx + 1}. {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6D8C3]">
              <div className="text-[13px] font-bold text-[#3A261E] mb-2">
                Выражение лица (Expressions):
              </div>
              <div className="flex flex-wrap gap-2">
                {EXPRESSION_OPTIONS.map((exp) => {
                  const active = resolvedExpression === exp.id;
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => {
                        setCustomExpression(exp.id);
                        playSoftTap(soundEnabled);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#A82A2A] text-[#FAF8F4] border-[#A82A2A]'
                          : 'bg-[#FFFDF8] text-[#3A261E] border-[#E6D8C3] hover:border-[#3A261E]'
                      }`}
                    >
                      {exp.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exact Relative Proportions Reference Strip */}
      <div className="bg-[#F3E3C3] border-[1.5px] border-[#3A261E] rounded-[14px] px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="font-serif text-[15px] font-bold text-[#3A261E]">
          Относительный масштаб (высота на экране):
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] font-semibold text-[#3A261E] tabular-nums">
          {CHARACTER_SPECS.map((char) => (
            <span key={char.id}>
              {char.name} — {char.scalePercent}% (~{char.targetHeightPx} px)
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
