/*
 * The 3D gem coins: a turned (lathe) shape taken from the coin pictures, with
 * the player's gem texture on the head and body, the beaded gold strip on the
 * ring under the head and the lotus gold strip on the base.
 * Same footprint as the old pawn model: radius 0.4, height about 1.14.
 */
import * as THREE from 'three';
import { GemColorId } from './types';

/** Outline of the coin: radius, height, and the row of the coin picture it came from (rows run top to bottom). */
const PROFILE: number[] = [0.0,1.1421,1,0.0713,1.1316,3,0.1032,1.1211,5,0.1247,1.1105,7,0.1418,1.1,9,0.1561,1.0895,11,0.1684,1.0789,13,0.1789,1.0684,15,0.1892,1.0579,17,0.1976,1.0474,19,0.205,1.0368,21,0.2121,1.0263,23,0.2176,1.0158,25,0.2224,1.0053,27,0.2268,0.9947,29,0.2308,0.9842,31,0.2339,0.9737,33,0.2368,0.9632,35,0.2384,0.9526,37,0.2395,0.9421,39,0.2395,0.9316,41,0.2397,0.9211,43,0.2397,0.9105,45,0.2392,0.9,47,0.2371,0.8895,49,0.2345,0.8789,51,0.2313,0.8684,53,0.2268,0.8579,55,0.2216,0.8474,57,0.2155,0.8368,59,0.2089,0.8263,61,0.2011,0.8158,63,0.1924,0.8053,65,0.1847,0.7947,67,0.1813,0.7842,69,0.1845,0.7737,71,0.1897,0.7632,73,0.1942,0.7526,75,0.1968,0.7421,77,0.1968,0.7316,79,0.1926,0.7211,81,0.1845,0.7105,83,0.1782,0.7,85,0.1766,0.6895,87,0.1792,0.6789,89,0.1837,0.6684,91,0.1889,0.6579,93,0.1942,0.6474,95,0.2,0.6368,97,0.2058,0.6263,99,0.2121,0.6158,101,0.2182,0.6053,103,0.2239,0.5947,105,0.23,0.5842,107,0.2366,0.5737,109,0.2432,0.5632,111,0.2495,0.5526,113,0.2558,0.5421,115,0.2624,0.5316,117,0.2684,0.5211,119,0.2745,0.5105,121,0.2805,0.5,123,0.2866,0.4895,125,0.2921,0.4789,127,0.2974,0.4684,129,0.3026,0.4579,131,0.3082,0.4474,133,0.3134,0.4368,135,0.3182,0.4263,137,0.3232,0.4158,139,0.3271,0.4053,141,0.3305,0.3947,143,0.3345,0.3842,145,0.3368,0.3737,147,0.3397,0.3632,149,0.3418,0.3526,151,0.3439,0.3421,153,0.3455,0.3316,155,0.3476,0.3211,157,0.3484,0.3105,159,0.3487,0.3,161,0.3489,0.2895,163,0.3505,0.2789,165,0.3547,0.2684,167,0.3613,0.2579,169,0.3682,0.2474,171,0.3737,0.2368,173,0.3784,0.2263,175,0.3811,0.2158,177,0.3837,0.2053,179,0.3861,0.1947,181,0.3871,0.1842,183,0.3858,0.1737,185,0.3861,0.1632,187,0.3871,0.1526,189,0.3882,0.1421,191,0.3887,0.1316,193,0.3897,0.1211,195,0.3921,0.1105,197,0.3942,0.1,199,0.3966,0.0895,201,0.3987,0.0789,203,0.4008,0.0684,205,0.4011,0.0579,207,0.3997,0.0474,209,0.3971,0.0368,211,0.3937,0.0263,213,0.3884,0.0158,215,0.3813,0.0053,217,0.0,0.0,218.5];

const ROW_COLLAR = 69, ROW_BODY = 93, ROW_BASE = 171, ROW_END = 218;
const SEGMENTS = 64;

type Band = 'head' | 'collar' | 'body' | 'base';

function uvFor(band: Band, u: number, row: number): [number, number] {
  if (band === 'collar') return [u, 1 - Math.min(Math.max((row - ROW_COLLAR) / (ROW_BODY - ROW_COLLAR), 0), 1)];
  if (band === 'base') return [u * 7, 1 - Math.min(Math.max((row - ROW_BASE) / (ROW_END - ROW_BASE), 0), 1)];
  return [u * 2, 1 - row / 154];
}

function bandGeometry(band: Band, from: number, to: number): THREE.BufferGeometry {
  const n = PROFILE.length / 3;
  const R = (i: number) => PROFILE[i * 3], Y = (i: number) => PROFILE[i * 3 + 1], W = (i: number) => PROFILE[i * 3 + 2];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) if (W(i) >= from && W(i) <= to) idx.push(i);
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], tri: number[] = [];
  for (const i of idx) {
    const a = Math.max(i - 1, 0), b = Math.min(i + 1, n - 1);
    let nr = -(Y(b) - Y(a)), ny = R(b) - R(a);
    const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
    for (let j = 0; j <= SEGMENTS; j++) {
      const u = j / SEGMENTS, ph = u * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph);
      pos.push(R(i) * s, Y(i), R(i) * c);
      nor.push(nr * s, ny, nr * c);
      const t = uvFor(band, u, W(i)); uv.push(t[0], t[1]);
    }
  }
  const w = SEGMENTS + 1;
  for (let k = 0; k < idx.length - 1; k++) for (let j = 0; j < SEGMENTS; j++) {
    const p = k * w + j, q = p + w;
    tri.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(tri);
  g.computeBoundingSphere();
  return g;
}

let GEOMS: Record<Band, THREE.BufferGeometry> | null = null;
function geoms(): Record<Band, THREE.BufferGeometry> {
  if (!GEOMS) GEOMS = {
    head: bandGeometry('head', 0, ROW_COLLAR),
    collar: bandGeometry('collar', ROW_COLLAR, ROW_BODY),
    body: bandGeometry('body', ROW_BODY, ROW_BASE),
    base: bandGeometry('base', ROW_BASE, ROW_END + 1),
  };
  return GEOMS;
}

const loader = new THREE.TextureLoader();
const texCache = new Map<string, THREE.Texture>();
function tex(url: string): THREE.Texture {
  let t = texCache.get(url);
  if (!t) {
    t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    texCache.set(url, t);
  }
  return t;
}

let goldBeads: THREE.MeshStandardMaterial | null = null;
let goldLotus: THREE.MeshStandardMaterial | null = null;
function goldMat(url: string): THREE.MeshStandardMaterial {
  const t = tex(url);
  return new THREE.MeshStandardMaterial({
    color: 0xffffff, map: t, bumpMap: t, bumpScale: 1.2,
    emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.14,
    metalness: 0.9, roughness: 0.32,
  });
}

const gemMats = new Map<GemColorId, THREE.MeshPhysicalMaterial>();
/** One shared gem material per colour (the gem texture is loaded once, when that colour is first used). */
export function gemMaterial(gem: GemColorId): THREE.MeshPhysicalMaterial {
  let m = gemMats.get(gem);
  if (!m) {
    const t = tex(`assets/textures/gems/gem_${gem}.webp`);
    m = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: t,
      emissive: 0xffffff, emissiveMap: t, emissiveIntensity: gem === 'black' ? 0.08 : 0.3,
      roughness: 0.1, metalness: 0.0,
      clearcoat: 1.0, clearcoatRoughness: 0.04,
    });
    gemMats.set(gem, m);
  }
  return m;
}

/** Builds one gem coin (all parts share geometry and materials with other coins of the same colour). */
export function buildGemCoin(gem: GemColorId): THREE.Group {
  const g = geoms();
  goldBeads = goldBeads || goldMat('assets/textures/gems/gold_beads.webp');
  goldLotus = goldLotus || goldMat('assets/textures/gems/gold_lotus.webp');
  const gm = gemMaterial(gem);
  const grp = new THREE.Group();
  const add = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = true; m.receiveShadow = true; grp.add(m);
  };
  add('GemHead', g.head, gm);
  add('GoldCollar', g.collar, goldBeads);
  add('GemBody', g.body, gm);
  add('GoldBase', g.base, goldLotus);
  return grp;
}
