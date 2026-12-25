import * as THREE from 'three';
import { loadArenaMesh, type ArenaTheme } from './arenaMeshes';
import { buildSceneryProps, warmMesh, type SceneryProps } from './models3d';
import { chapterOfStage } from './data';
import { reducedMotion } from './settings';

/**
 * Battle scenery: a calm painted floor, a painted horizon and the props modeled in 3D Builds from art/arenas.
 * Everything tall stands behind z = FLOOR_BACK, so nothing ever covers a creature or a danger area.
 */
const FLOOR_BACK = -8.7;
const FLOOR_FRONT = 11;
const FLOOR_HALF = 8;

type Paint = (hex: string, alpha?: number) => string;
/** Recolors one linear color in place; `up` is how much the surface faces the sky (0..1) */
type Mood = (color: THREE.Color, up: number) => void;

const toward = (hex: string, amount: number, snow = 0): Mood => {
  const target = new THREE.Color(hex);
  const white = new THREE.Color('#f4fbff');
  return (color, up) => {
    color.lerp(target, amount);
    if (up > 0.6) color.lerp(white, snow);
  };
};
const dim = (r: number, g: number, b: number, lift: string, amount: number): Mood => {
  const target = new THREE.Color(lift);
  return (color) => {
    color.setRGB(color.r * r, color.g * g, color.b * b).lerp(target, amount);
  };
};

/** Keeps light and dark, trades most of the hue for `hex`: a scene remembered rather than seen */
const memory = (hex: string, amount: number, dark: number): Mood => {
  const hue = new THREE.Color(hex);
  const target = new THREE.Color();
  return (color) => {
    const light = 0.3 * color.r + 0.55 * color.g + 0.15 * color.b;
    color.lerp(target.copy(hue).multiplyScalar(light), amount).multiplyScalar(dark);
  };
};

interface StageLook {
  mood?: Mood;
  /** The floor only, when it needs its own balance against the creatures */
  floor?: Mood;
  /** Light over the creatures: they must stay readable, so it only leans toward the mood */
  light?: { sky: number; ground: number; sun: number; power: number };
  drift?: string;
}
/** Most stages replay the three arenas under another light, keyed by StageDef.id. Ids 10 to 15 sit in the middle of the chapters. */
const STAGE_LOOKS: Record<number, StageLook> = {
  4: { mood: toward('#a4d0f0', 0.2, 0.5), floor: toward('#a3d0f0', 0.88, 0.1), light: { sky: 0xf2faff, ground: 0x9fd0f0, sun: 0xf4fbff, power: 1 }, drift: '#ffffff' },
  5: { mood: dim(0.2, 0.26, 0.4, '#1b2a63', 0.12), floor: dim(0.5, 0.5, 0.62, '#5c74a8', 0.12), light: { sky: 0xdce8ff, ground: 0x4a6ad8, sun: 0xe4f0ff, power: 0.94 }, drift: '#7ff5ea' },
  6: { mood: dim(0.36, 0.38, 0.46, '#4a4f78', 0.16), floor: dim(0.58, 0.49, 0.53, '#4a4f78', 0.16), light: { sky: 0xe4e8ff, ground: 0x6470b8, sun: 0xfff6d8, power: 0.96 }, drift: '#ffe98a' },
  7: { mood: memory('#a874ff', 0.86, 0.95), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
  8: { mood: dim(0.5, 0.34, 0.68, '#6d44c8', 0.2), floor: dim(0.8, 0.44, 0.78, '#6d44c8', 0.2), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
  9: { mood: memory('#9a6cff', 0.56, 0.62), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
  // Under old trees: deep green shade, warm light through the leaves
  10: { mood: dim(0.72, 0.8, 0.56, '#2c7a46', 0.24), floor: dim(0.62, 0.8, 0.6, '#3f8f4a', 0.14), light: { sky: 0xfaffe8, ground: 0x7fc98a, sun: 0xfff2c4, power: 0.98 }, drift: '#d9f27a' },
  // The sun going down behind the stairs
  11: { mood: toward('#ff7a2a', 0.26), floor: dim(1.05, 0.8, 0.66, '#e07a3a', 0.12), light: { sky: 0xfff0dc, ground: 0xe08a5a, sun: 0xffdca8, power: 1 }, drift: '#ffd27a' },
  // Clear and freezing: the lake has turned to turquoise ice
  12: { mood: toward('#7fe3f2', 0.26, 0.3), floor: toward('#7fdde2', 0.62, 0.1), light: { sky: 0xeefcff, ground: 0x8fe0ea, sun: 0xffffff, power: 1 }, drift: '#e8fdff' },
  // Ripe wheat under a black sky
  13: { mood: dim(0.38, 0.31, 0.36, '#34305e', 0.2), floor: dim(1.15, 0.62, 0.42, '#b98a3a', 0.24), light: { sky: 0xe8e6ff, ground: 0xb08a4a, sun: 0xffe9b0, power: 0.96 }, drift: '#ffd65a' },
  // The wood again, as the Tower remembers it, all rose and lilac
  14: { mood: memory('#ee9af4', 0.8, 1.04), light: { sky: 0xfff0fb, ground: 0xc88ae8, sun: 0xfff0f4, power: 1 }, drift: '#ffd27a' },
  // The stairs again, at night and coming apart
  15: { mood: memory('#4f5cff', 0.74, 0.6), floor: memory('#7f8cf4', 0.78, 0.8), light: { sky: 0xe6e6ff, ground: 0x5a62d8, sun: 0xffe8d0, power: 0.96 }, drift: '#ffb060' },
  // Chapter 4 has an arena of its own, the sea: see SEA_STAGES for its sky, water and pieces
  16: { light: { sky: 0xf4fbff, ground: 0xf0d8a0, sun: 0xfff6dc, power: 1 }, drift: '#ffffff' },
  17: { mood: toward('#ffd9c0', 0.08), light: { sky: 0xfff6f2, ground: 0xf0c8a8, sun: 0xfff2d8, power: 1 }, drift: '#ffd0dc' },
  18: { light: { sky: 0xf0fdff, ground: 0x8fdcd0, sun: 0xfffbe8, power: 1 }, drift: '#e8fffa' },
  19: { mood: dim(0.42, 0.46, 0.62, '#2a3270', 0.16), light: { sky: 0xe0e8ff, ground: 0x5a78c8, sun: 0xeaf2ff, power: 0.96 }, drift: '#dff4ff' },
  20: { mood: dim(0.84, 0.72, 0.88, '#8a6ad0', 0.12), light: { sky: 0xf4eaff, ground: 0xa88ad8, sun: 0xffe4c4, power: 0.98 }, drift: '#ffe0a0' },
  // Chapter 5, the observatory by the sea: also in SEA_STAGES
  21: { light: { sky: 0xfff4ff, ground: 0xb890e0, sun: 0xffe8d0, power: 1 }, drift: '#ffe9a8' },
  22: { light: { sky: 0xfff4ff, ground: 0xb0a0e4, sun: 0xffecd8, power: 1 }, drift: '#fff0c0' },
  23: { light: { sky: 0xfaf0ff, ground: 0xa88ae0, sun: 0xffe6c4, power: 0.99 }, drift: '#d9b0ff' },
  24: { light: { sky: 0xf2eeff, ground: 0x9488dc, sun: 0xfff0d0, power: 0.98 }, drift: '#ffe08a' },
  25: { light: { sky: 0xf0eeff, ground: 0x8a84dc, sun: 0xfff6e0, power: 0.98 }, drift: '#fff0b0' },
  // Chapter 6, the station on the salt lake: also in SEA_STAGES
  26: { mood: dim(0.86, 0.74, 0.92, '#6a4ab0', 0.06), light: { sky: 0xfff2f4, ground: 0x9a8ad0, sun: 0xffe4c4, power: 1 }, drift: '#ffd9b0' },
  27: { light: { sky: 0xfffaf0, ground: 0xb0a4c8, sun: 0xfff2d4, power: 1 }, drift: '#ffb4d8' },
  28: { light: { sky: 0xf6eeff, ground: 0x9a80d4, sun: 0xffe6c0, power: 0.99 }, drift: '#e8d4ff' },
  29: { mood: dim(0.72, 0.86, 0.94, '#1c6a80', 0.08), light: { sky: 0xeafaff, ground: 0x7aa0d4, sun: 0xfff0d0, power: 0.99 }, drift: '#a8f4f0' },
  30: { light: { sky: 0xfffaf2, ground: 0xb4a8cc, sun: 0xfff4dc, power: 1 }, drift: '#ffffff' },
  // Chapter 7, the printing house beside the station: also in SEA_STAGES
  31: { mood: dim(0.9, 0.78, 0.94, '#6a4ab0', 0.05), light: { sky: 0xfff2f6, ground: 0x9a8ad0, sun: 0xffe4c8, power: 1 }, drift: '#fff0dc' },
  32: { light: { sky: 0xfffaf4, ground: 0xb0a4c8, sun: 0xfff4d8, power: 1 }, drift: '#ffffff' },
  33: { mood: dim(0.78, 0.68, 0.96, '#5a34a8', 0.08), light: { sky: 0xf6eeff, ground: 0x9a80d8, sun: 0xffe2c8, power: 0.99 }, drift: '#d0b0ff' },
  34: { mood: dim(0.78, 0.82, 0.98, '#2a3a80', 0.06), light: { sky: 0xeef2ff, ground: 0x8494d8, sun: 0xffecc8, power: 0.99 }, drift: '#ffe6b0' },
  35: { light: { sky: 0xfffaf2, ground: 0xb4a8cc, sun: 0xfff4dc, power: 1 }, drift: '#ffffff' },
  // Chapter 8, the tree seen from below: also in SEA_STAGES
  36: { light: { sky: 0xeaf6ff, ground: 0x6a90b0, sun: 0xffe2b8, power: 1 }, drift: '#ffce6a' },
  37: { mood: toward('#1c5cff', 0.07), light: { sky: 0xe6f4ff, ground: 0x5c8ed0, sun: 0xeaf6ff, power: 1 }, drift: '#9cf4ff' },
  38: { mood: dim(0.9, 0.88, 0.94, '#2a3a70', 0.04), light: { sky: 0xeef4ff, ground: 0x6a88b0, sun: 0xffe0bc, power: 0.99 }, drift: '#ffe0a8' },
  39: { light: { sky: 0xf2f8f4, ground: 0x7a94a8, sun: 0xffe4b0, power: 1 }, drift: '#ffd873' },
  40: { light: { sky: 0xf4f6ff, ground: 0x7a90b4, sun: 0xffecc4, power: 1 }, drift: '#ffe89c' },
  // Chapter 9, the theatre under the roots: also in SEA_STAGES
  41: { light: { sky: 0xfff2e6, ground: 0x9a78b8, sun: 0xffe6bc, power: 1 }, drift: '#ffdf8a' },
  42: { light: { sky: 0xf0ecff, ground: 0x8478b8, sun: 0xffe8cc, power: 1 }, drift: '#d8ccff' },
  43: { light: { sky: 0xffeee6, ground: 0xa07098, sun: 0xffe2b4, power: 1 }, drift: '#ffc46a' },
  44: { light: { sky: 0xfff4ea, ground: 0x9a80b8, sun: 0xffeccc, power: 1 }, drift: '#ffe9b0' },
  45: { light: { sky: 0xf6eeff, ground: 0x9478d4, sun: 0xffe8d0, power: 1 }, drift: '#d9b0ff' },
  // Chapter 10, the glassworks at sunrise: also in SEA_STAGES
  46: { light: { sky: 0xfff4ec, ground: 0x8a86b4, sun: 0xffe6c4, power: 1 }, drift: '#ffc46a' },
  47: { light: { sky: 0xf8f4ff, ground: 0x8a8cc0, sun: 0xffeed0, power: 1 }, drift: '#ffd0f0' },
  48: { light: { sky: 0xfff2f6, ground: 0x9084b8, sun: 0xffe8cc, power: 1 }, drift: '#ffb4dc' },
  49: { light: { sky: 0xfff0e4, ground: 0x9080a8, sun: 0xffdfb8, power: 1 }, drift: '#ffa850' },
  50: { light: { sky: 0xfff4ec, ground: 0x9488b8, sun: 0xffe8c4, power: 1 }, drift: '#ffe29a' },
};

interface SeaStage {
  sky: [string, string, string];
  /** From the horizon to the shore */
  water: [string, string, string];
  clouds: [string, string];
  /** Groups of the arena file on show */
  parts: string[];
  /** A second file whose pieces join those of the arena */
  extra?: 'press';
  ground: 'sand' | 'grass' | 'reef' | 'seabed' | 'pier' | 'lilac' | 'cloud' | 'garden' | 'gallery' | 'marble' | 'slate' | 'mine' | 'cave' | 'wood' | 'plum' | 'basalt';
  /** What stands on the far shore: red mesas, the inside of the mine or the arches of the flooded tunnel */
  far?: 'mesas' | 'mine' | 'cave';
  /** No water behind the floor, but the lit hollows of the great tree */
  hollow?: boolean;
  /** Indoors: nothing but dark behind the set */
  dry?: boolean;
  /** Where the floor ends, when it runs on behind the usual shore */
  back?: number;
  /** A starry sky. The points are in pixels of the painted horizon. */
  night?: { way: [number, number, number, number]; sun?: [number, number]; town?: boolean };
  /** Golden lights that breathe slowly (star, lanterns, cocoons): x, y, z and size */
  glows?: [number, number, number, number][];
  /** Banks of cloud where the sea would be: height, depth, size */
  mist?: [number, number, number][];
  /** Sky charts on the wall: x, z, width, turn and drawing (0 orbits, 1 and 2 constellations, 3 the way home) */
  charts?: [number, number, number, number, number][];
  /** The lighthouse, lit when the last wave falls */
  lamp?: { at: [number, number, number]; size: number; beam?: boolean };
}
const STATION_GLOWS: [number, number, number, number][] = [[-3.69, 2.16, -9.7, 1.5], [-1.47, 2.16, -9.7, 1.4], [0.36, 2.1, -9.7, 1.1]];
const TREE: Pick<SeaStage, 'sky' | 'water' | 'clouds' | 'ground' | 'back' | 'hollow'> = { sky: ['#071c2e', '#0d3a4e', '#1a6a78'], water: ['#0a3040', '#0f4a5a', '#1c7480'], clouds: ['#123f52', '#0c2c40'], ground: 'wood', back: -10.6, hollow: true };
const HOUSE: Pick<SeaStage, 'sky' | 'water' | 'clouds' | 'ground' | 'back' | 'dry' | 'night'> = { sky: ['#0c1240', '#1a1a58', '#2c1f5c'], water: ['#241a40', '#241a40', '#241a40'], clouds: ['#4a3f7c', '#2a2560'], ground: 'plum', back: -12.4, dry: true, night: { way: [300, 60, 980, 90] } };
const FOOTLIGHTS: [number, number, number, number][] = [[-1.81, 0.27, -10.62, 1.7], [-0.6, 0.27, -10.62, 1.7], [0.61, 0.27, -10.62, 1.7], [1.82, 0.27, -10.62, 1.7]];
const GLASSWORKS: Pick<SeaStage, 'sky' | 'water' | 'clouds' | 'ground' | 'back' | 'dry'> = { sky: ['#1a1c34', '#20233e', '#262a48'], water: ['#20233e', '#20233e', '#20233e'], clouds: ['#262a48', '#20233e'], ground: 'basalt', back: -12.4, dry: true };
const OVEN: [number, number, number, number] = [0, 0.72, -9.8, 3.4];
const LAMPS: [number, number, number, number][] = [[-5.7, 2.69, -10.5, 1.9], [5.7, 2.69, -10.5, 1.9]];
/** One arena file serves the five stages of chapter 4 and others those of chapters 5, 6 and 8; each stage shows only its own pieces */
const SEA_STAGES: Record<number, SeaStage> = {
  16: { sky: ['#1f86e0', '#62bdf4', '#c8f0ff'], water: ['#1f86cc', '#25b4d8', '#6fe6e0'], clouds: ['#ffffff', '#cdeafc'], parts: ['baia', 'orla'], ground: 'sand' },
  17: { sky: ['#3f9ae6', '#8fd0f6', '#ffe9dc'], water: ['#2f94d0', '#48c0d8', '#9cecdc'], clouds: ['#fffaf4', '#f6d8d2'], parts: ['costa', 'orla'], ground: 'grass' },
  18: { sky: ['#1a7ad8', '#48b4ee', '#b4f0f4'], water: ['#1a78c4', '#18b0cc', '#5cf0dc'], clouds: ['#ffffff', '#c4ecf8'], parts: ['recife', 'orla'], ground: 'reef' },
  19: { sky: ['#1a1c48', '#33366e', '#6a78b0'], water: ['#1c4a80', '#24608e', '#3a86a4'], clouds: ['#5a5a90', '#363868'], parts: ['fundo'], ground: 'seabed' },
  20: { sky: ['#4a4aa4', '#a878c8', '#ffb88e'], water: ['#4a5cae', '#3a78b0', '#46a0b4'], clouds: ['#ffc0b4', '#b07cc4'], parts: ['farol', 'orla'], ground: 'pier', lamp: { at: [-3.35, 2.43, -10.9], size: 3.4 } },
  21: { sky: ['#3322a4', '#8a4cd8', '#ffa08c'], water: ['#6a50c4', '#6a5cd4', '#a58cec'], clouds: ['#f08ad0', '#b45cd0'], parts: ['praia', 'praiaGiro', 'praiaFrente'], ground: 'lilac', back: -11.8, night: { way: [820, 190, 1130, 40], sun: [300, 246] }, glows: [[4.14, 1.29, -14.2, 1.7]] },
  22: { sky: ['#1d1c84', '#6a40c4', '#ff9c9c'], water: ['#a878d8', '#b088e0', '#d8bcf4'], clouds: ['#f090d0', '#a45cd0'], parts: ['escada', 'panoE', 'panoD', 'casaFrente'], ground: 'cloud', back: -9.3, night: { way: [700, 215, 1100, 20], sun: [330, 246] }, glows: [[-2.13, 2.3, -11.2, 1.1], [3.94, 2.3, -11.2, 1.1]], mist: [[-0.1, -15.7, 2.4], [-0.5, -12.4, 1.7]] },
  23: { sky: ['#17186e', '#40359c', '#e88cb8'], water: ['#4450b4', '#4a58bc', '#8a88dc'], clouds: ['#c078d0', '#7048b4'], parts: ['jardim', 'casuloA', 'casuloB', 'casuloC', 'casaFrente'], ground: 'garden', back: -9.6, night: { way: [560, 250, 900, 60], sun: [606, 256] }, glows: [[-4.12, 2.38, -10.5, 2.9], [-0.86, 2.38, -10.5, 2.9], [2.37, 2.38, -10.5, 2.9]] },
  24: { sky: ['#0d1468', '#17207c', '#2a3496'], water: ['#1b2470', '#1b2470', '#2a3496'], clouds: ['#2a3496', '#1f2884'], parts: ['galeria', 'casaFrente'], ground: 'gallery', back: -10.7, night: { way: [600, 215, 860, 40] }, glows: [[-4.7, 3.44, -10, 1.5], [0, 3.03, -10, 1.4], [4.7, 3.44, -10, 1.5]], charts: [[-5.23, -9.62, 1.9, 0.36, 0], [-2.89, -10.27, 1.75, 0.17, 1], [0, -10.47, 2.82, 0, 3], [2.89, -10.27, 1.75, -0.17, 2], [5.23, -9.62, 1.9, -0.36, 0]] },
  25: { sky: ['#0a1358', '#1b2f94', '#3a56c0'], water: ['#16307c', '#1b3f92', '#2c58ac'], clouds: ['#5a68c8', '#3a48a4'], parts: ['casa', 'casaGiro', 'casaFrente'], ground: 'marble', back: -9.5, night: { way: [640, 235, 1100, 20], town: true }, glows: [[-3.87, 1.96, -10.1, 2.9]], lamp: { at: [5.42, 1.43, -15.4], size: 2.2, beam: true } },
  26: { sky: ['#3a3a86', '#a466b4', '#ffb08e'], water: ['#4a68a4', '#3f88ac', '#5cb4bc'], clouds: ['#f6a8b0', '#a866a8'], parts: ['estacao', 'torre', 'sinalA', 'sinalB', 'ponte', 'correio', 'lados'], ground: 'slate', back: -9.6, far: 'mesas', glows: STATION_GLOWS },
  27: { sky: ['#2288de', '#6cc0f2', '#d4f2fa'], water: ['#22a8c0', '#38c8cc', '#86ece0'], clouds: ['#ffffff', '#cde8f8'], parts: ['jardim', 'sinalC', 'sinalD', 'sinalE', 'lados'], ground: 'slate', back: -13.2, far: 'mesas' },
  28: { sky: ['#21123f', '#2c1a52', '#3c2768'], water: ['#2c1f4e', '#2c1f4e', '#342658'], clouds: ['#3c2768', '#2c1a52'], parts: ['tunel', 'lados'], ground: 'mine', back: -12.4, far: 'mine', glows: [[1.8, 2.2, -9.7, 3.4], [1.9, 1, -11.3, 2.6]] },
  29: { sky: ['#0a2a44', '#0f4a62', '#1c7484'], water: ['#0f5468', '#157c88', '#2ca8a4'], clouds: ['#14566a', '#0f4258'], parts: ['estacao', 'gruta', 'lados'], ground: 'cave', back: -9.6, far: 'cave', glows: STATION_GLOWS },
  30: { sky: ['#1f86e0', '#62bdf4', '#d8f2fa'], water: ['#1ca4c0', '#2cc4cc', '#7ceae0'], clouds: ['#ffffff', '#cde8f8'], parts: ['estacao', 'torre', 'sinalA', 'sinalB', 'ponte', 'fim', 'lados'], ground: 'slate', back: -9.6, far: 'mesas', glows: STATION_GLOWS },
  31: { sky: ['#2f3a92', '#9a5cc4', '#ffa4a0'], water: ['#3f5cb0', '#3f7cc0', '#62b0d0'], clouds: ['#f29cc4', '#9a5cb8'], parts: ['estacao', 'torre', 'ponte', 'lados', 'prensa', 'roda', 'dente', 'mesa'], extra: 'press', ground: 'slate', back: -9.6, far: 'mesas', glows: STATION_GLOWS },
  32: { sky: ['#2a8ce0', '#78c8f4', '#fff0dc'], water: ['#22a4c4', '#3cc8d0', '#8eeee4'], clouds: ['#ffffff', '#d6e8f8'], parts: ['varal', 'folhasA', 'folhasB', 'lados'], extra: 'press', ground: 'slate', back: -13.2, far: 'mesas' },
  33: { sky: ['#241a66', '#5a34a4', '#e07cb4'], water: ['#35409c', '#4a58b8', '#7a84d4'], clouds: ['#9a5cc4', '#5c38a0'], parts: ['estacao', 'torre', 'ponte', 'lados', 'rolos'], extra: 'press', ground: 'slate', back: -9.6, far: 'mesas', glows: [STATION_GLOWS[0], STATION_GLOWS[2]] },
  34: { sky: ['#101a58', '#1f3484', '#4a68b8'], water: ['#1c3478', '#26488c', '#3a68a8'], clouds: ['#3a5098', '#26387c'], parts: ['arquivo', 'lados'], extra: 'press', ground: 'slate', back: -10, night: { way: [640, 210, 1100, 30] }, glows: [[-3.77, 2.09, -9.8, 1.5], [-1.26, 2.09, -9.8, 1.5], [1.26, 2.09, -9.8, 1.5], [3.77, 2.09, -9.8, 1.5]] },
  35: { sky: ['#2590e4', '#74c4f4', '#ffe9c8'], water: ['#1ca4c0', '#2cc4cc', '#7ceae0'], clouds: ['#ffffff', '#d2e8f8'], parts: ['estacao', 'torre', 'ponte', 'lados', 'prensa', 'roda', 'dente', 'mesa', 'guarda'], extra: 'press', ground: 'slate', back: -9.6, far: 'mesas', glows: STATION_GLOWS },
  36: { ...TREE, parts: ['copa', 'tronco', 'fenda'], glows: [[2.6, 1.2, -9.4, 3], [4.6, 3, -9.4, 2.6]] },
  37: { ...TREE, sky: ['#061f3c', '#0a3f66', '#14709a'], water: ['#0a3a5c', '#0f5a86', '#1f8ab4'], parts: ['copa', 'chuva', 'gotaA', 'gotaB', 'gotaC'] },
  38: { ...TREE, parts: ['copa', 'tronco', 'furos'] },
  39: { ...TREE, parts: ['copa', 'berco'], glows: [[3.49, 1.69, -10, 3.4], [1.71, 0.65, -9.7, 2], [5.25, 0.76, -9.7, 2.1]] },
  40: { ...TREE, sky: ['#0a2038', '#12465c', '#2a8078'], parts: ['copa', 'raizmae'], glows: [[3.92, 2.7, -10.6, 5]] },
  41: { ...HOUSE, parts: ['arco', 'panos', 'tela', 'ribalta', 'lados', 'plateia'], glows: [...FOOTLIGHTS, [0, 0.75, -9.5, 2.6]] },
  42: { ...HOUSE, parts: ['parede', 'coxia'] },
  43: { ...HOUSE, parts: ['arco', 'cortina', 'ribalta', 'lados'], glows: FOOTLIGHTS },
  44: { ...HOUSE, parts: ['parede', 'camarim'], glows: [[0, 1.75, -10.95, 3.2]] },
  45: { ...HOUSE, parts: ['arco', 'panos', 'roxa', 'ribalta', 'lados', 'flores'], glows: FOOTLIGHTS },
  46: { ...GLASSWORKS, parts: ['muro', 'janela', 'lados', 'forno', 'bancada', 'bocas'], glows: [OVEN, ...LAMPS, [-2.2, 2, -10, 1.6]] },
  47: { ...GLASSWORKS, parts: ['muro', 'janela', 'lados', 'vitral', 'bancada'], glows: LAMPS },
  48: { ...GLASSWORKS, parts: ['muro', 'janela', 'lados', 'forno', 'bancada', 'bolhas'], glows: [OVEN, ...LAMPS] },
  49: { ...GLASSWORKS, parts: ['muro', 'janela', 'lados', 'canos', 'mesa', 'bancada'], glows: [[0, 1.26, -10.4, 3], ...LAMPS] },
  50: { ...GLASSWORKS, parts: ['muro', 'janela', 'lados', 'forno', 'canos', 'bancada', 'aro', 'prisma'], glows: [OVEN, ...LAMPS] },
};

type SeaTheme = 'sea' | 'home' | 'station' | 'press' | 'tree' | 'stage' | 'glassworks';

/** Kept in the station's file but part of the battle, so they never take the mood of the stage */
const BATTLE_OBJECTS = ['flor', 'carta', 'trem', 'via', 'alavancaA', 'alavancaB', 'caboA', 'caboB', 'chapa', 'copia', 'gotinha', 'abrigo', 'laco', 'luzinha', 'biombo'];

/** Repeatable noise, so an arena looks the same every time it opens */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

type Ctx = CanvasRenderingContext2D;
const canvas = (w: number, h: number, draw: (ctx: Ctx) => void): THREE.CanvasTexture => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
const shape = (ctx: Ctx, fill: string, points: number[][]): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
};
const oval = (ctx: Ctx, fill: string | CanvasGradient, x: number, y: number, rx: number, ry: number): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};
const { lerp } = THREE.MathUtils;
const gradient = (ctx: Ctx, h: number, stops: [number, string][]): CanvasGradient => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
};
const soft = (ctx: Ctx, x: number, y: number, rx: number, ry: number, inner: string, outer: string): void => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
};

// --- Painted horizon: 32 x 10 world units, of which the camera shows the middle 23 x 6 ---
const SKY_W = 1280;
const SKY_H = 400;
const ridge = (ctx: Ctx, tone: string, lit: string, base: number, peaks: [number, number, number][], snow?: string): void => {
  for (const [x, w, h] of peaks) {
    const top = base - h;
    shape(ctx, tone, [[x - w, base + 60], [x - w * 0.42, top + h * 0.42], [x, top], [x + w * 0.5, top + h * 0.5], [x + w, base + 60]]);
    shape(ctx, lit, [[x, top], [x + w * 0.5, top + h * 0.5], [x + w, base + 60], [x + w * 0.2, base + 60], [x - w * 0.06, top + h * 0.5]]);
    if (snow) shape(ctx, snow, [[x, top], [x + w * 0.3, top + h * 0.3], [x + w * 0.14, top + h * 0.27], [x + w * 0.04, top + h * 0.4], [x - w * 0.1, top + h * 0.26], [x - w * 0.27, top + h * 0.29]]);
  }
};
const HORIZON: Record<Exclude<ArenaTheme, SeaTheme>, (ctx: Ctx, c: Paint) => void> = {
  meadow(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#2f8fe6')], [0.45, c('#8fd2fa')], [0.7, c('#d8f3ff')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    ridge(ctx, c('#6fa2dc'), c('#94c2ee'), 260, [[210, 150, 92], [430, 120, 60], [860, 170, 78], [1090, 130, 104]]);
    for (const [x, y, rx, ry, tone] of [[160, 330, 300, 78, '#7cbf5a'], [980, 336, 330, 84, '#7cbf5a'], [560, 340, 330, 66, '#95d060'], [1240, 350, 240, 78, '#69b352']] as const) oval(ctx, c(tone), x, y, rx, ry);
  },
  crystal(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#2b86dc')], [0.5, c('#8cd2f8')], [0.75, c('#dcf5ff')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    ridge(ctx, c('#7fb0e0'), c('#a6cff0'), 250, [[120, 170, 120], [520, 190, 134], [800, 150, 92], [1180, 190, 130]], c('#f4fcff'));
    ridge(ctx, c('#4a78bc'), c('#6e9dd6'), 300, [[300, 190, 140], [680, 160, 96], [980, 210, 156]], c('#ffffff'));
  },
  altar(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#8c1f45')], [0.3, c('#d8433f')], [0.55, c('#ff9544')], [0.72, c('#ffd273')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    soft(ctx, 400, 205, 230, 230, c('#ffe98a', 0.75), c('#ffb347', 0));
    oval(ctx, c('#ffe76a'), 400, 205, 78, 78);
    ridge(ctx, c('#8a3a6a'), c('#b0506e'), 270, [[130, 170, 120], [560, 160, 80], [900, 170, 100], [1160, 190, 150]]);
    ridge(ctx, c('#542a5c'), c('#713a68'), 310, [[290, 150, 90], [740, 150, 60], [1040, 170, 110]]);
  },
};
/** Where sky meets sea in the painted horizon: just under the panels at the top of the screen */
const SEA_LINE = 262;
const paintNight = (ctx: Ctx, { night }: SeaStage): void => {
  const { way: [x0, y0, x1, y1], sun, town } = night!;
  const rnd = dice(47);
  // The milky way: a soft band full of dust
  for (let i = 0; i < 26; i++) {
    const k = i / 25, spread = (rnd() - 0.5) * 26;
    soft(ctx, lerp(x0, x1, k) + spread * 0.5, lerp(y0, y1, k) + spread, 46 + k * 34, 20 + k * 14, i % 3 ? 'rgba(120, 130, 255, 0.3)' : 'rgba(226, 130, 255, 0.34)', 'rgba(120, 110, 255, 0)');
  }
  for (let i = 0; i < 380; i++) {
    const near = i < 210, k = rnd(), far = (rnd() + rnd() - 1) * 34;
    const [x, y] = near ? [lerp(x0, x1, k) + far * 0.5, lerp(y0, y1, k) + far] : [rnd() * SKY_W, rnd() * SEA_LINE * 0.86];
    ctx.globalAlpha = 0.45 + rnd() * 0.55;
    oval(ctx, i % 4 ? '#ffffff' : '#ffe9c0', x, y, 0.7 + rnd() * (near ? 0.7 : 1), 0.7 + rnd() * (near ? 0.7 : 1));
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    const x = 180 + ((i * 263) % 940), y = 50 + rnd() * 130, r = 4 + rnd() * 5;
    shape(ctx, '#ffffff', Array.from({ length: 8 }, (_, n) => [x + Math.sin((n * Math.PI) / 4) * (n % 2 ? r * 0.16 : r), y + Math.cos((n * Math.PI) / 4) * (n % 2 ? r * 0.16 : r)]));
  }
  if (sun) {
    soft(ctx, sun[0], sun[1], 260, 110, 'rgba(255, 214, 130, 0.85)', 'rgba(255, 150, 130, 0)');
    oval(ctx, '#fff2b8', sun[0], sun[1], 21, 21);
  }
  if (town) {
    // Home, on the far shore: low hills and a string of windows
    for (const [x, w, h] of [[250, 210, 16], [520, 190, 11], [700, 160, 17], [1010, 230, 13]]) oval(ctx, '#2a3f9c', x, SEA_LINE, w, h);
    for (let i = 0; i < 74; i++) oval(ctx, i % 3 ? '#ffd98a' : '#fff4d0', 330 + rnd() * 600, SEA_LINE - 1.5 - rnd() * 3, 1.5, 1.3);
  }
};
/** The far shore of chapter 6, over the painted sky and before the water */
const paintFar = (ctx: Ctx, far: NonNullable<SeaStage['far']>, sky: SeaStage['sky']): void => {
  const rnd = dice(83);
  if (far === 'mesas') {
    // Flat-topped red hills, paler the farther they stand
    const haze = new THREE.Color(sky[2]);
    const tone = (hex: string, k: number) => `#${new THREE.Color(hex).lerp(haze, k).getHexString()}`;
    for (const [k, list] of [[0.55, [[240, 150, 24], [470, 110, 30], [790, 170, 26], [1010, 120, 34]]], [0.22, [[330, 96, 30], [640, 150, 52], [930, 104, 36], [1120, 90, 30]]]] as const) {
      for (const [x, w, h] of list) {
        const top = SEA_LINE - h;
        shape(ctx, tone('#a84a58', k), [[x - w, SEA_LINE], [x - w * 0.66, top + h * 0.5], [x - w * 0.56, top], [x + w * 0.5, top], [x + w * 0.6, top + h * 0.46], [x + w, SEA_LINE]]);
        shape(ctx, tone('#e07a66', k), [[x - w * 0.56, top], [x + w * 0.5, top], [x + w * 0.54, top + h * 0.2], [x - w * 0.6, top + h * 0.2]]);
        for (let i = 0; i < 5; i++) {
          const at = x + (i / 4 - 0.5) * w * 0.86;
          shape(ctx, tone('#c85e5e', k), [[at, top + h * 0.2], [at + w * 0.09, top + h * 0.2], [at + w * 0.13, SEA_LINE], [at - w * 0.03, SEA_LINE]]);
        }
      }
    }
    return;
  }
  if (far === 'mine') {
    // Facets of dark rock, a few of them catching the lantern
    for (let i = 0; i < 90; i++) {
      const x = rnd() * SKY_W, y = 70 + rnd() * 230, r = 30 + rnd() * 60;
      shape(ctx, ['#281848', '#35215e', '#2f1c55', '#40296e'][i % 4], [[x, y - r * 0.7], [x + r, y - r * 0.1], [x + r * 0.4, y + r * 0.6], [x - r * 0.8, y + r * 0.3]]);
    }
    return;
  }
  // Ribs of the flooded tunnel, one inside the other, and the light that comes down through the salt
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    oval(ctx, `#${new THREE.Color('#0c3a52').lerp(new THREE.Color('#2f98a0'), k).getHexString()}`, 470, SEA_LINE + 6, 330 - k * 280, 210 - k * 172);
    if (i < 6) oval(ctx, `#${new THREE.Color('#0a2c44').lerp(new THREE.Color('#1c7484'), k).getHexString()}`, 470, SEA_LINE + 6, 316 - k * 270, 198 - k * 164);
  }
  for (const [x, w] of [[360, 26], [560, 44], [760, 34], [900, 56]]) {
    const ray = ctx.createLinearGradient(0, 40, 0, SEA_LINE);
    ray.addColorStop(0, 'rgba(255, 232, 178, 0.5)');
    ray.addColorStop(1, 'rgba(255, 232, 178, 0)');
    shape(ctx, 'rgba(0, 0, 0, 0)', [[x, 30], [x + w, 30], [x + w * 1.8 - 60, SEA_LINE], [x - 80, SEA_LINE]]);
    ctx.fillStyle = ray;
    ctx.fill();
  }
};
const paintSea = (ctx: Ctx, stage: SeaStage): void => {
  const { sky, water, night } = stage;
  ctx.fillStyle = gradient(ctx, SEA_LINE, [[0.35, sky[0]], [0.72, sky[1]], [1, sky[2]]]);
  ctx.fillRect(0, 0, SKY_W, SEA_LINE);
  if (night) paintNight(ctx, stage);
  if (stage.far) paintFar(ctx, stage.far, sky);
  // The near water starts where this gradient ends
  const sea = ctx.createLinearGradient(0, SEA_LINE, 0, 335);
  sea.addColorStop(0, water[0]);
  sea.addColorStop(1, water[1]);
  ctx.fillStyle = sea;
  ctx.fillRect(0, SEA_LINE, SKY_W, SKY_H - SEA_LINE);
  const rnd = dice(13);
  for (let i = 0; i < 60; i++) {
    const near = rnd();
    ctx.globalAlpha = 0.25 + near * 0.3;
    oval(ctx, sky[2], rnd() * SKY_W, SEA_LINE + 4 + near * 66, 12 + near * 30, 0.8 + near * 1.6);
  }
  if (night?.sun) for (let i = 0; i < 16; i++) oval(ctx, '#ffe2a8', night.sun[0] + (rnd() - 0.5) * 16, SEA_LINE + 4 + i * 7, 10 + rnd() * 26, 1.6);
  ctx.globalAlpha = 1;
};
const CLOUD_TONES: Record<Exclude<ArenaTheme, SeaTheme>, [string, string]> = { meadow: ['#ffffff', '#c4e4fa'], crystal: ['#ffffff', '#c8e6fa'], altar: ['#ff9a5c', '#c23a4c'] };

// --- Painted floor: FLOOR_HALF * 2 wide, 64 px per world unit. Low contrast on purpose ---
const PX = 64;
const FLOORS: Record<ArenaTheme, { back: number; paint: (ctx: Ctx, w: number, h: number, c: Paint, stageId: number) => void }> = {
  meadow: {
    back: -14.6,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#dcebb4');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(41);
      // Broad brush strokes, all leaning the same way
      for (let i = 0; i < 150; i++) {
        const x = rnd() * w, y = rnd() * h, long = 90 + rnd() * 210, wide = 12 + rnd() * 26;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.62);
        oval(ctx, rnd() > 0.5 ? c('#e6f2c4', 0.5) : c('#d0e4a2', 0.42), 0, 0, long, wide);
        ctx.restore();
      }
      // The grass thickens toward the fences and the sides
      const edge = (FLOOR_BACK + 14.6) * PX;
      ctx.fillStyle = gradient(ctx, edge + 90, [[0, c('#8fce4e')], [0.8, c('#93d052')], [1, c('#93d052', 0)]]);
      ctx.fillRect(0, 0, w, edge + 90);
      for (let i = 0; i < 70; i++) oval(ctx, c('#93d052', 0.75), rnd() * w, edge + 40 + rnd() * 34, 26 + rnd() * 50, 9 + rnd() * 12);
      for (const side of [0, w]) soft(ctx, side, h * 0.62, 190, h * 0.6, c('#7fc048', 0.62), c('#7fc048', 0));
    },
  },
  crystal: {
    back: FLOOR_BACK,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#b7d8eb');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(17);
      // Wide ice facets
      const cols = 5, rows = 7, at: number[][] = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) at.push([((i + (j % 2) * 0.5 - 0.25 + (rnd() - 0.5) * 0.5) / (cols - 0.5)) * w, ((j + (rnd() - 0.5) * 0.5) / rows) * h * 1.04 - 20]);
      const tones = ['#bcdcee', '#b5d6ea', '#afd2e7', '#c3e1f1'];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * (cols + 1) + i, a = at[k], b = at[k + 1], d = at[k + cols + 1], e = at[k + cols + 2];
        for (const tri of j % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) {
          shape(ctx, c(tones[Math.floor(rnd() * 4)]), tri);
          ctx.strokeStyle = c('#e2f4fc', 0.55);
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.fillStyle = gradient(ctx, 110, [[0, c('#ffffff')], [0.35, c('#e9f6fd', 0.85)], [1, c('#d4ebf7', 0)]]);
      ctx.fillRect(0, 0, w, 110);
      for (const side of [0, w]) soft(ctx, side, h * 0.6, 170, h * 0.6, c('#6fb4de', 0.6), c('#6fb4de', 0));
    },
  },
  altar: {
    back: -10.4,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#f1e5d3');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(23), row = 150;
      // Large slabs with faint joints
      for (let j = 0; j * row < h; j++) for (let x = -(j % 2) * 128; x < w; x += 256) {
        ctx.fillStyle = c(['#f7ecdd', '#f4e8d7', '#f6eada', '#f2e5d3'][Math.floor(rnd() * 4)]);
        ctx.fillRect(x + 3, j * row + 3, 250, row - 6);
        ctx.fillStyle = c('#fbf3e7', 0.5);
        ctx.fillRect(x + 3, j * row + 3, 250, 4);
      }
      ctx.fillStyle = gradient(ctx, 190, [[0, c('#a8705e')], [0.5, c('#d8a888', 0.7)], [1, c('#f0cfa8', 0)]]);
      ctx.fillRect(0, 0, w, 190);
      for (const side of [0, w]) soft(ctx, side, h * 0.6, 180, h * 0.6, c('#c9a08e', 0.4), c('#c9a08e', 0));
    },
  },
  sea: { back: FLOOR_BACK, paint: () => {} },
  home: { back: FLOOR_BACK, paint: () => {} },
  station: { back: FLOOR_BACK, paint: () => {} },
  press: { back: FLOOR_BACK, paint: () => {} },
  tree: { back: FLOOR_BACK, paint: () => {} },
  stage: { back: FLOOR_BACK, paint: () => {} },
  glassworks: { back: FLOOR_BACK, paint: () => {} },
};

/** Broken white line where the water dies on the shore */
const foam = (ctx: Ctx, w: number, y: number, thick: number, tone: string, seed: number): void => {
  const rnd = dice(seed);
  for (let x = -20; x < w + 40; x += 26) oval(ctx, tone, x + rnd() * 12, y + Math.sin(x * 0.011 + seed) * 16 + rnd() * 8, 22 + rnd() * 18, thick * (0.6 + rnd() * 0.7));
};
/** Chapters 5 and 6 floors: base, light stroke, dark stroke, edge */
const CALM_FLOORS: Partial<Record<SeaStage['ground'], [string, string, string, string]>> = {
  lilac: ['#e0c0ee', '#f2d6f2', '#d0abe6', '#b48ad8'],
  cloud: ['#eadcf2', '#fbeaf0', '#dccbec', '#bfa6e2'],
  garden: ['#dfc6ee', '#efdaf4', '#cfb2e6', '#a987d4'],
  gallery: ['#cfc4f0', '#e0d8fa', '#beb0e6', '#8d80c8'],
  marble: ['#d6d0f0', '#e8e4fa', '#c6bfe6', '#a79fd6'],
  // The dark floor chosen for the station: pale rims carry the warnings on it
  slate: ['#444b63', '#4d5570', '#3c4259', '#363b52'],
  mine: ['#3f3560', '#4a3e6e', '#362d54', '#2c2349'],
  cave: ['#444a7c', '#50588c', '#3b406e', '#2a3f66'],
  wood: ['#2c4c60', '#37606f', '#25405a', '#16303f'],
  plum: ['#3b2f50', '#403456', '#372b4b', '#2a1f3c'],
  basalt: ['#2f3650', '#343b56', '#2b3149', '#20253a'],
};
FLOORS.sea.paint = (ctx, w, h, _, stageId) => {
  const { ground, water } = SEA_STAGES[stageId] ?? SEA_STAGES[16];
  const rnd = dice(61);
  const calm = CALM_FLOORS[ground];
  if (calm) {
    // Calm on purpose: every warning has to read on it. Long pale strokes, all leaning the same way
    const [base, light, dark, edge] = calm;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) {
      ctx.save();
      ctx.translate(rnd() * w, rnd() * h);
      ctx.rotate(-0.2 + rnd() * 0.1);
      ctx.globalAlpha = 0.34;
      oval(ctx, rnd() > 0.45 ? light : dark, 0, 0, 70 + rnd() * 190, 5 + rnd() * 15);
      ctx.restore();
    }
    const deep = ground === 'lilac' ? 230 : 110;
    ctx.fillStyle = gradient(ctx, deep, [[0, edge], [1, `${edge}00`]]);
    ctx.globalAlpha = 0.7;
    ctx.fillRect(0, 0, w, deep);
    ctx.globalAlpha = 1;
    for (const side of [0, w]) soft(ctx, side, h * 0.6, 170, h * 0.6, `${edge}99`, `${edge}00`);
    if (ground === 'wood') {
      // The grain runs in long waves, and the light of the hollows and of the sap lies on it
      const grain = dice(67);
      ctx.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        const y = grain() * h, sway = 12 + grain() * 16;
        ctx.strokeStyle = i % 2 ? 'rgba(88, 142, 156, 0.2)' : 'rgba(18, 40, 58, 0.26)';
        ctx.lineWidth = 2 + grain() * 5;
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 40) ctx.lineTo(x, y - x * 0.12 + Math.sin(x * 0.007 + i * 0.4) * sway);
        ctx.stroke();
      }
      soft(ctx, w * 0.36, 90, 130, 230, stageId === 37 ? 'rgba(70, 200, 255, 0.34)' : 'rgba(80, 230, 215, 0.26)', 'rgba(70, 220, 220, 0)');
      soft(ctx, w * 0.68, 90, 150, 260, stageId === 37 ? 'rgba(60, 150, 255, 0.4)' : 'rgba(255, 186, 80, 0.34)', stageId === 37 ? 'rgba(60, 150, 255, 0)' : 'rgba(255, 186, 80, 0)');
    }
    // The footlights warm the edge of the boards; nothing else breaks them
    if (ground === 'plum' && stageId !== 42) soft(ctx, w * 0.5, 130, 260, 150, stageId === 45 ? 'rgba(168, 110, 255, 0.4)' : 'rgba(255, 160, 80, 0.36)', stageId === 45 ? 'rgba(168, 110, 255, 0)' : 'rgba(255, 160, 80, 0)');
    // The mouth of the oven, the stained glass or the mould light the edge of the basalt
    if (ground === 'basalt') {
      if (stageId === 47) for (const [x, tone] of [[0.4, '255, 120, 200'], [0.5, '255, 220, 110'], [0.6, '90, 215, 250']] as const) soft(ctx, w * x, 130, 90, 170, `rgba(${tone}, 0.3)`, `rgba(${tone}, 0)`);
      else soft(ctx, w * 0.5, 130, 200, 150, 'rgba(255, 150, 60, 0.42)', 'rgba(255, 150, 60, 0)');
    }
    if (ground === 'lilac') foam(ctx, w, 12, 7, 'rgba(255, 236, 250, 0.9)', 5);
    return;
  }
  if (ground === 'pier') {
    // Wide worn slabs between two golden rails
    ctx.fillStyle = '#a99fc4';
    ctx.fillRect(0, 0, w, h);
    const row = 132;
    for (let j = 0; j * row < h; j++) for (let x = -(j % 2) * 105; x < w; x += 210) {
      ctx.fillStyle = ['#c4bad6', '#beb4d2', '#cabfd9', '#b9b0d0'][Math.floor(rnd() * 4)];
      ctx.fillRect(x + 3, j * row + 3, 204, row - 6);
      ctx.fillStyle = 'rgba(255, 240, 232, 0.28)';
      ctx.fillRect(x + 3, j * row + 3, 204, 5);
    }
    for (const x of [w * 0.17, w * 0.83]) {
      ctx.fillStyle = '#b98a4c';
      ctx.fillRect(x - 7, 0, 14, h);
      ctx.fillStyle = '#ecc77c';
      ctx.fillRect(x - 7, 0, 9, h);
    }
    for (const side of [0, w]) soft(ctx, side, h * 0.6, 130, h * 0.6, 'rgba(58, 96, 160, 0.55)', 'rgba(58, 96, 160, 0)');
    foam(ctx, w, 14, 7, 'rgba(240, 236, 255, 0.85)', 5);
    return;
  }
  const [base, light, dark, wet] = ({
    sand: ['#f0dcae', '#f8e8c2', '#e4cb96', '#cfae7c'],
    grass: ['#f2dcb8', '#fae9cc', '#e6cba2', '#d2ac88'],
    reef: ['#a8e6dc', '#c0f0e4', '#8cd8d2', '#6cc8cc'],
    seabed: ['#7886b0', '#8694bc', '#6a78a4', '#56648f'],
  } as Record<string, string[]>)[ground];
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  // Ripples the tide left, all leaning the same way
  for (let i = 0; i < 120; i++) {
    ctx.save();
    ctx.translate(rnd() * w, rnd() * h);
    ctx.rotate(-0.12 + rnd() * 0.24);
    ctx.globalAlpha = 0.5;
    oval(ctx, rnd() > 0.5 ? light : dark, 0, 0, 60 + rnd() * 170, 5 + rnd() * 13);
    ctx.restore();
  }
  if (ground === 'reef') {
    // A pale sand path down the middle, and the net of light the sun draws through shallow water
    soft(ctx, w * 0.5, h * 0.5, w * 0.36, h * 0.62, 'rgba(255, 244, 208, 0.85)', 'rgba(255, 244, 208, 0)');
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 4;
    for (let y = 40; y < h; y += 92) for (let x = -30; x < w; x += 118) {
      ctx.beginPath();
      ctx.ellipse(x + rnd() * 40, y + rnd() * 36, 52 + rnd() * 20, 32 + rnd() * 18, rnd() * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (ground === 'seabed') for (let i = 0; i < 15; i++) {
    // Pools that stayed behind when the sea drew back
    const x = rnd() * w, y = 90 + rnd() * (h - 90), r = 44 + rnd() * 90;
    oval(ctx, '#5f90b8', x, y, r, r * 0.3);
    oval(ctx, '#86b8d2', x - r * 0.1, y - r * 0.05, r * 0.74, r * 0.18);
  }
  if (ground === 'grass') for (const side of [0, w]) soft(ctx, side, h * 0.62, 200, h * 0.6, 'rgba(126, 186, 92, 0.85)', 'rgba(126, 186, 92, 0)');
  // Wet by the water's edge, then the foam
  ctx.fillStyle = gradient(ctx, 150, [[0, wet], [0.5, wet], [1, 'rgba(255, 255, 255, 0)']]);
  ctx.globalAlpha = 0.75;
  ctx.fillRect(0, 0, w, 150);
  ctx.globalAlpha = 1;
  foam(ctx, w, 34, 26, water[2], 3);
  foam(ctx, w, 60, 8, 'rgba(255, 255, 255, 0.92)', 3);
};
FLOORS.home.paint = FLOORS.station.paint = FLOORS.press.paint = FLOORS.tree.paint = FLOORS.stage.paint = FLOORS.glassworks.paint = FLOORS.sea.paint;

const DRIFT: Record<ArenaTheme, string> = { meadow: '#ffd0e0', crystal: '#ffffff', altar: '#ffb347', sea: '#ffffff', home: '#ffe9a8', station: '#ffffff', press: '#ffffff', tree: '#ffce6a', stage: '#ffdf8a', glassworks: '#ffc46a' };
const DRIFTERS = 16;

export class ArenaScenery {
  public readonly group = new THREE.Group();
  public readonly sky: THREE.Color;
  public readonly light: StageLook['light'];
  private readonly mood: Mood;
  private readonly paint: Paint;
  private readonly floorPaint: Paint;
  private readonly trash: { dispose(): void }[] = [];
  private readonly clouds: THREE.Texture;
  private water: THREE.Texture | null = null;
  private fall: THREE.Texture | null = null;
  private readonly drift: THREE.Points;
  private readonly glows: THREE.Sprite[] = [];
  private props: SceneryProps | null = null;
  private oldGems: THREE.Object3D[] = [];
  private disposed = false;

  private readonly theme: ArenaTheme;
  private readonly sea?: SeaStage;
  private readonly swell: THREE.Texture[] = [];
  private lamp: THREE.Sprite | null = null;
  private lampSince = -1;
  private lampSize = 1;
  private readonly beams: THREE.Mesh[] = [];
  private gold: THREE.SpriteMaterial | null = null;
  private readonly goldGlows: THREE.Sprite[] = [];
  private readonly stageId: number;

  /** Settles when the props are in place, or their file gave up */
  readonly arrived: Promise<void>;

  constructor(stageTheme: Exclude<ArenaTheme, SeaTheme>, stageId: number) {
    const theme: ArenaTheme = chapterOfStage(stageId) === 4 ? 'sea' : stageId > 20 && SEA_STAGES[stageId] ? (stageId > 45 ? 'glassworks' : stageId > 40 ? 'stage' : stageId > 35 ? 'tree' : stageId > 25 ? 'station' : 'home') : stageTheme;
    this.theme = theme;
    if (theme === 'sea' || theme === 'home' || theme === 'station' || theme === 'tree' || theme === 'stage' || theme === 'glassworks') this.sea = SEA_STAGES[stageId] ?? SEA_STAGES[16];
    this.stageId = stageId;
    const look = STAGE_LOOKS[stageId] ?? {};
    this.light = look.light;
    this.mood = look.mood ?? (() => {});
    const scratch = new THREE.Color();
    const painter = (up: number, mood: Mood): Paint => (hex, alpha = 1) => {
      mood(scratch.set(hex), up);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(`#${scratch.getHexString()}`.slice(i, i + 2), 16));
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    this.paint = painter(0, this.mood);
    this.floorPaint = painter(1, look.floor ?? this.mood);
    this.sky = new THREE.Color({ meadow: '#5fb0f0', crystal: '#5aaeec', altar: '#b8324a', sea: '', home: '', station: '', press: '', tree: '', stage: '', glassworks: '' }[theme] || this.sea!.sky[0]);
    if (!this.sea) this.mood(this.sky, 0);

    const horizon = this.keep(canvas(SKY_W, SKY_H, (ctx) => {
      if (theme === 'sea' || theme === 'home' || theme === 'station' || theme === 'tree' || theme === 'stage' || theme === 'glassworks') paintSea(ctx, this.sea!);
      else HORIZON[theme](ctx, this.paint);
      if (stageId === 10 || stageId === 14) this.paintWood(ctx);
      if (stageId === 6 || stageId === 13) this.paintStorm(ctx);
      if (chapterOfStage(stageId) === 3) this.paintRift(ctx);
    }));
    this.panel(horizon, 32, 10, [0, -3, -34]);

    const [puff, belly] = this.sea?.clouds ?? CLOUD_TONES[stageTheme];
    this.clouds = this.keep(canvas(1024, 160, (ctx) => {
      const rnd = dice(theme === 'altar' ? 5 : 9);
      if (theme === 'home') {
        // Wisps the wind has combed, thick at one end and gone at the other
        for (let i = 0; i < 6; i++) {
          const x = 80 + i * 168, y = 40 + rnd() * 74, size = 0.6 + rnd() * 0.7;
          for (const [tone, drop] of [[belly, 5], [puff, 0]] as const) for (let k = 0; k < 9; k++) {
            const f = k / 8;
            oval(ctx, tone, x + f * 150 * size, y + drop + f * 26 * size + Math.sin(k * 2.1) * 4, (34 - f * 12) * size, (10 * (1 - f) + 1.5) * size);
          }
        }
        return;
      }
      for (let i = 0; i < 5; i++) {
        const x = 100 + i * 205, y = 84 + rnd() * 34, size = 0.7 + rnd() * 0.6;
        for (const [tone, drop] of [[belly, 7], [puff, 0]] as const) for (let k = -3; k <= 3; k++) {
          const r = (theme === 'altar' ? 15 : 34 - Math.abs(k) * 7) * size;
          oval(ctx, this.sea ? tone : this.paint(tone), x + k * 25 * size, y + drop - r * 0.55, r * 1.25, r * (theme === 'altar' ? 0.5 : 1));
        }
      }
    }));
    this.clouds.wrapS = THREE.RepeatWrapping;
    this.panel(this.clouds, 32, 5, [0, -1.6, -33], true);

    this.addFloor();
    if (theme === 'crystal') this.addWater();
    if (this.sea?.hollow) this.addHollow(this.sea);
    else if (this.sea && !this.sea.dry) this.addSea(this.sea);
    if (stageId === 19) this.addWave();
    if (this.sea?.mist) this.addMist(this.sea.mist);
    this.drift = this.addDrift(look.drift ?? DRIFT[theme]);

    this.arrived = loadArenaMesh(theme).then(async (mesh) => {
      if (mesh) await warmMesh(mesh);
      if (this.disposed) return;
      if (!mesh) return this.addOldGems();
      this.props = buildSceneryProps(mesh, look.mood, BATTLE_OBJECTS);
      this.group.add(this.props.root);
      if (this.sea?.extra) await this.addExtra(this.sea.extra, look.mood);
      if (this.disposed || !this.props) return;
      if (theme === 'altar') this.addGlows();
      if (this.sea) for (const [name, part] of this.props.parts) part.visible = this.sea.parts.includes(name);
      if (this.sea?.lamp) this.addLamp(this.sea.lamp);
      for (const glow of this.sea?.glows ?? []) this.addGoldGlow(glow);
      if (this.sea?.charts) this.addCharts(this.sea.charts);
    });
  }

  /** Its groups answer by name like those of the arena; without the file, the stage keeps the station alone */
  private async addExtra(file: NonNullable<SeaStage['extra']>, mood?: Mood): Promise<void> {
    // Nothing shows until both are in: the pieces of the station that this stage leaves out must not flash
    if (this.props) this.props.root.visible = false;
    const mesh = await loadArenaMesh(file);
    if (mesh) await warmMesh(mesh);
    if (this.disposed || !this.props) return;
    this.props.root.visible = true;
    if (!mesh) return;
    const extra = this.keep(buildSceneryProps(mesh, mood, BATTLE_OBJECTS));
    this.group.add(extra.root);
    for (const [name, part] of extra.parts) this.props.parts.set(name, part);
  }

  private keep<T extends { dispose(): void }>(item: T): T {
    this.trash.push(item);
    return item;
  }

  private panel(map: THREE.Texture, w: number, h: number, at: [number, number, number], see = false): THREE.Mesh {
    const material = this.keep(new THREE.MeshBasicMaterial({ map, transparent: see, depthWrite: !see }));
    const mesh = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(w, h)), material);
    mesh.position.set(...at);
    this.group.add(mesh);
    return mesh;
  }

  private addFloor(): void {
    const { paint } = FLOORS[this.theme];
    const back = this.sea?.back ?? FLOORS[this.theme].back;
    const w = FLOOR_HALF * 2 * PX, h = Math.round((FLOOR_FRONT - back) * PX);
    const map = this.keep(canvas(w, h, (ctx) => paint(ctx, w, h, this.floorPaint, this.stageId)));
    map.anisotropy = 4;
    // The lake shore is broken ice; the other two floors run on under the props
    const rnd = dice(77), steps = 18;
    const rim = Array.from({ length: steps + 1 }, (_, i) => {
      const x = FLOOR_HALF - (i / steps) * FLOOR_HALF * 2;
      return new THREE.Vector2(x, -back - (this.theme === 'crystal' ? rnd() * 0.42 : this.theme === 'sea' && this.sea?.ground !== 'pier' ? rnd() * 0.24 : 0));
    });
    const geo = this.keep(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-FLOOR_HALF, -FLOOR_FRONT), new THREE.Vector2(FLOOR_HALF, -FLOOR_FRONT), ...rim])));
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (FLOOR_HALF * 2) + 0.5, (p.getY(i) + FLOOR_FRONT) / (FLOOR_FRONT - back));
    const floor = new THREE.Mesh(geo, this.keep(new THREE.MeshBasicMaterial({ map })));
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
  }

  private addWater(): void {
    const c = this.paint;
    this.water = this.keep(canvas(512, 256, (ctx) => {
      ctx.fillStyle = gradient(ctx, 256, [[0, c('#3a9ad8')], [1, c('#1769b9')]]);
      ctx.fillRect(0, 0, 512, 256);
      const rnd = dice(3);
      for (let i = 0; i < 26; i++) oval(ctx, c(i % 3 ? '#4fb0e6' : '#a6e2fa', 0.6), 40 + rnd() * 432, rnd() * 256, 14 + rnd() * 26, 1.5 + rnd() * 2);
    }));
    this.water.wrapS = THREE.RepeatWrapping;
    const lake = this.panel(this.water, 22, 9, [0, -0.5, -12.6]);
    lake.rotation.x = -Math.PI / 2;

    this.fall = this.keep(canvas(64, 128, (ctx) => {
      ctx.fillStyle = c('#8fdcf8');
      ctx.fillRect(0, 0, 64, 128);
      const rnd = dice(8);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = c(i % 2 ? '#e8fbff' : '#5cc0ee');
        const x = rnd() * 60, y = rnd() * 128, long = 30 + rnd() * 50;
        for (const wrap of [0, -128]) ctx.fillRect(x, y + wrap, 2 + rnd() * 5, long);
      }
    }));
    this.fall.wrapT = THREE.RepeatWrapping;
    this.panel(this.fall, 1.5, 2.1, [-1.55, 0.45, -15.05]);
  }

  /** Two rows of old trees over the far hills, with the sun coming down between them */
  private paintWood(ctx: Ctx): void {
    const rnd = dice(59);
    for (const [leaf, lit, trunk, top, wide, step] of [['#5aa05a', '#74b866', '#6a7a58', 196, 46, 62], ['#3a8048', '#54a052', '#5a4a3a', 226, 58, 88]] as const) {
      for (let x = -20; x < SKY_W + 40; x += step) {
        const at = x + (rnd() - 0.5) * step * 0.4, y = top + rnd() * 26, r = wide * (0.85 + rnd() * 0.3);
        ctx.fillStyle = this.paint(trunk);
        ctx.fillRect(at - r * 0.13, y, r * 0.26, SKY_H - y);
        for (const [dx, dy, k] of [[-0.5, 0.34, 0.66], [0.52, 0.3, 0.62], [0, 0, 0.8]]) oval(ctx, this.paint(leaf), at + dx * r, y + dy * r, r * k, r * k * 0.8);
        oval(ctx, this.paint(lit), at - r * 0.16, y - r * 0.2, r * 0.5, r * 0.34);
      }
    }
    for (const [x, w] of [[470, 34], [560, 58], [668, 30], [770, 48]]) {
      const ray = ctx.createLinearGradient(0, 60, 0, 340);
      ray.addColorStop(0, 'rgba(255, 244, 190, 0.5)');
      ray.addColorStop(1, 'rgba(255, 244, 190, 0)');
      shape(ctx, 'rgba(0, 0, 0, 0)', [[x, 40], [x + w, 40], [x + w * 2 - 130, 340], [x - 150, 340]]);
      ctx.fillStyle = ray;
      ctx.fill();
    }
  }

  /** Open water from the shore to the painted horizon, in two layers of glints that slide past each other */
  private addSea({ sky, water }: SeaStage): void {
    const base = this.keep(canvas(4, 128, (ctx) => {
      ctx.fillStyle = gradient(ctx, 128, [[0, water[1]], [1, water[2]]]);
      ctx.fillRect(0, 0, 4, 128);
    }));
    const glints = this.keep(canvas(512, 256, (ctx) => {
      const rnd = dice(3);
      for (let i = 0; i < 34; i++) {
        ctx.globalAlpha = 0.35 + rnd() * 0.4;
        oval(ctx, i % 3 ? water[2] : sky[2], 40 + rnd() * 432, 8 + rnd() * 240, 12 + rnd() * 28, 1.4 + rnd() * 2);
      }
    }));
    glints.wrapS = THREE.RepeatWrapping;
    this.swell.push(glints);
    for (const [map, y] of [[base, -0.52], [glints, -0.5]] as const) {
      const lake = this.panel(map, 26, 9, [0, y, -12.6], map === glints);
      lake.rotation.x = -Math.PI / 2;
    }
  }

  /** Under the tree: hollows lit from inside, one behind the other, between ribs of dark wood */
  private addHollow({ sky, water }: SeaStage): void {
    const map = this.keep(canvas(1024, 512, (ctx) => {
      const rnd = dice(83);
      const tone = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
      ctx.fillStyle = gradient(ctx, 512, [[0, sky[0]], [0.4, sky[1]], [1, water[0]]]);
      ctx.fillRect(0, 0, 1024, 512);
      for (const [x, y, rx, ry] of [[180, 120, 120, 62], [700, 130, 190, 80], [420, 150, 150, 80], [860, 250, 130, 80], [250, 262, 128, 74], [610, 282, 120, 66], [440, 330, 170, 78]]) {
        oval(ctx, tone(sky[0], '#000014', 0.25), x, y - 6, rx * 1.16, ry * 1.2);
        for (let i = 0; i < 6; i++) oval(ctx, tone(sky[1], water[2], (i / 5) ** 1.2), x + i * 3, y + i * 3, rx * (1 - i * 0.14), ry * (1 - i * 0.14));
        soft(ctx, x + 10, y + ry * 0.3, rx * 0.72, ry * 0.7, 'rgba(120, 255, 236, 0.85)', 'rgba(60, 210, 210, 0)');
        // Threads of root hang across the light
        for (let i = 0; i < 9; i++) {
          const at = x + (i / 8 - 0.5) * rx * 1.5, top = y - ry * Math.sqrt(Math.max(0, 1 - ((at - x) / rx) ** 2)) - 6, wide = 2.5 + rnd() * 4;
          shape(ctx, tone(sky[0], sky[1], 0.5), [[at - wide, top], [at + wide, top], [at + rnd() * 8 - 4, top + ry * (0.5 + rnd() * 0.8)]]);
        }
      }
      ctx.lineCap = 'round';
      for (const [x0, y0, x1, y1, bend, wide] of [[-20, 330, 520, 60, -70, 34], [300, 20, 1060, 250, 70, 38], [520, 400, 1040, 90, -40, 26], [40, 60, 640, 360, 90, 22], [-20, 200, 300, 420, 60, 24]]) for (const [color, by, w] of [[tone(sky[0], '#000010', 0.2), 0, 1], [sky[1], -wide * 0.16, 0.5], [sky[2], -wide * 0.3, 0.12]] as const) {
        ctx.strokeStyle = color;
        ctx.lineWidth = wide * w;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + by);
        ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + bend + by, x1, y1 + by);
        ctx.stroke();
      }
      for (let i = 0; i < 60; i++) oval(ctx, i % 3 ? '#a4fff4' : '#ffdf96', rnd() * 1024, 30 + rnd() * 400, 1.6 + rnd() * 2, 1.6 + rnd() * 2);
    }));
    this.panel(map, 18, 9, [0, 1.3, -17]);
  }

  /** Mar Fechado: the wall of water held up behind the ledge */
  private addWave(): void {
    const body = this.keep(canvas(256, 128, (ctx) => {
      ctx.fillStyle = '#1f8aa4';
      ctx.fillRect(0, 0, 256, 128);
      const rnd = dice(8);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = ['#2fb0b8', '#176c90', '#57d0c8', '#1a7c9c'][i % 4];
        const x = rnd() * 250, y = rnd() * 128, long = 36 + rnd() * 70, wide = 2 + rnd() * 9;
        for (const wrap of [0, -128]) ctx.fillRect(x, y + wrap, wide, long);
      }
    }));
    body.wrapS = body.wrapT = THREE.RepeatWrapping;
    body.repeat.set(3, 1);
    this.fall = body;
    this.panel(body, 26, 2.5, [0, 0.55, -16.4]);
    const crest = this.keep(canvas(1024, 128, (ctx) => {
      // Lit through at the top, white where it curls, mist at the foot
      ctx.fillStyle = gradient(ctx, 128, [[0.3, 'rgba(120, 240, 220, 0.75)'], [1, 'rgba(120, 240, 220, 0)']]);
      ctx.fillRect(0, 40, 1024, 88);
      const rnd = dice(21);
      for (const [tone, y, r] of [['#8fe6e0', 44, 20], ['#e6fffb', 34, 15], ['#ffffff', 28, 9]] as const) {
        for (let x = 0; x < 1024; x += 32) {
          const at = x + rnd() * 10, up = y + Math.sin((x / 1024) * Math.PI * 6) * 9 + rnd() * 7;
          for (const wrap of [0, 1024, -1024]) oval(ctx, tone, at + wrap, up, r * 1.5, r * 0.8);
        }
      }
    }));
    crest.wrapS = THREE.RepeatWrapping;
    this.swell.push(crest);
    this.panel(crest, 26, 1.7, [0, 1.65, -16.3], true);
    const mist = this.keep(canvas(512, 64, (ctx) => {
      const rnd = dice(27);
      for (let i = 0; i < 26; i++) soft(ctx, i * 20, 38 + rnd() * 10, 34 + rnd() * 20, 18, 'rgba(232, 250, 255, 0.75)', 'rgba(232, 250, 255, 0)');
    }));
    this.panel(mist, 26, 1.6, [0, -0.35, -16.1], true);
  }

  /** The lighthouse stays dark through the fight and is lit when the passage opens */
  private addLamp({ at, size, beam }: NonNullable<SeaStage['lamp']>): void {
    const map = this.keep(canvas(128, 128, (ctx) => soft(ctx, 64, 64, 64, 64, 'rgba(255, 244, 190, 1)', 'rgba(255, 190, 90, 0)')));
    this.lamp = new THREE.Sprite(this.keep(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    this.lamp.position.set(...at);
    this.lamp.visible = false;
    this.lampSize = size;
    // Added to a blue night, gold would turn white
    if (beam) this.lamp.material.blending = THREE.NormalBlending;
    this.group.add(this.lamp);
    if (!beam) return;
    // Its beam over the sea, wider as it goes, and the path it leaves on the water
    const ray = this.keep(canvas(256, 64, (ctx) => {
      const g = ctx.createLinearGradient(256, 0, 0, 0);
      g.addColorStop(0, 'rgba(255, 232, 150, 0.95)');
      g.addColorStop(1, 'rgba(255, 205, 110, 0)');
      shape(ctx, 'rgba(0, 0, 0, 0)', [[256, 29], [256, 35], [0, 60], [0, 4]]);
      ctx.fillStyle = g;
      ctx.fill();
    }));
    const path = this.keep(canvas(64, 128, (ctx) => {
      const rnd = dice(19);
      for (let i = 0; i < 17; i++) oval(ctx, `rgba(255, 224, 140, ${0.85 - i * 0.045})`, 32 + (rnd() - 0.5) * 10, 5 + i * 7, 8 + rnd() * 16, 2);
    }));
    for (const [map, w, h, x, y, z, tilt] of [[ray, 7, 0.9, at[0] - 3.45, at[1] - 0.42, at[2] - 0.3, 0.12], [path, 0.9, 1.9, at[0] - 1.35, -0.1, at[2] + 0.9, 0]] as const) {
      const mesh = this.panel(map, w, h, [x, y, z], true);
      mesh.rotation.z = tilt;
      mesh.visible = false;
      this.beams.push(mesh);
    }
  }

  /** The light held by a star, a lantern or a cocoon */
  private addGoldGlow([x, y, z, size]: [number, number, number, number]): void {
    this.gold ??= this.keep(new THREE.SpriteMaterial({ map: this.keep(canvas(128, 128, (ctx) => soft(ctx, 64, 64, 64, 64, 'rgba(255, 226, 130, 0.62)', 'rgba(255, 190, 90, 0)'))), transparent: true, depthWrite: false }));
    const glow = new THREE.Sprite(this.gold);
    glow.position.set(x, y, z);
    glow.userData.size = size;
    this.goldGlows.push(glow);
    this.group.add(glow);
  }

  /** Banks of cloud, the near one sliding faster than the far one */
  private addMist(banks: NonNullable<SeaStage['mist']>): void {
    const map = this.keep(canvas(1024, 128, (ctx) => {
      const rnd = dice(37);
      for (const [tone, y, r] of [['#a07cdc', 58, 30], ['#c8a4ee', 72, 30], ['#f0d4f6', 88, 28], ['#fff0fa', 108, 26]] as const) {
        for (let x = 0; x < 1024; x += 46) {
          const at = x + rnd() * 16, up = y + rnd() * 16 - 8, size = r * (0.7 + rnd() * 0.5);
          for (const wrap of [0, 1024, -1024]) oval(ctx, tone, at + wrap, up, size * 1.5, size * 0.72);
        }
      }
    }));
    map.wrapS = THREE.RepeatWrapping;
    this.swell.push(map);
    for (const [y, z, h] of banks) this.panel(map, 26, h, [0, y, z], true);
  }

  /** Four drawings in one shared texture, hung between the pilasters */
  private addCharts(charts: NonNullable<SeaStage['charts']>): void {
    const map = this.keep(canvas(1024, 256, (ctx) => {
      const rnd = dice(71);
      const spark = (x: number, y: number, r: number, tone: string) => shape(ctx, tone, Array.from({ length: 8 }, (_, n) => [x + Math.sin((n * Math.PI) / 4) * (n % 2 ? r * 0.28 : r), y + Math.cos((n * Math.PI) / 4) * (n % 2 ? r * 0.28 : r)]));
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(k * 256, 0);
        ctx.beginPath();
        ctx.rect(0, 0, 256, 256);
        ctx.clip();
        ctx.fillStyle = gradient(ctx, 256, [[0, '#141a68'], [1, k === 3 ? '#4a3f9c' : '#232a86']]);
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 36; i++) oval(ctx, '#aab4ff', 14 + rnd() * 228, 14 + rnd() * 228, 1.6, 1.6);
        ctx.strokeStyle = '#f0b43c';
        if (k === 0) {
          ctx.lineWidth = 3;
          for (const [rx, ry, turn] of [[98, 44, 0.25], [72, 72, 0], [44, 98, 0.3]]) {
            ctx.beginPath();
            ctx.ellipse(128, 128, rx, ry, turn, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (const [x, y] of [[36, 106], [188, 86], [150, 222]]) oval(ctx, '#ffd873', x, y, 8, 8);
          spark(128, 128, 46, '#ffdf7a');
        } else if (k === 3) {
          // The way home: the wave, the star over the sea and its path of light
          oval(ctx, '#ffc48a', 156, 188, 34, 20);
          ctx.fillStyle = '#2c4ab0';
          ctx.fillRect(0, 188, 256, 68);
          for (let i = 0; i < 7; i++) oval(ctx, '#ffd9a0', 156, 196 + i * 7, 26 - i * 2, 2);
          shape(ctx, '#3f74d0', [[0, 256], [0, 176], [34, 146], [66, 138], [92, 152], [98, 172], [82, 162], [66, 170], [72, 196], [110, 222], [170, 256]]);
          ctx.strokeStyle = '#f4f0ff';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(8, 172);
          ctx.quadraticCurveTo(60, 116, 98, 168);
          ctx.stroke();
          // This one hangs on the widest panel, so the star is drawn narrow
          ctx.translate(128, 82);
          ctx.scale(0.45, 1);
          spark(0, 0, 54, '#ffdf7a');
          ctx.setTransform(1, 0, 0, 1, k * 256, 0);
        } else {
          const dots = k === 1 ? [[52, 74], [104, 60], [150, 96], [206, 72], [186, 146], [120, 160], [66, 196], [150, 206]] : [[60, 60], [92, 118], [60, 176], [130, 200], [150, 132], [204, 160], [196, 82], [140, 58]];
          ctx.strokeStyle = '#8f9cf4';
          ctx.lineWidth = 3;
          ctx.beginPath();
          dots.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
          dots.forEach(([x, y], i) => spark(x, y, i % 3 ? 13 : 19, i % 3 ? '#ffffff' : '#ffe9a0'));
        }
        ctx.strokeStyle = '#f0b43c';
        ctx.lineWidth = 7;
        ctx.strokeRect(9, 9, 238, 238);
        ctx.restore();
      }
    }));
    map.anisotropy = 4;
    const material = this.keep(new THREE.MeshBasicMaterial({ map }));
    for (const [x, z, w, turn, drawing] of charts) {
      const geo = this.keep(new THREE.PlaneGeometry(w, 1.14));
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + drawing) / 4);
      const chart = new THREE.Mesh(geo, material);
      chart.position.set(x, 1.74, z);
      chart.rotation.y = turn;
      this.group.add(chart);
    }
  }

  private paintStorm(ctx: Ctx): void {
    for (const x of [330, 826]) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      [[0, 90], [-20, 150], [8, 156], [-14, 220], [8, 224], [-8, 290]].forEach(([dx, y], i) => (i ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y)));
      ctx.stroke();
    }
  }

  /** The violet crack of chapter 3, in the piece of sky each arena leaves open */
  private paintRift(ctx: Ctx): void {
    const x0 = { meadow: 556, crystal: 826, altar: 1030, sea: 640, home: 640, station: 640, press: 640, tree: 640, stage: 640, glassworks: 640 }[this.theme];
    const spine = [[4, 130], [-10, 168], [14, 190], [-6, 226], [8, 246], [-4, 286]].map(([x, y]) => [x + x0, y]);
    soft(ctx, x0, 206, 110, 130, 'rgba(216, 160, 255, 0.55)', 'rgba(168, 85, 247, 0)');
    for (const [tone, wide] of [['#a855f7', 11], ['#f5e1ff', 5]] as const) {
      const widths = spine.map((_, i) => wide * Math.sin(((i + 0.25) / 5.5) * Math.PI));
      shape(ctx, tone, [...spine.map(([x, y], i) => [x - widths[i], y]), ...spine.map(([x, y], i) => [x + widths[i], y]).reverse()]);
    }
  }

  /** Petals, snow or embers, always behind the fighting area */
  private addDrift(color: string): THREE.Points {
    const rnd = dice(31), at: number[] = [];
    for (let i = 0; i < DRIFTERS; i++) at.push((rnd() - 0.5) * 14, rnd() * 4, -9.4 - rnd() * 4);
    const geo = this.keep(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    const points = new THREE.Points(geo, this.keep(new THREE.PointsMaterial({ color, size: 0.13, transparent: true, opacity: 0.9, depthWrite: false })));
    points.frustumCulled = false;
    this.group.add(points);
    return points;
  }

  private addGlows(): void {
    const map = this.keep(canvas(64, 64, (ctx) => soft(ctx, 32, 32, 32, 32, 'rgba(255, 190, 90, 0.8)', 'rgba(255, 120, 40, 0)')));
    for (const x of [-2.9, 2.9]) {
      const glow = new THREE.Sprite(this.keep(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
      glow.position.set(x, 2.1, -9.9);
      this.glows.push(glow);
      this.group.add(glow);
    }
  }

  /** Reserve for when the arena file does not arrive: the floating prisms this game had before */
  private addOldGems(): void {
    const color = { meadow: 0x10b981, crystal: 0x0ea5e9, altar: 0xf59e0b, sea: 0x22b8cf, home: 0xfbbf24, station: 0, press: 0x2dd4bf, tree: 0xffb01c, stage: 0xf2485a, glassworks: 0xff9a3c }[this.theme];
    const gemGeo = this.keep(new THREE.OctahedronGeometry(0.55, 0));
    const baseGeo = this.keep(new THREE.CylinderGeometry(0.45, 0.62, 0.6, 6));
    const gemMat = this.keep(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.3 }));
    const baseMat = this.keep(new THREE.MeshToonMaterial({ color: 0xf8fafc }));
    for (const [x, z] of [[-5.9, -8.6], [5.9, -8.6], [-5.9, 7.7], [5.9, 7.7]]) {
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.scale.set(0.75, 1.65, 0.75);
      gem.position.set(x, 1.35, z);
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.set(x, 0.3, z);
      this.oldGems.push(gem);
      this.group.add(gem, base);
    }
  }

  /** With reduced motion the scenery holds still; the battle on top of it does not change */
  public update(now: number, won = false): void {
    const t = reducedMotion() ? 0 : now;
    this.swell.forEach((map, i) => (map.offset.x = i ? t * 0.012 : Math.sin(t * 0.18) * 0.04));
    if (this.lamp) {
      if (!won) this.lampSince = -1;
      else if (this.lampSince < 0) this.lampSince = now;
      this.lamp.visible = won;
      const lit = reducedMotion() ? 1 : Math.min(1, 0.2 + (now - this.lampSince) * 1.6);
      this.lamp.scale.setScalar(this.lampSize * lit);
      for (const beam of this.beams) {
        beam.visible = won;
        (beam.material as THREE.MeshBasicMaterial).opacity = lit;
      }
    }
    this.goldGlows.forEach((glow, i) => glow.scale.setScalar(glow.userData.size * (1 + Math.sin(t * 1.4 + i * 1.7) * 0.07)));
    this.clouds.offset.x = t * 0.0035;
    if (this.water) this.water.offset.x = Math.sin(t * 0.18) * 0.04;
    if (this.fall) this.fall.offset.y = (t * 0.55) % 1;

    const at = this.drift.geometry.attributes.position;
    const fall = this.theme === 'altar' ? 0.35 : -0.3;
    for (let i = 0; i < DRIFTERS; i++) {
      at.setX(i, ((((i * 4.7 + t * (0.18 + (i % 4) * 0.06)) % 14) + 14) % 14) - 7);
      at.setY(i, (((i * 1.37 + t * fall * (1 + (i % 3) * 0.3)) % 4.4) + 4.4) % 4.4);
    }
    at.needsUpdate = true;

    this.oldGems.forEach((gem, i) => {
      gem.position.y = 1.35 + Math.sin(t * 1.8 + i) * 0.22;
      gem.rotation.y = t * 0.9 + i;
    });
    this.glows.forEach((glow, i) => glow.scale.setScalar(2 + Math.sin(t * 6 + i * 2) * 0.12));
    if (!this.props) return;
    const part = (name: string) => this.props!.parts.get(name);
    const rotor = part('rotor');
    if (rotor) rotor.rotation.z = -t * (this.stageId === 6 || this.stageId === 13 ? 1.2 : 0.42);
    const crown = part('crown');
    if (crown) crown.rotation.z = Math.sin(t * 1.1) * 0.022 + Math.sin(t * 2.3) * 0.008;
    for (const name of ['praiaGiro', 'casaGiro']) {
      const rings = part(name);
      if (rings) rings.rotation.y = t * 0.16;
    }
    // The press: a heavy wheel and the small one that drives it, the other way and faster
    const wheel = part('roda'), cog = part('dente');
    if (wheel) wheel.rotation.z = -t * 0.5;
    if (cog) cog.rotation.z = t * 1.35;
    ['folhasA', 'folhasB'].forEach((name, i) => {
      const sheets = part(name);
      if (sheets) sheets.rotation.x = Math.sin(t * 1.2 + i * 1.3) * 0.09 + Math.sin(t * 2.7 + i) * 0.03;
    });
    // Rain upside down: each drop leaves its mushroom, climbs and fades out of the way
    ['gotaA', 'gotaB', 'gotaC'].forEach((name, i) => {
      const drop = part(name);
      if (!drop) return;
      const k = (t * 0.22 + i * 0.36) % 1;
      drop.position.y = (drop.userData.y ??= drop.position.y) + (t ? (k * 0.9 - 0.3) / 12 : 0);
      drop.scale.setScalar(t ? Math.min(1, k * 5, (1 - k) * 5) + 0.001 : 1);
    });
    // Signal arms: still most of the time, then a slow rise and a little bounce, one after the other
    ['sinalA', 'sinalB', 'sinalC', 'sinalD', 'sinalE'].forEach((name, i) => {
      const arm = part(name);
      if (!arm) return;
      const beat = (t * 0.11 + i * 0.37) % 1;
      const up = Math.min(1, Math.max(0, beat * 9 - 4)) - Math.min(1, Math.max(0, beat * 9 - 8));
      arm.rotation.z = (name === 'sinalE' ? 0.6 : -0.6) * (up + Math.sin(up * Math.PI * 3) * (1 - up) * 0.12);
    });
    ['panoE', 'panoD'].forEach((name, i) => {
      const flag = part(name);
      if (flag) flag.rotation.set(Math.sin(t * 1.3 + i * 0.9) * 0.05 - 0.03, Math.sin(t * 0.9 + i) * 0.12, 0);
    });
    ['casuloA', 'casuloB', 'casuloC'].forEach((name, i) => {
      const cocoon = part(name);
      if (cocoon) cocoon.rotation.z = Math.sin(t * (0.8 + i * 0.07) + i * 1.9) * 0.035;
    });
    ['floesA', 'floesB'].forEach((name, i) => {
      const group = part(name);
      if (group) group.position.y = group.userData.y + Math.sin(t * (0.9 + i * 0.15) + i * 2) * 0.005;
    });
    ['flameL', 'flameR'].forEach((name, i) => part(name)?.scale.set(1 + Math.sin(t * 7.3 + i) * 0.06, 1 + Math.sin(t * 9.1 + i * 2.4) * 0.13 + Math.sin(t * 5.7 + i) * 0.07, 1));
  }

  /** A battle object kept in the arena file, in world units; hidden until `place` is called and again after `hide`. `name#1`, `name#2` are further copies of it. */
  public place(name: string, x: number, y: number, z: number, size = 1): THREE.Group | null {
    let group = this.props?.parts.get(name);
    const first = group ? undefined : this.props?.parts.get(name.split('#')[0]);
    if (first) {
      group = first.clone();
      first.parent?.add(group);
      this.props!.parts.set(name, group);
    }
    if (!group) return null;
    group.visible = true;
    group.position.set(x, y, z).divideScalar(this.props!.root.scale.x);
    group.scale.setScalar(size);
    return group;
  }

  public hide(...names: string[]): void {
    for (const [name, group] of this.props?.parts ?? []) if (names.includes(name.split('#')[0])) group.visible = false;
  }

  /** Light quality: half of the petals, snow or embers */
  public setLight(light: boolean): void {
    this.drift.geometry.setDrawRange(0, light ? DRIFTERS / 2 : DRIFTERS);
  }

  public dispose(): void {
    this.disposed = true;
    this.props?.dispose();
    for (const item of this.trash) item.dispose();
  }
}
