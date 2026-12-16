import JSZip from 'jszip';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ANIMATION_POSES,
  CHARACTER_SPECS,
  DECORATIVE_ASSETS,
  EXPRESSION_OPTIONS,
  PALETTE_SWATCHES,
} from '../data/styleGuideData';
import { StorybookCharacterSprite } from '../components/StorybookCharacters';
import { DecorativeSprite } from '../components/DecorativeAssets';

function ensureXmlns(svgMarkup: string, width?: number, height?: number): string {
  let out = svgMarkup;
  if (!out.includes('xmlns="http://www.w3.org/2000/svg"')) {
    out = out.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  }
  if (width !== undefined && height !== undefined) {
    out = out
      .replace(/\swidth="[^"]*"/, '')
      .replace(/\sheight="[^"]*"/, '')
      .replace('<svg ', `<svg width="${width}" height="${height}" `);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${out}`;
}

function extractSvgInner(svgMarkup: string): string {
  const start = svgMarkup.indexOf('>');
  const end = svgMarkup.lastIndexOf('</svg>');
  if (start === -1 || end === -1) return '';
  return svgMarkup.slice(start + 1, end);
}

async function svgMarkupToPngBlob(
  svgMarkup: string,
  width: number,
  height: number
): Promise<Blob | null> {
  const normalized = ensureXmlns(svgMarkup, width, height);
  const svgBlob = new Blob([normalized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = (e) => reject(e);
      el.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportFullAssetPackZip(
  onProgress?: (percent: number) => void
): Promise<void> {
  const zip = new JSZip();
  const totalSteps =
    1 + // palette
    1 + // character sheet
    CHARACTER_SPECS.length + // base 512px chars
    CHARACTER_SPECS.length * EXPRESSION_OPTIONS.length + // expressions
    CHARACTER_SPECS.length * ANIMATION_POSES.length + // sprite sheets
    DECORATIVE_ASSETS.length; // decor

  let completed = 0;
  const tick = () => {
    completed += 1;
    onProgress?.(Math.min(99, Math.round((completed / totalSteps) * 100)));
  };

  // 1. Palette CSS & JSON
  const paletteFolder = zip.folder('01_palette');
  if (paletteFolder) {
    const cssVars = PALETTE_SWATCHES.map(
      (s) => `  ${s.cssVar}: ${s.hex}; /* ${s.name} — ${s.role} */`
    ).join('\n');
    paletteFolder.file(
      'christmas-magic-palette.css',
      `:root {\n  --color-paper: #FBF6EC;\n  --color-card: #FFFDF8;\n  --color-border: #E6D8C3;\n  --color-ink-muted: #6E4B32;\n${cssVars}\n}\n`
    );
    paletteFolder.file(
      'christmas-magic-palette.json',
      JSON.stringify(
        {
          project: 'Christmas Magic Desktop',
          style: '2D Storybook · Windows Overlay',
          palette: PALETTE_SWATCHES,
        },
        null,
        2
      )
    );
  }
  tick();

  // 2. Unified Character Sheet
  const sheetFolder = zip.folder('02_character_sheet');
  if (sheetFolder) {
    const cellW = 260;
    const sheetH = 340;
    const totalW = cellW * CHARACTER_SPECS.length;
    const groups = CHARACTER_SPECS.map((spec, idx) => {
      const markup = renderToStaticMarkup(
        <StorybookCharacterSprite
          id={spec.id}
          pose="idle"
          expression="smile"
          frame={0}
          height={280}
          showGrain={false}
        />
      );
      const inner = extractSvgInner(markup);
      const scale = spec.scalePercent / 100;
      const charH = 280 * scale;
      const yOffset = 300 - charH;
      const xOffset = idx * cellW + (cellW - 240 * scale) / 2;
      return `<g transform="translate(${xOffset}, ${yOffset}) scale(${scale})">${inner}</g>`;
    }).join('\n');

    const sheetSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${sheetH}" viewBox="0 0 ${totalW} ${sheetH}">${groups}</svg>`;
    sheetFolder.file('character_sheet.svg', ensureXmlns(sheetSvg));
    const sheetPng = await svgMarkupToPngBlob(sheetSvg, totalW * 2, sheetH * 2);
    if (sheetPng) sheetFolder.file('character_sheet.png', sheetPng);
  }
  tick();

  // 3. Individual Characters (512px) + Expressions (256px)
  const charsFolder = zip.folder('03_characters');
  const exprFolder = charsFolder?.folder('expressions');
  for (const spec of CHARACTER_SPECS) {
    const baseMarkup = renderToStaticMarkup(
      <StorybookCharacterSprite
        id={spec.id}
        pose="idle"
        expression="smile"
        frame={0}
        height={280}
        showGrain={false}
      />
    );
    charsFolder?.file(`${spec.id}.svg`, ensureXmlns(baseMarkup, 240, 280));
    const png512 = await svgMarkupToPngBlob(baseMarkup, 440, 512);
    if (png512) charsFolder?.file(`${spec.id}_512.png`, png512);
    tick();

    for (const exp of EXPRESSION_OPTIONS) {
      const expMarkup = renderToStaticMarkup(
        <StorybookCharacterSprite
          id={spec.id}
          pose="idle"
          expression={exp.id}
          frame={0}
          height={280}
          showGrain={false}
        />
      );
      const expPng = await svgMarkupToPngBlob(expMarkup, 220, 256);
      if (expPng) exprFolder?.file(`${spec.id}_${exp.id}_256.png`, expPng);
      tick();
    }
  }

  // 4. Sprite Sheets (4 characters x 8 poses, 4 frames each)
  const spritesFolder = zip.folder('04_sprite_sheets');
  for (const spec of CHARACTER_SPECS) {
    for (const pose of ANIMATION_POSES) {
      const cellW = 240;
      const cellH = 280;
      const totalW = cellW * 4;
      const framesMarkup = [0, 1, 2, 3]
        .map((frameIdx) => {
          const m = renderToStaticMarkup(
            <StorybookCharacterSprite
              id={spec.id}
              pose={pose.id}
              expression="smile"
              frame={frameIdx}
              height={280}
              showGrain={false}
            />
          );
          return `<g transform="translate(${frameIdx * cellW}, 0)">${extractSvgInner(m)}</g>`;
        })
        .join('\n');

      const stripSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${cellH}" viewBox="0 0 ${totalW} ${cellH}">${framesMarkup}</svg>`;
      spritesFolder?.file(`${spec.id}_${pose.id}_4x.svg`, ensureXmlns(stripSvg));
      const stripPng = await svgMarkupToPngBlob(stripSvg, totalW, cellH);
      if (stripPng) spritesFolder?.file(`${spec.id}_${pose.id}_4x.png`, stripPng);
      tick();
    }
  }

  // 5. Decorative Assets (SVG + 256px transparent PNG)
  const decorFolder = zip.folder('05_decorative');
  for (const decor of DECORATIVE_ASSETS) {
    const decorMarkup = renderToStaticMarkup(
      <DecorativeSprite id={decor.id} size={120} />
    );
    decorFolder?.file(`${decor.id}.svg`, ensureXmlns(decorMarkup, 120, 120));
    const decorPng = await svgMarkupToPngBlob(decorMarkup, 256, 256);
    if (decorPng) decorFolder?.file(`${decor.id}_256.png`, decorPng);
    tick();
  }

  // README
  zip.file(
    'README.txt',
    [
      'Christmas Magic Desktop — Visual Asset Kit',
      '==========================================',
      '01_palette/          HEX, RGB и CSS-переменные проекта',
      '02_character_sheet/  Общий лист 4 персонажей в едином масштабе',
      '03_characters/       Отдельные персонажи (512 px PNG с альфа-каналом + SVG) и эмоции',
      '04_sprite_sheets/    Спрайт-листы 4x240x280 (8 состояний анимации для каждого персонажа)',
      '05_decorative/       9 декоративных элементов (256 px PNG с альфа-каналом + SVG)',
      '',
      'Относительный масштаб на экране:',
      '  Santa Claus: 100% (~420 px)',
      '  Snowman:      90% (~380 px)',
      '  Tree:         80% (~340 px)',
      '  Reindeer:     75% (~315 px)',
    ].join('\n')
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'christmas-magic-assets.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
