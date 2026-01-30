const { spawnSync } = require('child_process');
const path = require('path');

function runJestJson() {
  // Ejecuta Jest vía Node para evitar problemas de rutas con espacios en Windows
  const jestCli = path.join(__dirname, '..', 'node_modules', 'jest', 'bin', 'jest.js');
  const args = [
    jestCli,
    '--config', './test/jest-e2e.json',
    '--runInBand',
    '--json',
    '--outputFile=./test-results/results.json'
  ];
  const res = spawnSync(process.execPath, args, { stdio: 'inherit' });
  const code = typeof res.status === 'number' ? res.status : (typeof res.code === 'number' ? res.code : 1);
  return code;
}

function generateMd() {
  const genBin = path.join(__dirname, 'generate-results-md.js');
  const res = spawnSync(process.execPath, [genBin], { stdio: 'inherit' });
  const code = typeof res.status === 'number' ? res.status : (typeof res.code === 'number' ? res.code : 0);
  return code;
}

(function main(){
  const jestCode = runJestJson();
  generateMd();
  process.exit(jestCode);
})();
