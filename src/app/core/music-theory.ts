export type HarmonicFunction = 'Tonic' | 'Predominant' | 'Dominant';
export type ScaleType = 'Major' | 'Natural Minor';

export interface Chord {
  degree: number;
  roman: string;
  name: string;
  quality: 'Major' | 'Minor' | 'Diminished';
  notes: string[];
  function: HarmonicFunction;
}

export interface HarmonicTransition {
  from: number;
  to: number;
  relationship: string;
}

const SHARP_KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'];

export const FIFTHS_ORDER = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
export const FOURTHS_ORDER = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'B', 'E', 'A', 'D', 'G'];

const CHROMATIC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const CHROMATIC_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function noteIndex(note: string): number {
  const clean = note.replace(/[mb]/gi, '').replace(/major|minor|diminished/gi, '');
  let index = CHROMATIC_SHARP.indexOf(clean);
  if (index >= 0) return index;
  index = CHROMATIC_FLAT.indexOf(clean);
  return index >= 0 ? index : 0;
}

export function relativeMinor(major: string): string {
  return spellNote((noteIndex(major) + 9) % 12, major);
}

export function spellNote(index: number, context = 'C'): string {
  const preferFlats = FLAT_KEYS.includes(context) || context.includes('b');
  return preferFlats ? CHROMATIC_FLAT[index] : CHROMATIC_SHARP[index];
}

export function transposeNote(note: string, tonic: string): string {
  return spellNote(noteIndex(note), tonic);
}

export function getScale(tonic: string, scaleType: ScaleType = 'Major'): string[] {
  const intervals = scaleType === 'Major' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
  const root = noteIndex(tonic);
  return intervals.map(interval => spellNote((root + interval) % 12, tonic));
}

export function getDiatonicChords(tonic: string, scaleType: ScaleType = 'Major'): Chord[] {
  const scale = getScale(tonic, scaleType);
  const majorQualities: Array<'Major' | 'Minor' | 'Diminished'> = ['Major', 'Minor', 'Minor', 'Major', 'Major', 'Minor', 'Diminished'];
  const minorQualities: Array<'Major' | 'Minor' | 'Diminished'> = ['Minor', 'Diminished', 'Major', 'Minor', 'Minor', 'Major', 'Major'];
  const majorRomans = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const minorRomans = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
  const qualities = scaleType === 'Major' ? majorQualities : minorQualities;
  const romans = scaleType === 'Major' ? majorRomans : minorRomans;

  return scale.map((root, degree) => {
    const first = scale[(degree + 2) % 7];
    const second = scale[(degree + 4) % 7];
    const base = degree === 6 && scaleType === 'Major' ? scale[0] : null;
    const third = degree === 6 && scaleType === 'Major'
      ? spellNote((noteIndex(root) + 3) % 12, tonic)
      : first;
    const fifth = degree === 6 && scaleType === 'Major'
      ? spellNote((noteIndex(root) + 6) % 12, tonic)
      : second;
    void base;
    void third;
    return {
      degree,
      roman: romans[degree],
      name: `${root}${qualities[degree] === 'Major' ? '' : qualities[degree] === 'Minor' ? 'm' : 'dim'}`,
      quality: qualities[degree],
      notes: [root, third, fifth],
      function: getHarmonicFunction(degree, scaleType),
    };
  });
}

export function getHarmonicFunction(degree: number, scaleType: ScaleType): HarmonicFunction {
  if (scaleType === 'Natural Minor') {
    if ([0, 2, 5].includes(degree)) return 'Tonic';
    if ([3, 6].includes(degree)) return 'Predominant';
    return 'Dominant';
  }
  if ([0, 2, 5].includes(degree)) return 'Tonic';
  if ([1, 3].includes(degree)) return 'Predominant';
  return 'Dominant';
}

export function getHarmonicTransitions(): HarmonicTransition[] {
  return [
    { from: 0, to: 3, relationship: 'Movimento subdominante' },
    { from: 0, to: 1, relationship: 'Tônica para predominante' },
    { from: 0, to: 4, relationship: 'Cadência principal' },
    { from: 1, to: 4, relationship: 'Predominante para dominante' },
    { from: 3, to: 4, relationship: 'Predominante para dominante' },
    { from: 4, to: 0, relationship: 'Resolução autêntica' },
    { from: 4, to: 5, relationship: 'Resolução deceptiva' },
    { from: 5, to: 1, relationship: 'Movimento pelo ciclo de quintas' },
    { from: 6, to: 0, relationship: 'Resolução da sensível' },
  ];
}

export function transposeProgression(degrees: number[], tonic: string, scaleType: ScaleType = 'Major'): Chord[] {
  const chords = getDiatonicChords(tonic, scaleType);
  return degrees.map(degree => chords[degree]);
}

export const SHARP_KEYS_EXPORT = SHARP_KEYS;
