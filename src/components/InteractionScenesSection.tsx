import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { INTERACTION_SCENES, SceneId } from '../data/styleGuideData';
import { StorybookCharacterSprite } from './StorybookCharacters';
import { DecorativeSprite } from './DecorativeAssets';
import { playSoftChime, playSoftTap } from '../utils/soundFx';

interface InteractionScenesSectionProps {
  soundEnabled: boolean;
  onLaunchInOverlay: (sceneId: SceneId) => void;
}

export const InteractionScenesSection: React.FC<InteractionScenesSectionProps> = ({
  soundEnabled,
  onLaunchInOverlay,
}) => {
  const [activeScene, setActiveScene] = useState<SceneId>('santa-snowman');
  const [step, setStep] = useState(0); // 0..11 storyboard timeline
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep((s) => (s + 1) % 12);
    }, 420);
    return () => window.clearInterval(timer);
  }, [playing, activeScene]);

  const currentSpec =
    INTERACTION_SCENES.find((s) => s.id === activeScene) || INTERACTION_SCENES[0];

  const handleSelectScene = (id: SceneId) => {
    setActiveScene(id);
    setStep(0);
    setPlaying(true);
    playSoftTap(soundEnabled);
  };

  // Compute choreography for the selected scene
  const renderSceneActors = () => {
    const frame = step % 4;

    if (activeScene === 'santa-snowman') {
      const approaching = step < 4;
      const greeting = step >= 4 && step < 8;
      const santaX = approaching ? 14 + step * 7 : 38;
      const caption = approaching
        ? 'Санта идёт по краю экрана...'
        : greeting
        ? 'Привет, Снеговик! Рад тебя видеть!'
        : 'Оба друга счастливо подпрыгивают!';

      return (
        <>
          <div
            className="absolute bottom-4 transition-all duration-300"
            style={{ left: `${santaX}%`, transform: 'translateX(-50%)' }}
          >
            <StorybookCharacterSprite
              id="santa"
              pose={approaching ? 'walk' : greeting ? 'wave' : 'celebrate'}
              expression={approaching ? 'smile' : 'happy'}
              frame={frame}
              height={190}
            />
          </div>
          <div
            className="absolute bottom-4 transition-all duration-300"
            style={{ left: '66%', transform: 'translateX(-50%)' }}
          >
            <StorybookCharacterSprite
              id="snowman"
              pose={approaching ? 'idle' : greeting ? 'wave' : 'celebrate'}
              expression={approaching ? 'smile' : 'happy'}
              frame={frame}
              height={172}
            />
          </div>
          {!approaching && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#FFFDF8] border-[1.5px] border-[#3A261E] rounded-lg px-3.5 py-1.5 text-[13px] font-semibold text-[#3A261E]">
              {caption}
            </div>
          )}
        </>
      );
    }

    if (activeScene === 'tree-celebration') {
      const lit = step >= 4;
      return (
        <>
          <div className="absolute bottom-4 left-[24%] -translate-x-1/2">
            <StorybookCharacterSprite
              id="santa"
              pose={lit ? 'celebrate' : 'walk'}
              expression="happy"
              frame={frame}
              height={186}
            />
          </div>
          <div className="absolute bottom-4 left-[50%] -translate-x-1/2">
            <StorybookCharacterSprite
              id="tree"
              pose={lit ? 'celebrate' : 'idle'}
              expression={lit ? 'happy' : 'smile'}
              frame={frame}
              height={166}
            />
          </div>
          <div className="absolute bottom-4 left-[76%] -translate-x-1/2">
            <StorybookCharacterSprite
              id="snowman"
              pose={lit ? 'dance' : 'idle'}
              expression="happy"
              frame={frame}
              height={170}
            />
          </div>
          {lit && (
            <>
              <div className="absolute top-12 left-[40%] animate-pulse pointer-events-none">
                <DecorativeSprite id="sparkles" size={44} />
              </div>
              <div className="absolute top-14 left-[58%] pointer-events-none">
                <DecorativeSprite id="gloworb" size={42} />
              </div>
            </>
          )}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-[#FFFDF8] border-[1.5px] border-[#3A261E] rounded-lg px-3.5 py-1.5 text-[13px] font-semibold text-[#3A261E]">
            {lit ? 'Ёлочка вспыхивает золотыми огоньками!' : 'Друзья собираются вокруг Ёлочки...'}
          </div>
        </>
      );
    }

    if (activeScene === 'reindeer-surprise') {
      const reindeerX = 12 + step * 7.5;
      const surprised = step >= 4 && step < 9;
      return (
        <>
          <div className="absolute bottom-4 left-[48%] -translate-x-1/2">
            <StorybookCharacterSprite
              id="santa"
              pose={surprised ? 'idle' : 'wave'}
              expression={surprised ? 'surprised' : 'happy'}
              frame={frame}
              height={188}
            />
          </div>
          <div
            className="absolute bottom-4 transition-all duration-300"
            style={{ left: `${Math.min(88, reindeerX)}%`, transform: 'translateX(-50%)' }}
          >
            <StorybookCharacterSprite
              id="reindeer"
              pose="run"
              expression="happy"
              frame={frame}
              height={150}
            />
          </div>
          {surprised && (
            <div className="absolute top-14 left-[28%] pointer-events-none">
              <DecorativeSprite id="bell" size={44} />
            </div>
          )}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-[#FFFDF8] border-[1.5px] border-[#3A261E] rounded-lg px-3.5 py-1.5 text-[13px] font-semibold text-[#3A261E]">
            {surprised
              ? 'Ого! Вот это скорость у оленёнка!'
              : 'Оленёнок с бубенцом мчится по экрану'}
          </div>
        </>
      );
    }

    // gift-delivery
    const delivered = step >= 5;
    const santaX = step < 5 ? 24 + step * 5 : 44;
    return (
      <>
        <div
          className="absolute bottom-4 transition-all duration-300"
          style={{ left: `${santaX}%`, transform: 'translateX(-50%)' }}
        >
          <StorybookCharacterSprite
            id="santa"
            pose={delivered ? 'wave' : 'walk'}
            expression="happy"
            frame={frame}
            height={188}
          />
        </div>
        <div className="absolute bottom-4 left-[70%] -translate-x-1/2">
          <StorybookCharacterSprite
            id="tree"
            pose={delivered ? 'celebrate' : 'idle'}
            expression={delivered ? 'happy' : 'smile'}
            frame={frame}
            height={166}
          />
        </div>
        {delivered && (
          <>
            <div className="absolute bottom-5 left-[56%] -translate-x-1/2">
              <DecorativeSprite id="gift" size={62} />
            </div>
            <div className="absolute top-16 left-[58%] pointer-events-none">
              <DecorativeSprite id="sparkles" size={44} />
            </div>
          </>
        )}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-[#FFFDF8] border-[1.5px] border-[#3A261E] rounded-lg px-3.5 py-1.5 text-[13px] font-semibold text-[#3A261E]">
          {delivered ? 'Подарок бережно оставлен под ёлочкой!' : 'Санта несёт подарок к Ёлочке...'}
        </div>
      </>
    );
  };

  return (
    <section id="scenes" aria-labelledby="scenes-heading" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2 id="scenes-heading" className="text-[20px] sm:text-[22px] font-semibold text-[#3A261E]">
            Сцены взаимодействия персонажей
          </h2>
          <p className="text-[14px] text-[#6E4B32] mt-0.5">
            Интерактивные раскадровки четырёх ключевых сцен из ТЗ для будущей Compose-анимации.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playSoftChime(soundEnabled, 2);
            onLaunchInOverlay(activeScene);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-[#FAF8F4] bg-[#A82A2A] rounded-lg hover:bg-[#8E2222] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Запустить сцену в оверлее</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Scene Selector List */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          {INTERACTION_SCENES.map((scene) => {
            const isSelected = scene.id === activeScene;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleSelectScene(scene.id)}
                className={`text-left p-3.5 rounded-[12px] border-[1.5px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF8] border-[#3A261E]'
                    : 'bg-[#FFFDF8]/60 border-[#E6D8C3] hover:border-[#6E4B32]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-[15px] font-semibold text-[#3A261E]">
                    {scene.title}
                  </span>
                  {isSelected && (
                    <span className="text-[11px] font-semibold text-[#A82A2A] whitespace-nowrap">
                      Активна
                    </span>
                  )}
                </div>
                <div className="text-[12px] font-semibold text-[#6E4B32] mt-0.5">
                  {scene.subtitle}
                </div>
                <p className="text-[12px] text-[#6E4B32] mt-1 leading-snug">
                  {scene.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Live Animated Storyboard Stage */}
        <div className="lg:col-span-7 bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-[14px] overflow-hidden flex flex-col justify-between">
          <div className="px-4 py-3 border-b border-[#E6D8C3] flex items-center justify-between gap-3">
            <div className="text-[13px] font-semibold text-[#3A261E] truncate">
              {currentSpec.title}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setPlaying(true);
                  playSoftTap(soundEnabled);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold bg-[#FBF6EC] text-[#3A261E] border border-[#E6D8C3] rounded-md hover:border-[#3A261E] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Сначала</span>
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold bg-[#3A261E] text-[#FAF8F4] rounded-md cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{playing ? 'Пауза' : 'Играть'}</span>
              </button>
            </div>
          </div>

          <div className="relative h-[280px] sm:h-[310px] bg-gradient-to-b from-[#F3E3C3]/45 to-[#FBF6EC] overflow-hidden">
            {/* Ground snow drift line */}
            <div
              className="absolute bottom-0 inset-x-0 h-10 bg-[#FAF8F4] border-t-[1.5px] border-[#E6D8C3]"
              aria-hidden="true"
            />
            {renderSceneActors()}
          </div>

          {/* Timeline scrubber */}
          <div className="px-4 py-2.5 bg-[#FBF6EC] border-t border-[#E6D8C3] flex items-center justify-between gap-3">
            <span className="text-[12px] text-[#6E4B32] whitespace-nowrap">
              Фаза сценария:
            </span>
            <div className="flex items-center gap-1 flex-1 max-w-sm">
              {Array.from({ length: 12 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStep(idx);
                  }}
                  aria-label={`Шаг ${idx + 1}`}
                  className={`h-2 flex-1 rounded-xs transition-colors cursor-pointer ${
                    idx === step
                      ? 'bg-[#A82A2A]'
                      : idx < step
                      ? 'bg-[#3A261E]/55'
                      : 'bg-[#E6D8C3]'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-[12px] text-[#3A261E] tabular-nums whitespace-nowrap">
              {step + 1}/12
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
