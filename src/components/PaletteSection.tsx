import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  CHARACTER_SPECS,
  PALETTE_SWATCHES,
  PaletteSwatch,
  getContrastRatio,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import { playSoftTap } from '../utils/soundFx';

interface PaletteSectionProps {
  selectedSwatchId: string | null;
  onSelectSwatch: (id: string | null) => void;
  soundEnabled: boolean;
}

export const PaletteSection: React.FC<PaletteSectionProps> = ({
  selectedSwatchId,
  onSelectSwatch,
  soundEnabled,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyFormat, setCopyFormat] = useState<'hex' | 'css' | 'rgb'>('hex');

  const activeSwatch: PaletteSwatch =
    PALETTE_SWATCHES.find((s) => s.id === selectedSwatchId) || PALETTE_SWATCHES[1];

  const handleCopy = (swatch: PaletteSwatch, e: React.MouseEvent) => {
    e.stopPropagation();
    const value =
      copyFormat === 'hex'
        ? swatch.hex
        : copyFormat === 'css'
        ? `var(${swatch.cssVar})`
        : `rgb(${swatch.rgb})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    playSoftTap(soundEnabled);
    setCopiedKey(swatch.id);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === swatch.id ? null : prev));
    }, 1500);
  };

  const downloadTokens = (format: 'css' | 'json') => {
    playSoftTap(soundEnabled);
    let content = '';
    let mime = 'text/plain;charset=utf-8';
    let filename = '';

    if (format === 'css') {
      const vars = PALETTE_SWATCHES.map((s) => `  ${s.cssVar}: ${s.hex}; /* ${s.name} — ${s.role} */`).join('\n');
      content = `:root {\n  --color-paper: #FBF6EC;\n  --color-card: #FFFDF8;\n  --color-border: #E6D8C3;\n  --color-ink-muted: #6E4B32;\n${vars}\n}\n`;
      mime = 'text/css;charset=utf-8';
      filename = 'christmas-magic-palette.css';
    } else {
      const jsonObj = {
        project: 'Christmas Magic Desktop',
        style: '2D Storybook · Windows Overlay',
        palette: PALETTE_SWATCHES.map((s) => ({
          name: s.name,
          hex: s.hex,
          rgb: s.rgb,
          cssVar: s.cssVar,
          role: s.role,
        })),
      };
      content = JSON.stringify(jsonObj, null, 2);
      mime = 'application/json;charset=utf-8';
      filename = 'christmas-magic-palette.json';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const contrastOnPaper = getContrastRatio(activeSwatch.hex, '#FBF6EC');
  const contrastOnInk = getContrastRatio(activeSwatch.hex, '#3A261E');

  return (
    <section id="palette" aria-labelledby="palette-heading" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2 id="palette-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E]">
            Цветовая палитра проекта
          </h2>
          <p className="text-[14px] text-[#6E4B32] mt-0.5">
            Нажмите на цвет, чтобы увидеть его применение на персонажах или скопировать код.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg"
            role="group"
            aria-label="Формат копирования цвета"
          >
            {(['hex', 'css', 'rgb'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  setCopyFormat(fmt);
                  playSoftTap(soundEnabled);
                }}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  copyFormat === fmt
                    ? 'bg-[#FFFDF8] text-[#3A261E] shadow-xs'
                    : 'text-[#6E4B32] hover:text-[#3A261E]'
                }`}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => downloadTokens('css')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#3A261E] bg-[#FFFDF8] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CSS</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTokens('json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#3A261E] bg-[#FFFDF8] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Exact 4-column swatch grid from Stitch Color_Palette___Style_Guide.html */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {PALETTE_SWATCHES.map((swatch) => {
          const isSelected = selectedSwatchId === swatch.id;
          const isCopied = copiedKey === swatch.id;

          return (
            <div
              key={swatch.id}
              onClick={() => {
                playSoftTap(soundEnabled);
                onSelectSwatch(isSelected ? null : swatch.id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSwatch(isSelected ? null : swatch.id);
                }
              }}
              aria-pressed={isSelected}
              className={`group text-left bg-[#FFFDF8] rounded-[12px] overflow-hidden transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A82A2A] ${
                isSelected
                  ? 'border-[1.5px] border-[#3A261E] -translate-y-0.5'
                  : 'border-[1.5px] border-[#E6D8C3] hover:border-[#6E4B32]'
              }`}
            >
              <div
                className="h-[58px] border-b-[1.5px] border-[#E6D8C3] relative flex items-end justify-end p-2"
                style={{ backgroundColor: swatch.hex }}
              >
                <button
                  type="button"
                  onClick={(e) => handleCopy(swatch, e)}
                  aria-label={`Скопировать ${swatch.name}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-medium bg-[#FFFDF8]/92 text-[#3A261E] border border-[#E6D8C3] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-[#5D823A]" aria-hidden="true" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>

              <div className="px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[#3A261E] truncate">
                    {swatch.name}
                  </span>
                  {isSelected && (
                    <span className="text-[11px] font-semibold text-[#A82A2A] whitespace-nowrap shrink-0">
                      Выбран
                    </span>
                  )}
                </div>
                <div className="font-mono text-[12px] text-[#6E4B32] my-0.5 tabular-nums">
                  {swatch.hex}
                </div>
                <div className="text-[11px] text-[#6E4B32] leading-snug">{swatch.role}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Swatch Application & Contrast Inspector */}
      <div className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <div
              className="w-12 h-12 rounded-[10px] border-[1.5px] border-[#3A261E] shrink-0"
              style={{ backgroundColor: activeSwatch.hex }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#6E4B32]">
                <span className="font-semibold text-[#A82A2A]">Инспектор цвета</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeSwatch.cssVar}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">rgb({activeSwatch.rgb})</span>
              </div>
              <h3 className="text-[17px] font-semibold text-[#3A261E] mt-0.5">
                {activeSwatch.name} — {activeSwatch.role}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[12px] text-[#6E4B32] tabular-nums">
                <span>
                  Контраст к фону бумаги (#FBF6EC):{' '}
                  <strong className="text-[#3A261E]">{contrastOnPaper.toFixed(2)}:1</strong>
                </span>
                <span>
                  Контраст к контуру (#3A261E):{' '}
                  <strong className="text-[#3A261E]">{contrastOnInk.toFixed(2)}:1</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="text-[12px] font-semibold text-[#6E4B32] whitespace-nowrap">
              Роль в персонажах:
            </div>
            <div className="flex items-center gap-3">
              {CHARACTER_SPECS.map((char) => {
                const usesColor = activeSwatch.usedIn.includes(char.id);
                return (
                  <div
                    key={char.id}
                    className={`flex flex-col items-center gap-1 p-2 rounded-[10px] border transition-opacity ${
                      usesColor
                        ? 'bg-[#FBF6EC] border-[#E6D8C3] opacity-100'
                        : 'bg-[#FBF6EC]/40 border-transparent opacity-35'
                    }`}
                    title={`${char.name}: ${usesColor ? 'использует цвет' : 'не использует'}`}
                  >
                    <StorybookCharacterSprite
                      id={char.id}
                      height={54}
                      strokeWidth={3.2}
                      showGrain={false}
                      highlightColor={selectedSwatchId ? activeSwatch.hex : null}
                    />
                    <span className="text-[11px] font-semibold text-[#3A261E] whitespace-nowrap">
                      {char.shortName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
