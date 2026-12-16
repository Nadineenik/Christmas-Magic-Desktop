import JSZip from 'jszip';
import selfRaw from './exportSourceCode.ts?raw';

export async function exportSourceCodeZip(): Promise<void> {
  const zip = new JSZip();

  const rawModules = import.meta.glob(
    [
      '/package.json',
      '/index.html',
      '/tsconfig.json',
      '/vite.config.ts',
      '/metadata.json',
      '/README.md',
      '/.gitignore',
      '/electron/**/*.cjs',
      '/src/**/*.ts',
      '/src/**/*.tsx',
      '/src/**/*.css',
    ],
    { query: '?raw', import: 'default' }
  ) as Record<string, () => Promise<string>>;

  for (const [filePath, loader] of Object.entries(rawModules)) {
    const content = await loader();
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
    zip.file(cleanPath, content);
  }

  // Explicitly include this file since import.meta.glob omits the calling module
  zip.file('src/utils/exportSourceCode.ts', selfRaw);

  // Include generated winter desktop wallpaper binary if reachable
  try {
    const resp = await fetch('/src/assets/images/winter_desktop_wallpaper_1797335521834.jpg');
    if (resp.ok) {
      const buf = await resp.arrayBuffer();
      zip.file('src/assets/images/winter_desktop_wallpaper_1797335521834.jpg', buf);
    }
  } catch {
    // Fallback gradient is built into DesktopOverlaySimulator
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'christmas-magic-desktop-source.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
