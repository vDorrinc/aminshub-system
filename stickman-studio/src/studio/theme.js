// Shared look of every Stickman Short. Change here, not inside components.
export const W = 1080, H = 1920, FPS = 30;
export const FLOOR = 1500;                 // ground line: actors stand on it by default
export const ACTOR = 1.45, PROP = 1.35;    // default sizes: a standing character is about 610 px tall
export const INK = '#1d1d24';
export const SKIN = '#fffaf2';
export const FONT = "'Segoe UI Black','Arial Black',Impact,sans-serif";
export const SAFE = { top: 250, bottom: 1560, left: 70, right: 930 };   // text stays inside: bottom 360 px and the right edge belong to the app buttons
export const PALETTE = {
  blue: '#3d7bf0', red: '#ef4a4a', green: '#2fb36b', yellow: '#f5c234', purple: '#8b5cf6',
  orange: '#f2843a', pink: '#ec5fa4', teal: '#14b8a6', grey: '#8a8f98', brown: '#8b5a35', brandGreen: '#072016', gold: '#E7C037',
};
// Amin's Hub brand kit: deep green + gold + white. Captions, labels and the logo use it in every Short.
export const BRAND = { green: '#072016', gold: '#E7C037', white: '#ffffff' };
export const HIGHLIGHT = BRAND.gold;
export const color = (c) => PALETTE[c] || c;
