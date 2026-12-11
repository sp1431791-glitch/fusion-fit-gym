// Fusion Fit Gym — single source of truth for page copy, the 3D concept scene
// and the isometric plan view. Anything flagged demo:true is sample content and
// is labelled as such in the interface. Only GYM.facts are confirmed facts.

export const GYM = {
  name: 'Fusion Fit Gym',
  short: 'Fusion Fit',
  area: 'Aishbagh',
  city: 'Lucknow',
  address: 'Ram Leela Ground, Aishbagh Rd, Moti Jheel Colony, Aishbagh, Lucknow, Uttar Pradesh 226004',
  addressShort: 'Ram Leela Ground, Aishbagh Rd',
  phoneDisplay: '98396 64779',
  phoneE164: '+919839664779',
  whatsapp: '919839664779',
  rating: '4.9',
  reviews: '311',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fusion+Fit+Gym+Aishbagh+Lucknow',
  hours: '6:00 am – 10:00 pm, all days',
  hoursNote: 'Hours as listed publicly. Confirm with the gym before visiting.'
};

// Hall envelope in metres. x: -w/2..w/2, z: -d/2..d/2, y: 0..h
export const HALL = { w: 22, d: 14, h: 4.15 };

// Camera views: position and look-at target, in metres.
export const VIEWS = {
  overview:   { pos: [1.2, 12.4, 21.0], target: [0.0, 0.2, -1.0], fov: 42 },
  overviewPortrait: { pos: [23.5, 11.0, 1.2], target: [-1.5, 0.5, -0.6], fov: 56 },
  reception:  { pos: [-5.0, 2.05, 6.3], target: [-9.6, 1.15, 3.5], fov: 62 },
  strength:   { pos: [3.4, 2.05, 1.3],  target: [-1.2, 1.10, -5.2], fov: 62 },
  cardio:     { pos: [-3.3, 2.15, 1.5],  target: [0.9, 0.95, 6.1],  fov: 64 },
  functional: { pos: [2.6, 2.05, 2.2],  target: [7.6, 1.00, 4.8],   fov: 62 },
  locker:     { pos: [-6.2, 2.05, 0.3],  target: [-10.0, 1.15, -4.6], fov: 62 }
};

export const ZONES = [
  {
    id: 'reception',
    name: 'Reception',
    kicker: 'Arrival',
    blurb: 'Front desk, waiting bench and a clear sightline into the training floor. The first ten seconds decide how the room feels.',
    rect: { x: -11, z: 0, w: 6.5, d: 7 },
    demo: true
  },
  {
    id: 'locker',
    name: 'Lockers',
    kicker: 'Changing',
    blurb: 'Locker banks and benches set back from the floor, with the washroom door out of the main sightline.',
    rect: { x: -11, z: -7, w: 6.5, d: 7 },
    demo: true
  },
  {
    id: 'strength',
    name: 'Strength',
    kicker: 'Iron',
    blurb: 'Racks along the back wall, benches on the open floor, a dumbbell wall and a mirror line that makes the room read twice its size.',
    rect: { x: -4.5, z: -7, w: 15.5, d: 7 },
    demo: true
  },
  {
    id: 'cardio',
    name: 'Cardio',
    kicker: 'Conditioning',
    blurb: 'A treadmill row facing daylight, bikes and a rower behind it, close enough to the floor to keep the energy shared.',
    rect: { x: -4.5, z: 0, w: 8, d: 7 },
    demo: true
  },
  {
    id: 'functional',
    name: 'Functional',
    kicker: 'Open floor',
    blurb: 'Turf strip, rig and kettlebells at the open end of the room, where classes and one-to-one coaching can run without crossing the weights.',
    rect: { x: 3.5, z: 0, w: 7.5, d: 7 },
    demo: true
  }
];

// Equipment placement. kind maps to a builder in scene3d.js and to a footprint
// in PLAN_SIZE. rot is rotation about Y in radians.
export const EQUIPMENT = [
  // Reception
  { id: 'desk', kind: 'desk', zone: 'reception', x: -8.6, z: 4.4, rot: 0 },
  { id: 'bench-wait', kind: 'bench', zone: 'reception', x: -10.3, z: 1.6, rot: Math.PI / 2 },
  { id: 'sign', kind: 'sign', zone: 'strength', x: 6.6, z: -6.88, rot: 0 },

  // Lockers
  { id: 'lockers-w', kind: 'lockers', zone: 'locker', x: -10.55, z: -4.4, rot: Math.PI / 2 },
  { id: 'locker-bench-1', kind: 'bench', zone: 'locker', x: -8.0, z: -3.0, rot: Math.PI / 2 },
  { id: 'locker-bench-2', kind: 'bench', zone: 'locker', x: -8.0, z: -5.6, rot: Math.PI / 2 },

  // Strength
  { id: 'rack-1', kind: 'rack', zone: 'strength', x: -2.4, z: -5.2, rot: 0 },
  { id: 'rack-2', kind: 'rack', zone: 'strength', x: 1.0, z: -5.2, rot: 0 },
  { id: 'bench-1', kind: 'benchpress', zone: 'strength', x: -2.4, z: -2.1, rot: 0 },
  { id: 'bench-2', kind: 'benchpress', zone: 'strength', x: 1.0, z: -2.1, rot: 0 },
  { id: 'cable', kind: 'cable', zone: 'strength', x: 6.4, z: -5.3, rot: 0 },
  { id: 'dumbbells', kind: 'dumbbellrack', zone: 'strength', x: 10.35, z: -3.2, rot: -Math.PI / 2 },
  { id: 'plates', kind: 'platetree', zone: 'strength', x: 4.0, z: -4.4, rot: 0 },
  { id: 'mirror', kind: 'mirror', zone: 'strength', x: 1.0, z: -6.9, rot: 0 },

  // Cardio
  { id: 'tread-1', kind: 'treadmill', zone: 'cardio', x: -3.3, z: 6.0, rot: Math.PI },
  { id: 'tread-2', kind: 'treadmill', zone: 'cardio', x: -1.3, z: 6.0, rot: Math.PI },
  { id: 'tread-3', kind: 'treadmill', zone: 'cardio', x: 0.7, z: 6.0, rot: Math.PI },
  { id: 'tread-4', kind: 'treadmill', zone: 'cardio', x: 2.7, z: 6.0, rot: Math.PI },
  { id: 'bike-1', kind: 'bike', zone: 'cardio', x: 2.4, z: 3.4, rot: -Math.PI / 2 },
  { id: 'bike-2', kind: 'bike', zone: 'cardio', x: 2.4, z: 2.0, rot: -Math.PI / 2 },
  { id: 'rower', kind: 'rower', zone: 'cardio', x: -2.6, z: 2.9, rot: Math.PI / 2 },

  // Functional
  { id: 'turf', kind: 'turf', zone: 'functional', x: 7.2, z: 5.0, rot: 0 },
  { id: 'rig', kind: 'rig', zone: 'functional', x: 7.2, z: 1.4, rot: 0 },
  { id: 'kettlebells', kind: 'kettlebellrack', zone: 'functional', x: 10.3, z: 3.3, rot: -Math.PI / 2 },
  { id: 'mats', kind: 'mats', zone: 'functional', x: 4.3, z: 3.0, rot: 0 }
];

// Interactive markers. Position is in metres in the scene.
export const HOTSPOTS = [
  { id: 'hs-desk', zone: 'reception', label: 'Front desk', pos: [-8.6, 1.55, 4.4],
    note: 'A single counter facing the door, with the till and a screen the member never has to lean around.' },
  { id: 'hs-wait', zone: 'reception', label: 'Waiting bench', pos: [-10.2, 1.15, 1.6],
    note: 'Seating for two, out of the walking line between the door and the floor.' },
  { id: 'hs-lockers', zone: 'locker', label: 'Locker banks', pos: [-10.4, 1.75, -4.4],
    note: 'Two banks of ten, set back so changing never happens in front of the floor.' },
  { id: 'hs-rack', zone: 'strength', label: 'Power racks', pos: [-0.7, 2.15, -5.2],
    note: 'Two racks side by side, plate storage on the uprights and a shared pull-up bar between them.' },
  { id: 'hs-bench', zone: 'strength', label: 'Bench stations', pos: [-0.7, 1.65, -2.1],
    note: 'Bench and incline stations on the open floor, spaced so a spotter can stand behind each.' },
  { id: 'hs-cable', zone: 'strength', label: 'Cable crossover', pos: [6.4, 2.0, -5.3],
    note: 'One crossover with two weight stacks, facing the mirror wall so form is visible from the working side.' },
  { id: 'hs-db', zone: 'strength', label: 'Dumbbell wall', pos: [10.2, 1.6, -3.2],
    note: 'Three tiers on the east wall, heaviest at chest height so nothing heavy is lifted off the floor.' },
  { id: 'hs-mirror', zone: 'strength', label: 'Mirror line', pos: [1.0, 1.9, -6.8],
    note: 'A full-height mirror run along the back wall. It doubles the room without adding a metre.' },
  { id: 'hs-tread', zone: 'cardio', label: 'Treadmill row', pos: [-1.3, 1.75, 6.0],
    note: 'Four treadmills in a row facing daylight, each with a clear step-off behind it.' },
  { id: 'hs-bikes', zone: 'cardio', label: 'Bikes', pos: [2.4, 1.35, 2.7],
    note: 'Two upright bikes on the east edge of the cardio floor, set back from the walkway.' },
  { id: 'hs-rig', zone: 'functional', label: 'Functional rig', pos: [7.2, 2.55, 1.4],
    note: 'A wall-mounted rig for pull-ups, rings and band work, clear of the weights floor.' },
  { id: 'hs-turf', zone: 'functional', label: 'Turf strip', pos: [7.2, 1.15, 5.0],
    note: 'Six metres of turf for sledges, carries and warm-ups, with the rig at one end.' },
  { id: 'hs-kb', zone: 'functional', label: 'Kettlebell rack', pos: [10.2, 1.2, 3.3],
    note: 'Three tiers, loaded by weight, right beside the turf so nothing is carried across the room.' }
];

// Plan-view footprints per equipment kind: width (x), depth (z), height, tone.
export const PLAN_SIZE = {
  desk:          { w: 3.2, d: 1.0, h: 1.05, tone: 'steel' },
  bench:         { w: 1.8, d: 0.55, h: 0.45, tone: 'steel' },
  lockers:       { w: 4.2, d: 0.5, h: 1.95, tone: 'steel' },
  rack:          { w: 1.35, d: 1.35, h: 2.4, tone: 'iron' },
  benchpress:    { w: 1.3, d: 1.9, h: 1.2, tone: 'iron' },
  cable:         { w: 3.2, d: 0.7, h: 2.3, tone: 'iron' },
  dumbbellrack:  { w: 3.6, d: 0.6, h: 1.3, tone: 'iron' },
  platetree:     { w: 0.8, d: 0.8, h: 1.4, tone: 'iron' },
  mirror:        { w: 8.0, d: 0.08, h: 2.7, tone: 'glass' },
  treadmill:     { w: 0.95, d: 1.95, h: 1.35, tone: 'iron' },
  bike:          { w: 0.7, d: 1.2, h: 1.3, tone: 'iron' },
  rower:         { w: 0.6, d: 2.2, h: 0.6, tone: 'iron' },
  turf:          { w: 6.4, d: 3.0, h: 0.04, tone: 'turf' },
  rig:           { w: 6.0, d: 0.6, h: 2.6, tone: 'iron' },
  kettlebellrack:{ w: 2.4, d: 0.6, h: 1.2, tone: 'iron' },
  mats:          { w: 1.4, d: 1.0, h: 0.5, tone: 'turf' },
  sign:          { w: 3.2, d: 0.05, h: 0.6, tone: 'glass' }
};

export const PLANS = [
  {
    id: 'demo-monthly',
    name: 'Monthly',
    cadence: 'Demo plan 01',
    price: 'Price on enquiry',
    lines: ['Access hours to be set by the gym', 'Inclusions to be confirmed', 'Joining fee: to be confirmed'],
    demo: true
  },
  {
    id: 'demo-quarterly',
    name: 'Quarterly',
    cadence: 'Demo plan 02',
    price: 'Price on enquiry',
    lines: ['Access hours to be set by the gym', 'Inclusions to be confirmed', 'Joining fee: to be confirmed'],
    demo: true
  },
  {
    id: 'demo-annual',
    name: 'Annual',
    cadence: 'Demo plan 03',
    price: 'Price on enquiry',
    lines: ['Access hours to be set by the gym', 'Inclusions to be confirmed', 'Joining fee: to be confirmed'],
    demo: true
  }
];

export const COACH_SLOTS = [
  { id: 'coach-1', label: 'Coach 01' },
  { id: 'coach-2', label: 'Coach 02' },
  { id: 'coach-3', label: 'Coach 03' }
];

export const FAQ = [
  {
    q: 'Is this the gym’s real floor plan?',
    a: 'No. The 3D explorer is a concept visualisation built for this proposal: every wall and machine in it is generated in the browser. The gym’s actual layout and equipment are confirmed by the owner.'
  },
  {
    q: 'Are the prices and plans real?',
    a: 'Not yet. The plan cards are placeholders marked DEMO. Fusion Fit Gym sets the real plans, prices and inclusions, and they will be published once confirmed.'
  },
  {
    q: 'Where is the gym?',
    a: GYM.address + '.'
  },
  {
    q: 'How do I join or ask about a trial?',
    a: 'Call or message ' + GYM.phoneDisplay + '. The enquiry form on this page opens WhatsApp with your message ready to send.'
  }
];
