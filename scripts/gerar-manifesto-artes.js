const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ARTES_DIR = path.join(ROOT, 'www', 'artes');
const OUT_JS = path.join(ROOT, 'www', 'artes-manifest.js');
const OUT_JSON = path.join(ROOT, 'www', 'artes-manifest.json');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

// Cores e miniaturas são calculadas pelo script Python; aqui apenas as preservamos.
function loadExistingEntries() {
  const byUrl = new Map();
  try {
    const previous = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    for (const list of Object.values(previous)) {
      for (const entry of list) if (entry && entry.url) byUrl.set(entry.url, entry);
    }
  } catch (e) {
    // Primeiro uso: ainda não há manifesto
  }
  return byUrl;
}

function buildManifest() {
  const manifest = {};
  const existing = loadExistingEntries();

  if (!fs.existsSync(ARTES_DIR)) {
    fs.mkdirSync(ARTES_DIR, { recursive: true });
  }

  const entries = fs.readdirSync(ARTES_DIR, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const theme = entry.name;
    const themeDir = path.join(ARTES_DIR, theme);
    const files = fs
      .readdirSync(themeDir, { withFileTypes: true })
      .filter((f) => f.isFile() && IMAGE_EXTS.has(path.extname(f.name).toLowerCase()))
      .map((f) => f.name)
      .sort(collator.compare)
      .map((name) => `./artes/${theme}/${encodeURIComponent(name)}`)
      .map((url) => existing.get(url) || url);

    manifest[theme] = files;
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  const jsContent =
    '// Arquivo gerado automaticamente por scripts/gerar-manifesto-artes.js\n' +
    'window.ARTES_MANIFEST = ' +
    JSON.stringify(manifest, null, 2) +
    ';\n';
  fs.writeFileSync(OUT_JS, jsContent, 'utf8');

  const total = Object.values(manifest).reduce((sum, list) => sum + list.length, 0);
  console.log(`Manifesto atualizado: ${Object.keys(manifest).length} temas, ${total} imagens.`);
}

buildManifest();
