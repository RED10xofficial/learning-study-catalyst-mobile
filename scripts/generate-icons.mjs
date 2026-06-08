/**
 * Derives Expo icon assets from appstore.png (iOS) and playstore.png (Android).
 * Run: npm run icons
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const imagesDir = path.join(root, 'assets/images');
const appstore = path.join(imagesDir, 'appstore.png');
const playstore = path.join(imagesDir, 'playstore.png');
const SIZE = 1024;
const ANDROID_BG = { r: 8, g: 16, b: 32, alpha: 1 };

async function write(file, pipeline) {
  await pipeline.toFile(file);
  console.log('wrote', path.relative(root, file));
}

async function main() {
  if (!fs.existsSync(appstore)) throw new Error(`Missing ${appstore}`);
  if (!fs.existsSync(playstore)) throw new Error(`Missing ${playstore}`);

  await write(
    path.join(imagesDir, 'icon.png'),
    sharp(appstore).resize(SIZE, SIZE, { fit: 'cover' }).png(),
  );

  await write(
    path.join(imagesDir, 'android-icon-foreground.png'),
    sharp(playstore).resize(SIZE, SIZE, { fit: 'cover' }).png(),
  );

  await write(
    path.join(imagesDir, 'android-icon-background.png'),
    sharp({
      create: {
        width: SIZE,
        height: SIZE,
        channels: 4,
        background: ANDROID_BG,
      },
    }).png(),
  );

  await write(
    path.join(imagesDir, 'android-icon-monochrome.png'),
    sharp(playstore).resize(SIZE, SIZE, { fit: 'cover' }).greyscale().png(),
  );

  await write(
    path.join(imagesDir, 'favicon.png'),
    sharp(appstore).resize(48, 48, { fit: 'cover' }).png(),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
