import fs from 'node:fs';
import path from 'node:path';

const lucideDir = path.resolve('node_modules/lucide-react/dist/esm/icons');

const ICON_MAP = {
  'fa-hourglass-half': 'hourglass',
  'fa-calendar-days': 'calendar-days',
  'fa-calendar': 'calendar',
  'fa-calendar-check': 'calendar-check',
  'fa-calendar-day': 'calendar',
  'fa-calendar-plus': 'calendar-plus',
  'fa-language': 'languages',
  'fa-calculator': 'calculator',
  'fa-book-open': 'book-open',
  'fa-book-bookmark': 'book-marked',
  'fa-moon': 'moon',
  'fa-sun': 'sun',
  'fa-bars': 'menu',
  'fa-xmark': 'x',
  'fa-bolt': 'zap',
  'fa-magnifying-glass': 'search',
  'fa-arrow-right': 'arrow-right',
  'fa-arrow-left': 'arrow-left',
  'fa-right-left': 'arrow-right-left',
  'fa-arrow-right-arrow-left': 'arrow-right-left',
  'fa-arrows-rotate': 'refresh-cw',
  'fa-rotate': 'rotate-cw',
  'fa-chevron-down': 'chevron-down',
  'fa-chevron-left': 'chevron-left',
  'fa-chevron-right': 'chevron-right',
  'fa-chevron-up': 'chevron-up',
  'fa-cake-candles': 'cake',
  'fa-star': 'star',
  'fa-star-and-crescent': 'moon-star',
  'fa-keyboard': 'keyboard',
  'fa-list-ol': 'list-ordered',
  'fa-list': 'list',
  'fa-font': 'type',
  'fa-file-invoice-dollar': 'receipt',
  'fa-file-contract': 'file-text',
  'fa-business-time': 'briefcase',
  'fa-briefcase': 'briefcase',
  'fa-money-bill-transfer': 'banknote',
  'fa-umbrella-beach': 'umbrella',
  'fa-clock': 'clock',
  'fa-baby': 'baby',
  'fa-shield-halved': 'shield',
  'fa-envelope': 'mail',
  'fa-location-dot': 'map-pin',
  'fa-location-crosshairs': 'crosshair',
  'fa-globe': 'globe',
  'fa-download': 'download',
  'fa-gamepad': 'gamepad-2',
  'fa-newspaper': 'newspaper',
  'fa-pen-nib': 'pen-tool',
  'fa-closed-captioning': 'captions',
  'fa-puzzle-piece': 'puzzle',
  'fa-church': 'church',
  'fa-circle-check': 'circle-check',
  'fa-circle-info': 'info',
  'fa-circle-question': 'circle-question-mark',
  'fa-copy': 'copy',
  'fa-clone': 'copy-plus',
  'fa-delete-left': 'delete',
  'fa-dollar-sign': 'dollar-sign',
  'fa-euro-sign': 'euro',
  'fa-sterling-sign': 'pound-sterling',
  'fa-indian-rupee-sign': 'indian-rupee',
  'fa-yen-sign': 'japanese-yen',
  'fa-equals': 'equal',
  'fa-mars': 'mars',
  'fa-venus': 'venus',
  'fa-venus-mars': 'venus-and-mars',
  'fa-minus': 'minus',
  'fa-scissors': 'scissors',
  'fa-trash': 'trash-2',
  'fa-broom': 'eraser',
  'fa-volume-high': 'volume-2',
  'fa-volume-low': 'volume-1',
  'fa-volume-xmark': 'volume-x',
  'fa-wifi': 'wifi',
  'fa-user-lock': 'lock',
  'fa-arrow-down-1-9': 'arrow-down-0-1',
  'fa-arrow-down-a-z': 'arrow-down-a-z',
  'fa-arrow-up-wide-narrow': 'arrow-up-wide-narrow',
  'fa-arrow-up-wide-short': 'arrow-up-wide-narrow',
  'fa-mobile-screen': 'smartphone',
  'fa-trophy': 'trophy',
  'fa-heart': 'heart',
  'fa-lightbulb': 'lightbulb',
  'fa-share-nodes': 'share-2',
  'fa-landmark': 'landmark',
  'fa-mug-hot': 'coffee',
  'fa-scroll': 'scroll-text',
  'fa-fire': 'flame',
  'fa-compass': 'compass',
  'fa-check': 'check',
  'fa-play': 'play',
};

const BRAND_SYMBOLS = {
  'fa-github': '<symbol id="fa-github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></symbol>',
  'fa-android': '<symbol id="fa-android" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M17.523 15.341a.96.96 0 1 1-.001-1.92.96.96 0 0 1 .001 1.92m-11.046 0a.96.96 0 1 1-.001-1.92.96.96 0 0 1 .001 1.92m11.39-5.78 1.995-3.455a.416.416 0 0 0-.152-.567.416.416 0 0 0-.568.152L17.122 9.19C15.588 8.49 13.847 8.1 12 8.1s-3.588.39-5.122 1.09L4.858 5.691a.416.416 0 0 0-.568-.152.416.416 0 0 0-.152.567l1.995 3.455C2.688 11.429.406 14.92 0 19h24c-.406-4.08-2.688-7.571-6.133-9.439"/></symbol>',
  'fa-google-play': '<symbol id="fa-google-play" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M3.61 1.814A1.5 1.5 0 0 0 3 3.035v17.93a1.5 1.5 0 0 0 .61 1.22l.08.06 10.04-10.04v-.24L3.69 1.755l-.08.059Zm13.47 6.89-3.35 3.35v.24l3.35 3.35.075-.043 3.968-2.255c1.132-.643 1.132-1.695 0-2.338l-3.968-2.255-.075-.049Zm.075 6.747-3.425-3.425-9.84 9.84c.365.387.97.434 1.653.046l11.612-6.461Zm0-6.902L5.543 2.088C4.86 1.7 4.255 1.747 3.89 2.134l9.84 9.84 3.425-3.425Z"/></symbol>',
};

import { pathToFileURL } from 'node:url';

async function extractNodes(lucideName) {
  const filePath = path.join(lucideDir, `${lucideName}.js`);
  const mod = await import(pathToFileURL(filePath).href);
  const nodes = mod.__iconNode;
  if (!Array.isArray(nodes)) throw new Error(`Could not load __iconNode from ${lucideName}`);
  return nodes
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs)
        .filter(([k]) => k !== 'key')
        .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
        .join(' ');
      return `<${tag} ${attrStr}/>`;
    })
    .join('');
}

const symbols = [];
for (const [faName, lucideName] of Object.entries(ICON_MAP)) {
  const body = await extractNodes(lucideName);
  symbols.push(`  <symbol id="${faName}" viewBox="0 0 24 24">${body}</symbol>`);
}
for (const [faName, sym] of Object.entries(BRAND_SYMBOLS)) {
  symbols.push(`  ${sym}`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join('\n')}\n</svg>\n`;
fs.writeFileSync('images/icons.svg', svg, 'utf8');
console.log(`Generated images/icons.svg with ${symbols.length} symbols (${Buffer.byteLength(svg)} bytes).`);
