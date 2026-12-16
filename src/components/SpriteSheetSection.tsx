import React, { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, SkipForward } from 'lucide-react';
import {
  ANIMATION_POSES,
  AnimationPose,
  CHARACTER_SPECS,
  CharacterId,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import {
  buildCombinedSpriteSvg,
  downloadSpriteStripAsPng,
} from '../utils/exportAssets';
import { playSoftTap } from '../utils/soundFx';

interface SpriteSheetSectionProps {
  soundEnabled: boolean;
}

export const SpriteSheetSection: React.FC<SpriteSheetSectionProps> = ({ soundEnabled }) => {
  const [characterId, setCharacterId] = useState<CharacterId>('santa');
  const [pose, setPose] = useState<AnimationPose>('wave');
  const [fps, setFps] = useState<4 | 8 | 12>(8);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [showCellGuides, setShowCellGuides] = useState(true);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.round(1000 / fps);
    const id = window.setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % 4);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, fps]);

  const activeChar = CHARACTER_SPECS.find((c) => c.id === characterId) || CHARACTER_SPECS[0];

  const handlePoseChange = (nextPose: AnimationPose) => {
    setPose(nextPose);
    setCurrentFrame(0);
    const preset = ANIMATION_POSES.find((p) => p.id === nextPose);
    if (preset) {
      setFps(preset.fpsDefault);
    }
    playSoftTap(soundEnabled);
  };

  const getStripSvgElements = (): SVGSVGElement[] => {
    if (!stripRef.current) return [];
    return Array.from(stripRef.current.querySelectorAll('svg'));
  };

  const handleDownloadSpriteSvg = () => {
    const svgs = getStripSvgElements();
    if (svgs.length === 0) return;
    playSoftTap(soundEnabled);

    const combinedSvg = buildCombinedSpriteSvg(svgs, 240, 280);
    const blob = new Blob([combinedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${characterId}_${pose}_spritesheet_4x.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSpritePng = () => {
    const svgs = getStripSvgElements();
    if (svgs.length === 0) return;
    playSoftTap(soundEnabled);
    downloadSpriteStripAsPng(svgs, `${characterId}_${pose}_spritesheet_4x.png`, 240, 280);
  };

  return (
    <section id="sprites" aria-labelledby="sprites-heading" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2 id="sprites-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E]">
            Унифицированные Sprite Sheets (8 состояний)
          </h2>
          <p className="text-[14px] text-[#6E4B32] mt-0.5">
            Все 8 анимаций (Idle, Walk, Run, Wave, Jump, Dance, Celebrate, Sleep) с равными ячейками 240×280 и экспортом PNG/SVG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleDownloadSpriteSvg}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-[#3A261E] bg-[#FFFDF8] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Спрайт SVG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSpritePng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-semibold text-[#FAF8F4] bg-[#3A261E] rounded-lg hover:bg-[#52372C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Спрайт PNG (альфа)</span>
          </button>
        </div>
      </div>

      <div className="bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] p-4 sm:p-5 space-y-5">
        <div className="flex flex-col gap-3 pb-4 border-b border-[#E6D8C3]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg"
              role="group"
              aria-label="Выбор персонажа"
            >
              {CHARACTER_SPECS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCharacterId(c.id);
                    playSoftTap(soundEnabled);
                  }}
                  className={`px-3 py-1.5 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    characterId === c.id
                      ? 'bg-[#FFFDF8] text-[#3A261E]'
                      : 'text-[#6E4B32] hover:text-[#3A261E]'
                  }`}
                >
                  {c.shortName}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCellGuides((v) => !v)}
                aria-pressed={showCellGuides}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showCellGuides
                    ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                    : 'bg-[#FFFDF8] text-[#6E4B32] border-[#E6D8C3]'
                }`}
              >
                Сетка ячеек
              </button>

              <div
                className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg"
                role="group"
                aria-label="Частота кадров"
              >
                {([4, 8, 12] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setFps(rate)}
                    className={`px-2.5 py-1 text-[12px] font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      fps === rate
                        ? 'bg-[#FFFDF8] text-[#3A261E]'
                        : 'text-[#6E4B32] hover:text-[#3A261E]'
                    }`}
                  >
                    {rate} FPS
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Состояние анимации"
          >
            {ANIMATION_POSES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePoseChange(p.id)}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  pose === p.id
                    ? 'bg-[#A82A2A] text-[#FAF8F4] border-[#A82A2A]'
                    : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3] hover:text-[#3A261E]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 bg-[#FBF6EC] border border-[#E6D8C3] rounded-[12px] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[12px] text-[#6E4B32]">
              <span className="font-semibold text-[#3A261E]">{activeChar.name}</span>
              <span className="font-mono tabular-nums">
                Кадр {currentFrame + 1}/4 · {fps} FPS
              </span>
            </div>

            <div className="my-4 flex items-center justify-center min-h-[210px] alpha-checkerboard rounded-[10px] border border-[#E6D8C3]">
              <StorybookCharacterSprite
                id={characterId}
                pose={pose}
                frame={currentFrame}
                height={186}
                strokeWidth={3}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying((v) => !v);
                  playSoftTap(soundEnabled);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#FFFDF8] text-[#3A261E] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Пауза</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Воспроизвести</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrame((prev) => (prev + 1) % 4);
                  playSoftTap(soundEnabled);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#FFFDF8] text-[#3A261E] border border-[#E6D8C3] rounded-lg hover:border-[#3A261E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                <span>След. кадр</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[12px] text-[#6E4B32] mb-2">
              <span>Лист спрайтов: 4 унифицированные ячейки (прозрачный альфа-канал)</span>
              <span className="font-mono tabular-nums">960 × 280 px</span>
            </div>

            <div
              ref={stripRef}
              className="grid grid-cols-2 sm:grid-cols-4 gap-0 alpha-checkerboard rounded-[12px] border border-[#E6D8C3] overflow-hidden flex-1 items-center"
            >
              {[0, 1, 2, 3].map((idx) => {
                const isActive = currentFrame === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentFrame(idx);
                      playSoftTap(soundEnabled);
                    }}
                    className={`relative flex items-center justify-center py-6 px-2 transition-colors cursor-pointer ${
                      showCellGuides ? 'border-r last:border-r-0 border-[#E6D8C3]/90' : ''
                    } ${isActive && showCellGuides ? 'bg-[#F3E3C3]/45' : 'hover:bg-[#FFFDF8]/40'}`}
                    aria-label={`Выбрать кадр ${idx + 1}`}
                  >
                    <StorybookCharacterSprite
                      id={characterId}
                      pose={pose}
                      frame={idx}
                      height={165}
                      strokeWidth={3}
                    />
                    {showCellGuides && (
                      <span
                        className={`absolute bottom-2 right-2 font-mono text-[11px] px-1.5 py-0.5 rounded tabular-nums ${
                          isActive
                            ? 'bg-[#3A261E] text-[#FAF8F4]'
                            : 'bg-[#FFFDF8]/85 text-[#6E4B32]'
                        }`}
                      >
                        F{idx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
