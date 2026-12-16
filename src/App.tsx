import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { PALETTE_SWATCHES, SceneId } from './data/styleGuideData';
import { PaletteSection } from './components/PaletteSection';
import { ScaleAndRulesSection } from './components/ScaleAndRulesSection';
import { SpriteSheetSection } from './components/SpriteSheetSection';
import { DecorativeAssetsSection } from './components/DecorativeAssets';
import { InteractionScenesSection } from './components/InteractionScenesSection';
import { DesktopOverlaySimulator } from './components/DesktopOverlaySimulator';
import { LiveDesktopOverlayMode } from './components/LiveDesktopOverlayMode';
import { exportFullAssetPackZip } from './utils/exportFullZip';
import { exportSourceCodeZip } from './utils/exportSourceCode';
import { playSoftTap } from './utils/soundFx';

export default function App() {
  const isLiveDesktopOverlay =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('overlay') === '1';

  const [selectedSwatchId, setSelectedSwatchId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sceneTrigger, setSceneTrigger] = useState<{ sceneId: SceneId; nonce: number } | null>(
    null
  );
  const [zipProgress, setZipProgress] = useState<number | null>(null);
  const [exportingSource, setExportingSource] = useState(false);

  if (isLiveDesktopOverlay) {
    return <LiveDesktopOverlayMode />;
  }

  const selectedSwatchHex =
    PALETTE_SWATCHES.find((s) => s.id === selectedSwatchId)?.hex ?? null;

  const scrollToOverlay = () => {
    playSoftTap(soundEnabled);
    const el = document.getElementById('overlay');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLaunchSceneInOverlay = (sceneId: SceneId) => {
    setSceneTrigger((prev) => ({ sceneId, nonce: (prev?.nonce ?? 0) + 1 }));
    const el = document.getElementById('overlay');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadAllZip = async () => {
    if (zipProgress !== null) return;
    playSoftTap(soundEnabled);
    setZipProgress(0);
    try {
      await exportFullAssetPackZip((pct) => setZipProgress(pct));
    } finally {
      window.setTimeout(() => setZipProgress(null), 900);
    }
  };

  const handleDownloadSourceZip = async () => {
    if (exportingSource) return;
    playSoftTap(soundEnabled);
    setExportingSource(true);
    try {
      await exportSourceCodeZip();
    } finally {
      setExportingSource(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#3A261E] flex flex-col">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#FBF6EC]/95 backdrop-blur-xs border-b-[1.5px] border-[#E6D8C3]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-serif text-[19px] font-bold tracking-tight text-[#3A261E] whitespace-nowrap shrink-0"
          >
            Christmas Magic
          </a>

          <nav
            aria-label="Разделы руководства"
            className="hidden md:flex items-center gap-6 text-[14px] font-semibold text-[#6E4B32]"
          >
            <a
              href="#palette"
              className="hover:text-[#3A261E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Палитра
            </a>
            <a
              href="#characters"
              className="hover:text-[#3A261E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Персонажи
            </a>
            <a
              href="#sprites"
              className="hover:text-[#3A261E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Спрайты
            </a>
            <a
              href="#decor"
              className="hover:text-[#3A261E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Декор
            </a>
            <a
              href="#scenes"
              className="hover:text-[#3A261E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Сцены
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={scrollToOverlay}
              className="px-4 py-2 text-[13px] font-semibold text-[#FAF8F4] bg-[#A82A2A] rounded-lg hover:bg-[#8E2222] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Тест оверлея
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#E6D8C3] pb-5">
          <div>
            <div className="text-[12px] font-bold tracking-[0.08em] text-[#A82A2A] mb-1">
              Christmas Magic Desktop · Визуальный стандарт
            </div>
            <h1 className="font-serif text-[28px] sm:text-[34px] font-bold text-[#3A261E] leading-tight">
              Палитра и Style Guide
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[#6E4B32] mt-2">
              <span>2D Storybook</span>
              <span aria-hidden="true">·</span>
              <span>Windows Overlay</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">4 персонажа</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">9 элементов декора</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={handleDownloadSourceZip}
              disabled={exportingSource}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] font-semibold text-[#3A261E] bg-[#FFFDF8] border-[1.5px] border-[#E6D8C3] rounded-lg hover:border-[#3A261E] disabled:opacity-75 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{exportingSource ? 'Сборка кода...' : 'Скачать код (ZIP)'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadAllZip}
              disabled={zipProgress !== null}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-[#FAF8F4] bg-[#3A261E] rounded-lg hover:bg-[#52372C] disabled:opacity-75 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {zipProgress !== null
                  ? `Сборка ZIP (${zipProgress}%)...`
                  : 'Скачать все ассеты (ZIP)'}
              </span>
            </button>
          </div>
        </div>

        {/* Section 1: Color Palette & Contrast Inspector */}
        <PaletteSection
          selectedSwatchId={selectedSwatchId}
          onSelectSwatch={setSelectedSwatchId}
          soundEnabled={soundEnabled}
        />

        {/* Section 2: Drawing Rules, Character Sheet, Poses & Expressions */}
        <ScaleAndRulesSection
          selectedSwatchHex={selectedSwatchHex}
          soundEnabled={soundEnabled}
        />

        {/* Section 3: All 8 Animation States & PNG/SVG Sprite Sheet Generator */}
        <SpriteSheetSection soundEnabled={soundEnabled} />

        {/* Section 4: 9 Decorative Assets (PNG with alpha + SVG) */}
        <DecorativeAssetsSection soundEnabled={soundEnabled} />

        {/* Section 5: 4 Interaction Storyboard Scenes */}
        <InteractionScenesSection
          soundEnabled={soundEnabled}
          onLaunchInOverlay={handleLaunchSceneInOverlay}
        />

        {/* Section 6: Interactive Windows Desktop Overlay Simulator */}
        <DesktopOverlaySimulator
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          activeSceneTrigger={sceneTrigger}
        />
      </main>

      <footer className="border-t-[1.5px] border-[#E6D8C3] bg-[#FFFDF8]/60 mt-8">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[#6E4B32]">
          <div>
            <span className="font-serif font-semibold text-[#3A261E]">Christmas Magic Desktop</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>2D Storybook · Полный визуальный комплект для Windows Overlay</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#palette" className="hover:text-[#3A261E] transition-colors whitespace-nowrap">
              Палитра
            </a>
            <a href="#characters" className="hover:text-[#3A261E] transition-colors whitespace-nowrap">
              Персонажи
            </a>
            <a href="#sprites" className="hover:text-[#3A261E] transition-colors whitespace-nowrap">
              Спрайты
            </a>
            <a href="#decor" className="hover:text-[#3A261E] transition-colors whitespace-nowrap">
              Декор
            </a>
            <a href="#overlay" className="hover:text-[#3A261E] transition-colors whitespace-nowrap">
              Оверлей
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
