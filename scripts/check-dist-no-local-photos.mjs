import fs from 'node:fs';
import path from 'node:path';

const distLocal = path.resolve('dist/local-photos');
if (fs.existsSync(distLocal)) {
  fs.rmSync(distLocal, { recursive: true, force: true });
}
if (fs.existsSync(distLocal)) {
  console.error('ERROR: dist/local-photos/ must not exist in production build!');
  process.exit(1);
}
console.log('Verified: dist/ contains no local-photos.');
