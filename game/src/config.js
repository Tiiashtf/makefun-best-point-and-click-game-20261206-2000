// config.js — every tunable number, colour and hotspot of Wren & the Last Light.
// One place holds the tuning so the rest of the game never hard-codes a coordinate.
export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#1b2a52',
  skyMid: '#4a5a8a',
  skyLow: '#e0784a',
  seaDeep: '#274b63',
  seaLight: '#3f7d99',
  cliff: '#5d4a3a',
  cliffDark: '#463626',
  grass: '#4d6b3a',
  grassLight: '#6d8a4d',
  towerWhite: '#f2e8d5',
  towerRed: '#b8452f',
  cottageWall: '#e8d9b0',
  cottageRoof: '#8a4a35',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  lampGlow: '#ffd97a',
  lampBeam: 'rgba(255, 217, 122, 0.28)',
  ink: '#241d18',
  parchment: '#f7ecd2',
  parchmentDark: '#e0cda2',
  uiBar: 'rgba(20, 16, 28, 0.88)',
  uiEdge: '#c9a86a',
  accent: '#ffcf6e',
  wrenCoat: '#2f6db3',
  wrenScarf: '#d94f3d',
  bramCoat: '#4a6b8a',
  bramBeard: '#e8e4da',
};

export const WALK = {
  speed: 170, // px per second on the ground
  groundTop: 548, // highest y Wren's feet may stand on
  groundBottom: 648, // lowest y Wren's feet may stand on
  minX: 60,
  maxX: 1220,
};

// Hotspots: rectangles in world coordinates, each with the verb the cursor shows,
// the line Wren says when she looks, and where she stands to use it.
export const HOTSPOTS = [
  {
    id: 'bram', label: 'Old Bram', verb: 'Talk',
    rect: { x: 268, y: 470, w: 96, h: 140 },
    stand: { x: 392, y: 606 },
    look: 'Old Bram, keeper of this light for forty years. His beard is whiter than the tower.',
  },
  {
    id: 'flowerpot', label: 'Flowerpot', verb: 'Look',
    rect: { x: 356, y: 540, w: 64, h: 62 },
    stand: { x: 388, y: 606 },
    look: 'A clay pot of brave little marigolds. Something glints under the leaves…',
  },
  {
    id: 'door', label: 'Lamp-room door', verb: 'Open',
    rect: { x: 946, y: 452, w: 92, h: 128 },
    stand: { x: 992, y: 606 },
    look: 'The iron door to the winding stair. Locked tight, and the keyhole is shaped like a gull.',
  },
  {
    id: 'lamp', label: 'The great lamp', verb: 'Look',
    rect: { x: 952, y: 66, w: 96, h: 96 },
    stand: { x: 992, y: 606 },
    look: 'The great lamp, cold and dark. Without it, the ships out there are sailing blind.',
  },
  {
    id: 'telescope', label: 'Telescope', verb: 'Look',
    rect: { x: 600, y: 478, w: 84, h: 96 },
    stand: { x: 642, y: 606 },
    look: 'Bram’s brass telescope. Through it, the sea road home is only a smudge of grey.',
  },
  {
    id: 'noticeboard', label: 'Notice board', verb: 'Read',
    rect: { x: 470, y: 452, w: 72, h: 110 },
    stand: { x: 506, y: 606 },
    look: '“LOST: one lighthouse cat, answers to Mackerel. REWARD: a warm supper.”',
  },
  {
    id: 'cottage', label: 'Keeper’s cottage', verb: 'Look',
    rect: { x: 96, y: 380, w: 240, h: 180 },
    stand: { x: 340, y: 606 },
    look: 'The keeper’s cottage. Smoke curls from the chimney — someone kept the kettle on.',
  },
];

export const ITEMS = {
  oil: { id: 'oil', name: 'Lamp oil', blurb: 'A tin of lamp oil, sloshing half full.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, dry as bone.' },
  key: { id: 'key', name: 'Brass key', blurb: 'A brass key shaped like a gull.' },
};

export const WIN_TEXT = {
  title: 'THE LIGHT IS BACK',
  line: 'The beam sweeps out over the sea road — and somewhere out there, a ship turns for home.',
};
