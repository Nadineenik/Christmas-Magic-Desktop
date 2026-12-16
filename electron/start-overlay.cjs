const { execSync, spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

console.log('[Christmas Magic] Сборка оверлея...');
execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

console.log('[Christmas Magic] Запуск поверх рабочего стола...');
const electronBin = require('electron');
const child = spawn(electronBin, [path.join(__dirname, 'main.cjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
