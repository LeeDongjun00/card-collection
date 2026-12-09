import { CAST_ASSETS } from '../hamster.js';

export const WEB_FILES = [
  'index.html',
  'app.js', 'card-hold.js', 'duel.js', 'feedback.js', 'games.js', 'hamster.js',
  'motion.js', 'room-client.js', 'together.js', 'visuals.js',
  'styles.css', 'artwork.css', 'character.css', 'together.css',
  'vendor/qrcode.mjs', 'assets/card-room.webp', ...CAST_ASSETS,
];

export const BUNDLED_FILES = [...WEB_FILES, 'vendor/qrcode-LICENSE'];
