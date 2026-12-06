import * as fs from 'fs';
import * as path from 'path';

// --- Combinatorics & Permutations ---

function C(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  let kk = k;
  if (kk > n - kk) kk = n - kk;
  let c = 1;
  for (let i = 1; i <= kk; i++) {
    c = Math.floor((c * (n - i + 1)) / i);
  }
  return c;
}

function getPermRank(arr: number[], n: number): number {
  let rank = 0;
  const used = new Array(n).fill(false);
  let fact = 1;
  for (let i = 1; i < n; i++) fact *= i;
  for (let i = 0; i < n - 1; i++) {
    let count = 0;
    for (let j = 0; j < arr[i]; j++) {
      if (!used[j]) count++;
    }
    rank += count * fact;
    used[arr[i]] = true;
    fact = Math.floor(fact / (n - 1 - i));
  }
  return rank;
}

function setPermRank(rank: number, n: number, arr: number[]): void {
  const used = new Array(n).fill(false);
  let fact = 1;
  for (let i = 1; i < n; i++) fact *= i;
  for (let i = 0; i < n; i++) {
    let count = Math.floor(rank / fact);
    rank %= fact;
    let found = -1;
    for (let j = 0; j < n; j++) {
      if (!used[j]) {
        if (count === 0) {
          found = j;
          break;
        }
        count--;
      }
    }
    used[found] = true;
    arr[i] = found;
    if (i < n - 1) {
      fact = Math.floor(fact / (n - 1 - i));
    }
  }
}

// --- CubieCube Model ---

export class CubieCube {
  cp: Uint8Array;
  co: Uint8Array;
  ep: Uint8Array;
  eo: Uint8Array;

  constructor() {
    this.cp = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]);
    this.co = new Uint8Array(8);
    this.ep = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    this.eo = new Uint8Array(12);
  }

  clone(): CubieCube {
    const c = new CubieCube();
    c.cp.set(this.cp);
    c.co.set(this.co);
    c.ep.set(this.ep);
    c.eo.set(this.eo);
    return c;
  }
}

export function multiply(a: CubieCube, b: CubieCube): CubieCube {
  const c = new CubieCube();
  for (let i = 0; i < 8; i++) {
    c.cp[i] = a.cp[b.cp[i]];
    c.co[i] = (a.co[b.cp[i]] + b.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    c.ep[i] = a.ep[b.ep[i]];
    c.eo[i] = (a.eo[b.ep[i]] + b.eo[i]) % 2;
  }
  return c;
}

// Basic Move Definitions
const basicMoves: CubieCube[] = [];

// U
const u = new CubieCube();
u.cp = new Uint8Array([3, 0, 1, 2, 4, 5, 6, 7]);
u.co = new Uint8Array(8);
u.ep = new Uint8Array([3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11]);
u.eo = new Uint8Array(12);
basicMoves.push(u);

// R
const r = new CubieCube();
r.cp = new Uint8Array([4, 1, 2, 0, 7, 5, 6, 3]);
r.co = new Uint8Array([2, 0, 0, 1, 1, 0, 0, 2]);
r.ep = new Uint8Array([8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0]);
r.eo = new Uint8Array(12);
basicMoves.push(r);

// F
const f = new CubieCube();
f.cp = new Uint8Array([1, 5, 2, 3, 0, 4, 6, 7]);
f.co = new Uint8Array([1, 2, 0, 0, 2, 1, 0, 0]);
f.ep = new Uint8Array([0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11]);
f.eo = new Uint8Array([0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]);
basicMoves.push(f);

// D
const d = new CubieCube();
d.cp = new Uint8Array([0, 1, 2, 3, 5, 6, 7, 4]);
d.co = new Uint8Array(8);
d.ep = new Uint8Array([0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11]);
d.eo = new Uint8Array(12);
basicMoves.push(d);

// L
const l = new CubieCube();
l.cp = new Uint8Array([0, 2, 6, 3, 4, 1, 5, 7]);
l.co = new Uint8Array([0, 1, 2, 0, 0, 2, 1, 0]);
l.ep = new Uint8Array([0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11]);
l.eo = new Uint8Array(12);
basicMoves.push(l);

// B
const b = new CubieCube();
b.cp = new Uint8Array([0, 1, 3, 7, 4, 5, 2, 6]);
b.co = new Uint8Array([0, 0, 1, 2, 0, 0, 2, 1]);
b.ep = new Uint8Array([0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7]);
b.eo = new Uint8Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]);
basicMoves.push(b);

// Build all 18 moves: face * 3 + (power - 1), power 1, 2, 3
const allMoves: CubieCube[] = [];
for (let face = 0; face < 6; face++) {
  let cur = basicMoves[face];
  allMoves.push(cur.clone()); // power 1
  cur = multiply(cur, basicMoves[face]);
  allMoves.push(cur.clone()); // power 2
  cur = multiply(cur, basicMoves[face]);
  allMoves.push(cur.clone()); // power 3
}

const moveNames = [
  'U', 'U2', "U'",
  'R', 'R2', "R'",
  'F', 'F2', "F'",
  'D', 'D2', "D'",
  'L', 'L2', "L'",
  'B', 'B2', "B'"
];

// --- Coordinates ---

function getTwist(c: CubieCube): number {
  let twist = 0;
  for (let i = 0; i < 6; i++) {
    twist = twist * 3 + c.co[i];
  }
  return twist * 3 + c.co[6];
}

function setTwist(c: CubieCube, twist: number): void {
  let t = twist;
  let sum = 0;
  for (let i = 6; i >= 0; i--) {
    c.co[i] = t % 3;
    sum += c.co[i];
    t = Math.floor(t / 3);
  }
  c.co[7] = (3 - (sum % 3)) % 3;
}

function getFlip(c: CubieCube): number {
  let flip = 0;
  for (let i = 0; i < 10; i++) {
    flip = flip * 2 + c.eo[i];
  }
  return flip * 2 + c.eo[10];
}

function setFlip(c: CubieCube, flip: number): void {
  let f = flip;
  let sum = 0;
  for (let i = 10; i >= 0; i--) {
    c.eo[i] = f % 2;
    sum += c.eo[i];
    f = Math.floor(f / 2);
  }
  c.eo[11] = (2 - (sum % 2)) % 2;
}

function getSlice(c: CubieCube): number {
  let idx = 0;
  let r = 4;
  for (let i = 11; i >= 0; i--) {
    if (c.ep[i] >= 8) {
      idx += C(i, r);
      r--;
    }
  }
  return 494 - idx;
}

function setSlice(c: CubieCube, slice: number): void {
  let r = 4;
  let s = 494 - slice;
  const sliceEdges = [8, 9, 10, 11];
  const otherEdges = [0, 1, 2, 3, 4, 5, 6, 7];
  let se = 0, oe = 0;
  for (let i = 11; i >= 0; i--) {
    if (s >= C(i, r)) {
      s -= C(i, r);
      c.ep[i] = sliceEdges[se++];
      r--;
    } else {
      c.ep[i] = otherEdges[oe++];
    }
  }
}

function getSliceSorted(c: CubieCube): number {
  const slice = getSlice(c);
  const sliceArr: number[] = [];
  for (let i = 0; i < 12; i++) {
    if (c.ep[i] >= 8) {
      sliceArr.push(c.ep[i] - 8);
    }
  }
  return slice * 24 + getPermRank(sliceArr, 4);
}

function setSliceSorted(c: CubieCube, sliceSorted: number): void {
  const slice = Math.floor(sliceSorted / 24);
  const permRank = sliceSorted % 24;
  setSlice(c, slice);
  const sliceArr = [0, 1, 2, 3];
  setPermRank(permRank, 4, sliceArr);
  let se = 0;
  for (let i = 0; i < 12; i++) {
    if (c.ep[i] >= 8) {
      c.ep[i] = 8 + sliceArr[se++];
    }
  }
}

function getCornerPerm(c: CubieCube): number {
  return getPermRank(Array.from(c.cp), 8);
}

function setCornerPerm(c: CubieCube, perm: number): void {
  const arr = new Array(8);
  setPermRank(perm, 8, arr);
  for (let i = 0; i < 8; i++) c.cp[i] = arr[i];
}

function getEdgePerm(c: CubieCube): number {
  const edgeArr: number[] = [];
  for (let i = 0; i < 12; i++) {
    if (c.ep[i] < 8) {
      edgeArr.push(c.ep[i]);
    }
  }
  return getPermRank(edgeArr, 8);
}

function setEdgePerm(c: CubieCube, perm: number): void {
  const edgeArr = new Array(8);
  setPermRank(perm, 8, edgeArr);
  let eIdx = 0;
  for (let i = 0; i < 12; i++) {
    if (c.ep[i] < 8) {
      c.ep[i] = edgeArr[eIdx++];
    }
  }
}

// --- Representative Cubie Builders ---

function getTwistCube(twist: number): CubieCube {
  const c = new CubieCube();
  setTwist(c, twist);
  return c;
}

function getFlipCube(flip: number): CubieCube {
  const c = new CubieCube();
  setFlip(c, flip);
  return c;
}

function getSliceCube(slice: number): CubieCube {
  const c = new CubieCube();
  setSlice(c, slice);
  return c;
}

function getSliceSortedCube(sliceSorted: number): CubieCube {
  const c = new CubieCube();
  setSliceSorted(c, sliceSorted);
  return c;
}

function getCornerPermCube(perm: number): CubieCube {
  const c = new CubieCube();
  setCornerPerm(c, perm);
  return c;
}

function getEdgePermCube(perm: number): CubieCube {
  const c = new CubieCube();
  setEdgePerm(c, perm);
  return c;
}

// --- Move Tables & Pruning Tables ---

console.log('Generating move and pruning tables...');

const twistMove = new Uint16Array(2187 * 18);
for (let t = 0; t < 2187; t++) {
  const c = getTwistCube(t);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    twistMove[t * 18 + m] = getTwist(next);
  }
}

const flipMove = new Uint16Array(2048 * 18);
for (let f = 0; f < 2048; f++) {
  const c = getFlipCube(f);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    flipMove[f * 18 + m] = getFlip(next);
  }
}

const sliceMove = new Uint16Array(495 * 18);
for (let s = 0; s < 495; s++) {
  const c = getSliceCube(s);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    sliceMove[s * 18 + m] = getSlice(next);
  }
}

const sliceSortedMove = new Uint16Array(11880 * 18);
for (let ss = 0; ss < 11880; ss++) {
  const c = getSliceSortedCube(ss);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    sliceSortedMove[ss * 18 + m] = getSliceSorted(next);
  }
}

const cornerMove = new Uint16Array(40320 * 18);
for (let cp = 0; cp < 40320; cp++) {
  const c = getCornerPermCube(cp);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    cornerMove[cp * 18 + m] = getCornerPerm(next);
  }
}

const edgeMove = new Uint16Array(40320 * 18);
for (let ep = 0; ep < 40320; ep++) {
  const c = getEdgePermCube(ep);
  for (let m = 0; m < 18; m++) {
    const next = multiply(c, allMoves[m]);
    edgeMove[ep * 18 + m] = getEdgePerm(next);
  }
}

// Pruning Tables (BFS)

const pruneTwistSlice = new Uint8Array(2187 * 495);
pruneTwistSlice.fill(255);
{
  const queue = new Int32Array(2187 * 495);
  let head = 0, tail = 0;
  const startIdx = 0 * 495 + 0;
  pruneTwistSlice[startIdx] = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const curr = queue[head++];
    const t = Math.floor(curr / 495);
    const s = curr % 495;
    const dist = pruneTwistSlice[curr];

    for (let m = 0; m < 18; m++) {
      const nt = twistMove[t * 18 + m];
      const ns = sliceMove[s * 18 + m];
      const nidx = nt * 495 + ns;
      if (pruneTwistSlice[nidx] === 255) {
        pruneTwistSlice[nidx] = dist + 1;
        queue[tail++] = nidx;
      }
    }
  }
}

const pruneFlipSlice = new Uint8Array(2048 * 495);
pruneFlipSlice.fill(255);
{
  const queue = new Int32Array(2048 * 495);
  let head = 0, tail = 0;
  const startIdx = 0 * 495 + 0;
  pruneFlipSlice[startIdx] = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const curr = queue[head++];
    const f = Math.floor(curr / 495);
    const s = curr % 495;
    const dist = pruneFlipSlice[curr];

    for (let m = 0; m < 18; m++) {
      const nf = flipMove[f * 18 + m];
      const ns = sliceMove[s * 18 + m];
      const nidx = nf * 495 + ns;
      if (pruneFlipSlice[nidx] === 255) {
        pruneFlipSlice[nidx] = dist + 1;
        queue[tail++] = nidx;
      }
    }
  }
}

const pruneCornerSlice = new Uint8Array(40320 * 24);
pruneCornerSlice.fill(255);
{
  const queue = new Int32Array(40320 * 24);
  let head = 0, tail = 0;
  const startIdx = 0 * 24 + 0;
  pruneCornerSlice[startIdx] = 0;
  queue[tail++] = startIdx;

  const p2Moves = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];

  while (head < tail) {
    const curr = queue[head++];
    const cPerm = Math.floor(curr / 24);
    const sPos = curr % 24;
    const dist = pruneCornerSlice[curr];

    for (const m of p2Moves) {
      const nc = cornerMove[cPerm * 18 + m];
      const nss = sliceSortedMove[sPos * 18 + m];
      const nsp = nss % 24;
      const nidx = nc * 24 + nsp;
      if (pruneCornerSlice[nidx] === 255) {
        pruneCornerSlice[nidx] = dist + 1;
        queue[tail++] = nidx;
      }
    }
  }
}

const pruneEdgeSlice = new Uint8Array(40320 * 24);
pruneEdgeSlice.fill(255);
{
  const queue = new Int32Array(40320 * 24);
  let head = 0, tail = 0;
  const startIdx = 0 * 24 + 0;
  pruneEdgeSlice[startIdx] = 0;
  queue[tail++] = startIdx;

  const p2Moves = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];

  while (head < tail) {
    const curr = queue[head++];
    const ePerm = Math.floor(curr / 24);
    const sPos = curr % 24;
    const dist = pruneEdgeSlice[curr];

    for (const m of p2Moves) {
      const ne = edgeMove[ePerm * 18 + m];
      const nss = sliceSortedMove[sPos * 18 + m];
      const nsp = nss % 24;
      const nidx = ne * 24 + nsp;
      if (pruneEdgeSlice[nidx] === 255) {
        pruneEdgeSlice[nidx] = dist + 1;
        queue[tail++] = nidx;
      }
    }
  }
}

console.log('Tables generated successfully.');

// --- Facelet Geometry & Rotations ---

type Pt = [number, number, number];

function rotX(p: Pt): Pt {
  return [p[0], -p[2], p[1]];
}

function rotY(p: Pt): Pt {
  return [p[2], p[1], -p[0]];
}

const faceNormals: Pt[] = [
  [0, 1, 0],   // U = 0
  [1, 0, 0],   // R = 1
  [0, 0, 1],   // F = 2
  [0, -1, 0],  // D = 3
  [-1, 0, 0],  // L = 4
  [0, 0, -1]   // B = 5
];

interface FaceletInfo {
  face: number;
  pos: number;
  point: Pt;
  normal: Pt;
}

const facelets: FaceletInfo[] = [];
const faceletMap = new Map<string, number>();

for (let f = 0; f < 6; f++) {
  const nf = faceNormals[f];
  for (let pos = 0; pos < 9; pos++) {
    const row = Math.floor(pos / 3);
    const col = pos % 3;
    let x = 0, y = 0, z = 0;
    if (f === 0) { // U
      x = col - 1; y = 1; z = row - 1;
    } else if (f === 1) { // R
      x = 1; y = 1 - row; z = 1 - col;
    } else if (f === 2) { // F
      x = col - 1; y = 1 - row; z = 1;
    } else if (f === 3) { // D
      x = col - 1; y = -1; z = 1 - row;
    } else if (f === 4) { // L
      x = -1; y = 1 - row; z = col - 1;
    } else if (f === 5) { // B
      x = 1 - col; y = 1 - row; z = -1;
    }
    const idx = f * 9 + pos;
    facelets.push({ face: f, pos, point: [x, y, z], normal: nf });
    faceletMap.set(`${x},${y},${z},${nf[0]},${nf[1]},${nf[2]}`, idx);
  }
}

function composeRot(r1: (v: Pt) => Pt, r2: (v: Pt) => Pt): (v: Pt) => Pt {
  return (v: Pt) => r2(r1(v));
}

function getRotKey(tr: (v: Pt) => Pt): string {
  const e1 = tr([1, 0, 0]);
  const e2 = tr([0, 1, 0]);
  const e3 = tr([0, 0, 1]);
  return `${e1.join(',')};${e2.join(',')};${e3.join(',')}`;
}

const rotations: {
  tr: (v: Pt) => Pt;
  perm: number[];
  faceMap: number[];
  invFaceMap: number[];
}[] = [];

const identityTr = (v: Pt) => v;
const rotQueue: ((v: Pt) => Pt)[] = [identityTr];
const seenRots = new Set<string>();
seenRots.add(getRotKey(identityTr));

const generators = [rotX, rotY];

while (rotQueue.length > 0) {
  const tr = rotQueue.shift()!;
  
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) {
    const fi = facelets[i];
    const pRot = tr(fi.point);
    const nRot = tr(fi.normal);
    const key = `${pRot[0]},${pRot[1]},${pRot[2]},${nRot[0]},${nRot[1]},${nRot[2]}`;
    const j = faceletMap.get(key);
    if (j === undefined) {
      throw new Error(`Facelet not found for rotated point/normal: ${key}`);
    }
    perm[j] = i;
  }

  const faceMap = new Array(6);
  for (let f = 0; f < 6; f++) {
    const nf = faceNormals[f];
    const nRot = tr(nf);
    let matchedFace = -1;
    for (let ff = 0; ff < 6; ff++) {
      const fn = faceNormals[ff];
      if (fn[0] === nRot[0] && fn[1] === nRot[1] && fn[2] === nRot[2]) {
        matchedFace = ff;
        break;
      }
    }
    if (matchedFace === -1) {
      throw new Error(`Face not found for rotated normal: ${nRot}`);
    }
    faceMap[f] = matchedFace;
  }

  const invFaceMap = new Array(6);
  for (let f = 0; f < 6; f++) {
    invFaceMap[faceMap[f]] = f;
  }

  rotations.push({ tr, perm, faceMap, invFaceMap });

  for (const gen of generators) {
    const nextTr = composeRot(tr, gen);
    const key = getRotKey(nextTr);
    if (!seenRots.has(key)) {
      seenRots.add(key);
      rotQueue.push(nextTr);
    }
  }
}

const orientationSubset: typeof rotations = [];
const seenUNormals = new Set<string>();

for (const rot of rotations) {
  const uNormRot = rot.tr([0, 1, 0]);
  const key = uNormRot.join(',');
  if (!seenUNormals.has(key)) {
    seenUNormals.add(key);
    orientationSubset.push(rot);
    if (orientationSubset.length === 6) break;
  }
}

console.log(`Generated ${rotations.length} rotations, selected ${orientationSubset.length} orientations.`);

// --- Cube Parser ---

function cubeToCubie(s: string): CubieCube {
  const cc = new CubieCube();
  const cornerFacelet = [
    [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
    [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]
  ];
  const edgeFacelet = [
    [5, 10], [7, 19], [3, 37], [1, 46],
    [32, 16], [28, 25], [30, 43], [34, 52],
    [23, 12], [21, 41], [50, 39], [48, 14]
  ];

  const cornerColors = [
    ['U', 'R', 'F'], ['U', 'F', 'L'], ['U', 'L', 'B'], ['U', 'B', 'R'],
    ['D', 'F', 'R'], ['D', 'L', 'F'], ['D', 'B', 'L'], ['D', 'R', 'B']
  ];

  const edgeColors = [
    ['U', 'R'], ['U', 'F'], ['U', 'L'], ['U', 'B'],
    ['D', 'R'], ['D', 'F'], ['D', 'L'], ['D', 'B'],
    ['F', 'R'], ['F', 'L'], ['B', 'L'], ['B', 'R']
  ];

  for (let i = 0; i < 8; i++) {
    const f = cornerFacelet[i];
    const col0 = s[f[0]], col1 = s[f[1]], col2 = s[f[2]];
    let foundOri = 0;
    let foundCubie = 0;
    for (let c = 0; c < 8; c++) {
      const ccCols = cornerColors[c];
      if (col0 === ccCols[0] && col1 === ccCols[1] && col2 === ccCols[2]) { foundOri = 0; foundCubie = c; break; }
      if (col0 === ccCols[1] && col1 === ccCols[2] && col2 === ccCols[0]) { foundOri = 2; foundCubie = c; break; }
      if (col0 === ccCols[2] && col1 === ccCols[0] && col2 === ccCols[1]) { foundOri = 1; foundCubie = c; break; }
    }
    cc.cp[i] = foundCubie;
    cc.co[i] = foundOri;
  }

  for (let i = 0; i < 12; i++) {
    const f = edgeFacelet[i];
    const col0 = s[f[0]], col1 = s[f[1]];
    let foundOri = 0;
    let foundCubie = 0;
    for (let e = 0; e < 12; e++) {
      const ecCols = edgeColors[e];
      if (col0 === ecCols[0] && col1 === ecCols[1]) { foundOri = 0; foundCubie = e; break; }
      if (col0 === ecCols[1] && col1 === ecCols[0]) { foundOri = 1; foundCubie = e; break; }
    }
    cc.ep[i] = foundCubie;
    cc.eo[i] = foundOri;
  }

  return cc;
}

// --- Search Helpers & Move Pruning ---

function allowMove(lastMove: number, move: number): boolean {
  if (lastMove === -1) return true;
  const face1 = Math.floor(lastMove / 3);
  const face2 = Math.floor(move / 3);
  if (face1 === face2) return false;
  if ((face1 === 0 && face2 === 3) || (face1 === 3 && face2 === 0) ||
      (face1 === 1 && face2 === 4) || (face1 === 4 && face2 === 1) ||
      (face1 === 2 && face2 === 5) || (face1 === 5 && face2 === 2)) {
    if (face1 > face2) return false;
  }
  return true;
}

// --- Phase 2 Solver ---

function solvePhase2(
  c: CubieCube,
  maxDepth: number,
  nodeCounter: { count: number }
): number[] | null {
  const corner = getCornerPerm(c);
  const edge = getEdgePerm(c);
  const sliceSorted = getSliceSorted(c);
  const slicePos = sliceSorted % 24;

  const p2Moves = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];
  const path: number[] = [];
  const cornersStack = new Int32Array(maxDepth + 1);
  const edgesStack = new Int32Array(maxDepth + 1);
  const slicePosStack = new Int32Array(maxDepth + 1);

  cornersStack[0] = corner;
  edgesStack[0] = edge;
  slicePosStack[0] = slicePos;

  let foundSolution: number[] | null = null;

  function idaStar(depth: number, maxD: number, lastMove: number): boolean {
    nodeCounter.count++;
    const currC = cornersStack[depth];
    const currE = edgesStack[depth];
    const currS = slicePosStack[depth];

    const h = Math.max(
      pruneCornerSlice[currC * 24 + currS],
      pruneEdgeSlice[currE * 24 + currS]
    );

    if (h === 0) {
      if (depth === 0) {
        foundSolution = [];
        return true;
      }
    }

    if (depth + h > maxD) return false;

    for (const m of p2Moves) {
      if (!allowMove(lastMove, m)) continue;

      const nc = cornerMove[currC * 18 + m];
      const ne = edgeMove[currE * 18 + m];
      const nss = sliceSortedMove[currS * 18 + m];
      const nsp = nss % 24;

      cornersStack[depth + 1] = nc;
      edgesStack[depth + 1] = ne;
      slicePosStack[depth + 1] = nsp;
      path.push(m);

      if (nc === 0 && ne === 0 && nsp === 0) {
        if (depth + 1 === maxD) {
          foundSolution = [...path];
          path.pop();
          return true;
        }
      }

      if (idaStar(depth + 1, maxD, m)) {
        return true;
      }
      path.pop();
    }
    return false;
  }

  const h0 = Math.max(
    pruneCornerSlice[corner * 24 + slicePos],
    pruneEdgeSlice[edge * 24 + slicePos]
  );

  for (let d = h0; d <= maxDepth; d++) {
    if (idaStar(0, d, -1)) {
      return foundSolution;
    }
  }

  return null;
}

// --- Move Compression ---

function compressMoves(moves: number[]): number[] {
  let result = [...moves];
  let changed = true;
  while (changed) {
    changed = false;
    const next: number[] = [];
    let i = 0;
    while (i < result.length) {
      let face = Math.floor(result[i] / 3);
      let sumPower = (result[i] % 3) + 1;
      let j = i + 1;
      while (j < result.length && Math.floor(result[j] / 3) === face) {
        sumPower += (result[j] % 3) + 1;
        j++;
      }
      if (j > i + 1) {
        changed = true;
      }
      let modPower = sumPower % 4;
      if (modPower !== 0) {
        next.push(face * 3 + (modPower - 1));
      } else {
        changed = true;
      }
      i = j;
    }
    result = next;
  }
  return result;
}

// --- Phase 1 First Solution & Improvement Loop ---

function solveCube(initCube: CubieCube, nodeBudgetCounter: { count: number }, maxNodes: number = 5000000, firstOnly: boolean = false): string[] {
  const t0 = getTwist(initCube);
  const f0 = getFlip(initCube);
  const s0 = getSlice(initCube);
  const c0 = getCornerPerm(initCube);
  const e0 = getEdgePerm(initCube);

  // Already solved check
  if (t0 === 0 && f0 === 0 && s0 === 0 && c0 === 0 && e0 === 0) {
    return [];
  }

  const h0 = Math.max(
    pruneTwistSlice[t0 * 495 + s0],
    pruneFlipSlice[f0 * 495 + s0]
  );

  let bestSolution: number[] | null = null;
  let bestLength = 999;

  // Phase 1 IDA* to find first solution
  const p1Path: number[] = [];
  const twistStack = new Int32Array(30);
  const flipStack = new Int32Array(30);
  const sliceStack = new Int32Array(30);

  twistStack[0] = t0;
  flipStack[0] = f0;
  sliceStack[0] = s0;

  let firstFound = false;

  function findFirstP1(depth: number, maxD: number, lastMove: number): boolean {
    nodeBudgetCounter.count++;
    const ct = twistStack[depth];
    const cf = flipStack[depth];
    const cs = sliceStack[depth];

    const h = Math.max(
      pruneTwistSlice[ct * 495 + cs],
      pruneFlipSlice[cf * 495 + cs]
    );

    if (h === 0 && ct === 0 && cf === 0 && cs === 0) {
      firstFound = true;
      return true;
    }

    if (depth + h > maxD) return false;

    for (let m = 0; m < 18; m++) {
      if (!allowMove(lastMove, m)) continue;

      const nt = twistMove[ct * 18 + m];
      const nf = flipMove[cf * 18 + m];
      const ns = sliceMove[cs * 18 + m];

      twistStack[depth + 1] = nt;
      flipStack[depth + 1] = nf;
      sliceStack[depth + 1] = ns;
      p1Path.push(m);

      if (findFirstP1(depth + 1, maxD, m)) {
        return true;
      }
      p1Path.pop();
    }
    return false;
  }

  let d1 = h0;
  while (!firstFound && d1 <= 20) {
    if (findFirstP1(0, d1, -1)) {
      break;
    }
    d1++;
  }

  if (!firstFound) {
    return [];
  }

  const firstP1Moves = [...p1Path];
  let currentCube = initCube.clone();
  for (const m of firstP1Moves) {
    currentCube = multiply(currentCube, allMoves[m]);
  }

  const p2InitSol = solvePhase2(currentCube, 20, nodeBudgetCounter);
  if (p2InitSol) {
    bestSolution = [...firstP1Moves, ...p2InitSol];
    bestLength = bestSolution.length;
  }

  if (firstOnly) {
    if (!bestSolution) return [];
    const compressed = compressMoves(bestSolution);
    return compressed.map(m => moveNames[m]);
  }

  // Improvement loop budget tracking
  const improvStartNodes = nodeBudgetCounter.count;

  // Improvement loop
  let candidateP1Depth = d1;
  while (candidateP1Depth <= 12 && (nodeBudgetCounter.count - improvStartNodes) < maxNodes && bestLength > 16) {
    const candidates: number[][] = [];
    
    function collectP1(depth: number, maxD: number, lastMove: number): void {
      if ((nodeBudgetCounter.count - improvStartNodes) >= maxNodes) return;
      nodeBudgetCounter.count++;

      const ct = twistStack[depth];
      const cf = flipStack[depth];
      const cs = sliceStack[depth];

      const h = Math.max(
        pruneTwistSlice[ct * 495 + cs],
        pruneFlipSlice[cf * 495 + cs]
      );

      if (depth + h > maxD) return;

      if (depth === maxD) {
        if (ct === 0 && cf === 0 && cs === 0) {
          candidates.push([...p1Path]);
        }
        return;
      }

      for (let m = 0; m < 18; m++) {
        if (!allowMove(lastMove, m)) continue;

        const nt = twistMove[ct * 18 + m];
        const nf = flipMove[cf * 18 + m];
        const ns = sliceMove[cs * 18 + m];

        twistStack[depth + 1] = nt;
        flipStack[depth + 1] = nf;
        sliceStack[depth + 1] = ns;
        p1Path.push(m);

        collectP1(depth + 1, maxD, m);
        p1Path.pop();
        if ((nodeBudgetCounter.count - improvStartNodes) >= maxNodes) return;
      }
    }

    twistStack[0] = t0;
    flipStack[0] = f0;
    sliceStack[0] = s0;
    collectP1(0, candidateP1Depth, -1);

    for (const p1 of candidates) {
      if ((nodeBudgetCounter.count - improvStartNodes) >= maxNodes) break;
      const p2Limit = bestLength - candidateP1Depth - 1;
      if (p2Limit < 0) continue;

      let cCube = initCube.clone();
      for (const m of p1) {
        cCube = multiply(cCube, allMoves[m]);
      }

      const p2Sol = solvePhase2(cCube, p2Limit, nodeBudgetCounter);
      if (p2Sol) {
        const total = [...p1, ...p2Sol];
        if (total.length < bestLength) {
          bestSolution = total;
          bestLength = total.length;
          if (bestLength <= 16) break;
        }
      }
    }

    candidateP1Depth++;
  }

  if (!bestSolution) return [];
  const compressed = compressMoves(bestSolution);
  return compressed.map(m => moveNames[m]);
}

// --- Main I/O Driver ---

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  if (!fs.existsSync(inputDir)) {
    console.error(`Input directory ${inputDir} does not exist.`);
    process.exit(1);
  }

  const entries = fs.readdirSync(inputDir, { withFileTypes: true });
  const ids = entries
    .filter(e => e.isDirectory())
    .map(e => e.name)
    .sort();

  console.log(`Found ${ids.length} cube instances to solve.`);

  const faceChars = ['U', 'R', 'F', 'D', 'L', 'B'];

  for (const id of ids) {
    const cubeFile = path.join(inputDir, id, 'cube.txt');
    if (!fs.existsSync(cubeFile)) continue;

    const faceletStr = fs.readFileSync(cubeFile, 'utf8').trim();
    if (faceletStr.length !== 54) {
      console.error(`Invalid cube string length for ${id}: ${faceletStr.length}`);
      continue;
    }

    let best1: { index: number; length: number; moves: string[] } | null = null;
    let best2: { index: number; length: number; moves: string[] } | null = null;
    let totalNodes = 0;
    let oIndex = 0;

    // SCREEN phase
    for (const o of orientationSubset) {
      console.log(`  -> screening orientation ${oIndex} for ${id}...`);
      const rotatedStrArr = new Array(54);
      for (let j = 0; j < 54; j++) {
        rotatedStrArr[j] = faceletStr[o.perm[j]];
      }
      const rotatedFaceletStr = rotatedStrArr.join('');

      const renameMap: { [key: string]: string } = {};
      for (let f = 0; f < 6; f++) {
        renameMap[faceChars[f]] = faceChars[o.faceMap[f]];
      }
      const relabeledFaceletStr = rotatedFaceletStr.split('').map(c => renameMap[c] || c).join('');

      const rotatedCube = cubeToCubie(relabeledFaceletStr);
      const nodeCounter = { count: 0 };
      const rotatedMoves = solveCube(rotatedCube, nodeCounter, 800000, true);
      totalNodes += nodeCounter.count;
      console.log(`  -> screened orientation ${oIndex} for ${id}: ${rotatedMoves.length} moves in ${nodeCounter.count} nodes`);

      const mappedMoves: string[] = [];
      for (const mName of rotatedMoves) {
        const fChar = mName[0];
        const suffix = mName.slice(1);
        const g = faceChars.indexOf(fChar);
        const g0 = o.invFaceMap[g];
        mappedMoves.push(faceChars[g0] + suffix);
      }

      const moveIndices = mappedMoves.map(m => moveNames.indexOf(m));
      const compressedIndices = compressMoves(moveIndices);
      const compressedMoves = compressedIndices.map(idx => moveNames[idx]);

      if (compressedMoves.length > 0) {
        const cand = { index: oIndex, length: compressedMoves.length, moves: compressedMoves };
        if (best1 === null || cand.length < best1.length) {
          best2 = best1;
          best1 = cand;
        } else if (cand.length === best1.length) {
          if (best2 === null || cand.length < best2.length) {
            best2 = cand;
          }
        } else {
          if (best2 === null || cand.length < best2.length) {
            best2 = cand;
          }
        }
      }
      oIndex++;
    }

    let bestMoves: string[] = best1 ? best1.moves : [];
    let bestLength = best1 ? best1.length : 999;

    const orientationsToPolish: number[] = [];
    if (best1) orientationsToPolish.push(best1.index);
    if (best2 && best2.index !== best1?.index) orientationsToPolish.push(best2.index);

    // POLISH phase
    for (const oriIdx of orientationsToPolish) {
      const o = orientationSubset[oriIdx];
      console.log(`  -> polishing orientation ${oriIdx} for ${id}...`);
      const rotatedStrArr = new Array(54);
      for (let j = 0; j < 54; j++) {
        rotatedStrArr[j] = faceletStr[o.perm[j]];
      }
      const rotatedFaceletStr = rotatedStrArr.join('');

      const renameMap: { [key: string]: string } = {};
      for (let f = 0; f < 6; f++) {
        renameMap[faceChars[f]] = faceChars[o.faceMap[f]];
      }
      const relabeledFaceletStr = rotatedFaceletStr.split('').map(c => renameMap[c] || c).join('');

      const rotatedCube = cubeToCubie(relabeledFaceletStr);
      const nodeCounter = { count: 0 };
      const rotatedMoves = solveCube(rotatedCube, nodeCounter, 10000000, false);
      totalNodes += nodeCounter.count;
      console.log(`  -> polished orientation ${oriIdx} for ${id}: ${rotatedMoves.length} moves in ${nodeCounter.count} nodes`);

      const mappedMoves: string[] = [];
      for (const mName of rotatedMoves) {
        const fChar = mName[0];
        const suffix = mName.slice(1);
        const g = faceChars.indexOf(fChar);
        const g0 = o.invFaceMap[g];
        mappedMoves.push(faceChars[g0] + suffix);
      }

      const moveIndices = mappedMoves.map(m => moveNames.indexOf(m));
      const compressedIndices = compressMoves(moveIndices);
      const compressedMoves = compressedIndices.map(idx => moveNames[idx]);

      if (compressedMoves.length > 0 && compressedMoves.length < bestLength) {
        bestLength = compressedMoves.length;
        bestMoves = compressedMoves;
        console.log(`  -> polish improved length to ${bestLength}`);
      }
    }

    const moves = bestMoves;

    const outSubDir = path.join(outputDir, id);
    fs.mkdirSync(outSubDir, { recursive: true });
    const solutionFile = path.join(outSubDir, 'solution.txt');
    fs.writeFileSync(solutionFile, moves.join(' ') + '\n', 'utf8');

    console.log(`Solved ${id}: ${moves.length} moves (${totalNodes} total nodes)`);
  }

  console.log('DONE');
}

main();
