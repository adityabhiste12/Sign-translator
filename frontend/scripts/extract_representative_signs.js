const fs = require('fs');
const path = require('path');

const rawDir = path.resolve(__dirname, '../../backend/data/raw_images');
const outDir = path.resolve(__dirname, '../public/signs');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('Checking raw images at:', rawDir);
console.log('Output directory:', outDir);

const classes = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  'space', 'del', 'nothing'
];

let copied = 0;

for (const cls of classes) {
  const classDir = path.join(rawDir, cls);
  if (!fs.existsSync(classDir)) {
    console.warn(`Class folder not found: ${cls}`);
    continue;
  }

  const files = fs.readdirSync(classDir).filter(f => f.endsWith('.jpg') || f.endsWith('.png'));
  if (files.length === 0) {
    console.warn(`No images found in ${cls}`);
    continue;
  }

  // Look for a clean representative image, preferably index ~100 or first available
  let chosen = files.find(f => f === `${cls}100.jpg` || f === `${cls}50.jpg` || f === `${cls}1.jpg`) || files[0];
  
  const srcPath = path.join(classDir, chosen);
  const destName = cls === 'space' ? 'SPACE.jpg' : `${cls}.jpg`;
  const destPath = path.join(outDir, destName);

  fs.copyFileSync(srcPath, destPath);
  console.log(`Copied ${cls}: ${chosen} -> signs/${destName}`);
  copied++;
}

console.log(`Successfully extracted ${copied} representative sign images to frontend/public/signs/`);
