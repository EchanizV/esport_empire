// Install the exact PNG embedded in the supplied Imperial Neon prototype,
// or a standalone PNG. No recolouring, cropping, network or dependencies.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';
const file = process.argv[2];
if (!file) {
    console.error('Usage : npm run branding:install -- "chemin/Esport_Empire_Maquettes.html"');
    process.exit(1);
}
let png;
if (extname(file).toLowerCase() === '.html') {
    const html = await readFile(file, 'utf8');
    const embedded = html.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);
    if (!embedded) throw Error('Aucun PNG intégré trouvé dans les maquettes.');
    png = Buffer.from(embedded[1], 'base64');
} else if (extname(file).toLowerCase() === '.png') {
    png = await readFile(file);
} else throw Error('Fichier HTML ou PNG attendu.');
if (png.length < 45 || png.length > 10 * 1024 * 1024 || !png.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || png.toString('ascii', 12, 16) !== 'IHDR') throw Error('PNG invalide.');
const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
if (!width || !height || width > 4096 || height > 4096) throw Error('Dimensions PNG invalides.');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Esport Empire"><image width="${width}" height="${height}" href="data:image/png;base64,${png.toString('base64')}"/></svg>\n`;
await writeFile(fileURLToPath(new URL('../apps/web/src/assets/imperial-neon/logo.svg', import.meta.url)), svg);
console.log(`Logo officiel installé (${width} × ${height}), octets PNG conservés.`);
