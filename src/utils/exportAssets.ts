export function downloadSvgElement(svgEl: SVGSVGElement, filename: string): void {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serializer = new XMLSerializer();
  const source = `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`;
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename.endsWith('.svg') ? filename : `${filename}.svg`);
}

export async function downloadSvgAsTransparentPng(
  svgEl: SVGSVGElement,
  filename: string,
  targetWidth: number,
  targetHeight: number
): Promise<void> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(targetWidth));
  clone.setAttribute('height', String(targetHeight));

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await loadImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (pngBlob) {
      triggerDownload(pngBlob, filename.endsWith('.png') ? filename : `${filename}.png`);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadSpriteStripAsPng(
  svgElements: SVGSVGElement[],
  filename: string,
  cellWidth = 240,
  cellHeight = 280
): Promise<void> {
  if (svgElements.length === 0) return;

  const totalWidth = cellWidth * svgElements.length;
  const combined = buildCombinedSpriteSvg(svgElements, cellWidth, cellHeight);
  const svgBlob = new Blob([combined], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await loadImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = totalWidth;
    canvas.height = cellHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, totalWidth, cellHeight);
    ctx.drawImage(img, 0, 0, totalWidth, cellHeight);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (pngBlob) {
      triggerDownload(pngBlob, filename.endsWith('.png') ? filename : `${filename}.png`);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function buildCombinedSpriteSvg(
  svgElements: SVGSVGElement[],
  cellWidth = 240,
  cellHeight = 280
): string {
  const totalWidth = cellWidth * svgElements.length;
  const groups = svgElements
    .map((svg, idx) => `<g transform="translate(${idx * cellWidth}, 0)">${svg.innerHTML}</g>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${cellHeight}" viewBox="0 0 ${totalWidth} ${cellHeight}">
${groups}
</svg>`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
