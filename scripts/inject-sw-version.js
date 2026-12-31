const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const buildDir = path.join(__dirname, '..', 'build');
const manifestPath = path.join(buildDir, 'asset-manifest.json');
const swPath = path.join(buildDir, 'sw.js');

if (!fs.existsSync(manifestPath) || !fs.existsSync(swPath)) {
  console.error('Service worker injection failed: build output is missing.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const files = Object.values(manifest.files || {});
const precacheAssets = [...new Set(
  files
    .filter((file) => /\.(js|css)$/.test(file) && !file.endsWith('.map'))
    .map((file) => file.replace(/^\.\//, ''))
)];

const version = crypto
  .createHash('sha256')
  .update(JSON.stringify({ files: manifest.files || {}, entrypoints: manifest.entrypoints || [] }))
  .digest('hex')
  .slice(0, 12);

let sw = fs.readFileSync(swPath, 'utf8');

if (!sw.includes("'__BUILD_VERSION__'") || !sw.includes('/* __PRECACHE_ASSETS__ */ []')) {
  console.error('Service worker injection failed: placeholder tokens were not found.');
  process.exit(1);
}

sw = sw.replace(/'__BUILD_VERSION__'/g, JSON.stringify(version));
sw = sw.replace(
  '/* __PRECACHE_ASSETS__ */ []',
  JSON.stringify(precacheAssets)
);

fs.writeFileSync(swPath, sw);
console.log(`Injected service worker version ${version} with ${precacheAssets.length} precache assets.`);
