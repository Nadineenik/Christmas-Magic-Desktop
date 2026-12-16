import React, { useEffect, useRef, useState } from 'react';
import { Gift, Snowflake, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  AnimationPose,
  CHARACTER_SPECS,
  CharacterId,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import { DecorativeSprite } from './DecorativeAssets';
import { playSoftChime, playSoftTap } from '../utils/soundFx';

declare global {
  interface Window {
    desktopOverlay?: {
      isElectron: boolean;
      setInteractive: (interactive: boolean) => void;
      quit: () => void;
    };
  }
}

interface RoamingActor {
  id: CharacterId;
  active: boolean;
  x: number; // px from left
  y: number; // px from top (center)
  vx: number; // px per tick
  facingLeft: boolean;
  pose: AnimationPose;
  speech: string | null;
}

const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: ((i * 29) % 96) + 2,
  size: i % 5 === 0 ? 8 : i % 2 === 0 ? 5.5 : 4,
  duration: 8 + (i % 6) * 1.6,
  delay: -((i * 1.4) % 10),
  isGold: i % 8 === 0,
}));

export const LiveDesktopOverlayMode: React.FC = () => {
  const [actors, setActors] = useState<RoamingActor[]>(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 860;
    const floorY = h - 140;
    return [
      { id: 'santa', active: true, x: w * 0.22, y: floorY, vx: 1.4, facingLeft: false, pose: 'walk', speech: null },
      { id: 'snowman', active: true, x: w * 0.45, y: floorY + 8, vx: -1.0, facingLeft: true, pose: 'walk', speech: null },
      { id: 'tree', active: true, x: w * 0.68, y: floorY + 14, vx: 0, facingLeft: false, pose: 'idle', speech: null },
      { id: 'reindeer', active: true, x: w * 0.82, y: floorY + 20, vx: -2.1, facingLeft: true, pose: 'run', speech: null },
    ];
  });

  const [frame, setFrame] = useState(0);
  const [roaming, setRoaming] = useState(true);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showGift, setShowGift] = useState(false);
  const [scalePercent, setScalePercent] = useState(85);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const draggingRef = useRef<{
    id: CharacterId;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('overlay-transparent');

    const handleGlobalMove = (e: PointerEvent) => {
      if (draggingRef.current) return;
      const target = e.target as HTMLElement | null;
      const overInteractive = Boolean(target?.closest('[data-interactive="true"]'));
      window.desktopOverlay?.setInteractive(overInteractive);
    };

    const handleGlobalUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = null;
    };

    window.addEventListener('pointermove', handleGlobalMove);
    window.addEventListener('pointerup', handleGlobalUp);

    return () => {
      window.removeEventListener('pointermove', handleGlobalMove);
      window.removeEventListener('pointerup', handleGlobalUp);
      document.documentElement.classList.remove('overlay-transparent');
    };
  }, []);

  const setElectronInteractive = (interactive: boolean) => {
    if (draggingRef.current && !interactive) return;
    window.desktopOverlay?.setInteractive(interactive);
  };

  // Animation frames + autonomous strolling
  useEffect(() => {
    const frameTimer = window.setInterval(() => {
      setFrame((f) => (f + 1) % 4);
    }, 210);

    const moveTimer = window.setInterval(() => {
      if (!roaming) return;
      const w = window.innerWidth;
      setActors((prev) =>
        prev.map((actor) => {
          if (!actor.active) return actor;
          if (draggingRef.current?.id === actor.id) return actor;
          if (actor.id === 'tree') {
            return actor;
          }

          let nextX = actor.x + actor.vx * 2.2;
          let nextVx = actor.vx;
          let facingLeft = actor.facingLeft;

          if (nextX < 110) {
            nextX = 110;
            nextVx = Math.abs(nextVx) || 1.4;
            facingLeft = false;
          } else if (nextX > w - 110) {
            nextX = w - 110;
            nextVx = -(Math.abs(nextVx) || 1.4);
            facingLeft = true;
          }

          return {
            ...actor,
            x: nextX,
            vx: nextVx,
            facingLeft,
          };
        })
      );
    }, 60);

    return () => {
      window.clearInterval(frameTimer);
      window.clearInterval(moveTimer);
    };
  }, [roaming]);

  const handleActorClick = (id: CharacterId) => {
    const spec = CHARACTER_SPECS.find((s) => s.id === id);
    playSoftChime(soundEnabled, id === 'reindeer' ? 5 : 2);
    setActors((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, pose: 'celebrate', speech: spec?.greetingText || null }
          : { ...a, speech: null }
      )
    );
    window.setTimeout(() => {
      setActors((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                pose:
                  roaming && a.id !== 'tree'
                    ? a.id === 'reindeer'
                      ? 'run'
                      : 'walk'
                    : 'idle',
                speech: null,
              }
            : a
        )
      );
    }, 2800);
  };

  const handlePointerDown = (id: CharacterId, e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setElectronInteractive(true);
    draggingRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    if (!drag) return;
    if (Math.abs(e.clientX - drag.startX) > 4 || Math.abs(e.clientY - drag.startY) > 4) {
      drag.moved = true;
    }
    const clampedX = Math.max(60, Math.min(window.innerWidth - 60, e.clientX));
    const clampedY = Math.max(80, Math.min(window.innerHeight - 90, e.clientY));
    setActors((prev) =>
      prev.map((a) => (a.id === drag.id ? { ...a, x: clampedX, y: clampedY } : a))
    );
  };

  const handlePointerUp = (id: CharacterId) => {
    const drag = draggingRef.current;
    draggingRef.current = null;
    if (drag && !drag.moved) {
      handleActorClick(id);
    }
  };

  const triggerHolidayWave = () => {
    playSoftChime(soundEnabled, 4);
    setShowGift(true);
    setActors((prev) =>
      prev.map((a) => (a.active ? { ...a, pose: 'celebrate' } : a))
    );
    window.setTimeout(() => {
      setActors((prev) =>
        prev.map((a) => ({
          ...a,
          pose:
            roaming && a.id !== 'tree'
              ? a.id === 'reindeer'
                ? 'run'
                : 'walk'
              : 'idle',
        }))
      );
    }, 2600);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className="fixed inset-0 bg-transparent pointer-events-none select-none overflow-hidden"
    >
      {/* Fullscreen Snowfall */}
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
                  border: '1px solid rgba(58, 38, 30, 0.25)',
                  '--snow-duration': `${flake.duration}s`,
                  '--snow-delay': `${flake.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Optional Gift next to Tree */}
      {showGift && (() => {
        const treeActor = actors.find((a) => a.id === 'tree');
        if (!treeActor || !treeActor.active) return null;
        return (
          <div
            className="absolute pointer-events-none"
            style={{
              left: `${treeActor.x - 86}px`,
              top: `${treeActor.y + 42}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <DecorativeSprite id="gift" size={64} />
          </div>
        );
      })()}

      {/* Desktop Characters */}
      {actors.map((actor) => {
        if (!actor.active) return null;
        const spec = CHARACTER_SPECS.find((s) => s.id === actor.id);
        if (!spec) return null;

        const baseH = Math.round(250 * (spec.scalePercent / 100) * (scalePercent / 100));

        return (
          <div
            key={actor.id}
            data-interactive="true"
            onPointerEnter={() => setElectronInteractive(true)}
            onPointerLeave={() => setElectronInteractive(false)}
            onPointerDown={(e) => handlePointerDown(actor.id, e)}
            onPointerUp={() => handlePointerUp(actor.id)}
            style={{
              left: `${actor.x}px`,
              top: `${actor.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
          >
            {actor.speech && (
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-max max-w-[240px] bg-[#FFFDF8] text-[#3A261E] border-[1.5px] border-[#3A261E] rounded-[10px] px-3 py-1.5 text-[12px] font-semibold text-center pointer-events-none">
                {actor.speech}
              </div>
            )}

            <div style={{ transform: actor.facingLeft ? 'scaleX(-1)' : undefined }}>
              <StorybookCharacterSprite
                id={actor.id}
                pose={actor.pose}
                frame={frame}
                height={baseH}
                strokeWidth={3}
                showGrain
              />
            </div>
          </div>
        );
      })}

      {/* Compact Floating Control Dock in Bottom-Right Corner */}
      <div
        data-interactive="true"
        onPointerEnter={() => setElectronInteractive(true)}
        onPointerLeave={() => setElectronInteractive(false)}
        className="fixed bottom-4 right-4 pointer-events-auto bg-[#FFFDF8]/95 border-[1.5px] border-[#3A261E] rounded-[12px] p-2.5 text-[#3A261E] shadow-md"
      >
        {dockCollapsed ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDockCollapsed(false)}
              className="px-2.5 py-1 text-[12px] font-bold text-[#3A261E] hover:text-[#A82A2A] cursor-pointer whitespace-nowrap"
            >
              Christmas Magic
            </button>
            <button
              type="button"
              onClick={() => window.desktopOverlay?.quit()}
              aria-label="Закрыть оверлей"
              className="p-1 rounded-md text-[#A82A2A] hover:bg-[#F3E3C3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 min-w-[260px]">
            <div className="flex items-center justify-between gap-3 pb-1.5 border-b border-[#E6D8C3]">
              <span className="font-serif text-[14px] font-bold text-[#3A261E]">
                Christmas Magic
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDockCollapsed(true)}
                  className="px-2 py-0.5 text-[11px] font-semibold text-[#6E4B32] hover:text-[#3A261E] cursor-pointer"
                >
                  Свернуть
                </button>
                <button
                  type="button"
                  onClick={() => window.desktopOverlay?.quit()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#A82A2A] text-[#FAF8F4] rounded-md hover:bg-[#8E2222] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Выход</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {actors.map((actor) => {
                const spec = CHARACTER_SPECS.find((s) => s.id === actor.id);
                if (!spec) return null;
                return (
                  <button
                    key={actor.id}
                    type="button"
                    onClick={() => {
                      playSoftTap(soundEnabled);
                      setActors((prev) =>
                        prev.map((a) =>
                          a.id === actor.id ? { ...a, active: !a.active } : a
                        )
                      );
                    }}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${
                      actor.active
                        ? 'bg-[#3A261E] text-[#FAF8F4] border-[#3A261E]'
                        : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3]'
                    }`}
                  >
                    {spec.shortName}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !roaming;
                  setRoaming(next);
                  playSoftTap(soundEnabled);
                  setActors((prev) =>
                    prev.map((a) => ({
                      ...a,
                      pose:
                        next && a.id !== 'tree'
                          ? a.id === 'reindeer'
                            ? 'run'
                            : 'walk'
                          : 'idle',
                    }))
                  );
                }}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${
                  roaming
                    ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                    : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3]'
                }`}
              >
                {roaming ? 'Гуляют сами' : 'Стоят на месте'}
              </button>

              <button
                type="button"
                onClick={() => setSnowEnabled((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${
                  snowEnabled
                    ? 'bg-[#F5B841] text-[#3A261E] border-[#3A261E]'
                    : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3]'
                }`}
              >
                <Snowflake className="w-3 h-3" />
                <span>Снег</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGift((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${
                  showGift
                    ? 'bg-[#F3E3C3] text-[#3A261E] border-[#3A261E]'
                    : 'bg-[#FBF6EC] text-[#6E4B32] border-[#E6D8C3]'
                }`}
              >
                <Gift className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                className="p-1 rounded-md border border-[#E6D8C3] bg-[#FBF6EC] text-[#3A261E] cursor-pointer"
                aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={triggerHolidayWave}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-[#A82A2A] text-[#FAF8F4] cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Ура!</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold text-[#6E4B32]">Размер:</span>
              <input
                type="range"
                min={50}
                max={120}
                step={5}
                value={scalePercent}
                onChange={(e) => setScalePercent(Number(e.target.value))}
                className="flex-1 accent-[#A82A2A] cursor-pointer"
              />
              <span className="font-mono text-[11px] tabular-nums w-9 text-right">
                {scalePercent}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
