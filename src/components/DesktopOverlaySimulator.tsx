import React, { useEffect, useRef, useState } from 'react';
import { Eye, Gift, Snowflake, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  AnimationPose,
  CHARACTER_SPECS,
  CharacterId,
  SceneId,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import { DecorativeSprite } from './DecorativeAssets';
import { playSoftChime, playSoftTap } from '../utils/soundFx';

interface DesktopOverlaySimulatorProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeSceneTrigger: { sceneId: SceneId; nonce: number } | null;
}

interface CompanionState {
  id: CharacterId;
  active: boolean;
  xPercent: number;
  yPercent: number;
  pose: AnimationPose;
  speech: string | null;
}

const INITIAL_COMPANIONS: CompanionState[] = [
  { id: 'santa', active: true, xPercent: 18, yPercent: 60, pose: 'idle', speech: null },
  { id: 'snowman', active: true, xPercent: 42, yPercent: 64, pose: 'wave', speech: null },
  { id: 'tree', active: true, xPercent: 66, yPercent: 62, pose: 'idle', speech: null },
  { id: 'reindeer', active: true, xPercent: 85, yPercent: 67, pose: 'idle', speech: null },
];

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: ((i * 37) % 96) + 2,
  size: i % 4 === 0 ? 7 : i % 2 === 0 ? 5 : 3.5,
  duration: 7 + (i % 6) * 1.4,
  delay: -((i * 1.3) % 9),
  isGold: i % 7 === 0,
}));

const WALLPAPER_PATH = '/src/assets/images/winter_desktop_wallpaper_1797335521834.jpg';

export const DesktopOverlaySimulator: React.FC<DesktopOverlaySimulatorProps> = ({
  soundEnabled,
  onToggleSound,
  activeSceneTrigger,
}) => {
  const [companions, setCompanions] = useState<CompanionState[]>(INITIAL_COMPANIONS);
  const [backdropMode, setBackdropMode] = useState<'wallpaper' | 'paper' | 'alpha'>('wallpaper');
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [showGiftProp, setShowGiftProp] = useState(false);
  const [showAlphaBounds, setShowAlphaBounds] = useState(false);
  const [overlayScale, setOverlayScale] = useState(80);
  const [globalFrame, setGlobalFrame] = useState(0);
  const [wallpaperError, setWallpaperError] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{
    id: CharacterId;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const frameTimer = window.setInterval(() => {
      setGlobalFrame((f) => (f + 1) % 4);
    }, 240);

    const clockTimer = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);

    return () => {
      window.clearInterval(frameTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  // Respond to scene launches from InteractionScenesSection
  useEffect(() => {
    if (!activeSceneTrigger) return;
    const { sceneId } = activeSceneTrigger;

    if (sceneId === 'santa-snowman') {
      setCompanions([
        { id: 'santa', active: true, xPercent: 34, yPercent: 64, pose: 'wave', speech: 'Привет, Снеговик!' },
        { id: 'snowman', active: true, xPercent: 54, yPercent: 66, pose: 'celebrate', speech: 'Ура, встретились!' },
        { id: 'tree', active: true, xPercent: 78, yPercent: 62, pose: 'idle', speech: null },
        { id: 'reindeer', active: false, xPercent: 85, yPercent: 67, pose: 'idle', speech: null },
      ]);
      setShowGiftProp(false);
    } else if (sceneId === 'tree-celebration') {
      setCompanions([
        { id: 'santa', active: true, xPercent: 30, yPercent: 63, pose: 'celebrate', speech: null },
        { id: 'tree', active: true, xPercent: 50, yPercent: 61, pose: 'celebrate', speech: 'Огоньки сияют!' },
        { id: 'snowman', active: true, xPercent: 70, yPercent: 65, pose: 'dance', speech: null },
        { id: 'reindeer', active: true, xPercent: 86, yPercent: 68, pose: 'idle', speech: null },
      ]);
    } else if (sceneId === 'reindeer-surprise') {
      setCompanions([
        { id: 'santa', active: true, xPercent: 36, yPercent: 63, pose: 'wave', speech: 'Вот это скорость!' },
        { id: 'reindeer', active: true, xPercent: 64, yPercent: 67, pose: 'run', speech: 'Дзинь-дзинь!' },
        { id: 'snowman', active: false, xPercent: 42, yPercent: 64, pose: 'idle', speech: null },
        { id: 'tree', active: true, xPercent: 82, yPercent: 62, pose: 'idle', speech: null },
      ]);
    } else if (sceneId === 'gift-delivery') {
      setCompanions([
        { id: 'santa', active: true, xPercent: 44, yPercent: 63, pose: 'wave', speech: 'Подарок под ёлочку!' },
        { id: 'tree', active: true, xPercent: 66, yPercent: 61, pose: 'celebrate', speech: null },
        { id: 'snowman', active: false, xPercent: 20, yPercent: 64, pose: 'idle', speech: null },
        { id: 'reindeer', active: false, xPercent: 85, yPercent: 67, pose: 'idle', speech: null },
      ]);
      setShowGiftProp(true);
    }

    const timer = window.setTimeout(() => {
      setCompanions((prev) => prev.map((c) => ({ ...c, pose: 'idle', speech: null })));
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [activeSceneTrigger]);

  const toggleCompanion = (id: CharacterId) => {
    playSoftTap(soundEnabled);
    setCompanions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const triggerCharacterReaction = (id: CharacterId) => {
    const spec = CHARACTER_SPECS.find((s) => s.id === id);
    const pitchMap: Record<CharacterId, number> = {
      santa: 0,
      snowman: 2,
      tree: 4,
      reindeer: 7,
    };
    playSoftChime(soundEnabled, pitchMap[id]);

    setCompanions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              pose: c.pose === 'celebrate' ? 'wave' : 'celebrate',
              speech: spec?.greetingText || null,
            }
          : { ...c, speech: null }
      )
    );

    window.setTimeout(() => {
      setCompanions((prev) =>
        prev.map((c) => (c.id === id ? { ...c, pose: 'idle', speech: null } : c))
      );
    }, 2600);
  };

  const handlePointerDown = (id: CharacterId, e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    if (!drag || !stageRef.current) return;

    const dx = Math.abs(e.clientX - drag.startX);
    const dy = Math.abs(e.clientY - drag.startY);
    if (dx > 4 || dy > 4) {
      drag.moved = true;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(24, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));

    setCompanions((prev) =>
      prev.map((c) =>
        c.id === drag.id ? { ...c, xPercent: xPct, yPercent: yPct } : c
      )
    );
  };

  const handlePointerUp = (id: CharacterId) => {
    const drag = draggingRef.current;
    draggingRef.current = null;
    if (drag && !drag.moved) {
      triggerCharacterReaction(id);
    }
  };

  const triggerAllCelebrate = () => {
    playSoftChime(soundEnabled, 4);
    setCompanions((prev) =>
      prev.map((c) => (c.active ? { ...c, pose: 'celebrate' } : c))
    );
    window.setTimeout(() => {
      setCompanions((prev) => prev.map((c) => ({ ...c, pose: 'idle' })));
    }, 2400);
  };

  return (
    <section id="overlay" aria-labelledby="overlay-heading" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2 id="overlay-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E]">
            Интерактивный симулятор Windows Overlay
          </h2>
          <p className="text-[14px] text-[#6E4B32] mt-0.5">
            Перетаскивайте персонажей по рабочему столу и нажимайте на них для праздничной анимации.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center p-1 bg-[#F3E3C3]/60 border border-[#E6D8C3] rounded-lg"
            role="group"
            aria-label="Фон симулятора"
          >
            {(
              [
                { id: 'wallpaper', label: 'Обои' },
                { id: 'paper', label: 'Бумага' },
                { id: 'alpha', label: 'Альфа' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setBackdropMode(mode.id);
                  playSoftTap(soundEnabled);
                }}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  backdropMode === mode.id
                    ? 'bg-[#FFFDF8] text-[#3A261E]'
                    : 'text-[#6E4B32] hover:text-[#3A261E]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAlphaBounds((v) => !v);
              playSoftTap(soundEnabled);
            }}
            aria-pressed={showAlphaBounds}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showAlphaBounds
                ? 'bg-[#3A261E] text-[#FAF8F4] border-[#3A261E]'
                : 'bg-[#FFFDF8] text-[#3A261E] border-[#E6D8C3] hover:border-[#3A261E]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Границы альфы</span>
          </button>

          <button
            type="button"
            onClick={triggerAllCelebrate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#A82A2A] text-[#FAF8F4] rounded-lg hover:bg-[#8E2222] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Праздничный жест</span>
          </button>
        </div>
      </div>

      <div className="bg-[#FFFDF8] border-[1.5px] border-[#3A261E] rounded-[14px] overflow-hidden">
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          className={`relative h-[460px] sm:h-[520px] overflow-hidden select-none touch-none ${
            backdropMode === 'alpha'
              ? 'alpha-checkerboard'
              : backdropMode === 'paper'
              ? 'bg-[#FBF6EC]'
              : 'bg-[#2A232D]'
          }`}
        >
          {backdropMode === 'wallpaper' && !wallpaperError && (
            <img
              src={WALLPAPER_PATH}
              alt="Зимний пейзаж рабочего стола"
              referrerPolicy="no-referrer"
              onError={() => setWallpaperError(true)}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          )}

          {backdropMode === 'wallpaper' && (
            <div className="absolute top-4 left-4 flex flex-col gap-3 pointer-events-none">
              <div className="w-16 flex flex-col items-center gap-1 text-center">
                <div className="w-10 h-10 rounded-lg bg-[#FFFDF8]/90 border border-[#3A261E] flex items-center justify-center text-[#A82A2A] font-serif font-bold text-[15px]">
                  CM
                </div>
                <span className="text-[11px] font-semibold text-[#FAF8F4] drop-shadow-[0_1px_2px_rgba(58,38,30,0.9)]">
                  Overlay
                </span>
              </div>
            </div>
          )}

          {snowEnabled && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
              {SNOWFLAKES.map((flake) => (
                <span
                  key={flake.id}
                  className="absolute top-0 rounded-full animate-snow-fall"
                  style={
                    {
                      left: `${flake.left}%`,
                      width: `${flake.size}px`,
                      height: `${flake.size}px`,
                      backgroundColor: flake.isGold ? '#F5B841' : '#FAF8F4',
                      border: '1px solid rgba(58, 38, 30, 0.2)',
                      '--snow-duration': `${flake.duration}s`,
                      '--snow-delay': `${flake.delay}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {showGiftProp && (
            <div
              className="absolute bottom-6 left-[55%] -translate-x-1/2 pointer-events-none"
              aria-hidden="true"
            >
              <DecorativeSprite id="gift" size={64} />
            </div>
          )}

          {companions.map((comp) => {
            if (!comp.active) return null;
            const spec = CHARACTER_SPECS.find((s) => s.id === comp.id);
            if (!spec) return null;

            const baseH = Math.round(230 * (spec.scalePercent / 100) * (overlayScale / 100));

            return (
              <div
                key={comp.id}
                onPointerDown={(e) => handlePointerDown(comp.id, e)}
                onPointerUp={() => handlePointerUp(comp.id)}
                style={{
                  left: `${comp.xPercent}%`,
                  top: `${comp.yPercent}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute cursor-grab active:cursor-grabbing transition-transform duration-150 ${
                  showAlphaBounds
                    ? 'border border-dashed border-[#F5B841] bg-[#3A261E]/10 rounded-lg p-1'
                    : ''
                }`}
                title={`${spec.name} — перетащите или нажмите`}
              >
                {comp.speech && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-max max-w-[220px] bg-[#FFFDF8] text-[#3A261E] border-[1.5px] border-[#3A261E] rounded-[10px] px-3 py-1.5 text-[12px] font-semibold text-center pointer-events-none z-20">
                    {comp.speech}
                  </div>
                )}

                <StorybookCharacterSprite
                  id={comp.id}
                  pose={comp.pose}
                  frame={globalFrame}
                  height={baseH}
                  strokeWidth={3}
                  showGrain
                />

                {showAlphaBounds && (
                  <div className="text-center font-mono text-[10px] bg-[#3A261E] text-[#FAF8F4] px-1.5 py-0.5 rounded mt-1 tabular-nums">
                    {spec.shortName} · {spec.scalePercent}%
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-[#3A261E] text-[#FAF8F4] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[#3A261E]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-semibold text-[#F3E3C3] mr-1.5 whitespace-nowrap">
              На экране:
            </span>
            {companions.map((comp) => {
              const spec = CHARACTER_SPECS.find((s) => s.id === comp.id);
              if (!spec) return null;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => toggleCompanion(comp.id)}
                  aria-pressed={comp.active}
                  className={`px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    comp.active
                      ? 'bg-[#A82A2A] text-[#FAF8F4]'
                      : 'bg-[#6E4B32]/40 text-[#F3E3C3]/80 hover:bg-[#6E4B32]/70'
                  }`}
                >
                  {spec.shortName}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <label htmlFor="overlay-size-range" className="text-[12px] text-[#F3E3C3] whitespace-nowrap">
                Размер:
              </label>
              <input
                id="overlay-size-range"
                type="range"
                min={55}
                max={110}
                step={5}
                value={overlayScale}
                onChange={(e) => setOverlayScale(Number(e.target.value))}
                className="w-20 accent-[#F5B841] cursor-pointer"
              />
              <span className="font-mono text-[12px] tabular-nums w-9 text-[#FAF8F4]">
                {overlayScale}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowGiftProp((v) => !v);
                playSoftTap(soundEnabled);
              }}
              aria-pressed={showGiftProp}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showGiftProp
                  ? 'bg-[#F3E3C3] text-[#3A261E]'
                  : 'bg-[#6E4B32]/40 text-[#F3E3C3]'
              }`}
            >
              <Gift className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Подарок</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSnowEnabled((v) => !v);
                playSoftTap(soundEnabled);
              }}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snowEnabled
                  ? 'bg-[#F5B841] text-[#3A261E]'
                  : 'bg-[#6E4B32]/40 text-[#F3E3C3]'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Снег</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded-md bg-[#6E4B32]/40 text-[#F3E3C3] hover:bg-[#6E4B32]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#F5B841]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Звук вкл.' : 'Без звука'}</span>
            </button>

            <div className="font-mono text-[12px] text-[#F3E3C3] tabular-nums pl-2 border-l border-[#6E4B32]">
              {clockText}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
