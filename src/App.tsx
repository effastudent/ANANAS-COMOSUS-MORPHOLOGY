/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  SlidersHorizontal,
  Layers,
  Scissors,
  Expand,
  Flower2,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types & Scientific Domain Data
// ---------------------------------------------------------------------------

type PartId = 'akar' | 'batang' | 'daun' | 'bunga' | 'buah';

type SubPartId =
  | 'akar_serabut'
  | 'akar_aksilari'
  | 'teras_batang'
  | 'sulur_tanah'
  | 'sulur_tangkai'
  | 'jambul'
  | 'roset_daun'
  | 'stomata_cam'
  | 'jantung_merah'
  | 'kuntum_bunga'
  | 'buah_majmuk'
  | 'paksi_tengah'
  | 'isi_kuning';

interface SubPartData {
  id: SubPartId;
  nameMs: string;
  nameEn: string;
  fnMs: string;
  fnEn: string;
  anchor: [number, number, number];
  autoState?: 'cutaway' | 'explode' | 'redheart' | 'fleshcut' | 'fruit_closed';
}

interface PartData {
  id: PartId;
  order: number;
  labelMs: string;
  labelEn: string;
  subtitleMs: string;
  subtitleEn: string;
  accentHex: string;
  pinAnchor: [number, number, number];
  labelOffset: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  subParts: SubPartData[];
}

const PARTS: PartData[] = [
  {
    id: 'akar',
    order: 1,
    labelMs: 'Akar',
    labelEn: 'Root',
    subtitleMs: '0–20/30 cm cetek',
    subtitleEn: 'shallow 0–30 cm',
    accentHex: '#d49d56',
    pinAnchor: [0.65, -1.05, 0.72],
    labelOffset: [1.65, -1.0, 1.55],
    cameraPos: [5.6, -0.35, 6.8],
    cameraTarget: [0.1, -1.35, 0.0],
    subParts: [
      {
        id: 'akar_serabut',
        nameMs: 'Akar Serabut',
        nameEn: 'Fibrous Roots',
        fnMs: 'Serap air & nutrien permukaan',
        fnEn: 'top-soil water/nutrient uptake',
        anchor: [0.45, -1.05, 0.55],
        autoState: 'cutaway',
      },
      {
        id: 'akar_aksilari',
        nameMs: 'Akar Aksilari',
        nameEn: 'Axillary Roots',
        fnMs: 'Serap embun di celah daun',
        fnEn: 'dew uptake in leaf axils',
        anchor: [0.36, 0.42, 0.34],
      },
    ],
  },
  {
    id: 'batang',
    order: 2,
    labelMs: 'Batang',
    labelEn: 'Stem',
    subtitleMs: '25–50 cm',
    subtitleEn: 'club-shaped stem',
    accentHex: '#c8b47c',
    pinAnchor: [-0.28, 1.05, 0.36],
    labelOffset: [-1.85, 1.15, 1.4],
    cameraPos: [-3.9, 1.85, 4.4],
    cameraTarget: [0.0, 1.05, 0.0],
    subParts: [
      {
        id: 'teras_batang',
        nameMs: 'Teras Batang',
        nameEn: 'Stem Core',
        fnMs: 'Simpan kanji & sokong pokok',
        fnEn: 'starch storage, support',
        anchor: [0.0, 1.15, 0.42],
      },
      {
        id: 'sulur_tanah',
        nameMs: 'Sulur Tanah',
        nameEn: 'Ground Suckers',
        fnMs: 'Bahan tanaman dari pangkal',
        fnEn: 'planting suckers',
        anchor: [-0.52, 0.48, 0.32],
      },
      {
        id: 'sulur_tangkai',
        nameMs: 'Sulur Tangkai',
        nameEn: 'Slips',
        fnMs: 'Tunas sisi bawah buah',
        fnEn: 'side shoots below fruit',
        anchor: [-0.14, 2.58, 0.25],
      },
      {
        id: 'jambul',
        nameMs: 'Jambul',
        nameEn: 'Crown',
        fnMs: 'Tunas atas buah',
        fnEn: 'top planting crown',
        anchor: [0.0, 5.02, 0.0],
        autoState: 'fruit_closed',
      },
    ],
  },
  {
    id: 'daun',
    order: 3,
    labelMs: 'Daun',
    labelEn: 'Leaves',
    subtitleMs: '35–60 helai',
    subtitleEn: '35–60 spiral leaves',
    accentHex: '#68b07b',
    pinAnchor: [1.55, 1.95, 0.25],
    labelOffset: [2.75, 2.25, 0.65],
    cameraPos: [5.4, 3.25, 5.2],
    cameraTarget: [0.0, 1.75, 0.0],
    subParts: [
      {
        id: 'roset_daun',
        nameMs: 'Roset Daun',
        nameEn: 'Leaf Rosette',
        fnMs: 'Salur air ke pangkal',
        fnEn: 'funnels rain/dew to base',
        anchor: [1.45, 1.78, 0.45],
      },
      {
        id: 'stomata_cam',
        nameMs: 'Stomata CAM',
        nameEn: 'CAM Stomata',
        fnMs: 'Buka malam, jimat air',
        fnEn: 'night CO2, daytime water-save',
        anchor: [1.22, 1.12, 0.72],
      },
    ],
  },
  {
    id: 'bunga',
    order: 4,
    labelMs: 'Bunga',
    labelEn: 'Flower',
    subtitleMs: '10–15 bulan',
    subtitleEn: '10–15 months',
    accentHex: '#d45248',
    pinAnchor: [-0.28, 2.75, 0.42],
    labelOffset: [-1.85, 3.05, 0.95],
    cameraPos: [-3.4, 3.65, 3.85],
    cameraTarget: [0.0, 2.95, 0.0],
    subParts: [
      {
        id: 'jantung_merah',
        nameMs: 'Jantung Merah',
        nameEn: 'Red Heart',
        fnMs: 'Peringkat awal jambak bunga',
        fnEn: 'early inflorescence stage',
        anchor: [0.0, 3.28, 0.46],
        autoState: 'redheart',
      },
      {
        id: 'kuntum_bunga',
        nameMs: 'Kuntum Bunga',
        nameEn: 'Florets',
        fnMs: 'Mekar sehari, hasil buah',
        fnEn: '1-day bloom, forms fruitlets',
        anchor: [0.34, 3.02, 0.48],
        autoState: 'redheart',
      },
    ],
  },
  {
    id: 'buah',
    order: 5,
    labelMs: 'Buah',
    labelEn: 'Fruit',
    subtitleMs: '5–6 bulan',
    subtitleEn: '5–6 months',
    accentHex: '#e8a832',
    pinAnchor: [0.55, 3.85, 0.45],
    labelOffset: [1.85, 4.15, 0.65],
    cameraPos: [4.2, 4.45, 4.4],
    cameraTarget: [0.0, 3.65, 0.0],
    subParts: [
      {
        id: 'buah_majmuk',
        nameMs: 'Buah Majmuk',
        nameEn: 'Syncarp',
        fnMs: 'Cantuman kuntum jadi buah',
        fnEn: 'fused multiple fruit',
        anchor: [0.62, 3.72, 0.56],
        autoState: 'fruit_closed',
      },
      {
        id: 'paksi_tengah',
        nameMs: 'Paksi Tengah',
        nameEn: 'Central Core',
        fnMs: 'Tangkai tengah penyokong',
        fnEn: 'thickened central axis',
        anchor: [0.0, 3.74, 0.22],
        autoState: 'fleshcut',
      },
      {
        id: 'isi_kuning',
        nameMs: 'Isi Kuning',
        nameEn: 'Golden Flesh',
        fnMs: 'Bahagian manis boleh dimakan',
        fnEn: 'edible ovary/bract tissue',
        anchor: [0.34, 3.68, 0.46],
        autoState: 'fleshcut',
      },
    ],
  },
];

const SUB_PART_MAP: Record<SubPartId, { part: PartData; sub: SubPartData }> = PARTS.reduce(
  (acc, part) => {
    for (const sub of part.subParts) {
      acc[sub.id] = { part, sub };
    }
    return acc;
  },
  {} as Record<SubPartId, { part: PartData; sub: SubPartData }>
);

const OVERVIEW_CAMERA = {
  pos: [8.4, 4.1, 13.4] as [number, number, number],
  target: [0.0, 0.65, 0.0] as [number, number, number],
};

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG (stable geometry across mounts)
// ---------------------------------------------------------------------------

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pre-allocated math helpers outside render loop (Zero GC)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _colorTmp = new THREE.Color();
const _quatTmp = new THREE.Quaternion();
const _eulerTmp = new THREE.Euler();
const _mat4Tmp = new THREE.Matrix4();
const _scaleTmp = new THREE.Vector3();
const _projVec = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Procedural Canvas Textures (Zero External Files)
// ---------------------------------------------------------------------------

function createPeatFaceTexture(maxAniso: number, withRuler: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(4207);

  // Depth gradient: 0–20 cm (0..43.5%), 20–30 cm (43.5..65.2%), 30–46 cm (65.2..100%)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#3a291d');
  grad.addColorStop(0.42, '#2d1f16');
  grad.addColorStop(0.44, '#241811');
  grad.addColorStop(0.64, '#1e140e');
  grad.addColorStop(0.66, '#17100c');
  grad.addColorStop(0.84, '#120d0a');
  grad.addColorStop(1.0, '#0f0e0d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Stratified dark peat bands & organic moisture variation
  for (let i = 0; i < 65; i++) {
    const y = rand() * h;
    const bandH = 2 + rand() * 9;
    const alpha = 0.05 + rand() * 0.1;
    ctx.fillStyle = rand() > 0.5 ? `rgba(72,49,33,${alpha})` : `rgba(8,6,4,${alpha})`;
    ctx.fillRect(0, y, w, bandH);
  }

  // Fibrous organic peat shreds, woody fragments, decomposed roots
  for (let i = 0; i < 1900; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 3 + rand() * 16;
    const angle = (rand() - 0.5) * 0.9;
    const isTop = y < h * 0.44;
    const isMid = y >= h * 0.44 && y < h * 0.66;
    ctx.strokeStyle = isTop
      ? rand() > 0.35
        ? `rgba(${90 + Math.floor(rand() * 45)}, ${62 + Math.floor(rand() * 30)}, ${36 + Math.floor(rand() * 20)}, ${0.22 + rand() * 0.32})`
        : `rgba(22,15,10,${0.35 + rand() * 0.3})`
      : isMid
        ? `rgba(${68 + Math.floor(rand() * 30)}, ${48 + Math.floor(rand() * 22)}, ${30 + Math.floor(rand() * 16)}, ${0.18 + rand() * 0.25})`
        : `rgba(${42 + Math.floor(rand() * 22)}, ${32 + Math.floor(rand() * 16)}, ${22 + Math.floor(rand() * 12)}, ${0.16 + rand() * 0.2})`;
    ctx.lineWidth = 0.8 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Subtle dark peat granules
  for (let i = 0; i < 2800; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * 1.7;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(18,12,8,0.45)' : 'rgba(95,68,42,0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle water-table saturation sheen near 38–46 cm
  const wtGrad = ctx.createLinearGradient(0, h * 0.8, 0, h);
  wtGrad.addColorStop(0, 'rgba(38, 68, 76, 0)');
  wtGrad.addColorStop(1, 'rgba(32, 62, 70, 0.28)');
  ctx.fillStyle = wtGrad;
  ctx.fillRect(0, h * 0.8, w, h * 0.2);

  if (withRuler) {
    // Highlighted 0–20 cm zone wash (soft amber tint at left edge)
    const zoneWash = ctx.createLinearGradient(0, 0, w, 0);
    zoneWash.addColorStop(0, 'rgba(212, 157, 86, 0.16)');
    zoneWash.addColorStop(0.28, 'rgba(212, 157, 86, 0.04)');
    zoneWash.addColorStop(1, 'rgba(212, 157, 86, 0)');
    ctx.fillStyle = zoneWash;
    ctx.fillRect(0, 0, w, h * (20 / 38));

    // Horizontal dashed depth markers at 20 cm and 30 cm
    const y20 = h * (20 / 38);
    const y30 = h * (30 / 38);

    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(232, 168, 50, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, y20);
    ctx.lineTo(w, y20);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(182, 146, 102, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, y30);
    ctx.lineTo(w, y30);
    ctx.stroke();
    ctx.restore();

    // Fine vertical cm ticks on left edge
    ctx.strokeStyle = 'rgba(245, 224, 178, 0.4)';
    ctx.lineWidth = 1.5;
    for (let cm = 0; cm <= 35; cm += 5) {
      const yy = h * (cm / 38);
      const tickW = cm % 10 === 0 ? 18 : 9;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(tickW, yy);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createPeatTopTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(9912);

  ctx.fillStyle = '#2d1f15';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.8;
    const shade = 28 + Math.floor(rand() * 36);
    ctx.fillStyle = `rgba(${shade + 14}, ${shade + 2}, ${Math.max(10, shade - 10)}, ${0.28 + rand() * 0.35})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic dry peat fibers / twigs
  for (let i = 0; i < 850; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const a = rand() * Math.PI * 2;
    const len = 4 + rand() * 14;
    ctx.strokeStyle = rand() > 0.4 ? 'rgba(92, 64, 38, 0.36)' : 'rgba(20, 14, 9, 0.42)';
    ctx.lineWidth = 1 + rand() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createLeafTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base-to-tip botanical color gradient
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#c8cfa1'); // pale cream-olive sheath base
  grad.addColorStop(0.08, '#6f8f53');
  grad.addColorStop(0.26, '#39683d');
  grad.addColorStop(0.68, '#2d5c37');
  grad.addColorStop(0.92, '#416939');
  grad.addColorStop(1.0, '#7c5c39'); // sun-bronzed tip
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle trough shading (darker center groove, slightly lighter margins)
  const trough = ctx.createLinearGradient(0, 0, w, 0);
  trough.addColorStop(0.0, 'rgba(165, 200, 130, 0.22)');
  trough.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
  trough.addColorStop(0.5, 'rgba(8, 22, 12, 0.26)');
  trough.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
  trough.addColorStop(1.0, 'rgba(165, 200, 130, 0.22)');
  ctx.fillStyle = trough;
  ctx.fillRect(0, 0, w, h);

  // Parallel monocot venation striations
  for (let x = 2; x < w; x += 3) {
    ctx.strokeStyle =
      x % 6 === 0 ? 'rgba(200, 225, 175, 0.14)' : 'rgba(12, 30, 16, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStemNodeTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b774d';
  ctx.fillRect(0, 0, w, h);

  // Tightly spiraled leaf scar rings / diamond nodes
  const rows = 14;
  const cols = 10;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = ((c + (r % 2) * 0.5) / cols) * w;
      const cy = (r / rows) * h;
      ctx.fillStyle = r % 2 === 0 ? '#a48f60' : '#74623d';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(54, 42, 22, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Tiny dormant axillary bud dot
      ctx.fillStyle = '#c9b784';
      ctx.beginPath();
      ctx.arc(cx, cy - 1.5, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createFleshTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(31415);

  // Golden-yellow MD2 flesh radiating from fibrous inner core
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, '#e9d89c'); // central core transition
  grad.addColorStop(0.18, '#f4c830');
  grad.addColorStop(0.75, '#f0b619');
  grad.addColorStop(0.95, '#d59315');
  grad.addColorStop(1.0, '#b97b12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal fused fruitlet locule striations
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const yy = ((r + 0.5) / rows) * h;
    ctx.strokeStyle = 'rgba(176, 114, 10, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, yy);
    ctx.lineTo(w * 0.96, yy - 8);
    ctx.stroke();

    // Juice vesicle stippling
    for (let i = 0; i < 48; i++) {
      const x = w * (0.12 + rand() * 0.82);
      const y = yy + (rand() - 0.5) * 18;
      ctx.fillStyle =
        rand() > 0.45 ? 'rgba(255, 240, 148, 0.34)' : 'rgba(205, 138, 12, 0.2)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + rand() * 5, 1.5 + rand() * 2, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fibrous vertical core bundle lines along x=0..0.18
  for (let i = 0; i < 40; i++) {
    const x = rand() * w * 0.18;
    ctx.strokeStyle = 'rgba(196, 174, 108, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// ---------------------------------------------------------------------------
// Custom Procedural Geometry Builders
// ---------------------------------------------------------------------------

/**
 * Builds a single curved, trough-shaped (U-channel) bromeliad leaf geometry
 * oriented along +Y / curving gracefully outward along +Z.
 */
function buildTroughLeafGeometry(
  length: number,
  baseWidth: number,
  archDrop: number,
  troughDepth: number,
  lengthSegs = 16,
  widthSegs = 4
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const v = i / lengthSegs; // 0 = base, 1 = tip
    // Width tapers softly from widened clasp base to razor-sharp tip
    const widthFactor =
      v < 0.15
        ? THREE.MathUtils.lerp(0.88, 1.0, v / 0.15)
        : Math.pow(1 - (v - 0.15) / 0.85, 0.85);
    const halfW = baseWidth * 0.5 * Math.max(0.015, widthFactor);
    const depth = troughDepth * Math.sin(Math.pow(v, 0.7) * Math.PI * 0.96);

    // Centerline spine curving up and arching gently outward
    const y = length * (v - 0.28 * archDrop * v * v);
    const zCenter = length * archDrop * Math.pow(v, 1.85);

    for (let j = 0; j <= widthSegs; j++) {
      const u = j / widthSegs; // 0..1 across blade width
      const s = u * 2 - 1; // -1..1
      const x = s * halfW;
      // U-channel concavity (edges raised along +Z toward center of rosette)
      const zChannel = depth * (s * s - 0.35);
      positions.push(x, y, zCenter + zChannel);
      uvs.push(u, v);
    }
  }

  const row = widthSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * row + j;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single beveled hexagonal-diamond fruitlet ("mata nanas") for the MD2 syncarp.
 */
function buildFruitletGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const r = 0.145;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const px = Math.cos(a) * r * 1.06;
    const py = Math.sin(a) * r * 0.92;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.028,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// Component Helpers
// ---------------------------------------------------------------------------

function BilingualLabel({
  ms,
  en,
  msClass = 'text-xs font-semibold text-[#eef2ef] leading-tight',
  enClass = 'text-[10px] text-[#9fb1a7] leading-tight font-normal',
  align = 'left',
}: {
  ms: string;
  en: string;
  msClass?: string;
  enClass?: string;
  align?: 'left' | 'center' | 'right';
}) {
  const alignClass =
    align === 'center' ? 'items-center text-center' : align === 'right' ? 'items-end text-right' : 'items-start text-left';
  return (
    <span className={`flex flex-col ${alignClass} whitespace-nowrap`}>
      <span className={msClass}>{ms}</span>
      <span className={enClass}>{en}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Main Application Component (Single-File Architecture)
// ---------------------------------------------------------------------------

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const pinElsRef = useRef<Record<PartId, HTMLButtonElement | null>>({
    akar: null,
    batang: null,
    daun: null,
    bunga: null,
    buah: null,
  });
  const leaderSvgRefs = useRef<
    Record<
      PartId,
      {
        group: SVGGElement | null;
        halo: SVGLineElement | null;
        line: SVGLineElement | null;
        dotRing: SVGCircleElement | null;
        dot: SVGCircleElement | null;
      }
    >
  >({
    akar: { group: null, halo: null, line: null, dotRing: null, dot: null },
    batang: { group: null, halo: null, line: null, dotRing: null, dot: null },
    daun: { group: null, halo: null, line: null, dotRing: null, dot: null },
    bunga: { group: null, halo: null, line: null, dotRing: null, dot: null },
    buah: { group: null, halo: null, line: null, dotRing: null, dot: null },
  });
  const depthElsRef = useRef<{
    d0: HTMLDivElement | null;
    d20: HTMLDivElement | null;
    d30: HTMLDivElement | null;
  }>({ d0: null, d20: null, d30: null });
  const subPinElRef = useRef<HTMLDivElement | null>(null);

  // React UI state
  const [selectedPart, setSelectedPart] = useState<PartId | null>(null);
  const [selectedSubPart, setSelectedSubPart] = useState<SubPartId | null>(null);
  const [hoveredPart, setHoveredPart] = useState<PartId | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [peatCutaway, setPeatCutaway] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [fleshCutaway, setFleshCutaway] = useState(false);
  const [redHeartStage, setRedHeartStage] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  // Sync refs for animation loop so WebGL never tears down on UI state changes
  const stateRef = useRef({
    selectedPart: null as PartId | null,
    selectedSubPart: null as SubPartId | null,
    hoveredPart: null as PartId | null,
    peatCutaway: true,
    explodeAmount: 0,
    fleshCutaway: false,
    redHeartStage: false,
  });

  const sceneActionsRef = useRef<{
    focusPart: (partId: PartId) => void;
    resetCamera: () => void;
    panVertical: (dy: number) => void;
    requestRender: () => void;
  }>({
    focusPart: () => {},
    resetCamera: () => {},
    panVertical: () => {},
    requestRender: () => {},
  });

  useEffect(() => {
    stateRef.current = {
      selectedPart,
      selectedSubPart,
      hoveredPart,
      peatCutaway,
      explodeAmount,
      fleshCutaway,
      redHeartStage,
    };
    sceneActionsRef.current.requestRender();
  }, [selectedPart, selectedSubPart, hoveredPart, peatCutaway, explodeAmount, fleshCutaway, redHeartStage]);

  // Close Tools popover on outside click
  useEffect(() => {
    if (!toolsOpen) return;
    const onOutside = (e: PointerEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [toolsOpen]);

  const selectPart = useCallback((partId: PartId, autoOpen = true) => {
    setSelectedPart(partId);
    setSelectedSubPart(null);
    if (autoOpen) setInspectorOpen(true);
    sceneActionsRef.current.focusPart(partId);
  }, []);

  const selectSubPart = useCallback((sub: SubPartData) => {
    setSelectedSubPart((prev) => (prev === sub.id ? null : sub.id));
    if (sub.autoState === 'cutaway') setPeatCutaway(true);
    if (sub.autoState === 'explode') setExplodeAmount(1);
    if (sub.autoState === 'redheart') {
      setRedHeartStage(true);
    }
    if (sub.autoState === 'fleshcut') {
      setRedHeartStage(false);
      setFleshCutaway(true);
    }
    if (sub.autoState === 'fruit_closed') {
      setRedHeartStage(false);
    }
  }, []);

  const stepPart = useCallback(
    (dir: 1 | -1) => {
      if (!selectedPart) {
        selectPart(dir === 1 ? PARTS[0].id : PARTS[PARTS.length - 1].id);
        return;
      }
      const idx = PARTS.findIndex((p) => p.id === selectedPart);
      const next = (idx + dir + PARTS.length) % PARTS.length;
      selectPart(PARTS[next].id);
    },
    [selectedPart, selectPart]
  );

  const handleReset = useCallback(() => {
    setSelectedPart(null);
    setSelectedSubPart(null);
    setInspectorOpen(false);
    setToolsOpen(false);
    setExplodeAmount(0);
    setFleshCutaway(false);
    setRedHeartStage(false);
    setPeatCutaway(true);
    sceneActionsRef.current.resetCamera();
  }, []);

  // Keyboard navigation shortcuts for live presentations
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepPart(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPart(-1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        sceneActionsRef.current.panVertical(0.55);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        sceneActionsRef.current.panVertical(-0.55);
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      } else if (e.key === 'c' || e.key === 'C') {
        setPeatCutaway((prev) => !prev);
      } else if (e.key === 'e' || e.key === 'E') {
        setExplodeAmount((prev) => (prev > 0.2 ? 0 : 1));
      } else if (e.key === 'Escape') {
        setInspectorOpen(false);
        setToolsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepPart, handleReset]);

  // -------------------------------------------------------------------------
  // WebGL / Three.js Scene Initialization (Mounts Once)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1411');
    scene.fog = new THREE.FogExp2('#0c1411', 0.014);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 90);
    camera.position.set(...OVERVIEW_CAMERA.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Studio Environment Reflection (RoomEnvironment on every device)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 3-Point Botanical Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#b6d6e6', '#2a1f16', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff0d2', 2.55);
    keyLight.position.set(6.5, 9.5, 7.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7ad4b8', 1.35);
    rimLight.position.set(-7.0, 5.5, -6.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#d8e6f0', 0.65);
    fillLight.position.set(-5.0, -1.5, 5.5);
    scene.add(fillLight);

    // Subtle soft accent light following the selected anatomical part
    const focusPointLight = new THREE.PointLight('#e8a832', 0.0, 5.0, 2);
    scene.add(focusPointLight);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 3.2;
    controls.maxDistance = 26.0;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.minPolarAngle = 0.12;
    controls.enablePan = true;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.screenSpacePanning = true;
    controls.update();

    // -----------------------------------------------------------------------
    // Procedural Textures & Disposable Registries
    // -----------------------------------------------------------------------
    const disposables: { dispose: () => void }[] = [envRT];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const registerMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    const peatFrontTex = createPeatFaceTexture(maxAniso, true);
    const peatSideTex = createPeatFaceTexture(maxAniso, false);
    const peatTopTex = createPeatTopTexture(maxAniso);
    const leafTex = createLeafTexture(maxAniso);
    const stemNodeTex = createStemNodeTexture(maxAniso);
    const fleshTex = createFleshTexture(maxAniso);
    disposables.push(peatFrontTex, peatSideTex, peatTopTex, leafTex, stemNodeTex, fleshTex);

    // Soft radial contact shadow beneath the peat soil block
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d')!;
    const sgrad = sctx.createRadialGradient(128, 128, 16, 128, 128, 122);
    sgrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    sgrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
    sgrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    disposables.push(shadowTex);

    const contactPlane = new THREE.Mesh(
      registerGeo(new THREE.PlaneGeometry(8.5, 8.5)),
      registerMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.7,
        })
      )
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -3.96;
    scene.add(contactPlane);

    // Anodized dark botanical specimen plinth base under soil block
    const plinth = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(4.64, 0.14, 4.64)),
      registerMat(
        new THREE.MeshStandardMaterial({
          color: '#131d19',
          roughness: 0.52,
          metalness: 0.48,
        })
      )
    );
    plinth.position.y = -3.87;
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);

    const plinthTrim = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(4.68, 0.025, 4.68)),
      registerMat(
        new THREE.MeshStandardMaterial({
          color: '#4c5c52',
          roughness: 0.35,
          metalness: 0.8,
        })
      )
    );
    plinthTrim.position.y = -3.8;
    scene.add(plinthTrim);

    // Root master container
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // -----------------------------------------------------------------------
    // 0. Peat Soil Cross-Section (Tanah Gambut, 0–38 cm)
    // -----------------------------------------------------------------------
    const soilGroup = new THREE.Group();
    worldGroup.add(soilGroup);

    const blockW = 4.4;
    const blockH = 3.8; // 0 to -3.8 (38 cm)
    const backDepth = 2.2; // z = -2.2 to 0 (rear half stays fixed)
    const frontDepth = 2.2; // z = 0 to +2.2 (front half opens smoothly in cutaway)

    const peatSideMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: peatSideTex,
        roughness: 0.96,
        metalness: 0.02,
      })
    );
    const peatTopMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: peatTopTex,
        roughness: 0.95,
        metalness: 0.02,
      })
    );
    const peatCutFaceMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: peatFrontTex,
        roughness: 0.92,
        metalness: 0.02,
      })
    );
    const peatBottomMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#110d0b',
        roughness: 0.98,
        metalness: 0.0,
      })
    );

    // Rear fixed soil half (always visible)
    const rearSoil = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(blockW, blockH, backDepth)),
      [peatSideMat, peatSideMat, peatTopMat, peatBottomMat, peatCutFaceMat, peatSideMat]
    );
    rearSoil.position.set(0, -blockH / 2, -backDepth / 2);
    rearSoil.receiveShadow = !isSoftwareGl;
    soilGroup.add(rearSoil);

    // Front removable peat half (visible when Peat Cutaway is OFF)
    const frontCutMaterials = [
      registerMat(peatSideMat.clone()),
      registerMat(peatSideMat.clone()),
      registerMat(peatTopMat.clone()),
      registerMat(peatBottomMat.clone()),
      registerMat(peatSideMat.clone()),
      registerMat(peatSideMat.clone()),
    ];
    frontCutMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0;
    });
    const frontSoil = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(blockW, blockH, frontDepth)),
      frontCutMaterials
    );
    frontSoil.position.set(0, -blockH / 2, frontDepth / 2);
    frontSoil.receiveShadow = !isSoftwareGl;
    soilGroup.add(frontSoil);

    // Subtle thin soil rim edges & brass horizon indicators on cutaway face
    const horizonLineGeo = registerGeo(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-blockW / 2, 0, 0.015),
      new THREE.Vector3(blockW / 2, 0, 0.015),
      new THREE.Vector3(-blockW / 2, -2.0, 0.015),
      new THREE.Vector3(blockW / 2, -2.0, 0.015),
      new THREE.Vector3(-blockW / 2, -3.0, 0.015),
      new THREE.Vector3(blockW / 2, -3.0, 0.015),
    ]));
    const horizonLines = new THREE.LineSegments(
      horizonLineGeo,
      registerMat(
        new THREE.LineBasicMaterial({
          color: '#e8a832',
          transparent: true,
          opacity: 0.72,
        })
      )
    );
    soilGroup.add(horizonLines);

    // Subtle highlighted side rails showing the active 0–30 cm peat zone
    const activeZoneBracketMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#e8a832',
        roughness: 0.35,
        metalness: 0.7,
        emissive: '#6e4a0c',
        emissiveIntensity: 0.45,
      })
    );
    const zoneBar0_20 = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(0.055, 2.0, 0.055)),
      activeZoneBracketMat
    );
    zoneBar0_20.position.set(-blockW / 2 - 0.06, -1.0, 0.03);
    soilGroup.add(zoneBar0_20);

    const zoneBar20_30 = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(0.04, 1.0, 0.04)),
      registerMat(
        new THREE.MeshStandardMaterial({
          color: '#9e8462',
          roughness: 0.48,
          metalness: 0.55,
        })
      )
    );
    zoneBar20_30.position.set(-blockW / 2 - 0.06, -2.5, 0.03);
    soilGroup.add(zoneBar20_30);

    // Small raised peat crumb mound & organic mulch flakes around plant base (InstancedMesh)
    const crumbRand = mulberry32(5511);
    const crumbGeo = registerGeo(new THREE.DodecahedronGeometry(0.075, 0));
    const crumbMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#3c2a1d',
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    const crumbCount = 52;
    const crumbs = new THREE.InstancedMesh(crumbGeo, crumbMat, crumbCount);
    for (let i = 0; i < crumbCount; i++) {
      const angle = crumbRand() * Math.PI * 2;
      const rad = 0.25 + crumbRand() * 1.7;
      const cx = Math.cos(angle) * rad;
      const cz = Math.sin(angle) * rad * 0.5 - 0.72; // kept on rear bed top
      if (cz > -0.08) continue;
      const sx = 0.65 + crumbRand() * 0.95;
      const sy = 0.35 + crumbRand() * 0.5;
      const sz = 0.65 + crumbRand() * 0.95;
      _vA.set(cx, 0.02, cz);
      _eulerTmp.set(crumbRand() * 3, crumbRand() * 3, crumbRand() * 3);
      _quatTmp.setFromEuler(_eulerTmp);
      _scaleTmp.set(sx, sy, sz);
      _mat4Tmp.compose(_vA, _quatTmp, _scaleTmp);
      crumbs.setMatrixAt(i, _mat4Tmp);
      _colorTmp.setHSL(0.07 + (crumbRand() - 0.5) * 0.02, 0.34, 0.14 + crumbRand() * 0.08);
      crumbs.setColorAt(i, _colorTmp);
    }
    crumbs.instanceMatrix.needsUpdate = true;
    if (crumbs.instanceColor) crumbs.instanceColor.needsUpdate = true;
    crumbs.computeBoundingSphere();
    soilGroup.add(crumbs);

    // -----------------------------------------------------------------------
    // 1. AKAR — Shallow Fibrous Root System + Axillary Roots
    // -----------------------------------------------------------------------
    const akarGroup = new THREE.Group();
    akarGroup.userData.partId = 'akar';
    worldGroup.add(akarGroup);

    const rootPrimaryMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#c9a273',
        roughness: 0.78,
        metalness: 0.0,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const rootSecondaryMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#9e7850',
        roughness: 0.84,
        metalness: 0.0,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const rootAxillaryMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: '#d8cfa6',
        roughness: 0.52,
        metalness: 0.0,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );

    const rootRand = mulberry32(1965); // Ekern 1965!
    const rootSpreadCount = 58;
    for (let i = 0; i < rootSpreadCount; i++) {
      // Spread heavily into the visible front cutaway half so audience sees full fan!
      const azimuth = (rootRand() * Math.PI * 1.45) - Math.PI * 0.22;
      const isDeepRare = i < 4; // Only ~7% extend into 20–30 cm zone (95% stay in top 20 cm!)
      const maxDepth = isDeepRare ? 2.45 + rootRand() * 0.45 : 0.45 + rootRand() * 1.45;
      const reach = isDeepRare ? 0.55 + rootRand() * 0.75 : 0.75 + rootRand() * 1.15;

      const pts: THREE.Vector3[] = [];
      const steps = 6;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const r = 0.14 + Math.pow(t, 0.88) * reach;
        const y = -0.05 - Math.pow(t, isDeepRare ? 1.05 : 0.72) * maxDepth;
        const jitterX = (rootRand() - 0.5) * 0.16 * t;
        const jitterZ = (rootRand() - 0.5) * 0.12 * t;
        const rx = Math.cos(azimuth) * r + jitterX;
        // Clamp slightly forward of cutaway plane so roots gleam clearly against dark peat
        const rz = Math.max(-0.22, Math.sin(azimuth) * r * 0.52 + 0.08 + jitterZ);
        pts.push(new THREE.Vector3(rx, y, Math.min(rz, 1.05)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const radius = isDeepRare ? 0.022 : 0.02 + rootRand() * 0.018;
      const mesh = new THREE.Mesh(
        registerGeo(new THREE.TubeGeometry(curve, 12, radius, 5, false)),
        rootPrimaryMat
      );
      mesh.userData.partId = 'akar';
      mesh.layers.enable(1);
      akarGroup.add(mesh);

      // Branching fine secondary rootlets
      if (i % 2 === 0 || isDeepRare) {
        const branchStart = curve.getPoint(0.42 + rootRand() * 0.28);
        const dir = branchStart.clone().normalize();
        const bPts = [
          branchStart,
          branchStart.clone().add(
            new THREE.Vector3(
              dir.x * 0.22 + (rootRand() - 0.5) * 0.25,
              -0.18 - rootRand() * 0.26,
              0.08 + (rootRand() - 0.5) * 0.2
            )
          ),
          branchStart.clone().add(
            new THREE.Vector3(
              dir.x * 0.36 + (rootRand() - 0.5) * 0.34,
              -Math.min(2.92 - Math.abs(branchStart.y), 0.35 + rootRand() * 0.35),
              0.12 + (rootRand() - 0.5) * 0.28
            )
          ),
        ];
        const bCurve = new THREE.CatmullRomCurve3(bPts);
        const bMesh = new THREE.Mesh(
          registerGeo(new THREE.TubeGeometry(bCurve, 7, 0.011, 4, false)),
          rootSecondaryMat
        );
        bMesh.userData.partId = 'akar';
        bMesh.layers.enable(1);
        akarGroup.add(bMesh);
      }
    }

    // Axillary roots coiled at lower leaf axils (dew absorption indicator)
    const axillaryGroup = new THREE.Group();
    akarGroup.add(axillaryGroup);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.15;
      const yBase = 0.18 + (i % 4) * 0.14;
      const rStart = 0.26 + (i % 4) * 0.04;
      const pts = [
        new THREE.Vector3(Math.cos(a) * rStart, yBase, Math.sin(a) * rStart),
        new THREE.Vector3(Math.cos(a + 0.35) * (rStart + 0.14), yBase + 0.03, Math.sin(a + 0.35) * (rStart + 0.14)),
        new THREE.Vector3(Math.cos(a + 0.65) * (rStart + 0.2), yBase - 0.06, Math.sin(a + 0.65) * (rStart + 0.2)),
      ];
      const axMesh = new THREE.Mesh(
        registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.015, 5, false)),
        rootAxillaryMat
      );
      axMesh.userData.partId = 'akar';
      axMesh.layers.enable(1);
      axillaryGroup.add(axMesh);
    }

    // Invisible click proxy for root mass to make picking effortless
    const akarProxy = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(3.4, 2.75, 1.35)),
      registerMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    akarProxy.position.set(0, -1.38, 0.35);
    akarProxy.userData.partId = 'akar';
    akarProxy.layers.enable(1);
    akarGroup.add(akarProxy);

    // -----------------------------------------------------------------------
    // 2. BATANG — Short Club-Shaped Central Stem Core + Nodes + Planting Materials
    // -----------------------------------------------------------------------
    const batangGroup = new THREE.Group();
    batangGroup.userData.partId = 'batang';
    worldGroup.add(batangGroup);

    const stemOuterMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: stemNodeTex,
        roughness: 0.85,
        metalness: 0.02,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const stemCoreMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#efe7c8',
        roughness: 0.68,
        metalness: 0.0,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );

    // Classic club-shaped stem profile (~25–50 cm condensed into scene units 0..1.75 + peduncle)
    const stemPts = [
      new THREE.Vector2(0.01, -0.18),
      new THREE.Vector2(0.16, -0.05),
      new THREE.Vector2(0.24, 0.25),
      new THREE.Vector2(0.36, 0.65),
      new THREE.Vector2(0.46, 1.05),
      new THREE.Vector2(0.48, 1.38),
      new THREE.Vector2(0.39, 1.68),
      new THREE.Vector2(0.24, 1.98),
      new THREE.Vector2(0.18, 2.38),
      new THREE.Vector2(0.21, 2.66),
      new THREE.Vector2(0.01, 2.68),
    ];
    // Lathe opening slightly toward front-left when inspected to show ivory starch core
    const stemShellGeo = registerGeo(new THREE.LatheGeometry(stemPts, 28, Math.PI * 0.28, Math.PI * 1.66));
    const stemShell = new THREE.Mesh(stemShellGeo, stemOuterMat);
    stemShell.castShadow = !isSoftwareGl;
    stemShell.userData.partId = 'batang';
    stemShell.layers.enable(1);
    batangGroup.add(stemShell);

    // Starch-storage core cylinder inside cutaway
    const stemCoreGeo = registerGeo(new THREE.LatheGeometry(stemPts.map((p) => new THREE.Vector2(p.x * 0.94, p.y)), 24));
    const stemCore = new THREE.Mesh(stemCoreGeo, stemCoreMat);
    stemCore.userData.partId = 'batang';
    stemCore.layers.enable(1);
    batangGroup.add(stemCore);

    // Propagule 1: Sulur Tanah (Ground Sucker) emerging from lower stem node
    const suckerGroup = new THREE.Group();
    suckerGroup.position.set(-0.34, 0.22, 0.24);
    suckerGroup.rotation.z = 0.58;
    suckerGroup.rotation.y = -0.35;
    batangGroup.add(suckerGroup);

    const suckerLeafGeo = registerGeo(buildTroughLeafGeometry(0.82, 0.14, 0.24, 0.03, 8, 3));
    const propaguleLeafMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: '#5c9358',
        roughness: 0.48,
        clearcoat: 0.28,
        side: THREE.DoubleSide,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const slipLeafMat = registerMat(propaguleLeafMat.clone());
    const suckerBase = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.055, 0.075, 0.26, 10)),
      stemOuterMat
    );
    suckerBase.position.y = 0.08;
    suckerBase.userData.partId = 'batang';
    suckerBase.layers.enable(1);
    suckerGroup.add(suckerBase);

    for (let i = 0; i < 6; i++) {
      const sl = new THREE.Mesh(suckerLeafGeo, propaguleLeafMat);
      sl.position.y = 0.16;
      sl.rotation.y = i * 2.39996;
      sl.rotation.x = 0.28 + (i / 6) * 0.42;
      sl.scale.setScalar(0.7 + (i / 6) * 0.35);
      sl.userData.partId = 'batang';
      sl.layers.enable(1);
      suckerGroup.add(sl);
    }

    // Propagule 2: Sulur Tangkai (Slips) right below fruit base
    const slipLeafGeo = registerGeo(buildTroughLeafGeometry(0.55, 0.11, 0.22, 0.024, 7, 2));
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const slipG = new THREE.Group();
      const sAngle = sIdx === 0 ? -0.95 : 2.15;
      slipG.position.set(Math.cos(sAngle) * 0.22, 2.52, Math.sin(sAngle) * 0.22);
      slipG.rotation.z = sIdx === 0 ? 0.55 : -0.5;
      slipG.rotation.x = 0.22;
      const slipCore = new THREE.Mesh(
        registerGeo(new THREE.ConeGeometry(0.06, 0.18, 8)),
        stemOuterMat
      );
      slipCore.position.y = 0.05;
      slipG.add(slipCore);
      for (let j = 0; j < 5; j++) {
        const lMesh = new THREE.Mesh(slipLeafGeo, slipLeafMat);
        lMesh.position.y = 0.08;
        lMesh.rotation.y = j * 2.4;
        lMesh.rotation.x = 0.25 + j * 0.08;
        lMesh.userData.partId = 'batang';
        lMesh.layers.enable(1);
        slipG.add(lMesh);
      }
      batangGroup.add(slipG);
    }

    const batangProxy = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.55, 0.42, 2.55, 12)),
      registerMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    batangProxy.position.y = 1.15;
    batangProxy.userData.partId = 'batang';
    batangProxy.layers.enable(1);
    batangGroup.add(batangProxy);

    // -----------------------------------------------------------------------
    // 3. DAUN — Spiraled Rosette of 52 Trough-Shaped Leaves (137.5° Golden Angle)
    // -----------------------------------------------------------------------
    const daunGroup = new THREE.Group();
    daunGroup.userData.partId = 'daun';
    worldGroup.add(daunGroup);

    const leafMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        map: leafTex,
        roughness: 0.42,
        metalness: 0.0,
        clearcoat: 0.34,
        clearcoatRoughness: 0.35,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1.0,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );

    const leafGeoLower = registerGeo(buildTroughLeafGeometry(2.75, 0.34, 0.38, 0.095, 16, 4));
    const leafGeoMid = registerGeo(buildTroughLeafGeometry(2.95, 0.31, 0.28, 0.088, 16, 4));
    const leafGeoUpper = registerGeo(buildTroughLeafGeometry(2.15, 0.24, 0.16, 0.068, 14, 4));

    interface LeafAnimItem {
      pivot: THREE.Group;
      basePos: THREE.Vector3;
      baseRotX: number;
      radialDir: THREE.Vector3;
      angle: number;
      tierNorm: number;
    }
    const leafItems: LeafAnimItem[] = [];
    const goldenAngle = 2.399963229728653; // 137.508 deg
    const totalLeaves = 52;

    for (let i = 0; i < totalLeaves; i++) {
      const t = i / (totalLeaves - 1); // 0 = bottom outer, 1 = top inner
      const angle = i * goldenAngle;
      const y = 0.08 + t * 1.62;
      const rAttach = THREE.MathUtils.lerp(0.22, 0.46, Math.sin(t * Math.PI * 0.78));
      const tiltFromVertical = THREE.MathUtils.lerp(1.28, 0.34, Math.pow(t, 0.85));

      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(angle) * rAttach, y, Math.sin(angle) * rAttach);
      pivot.rotation.order = 'YXZ';
      pivot.rotation.y = Math.PI / 2 - angle;
      pivot.rotation.x = tiltFromVertical;

      const geo = t < 0.33 ? leafGeoLower : t < 0.72 ? leafGeoMid : leafGeoUpper;
      const mesh = new THREE.Mesh(geo, leafMat);
      mesh.scale.set(
        0.92 + ((i * 7) % 5) * 0.04,
        0.9 + ((i * 11) % 6) * 0.04,
        1.0
      );
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      mesh.userData.partId = 'daun';
      mesh.layers.enable(1);
      pivot.add(mesh);

      // Tiny morning dew droplets sitting inside selected lower leaf troughs
      if (i % 7 === 1 && t < 0.6) {
        const drop = new THREE.Mesh(
          registerGeo(new THREE.SphereGeometry(0.036, 10, 8)),
          registerMat(
            new THREE.MeshPhysicalMaterial({
              color: '#d4f1ff',
              roughness: 0.08,
              metalness: 0.05,
              clearcoat: 1.0,
            })
          )
        );
        drop.position.set(0, 0.72 + (i % 3) * 0.3, 0.05);
        drop.scale.set(1, 1.35, 0.75);
        pivot.add(drop);
      }

      daunGroup.add(pivot);
      leafItems.push({
        pivot,
        basePos: pivot.position.clone(),
        baseRotX: tiltFromVertical,
        radialDir: new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)),
        angle,
        tierNorm: t,
      });
    }

    // -----------------------------------------------------------------------
    // 4. BUNGA — Inflorescence / Red Heart Stage Zone (50–200+ florets)
    // -----------------------------------------------------------------------
    const bungaGroup = new THREE.Group();
    bungaGroup.userData.partId = 'bunga';
    bungaGroup.position.set(0, 2.66, 0);
    worldGroup.add(bungaGroup);

    const redBractMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: '#c73a32',
        roughness: 0.48,
        metalness: 0.0,
        clearcoat: 0.25,
        side: THREE.DoubleSide,
        emissive: '#3a0b08',
        emissiveIntensity: 0.15,
      })
    );
    const floretMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#8f6fd4', // delicate violet-blue tubular petals
        roughness: 0.55,
        metalness: 0.0,
        emissive: '#1e103d',
        emissiveIntensity: 0.2,
      })
    );

    // Base collar of reddish bracts visible right beneath the fruit (always clickable!)
    const collarBractGeo = registerGeo(buildTroughLeafGeometry(0.68, 0.22, 0.42, 0.04, 8, 2));
    const collarBractGroup = new THREE.Group();
    bungaGroup.add(collarBractGroup);
    for (let i = 0; i < 16; i++) {
      const a = i * goldenAngle;
      const b = new THREE.Mesh(collarBractGeo, redBractMat);
      b.position.set(Math.cos(a) * 0.22, -0.02 + (i / 16) * 0.14, Math.sin(a) * 0.22);
      b.rotation.order = 'YXZ';
      b.rotation.y = Math.PI / 2 - a;
      b.rotation.x = 1.05 - (i / 16) * 0.35;
      b.userData.partId = 'bunga';
      b.layers.enable(1);
      collarBractGroup.add(b);
    }

    // Full "Red Heart Stage" inflorescence cone (expands smoothly when Red Heart toggle is ON)
    const redHeartConeGroup = new THREE.Group();
    bungaGroup.add(redHeartConeGroup);

    const heartCore = new THREE.Mesh(
      registerGeo(new THREE.LatheGeometry([
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.36, 0.08),
        new THREE.Vector2(0.46, 0.36),
        new THREE.Vector2(0.41, 0.68),
        new THREE.Vector2(0.24, 0.98),
        new THREE.Vector2(0.01, 1.08),
      ], 20)),
      redBractMat
    );
    heartCore.userData.partId = 'bunga';
    heartCore.layers.enable(1);
    redHeartConeGroup.add(heartCore);

    // Spirally arranged crimson bracts & violet hermaphroditic florets (InstancedMesh)
    const floretCount = 112;
    const tinyBractGeo = registerGeo(new THREE.ConeGeometry(0.075, 0.22, 4));
    tinyBractGeo.rotateX(Math.PI * 0.42);
    const instBracts = new THREE.InstancedMesh(tinyBractGeo, redBractMat, floretCount);

    const tinyPetalGeo = registerGeo(new THREE.CylinderGeometry(0.032, 0.02, 0.14, 5));
    tinyPetalGeo.rotateX(Math.PI * 0.48);
    const instFlorets = new THREE.InstancedMesh(tinyPetalGeo, floretMat, floretCount);

    for (let i = 0; i < floretCount; i++) {
      const t = i / (floretCount - 1);
      const y = 0.08 + t * 0.88;
      const r = THREE.MathUtils.lerp(0.36, 0.46, Math.sin(t * Math.PI)) * (1 - 0.38 * t * t);
      const a = i * goldenAngle;

      _vA.set(Math.cos(a) * r, y, Math.sin(a) * r);
      _eulerTmp.set(-0.25 + t * 0.1, Math.PI / 2 - a, 0);
      _quatTmp.setFromEuler(_eulerTmp);
      _scaleTmp.setScalar(0.95 + (1 - t) * 0.25);
      _mat4Tmp.compose(_vA, _quatTmp, _scaleTmp);
      instBracts.setMatrixAt(i, _mat4Tmp);

      // Show blooming violet tubular florets predominantly along the lower/middle acropetal wave
      const bloomScale = t > 0.12 && t < 0.62 ? 1.05 : 0.01;
      _vB.set(Math.cos(a) * (r + 0.07), y + 0.03, Math.sin(a) * (r + 0.07));
      _scaleTmp.setScalar(bloomScale);
      _mat4Tmp.compose(_vB, _quatTmp, _scaleTmp);
      instFlorets.setMatrixAt(i, _mat4Tmp);
    }
    instBracts.instanceMatrix.needsUpdate = true;
    instFlorets.instanceMatrix.needsUpdate = true;
    instBracts.computeBoundingSphere();
    instFlorets.computeBoundingSphere();
    instBracts.userData.partId = 'bunga';
    instFlorets.userData.partId = 'bunga';
    instBracts.layers.enable(1);
    instFlorets.layers.enable(1);
    redHeartConeGroup.add(instBracts, instFlorets);

    // Mini crimson crown tuft atop Red Heart cone
    const miniHeartCrownGeo = registerGeo(buildTroughLeafGeometry(0.62, 0.13, 0.18, 0.025, 7, 2));
    for (let i = 0; i < 14; i++) {
      const a = i * goldenAngle;
      const mc = new THREE.Mesh(miniHeartCrownGeo, i < 6 ? redBractMat : propaguleLeafMat);
      mc.position.set(Math.cos(a) * 0.1, 0.96 + (i / 14) * 0.12, Math.sin(a) * 0.1);
      mc.rotation.order = 'YXZ';
      mc.rotation.y = Math.PI / 2 - a;
      mc.rotation.x = 0.65 - (i / 14) * 0.42;
      redHeartConeGroup.add(mc);
    }

    const bungaProxy = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.6, 12)),
      registerMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    bungaProxy.position.y = 0.25;
    bungaProxy.userData.partId = 'bunga';
    bungaProxy.layers.enable(1);
    bungaGroup.add(bungaProxy);

    // -----------------------------------------------------------------------
    // 5. BUAH — Syncarp Fruit Body + Golden Flesh Cutaway + Crown (Jambul)
    // -----------------------------------------------------------------------
    const buahGroup = new THREE.Group();
    buahGroup.userData.partId = 'buah';
    buahGroup.position.set(0, 2.74, 0);
    worldGroup.add(buahGroup);

    const fruitHeight = 1.9;
    const fruitInnerMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: 0.34,
        metalness: 0.0,
        clearcoat: 0.26,
        clearcoatRoughness: 0.28,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const fruitAxisMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#ebdaa2',
        roughness: 0.72,
        metalness: 0.0,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );
    const fruitletMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff', // tinted per instance
        roughness: 0.56,
        metalness: 0.0,
        clearcoat: 0.14,
        emissive: '#000000',
        emissiveIntensity: 0,
      })
    );

    const fruitProfile = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.54, 0.06),
      new THREE.Vector2(0.71, 0.34),
      new THREE.Vector2(0.74, 0.92),
      new THREE.Vector2(0.70, 1.48),
      new THREE.Vector2(0.52, 1.82),
      new THREE.Vector2(0.24, 1.92),
      new THREE.Vector2(0.01, 1.93),
    ];

    // Main static body covering ~252° (leaves a clean 108° cutaway wedge facing straight toward the front camera)
    const cutStart = Math.PI * 0.38;
    const cutSpan = Math.PI * 1.4;
    const mainFruitBody = new THREE.Mesh(
      registerGeo(new THREE.LatheGeometry(fruitProfile, 30, cutStart, cutSpan)),
      fruitInnerMat
    );
    mainFruitBody.castShadow = !isSoftwareGl;
    mainFruitBody.userData.partId = 'buah';
    mainFruitBody.layers.enable(1);
    buahGroup.add(mainFruitBody);

    // Cut radial flat faces revealing golden-yellow MD2 flesh & fused fruitlet boundaries
    const buildCutFaceShape = () => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0);
      for (const p of fruitProfile) {
        sh.lineTo(p.x, p.y);
      }
      sh.closePath();
      return sh;
    };
    const cutFaceGeo = registerGeo(new THREE.ShapeGeometry(buildCutFaceShape()));
    // Normalize UVs cleanly for fleshTex (0..0.75 x -> 0..1 u, 0..1.93 y -> 0..1 v)
    const cfPos = cutFaceGeo.attributes.position;
    const cfUv = cutFaceGeo.attributes.uv;
    for (let i = 0; i < cfPos.count; i++) {
      cfUv.setXY(i, cfPos.getX(i) / 0.74, cfPos.getY(i) / fruitHeight);
    }

    const cutFaceMat = registerMat(fruitInnerMat.clone());
    cutFaceMat.side = THREE.DoubleSide;

    const cutFaceA = new THREE.Mesh(cutFaceGeo, cutFaceMat);
    cutFaceA.rotation.y = cutStart - Math.PI / 2;
    cutFaceA.userData.partId = 'buah';
    cutFaceA.layers.enable(1);
    buahGroup.add(cutFaceA);

    const cutFaceB = new THREE.Mesh(cutFaceGeo, cutFaceMat);
    cutFaceB.rotation.y = cutStart + cutSpan - Math.PI / 2;
    cutFaceB.userData.partId = 'buah';
    cutFaceB.layers.enable(1);
    buahGroup.add(cutFaceB);

    // Thickened central fibrous axis (core) visible along the cutaway seam
    const centralAxis = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.14, 0.16, fruitHeight + 0.08, 16)),
      fruitAxisMat
    );
    centralAxis.position.y = fruitHeight * 0.49;
    centralAxis.userData.partId = 'buah';
    centralAxis.layers.enable(1);
    buahGroup.add(centralAxis);

    // Removable front wedge group (slides gracefully open when Flesh Cutaway is toggled ON)
    const fruitWedgeGroup = new THREE.Group();
    buahGroup.add(fruitWedgeGroup);

    const wedgeSpan = Math.PI * 2 - cutSpan;
    const wedgeCoreMesh = new THREE.Mesh(
      registerGeo(new THREE.LatheGeometry(fruitProfile, 16, cutStart + cutSpan, wedgeSpan)),
      fruitInnerMat
    );
    wedgeCoreMesh.castShadow = !isSoftwareGl;
    wedgeCoreMesh.userData.partId = 'buah';
    wedgeCoreMesh.layers.enable(1);
    fruitWedgeGroup.add(wedgeCoreMesh);

    const wedgeMidAngle = cutStart + cutSpan + wedgeSpan * 0.5;
    const wedgeSlideDir = new THREE.Vector3(Math.sin(wedgeMidAngle), 0.12, Math.cos(wedgeMidAngle)).normalize();

    // Beveled hexagonal-diamond fused fruitlets ("mata nanas") in phyllotactic spiral
    const fruitletGeo = registerGeo(buildFruitletGeometry());
    const bractTipGeo = registerGeo(new THREE.ConeGeometry(0.032, 0.11, 4));
    const bractTipMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: '#6e6a2e',
        roughness: 0.78,
        metalness: 0.0,
      })
    );

    const bodyFruitlets: { pos: THREE.Vector3; quat: THREE.Quaternion; scale: number; col: THREE.Color }[] = [];
    const wedgeFruitlets: { pos: THREE.Vector3; quat: THREE.Quaternion; scale: number; col: THREE.Color }[] = [];
    const eyeRand = mulberry32(1948); // Okimoto 1948!

    const eyeCount = 114;
    for (let i = 0; i < eyeCount; i++) {
      const t = i / (eyeCount - 1);
      const y = 0.14 + t * (fruitHeight - 0.28);
      const barrelR = THREE.MathUtils.lerp(0.68, 0.74, Math.sin(t * Math.PI)) * (1 - 0.14 * Math.pow(Math.abs(t - 0.48) * 2, 2));
      const theta = i * goldenAngle;

      // Match LatheGeometry angle convention: x = r * sin(phi), z = r * cos(phi)
      const phi = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const inWedge = phi >= cutStart + cutSpan || phi <= cutStart;

      const fx = Math.sin(phi) * (barrelR - 0.035);
      const fz = Math.cos(phi) * (barrelR - 0.035);
      const pos = new THREE.Vector3(fx, y, fz);

      const outNormal = new THREE.Vector3(Math.sin(phi), (t - 0.5) * 0.25, Math.cos(phi)).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), outNormal);

      // MD2 golden ripening gradient (rich golden amber base -> warm honey-olive upper)
      const hue = THREE.MathUtils.lerp(0.105, 0.145, t) + (eyeRand() - 0.5) * 0.014;
      const sat = THREE.MathUtils.lerp(0.84, 0.58, t) + (eyeRand() - 0.5) * 0.06;
      const lit = THREE.MathUtils.lerp(0.49, 0.40, t) + (eyeRand() - 0.5) * 0.05;
      const col = new THREE.Color().setHSL(hue, sat, lit);

      const sc = 0.88 + eyeRand() * 0.22;
      if (inWedge) wedgeFruitlets.push({ pos, quat, scale: sc, col });
      else bodyFruitlets.push({ pos, quat, scale: sc, col });
    }

    const buildFruitletInst = (items: typeof bodyFruitlets, parent: THREE.Group) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(fruitletGeo, fruitletMat, items.length);
      const tips = new THREE.InstancedMesh(bractTipGeo, bractTipMat, items.length);
      items.forEach((it, idx) => {
        _scaleTmp.setScalar(it.scale);
        _mat4Tmp.compose(it.pos, it.quat, _scaleTmp);
        inst.setMatrixAt(idx, _mat4Tmp);
        inst.setColorAt(idx, it.col);

        _vA.set(0, 0, 0.135 * it.scale).applyQuaternion(it.quat).add(it.pos);
        _scaleTmp.setScalar(it.scale);
        _mat4Tmp.compose(_vA, it.quat, _scaleTmp);
        tips.setMatrixAt(idx, _mat4Tmp);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      tips.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      tips.computeBoundingSphere();
      inst.castShadow = !isSoftwareGl;
      inst.userData.partId = 'buah';
      inst.layers.enable(1);
      parent.add(inst, tips);
    };

    buildFruitletInst(bodyFruitlets, buahGroup);
    buildFruitletInst(wedgeFruitlets, fruitWedgeGroup);

    // Crown (Jambul) atop the MD2 syncarp
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, fruitHeight - 0.04, 0);
    buahGroup.add(crownGroup);
    const crownLeafMat = registerMat(leafMat.clone());
    crownLeafMat.transparent = false;
    crownLeafMat.opacity = 1.0;
    const crownLeafGeo = registerGeo(buildTroughLeafGeometry(1.18, 0.19, 0.28, 0.045, 10, 3));
    for (let i = 0; i < 28; i++) {
      const t = i / 27;
      const a = i * goldenAngle;
      const cl = new THREE.Mesh(crownLeafGeo, crownLeafMat);
      cl.position.set(Math.cos(a) * THREE.MathUtils.lerp(0.24, 0.06, t), t * 0.22, Math.sin(a) * THREE.MathUtils.lerp(0.24, 0.06, t));
      cl.rotation.order = 'YXZ';
      cl.rotation.y = Math.PI / 2 - a;
      cl.rotation.x = THREE.MathUtils.lerp(1.08, 0.24, t);
      cl.scale.setScalar(THREE.MathUtils.lerp(0.95, 0.56, t));
      cl.castShadow = !isSoftwareGl;
      cl.userData.partId = 'buah';
      cl.layers.enable(1);
      crownGroup.add(cl);
    }

    // Smooth cutaway reveal caps on the moving wedge so no hollow interior shows
    const wedgeCapA = new THREE.Mesh(cutFaceGeo, cutFaceMat);
    wedgeCapA.rotation.y = cutStart - Math.PI / 2;
    wedgeCapA.userData.partId = 'buah';
    wedgeCapA.layers.enable(1);
    fruitWedgeGroup.add(wedgeCapA);
    const wedgeCapB = new THREE.Mesh(cutFaceGeo, cutFaceMat);
    wedgeCapB.rotation.y = cutStart + cutSpan - Math.PI / 2;
    wedgeCapB.userData.partId = 'buah';
    wedgeCapB.layers.enable(1);
    fruitWedgeGroup.add(wedgeCapB);

    // Leader lines & anchor dots are rendered in a crisp projected SVG overlay
    // (updated imperatively inside updateOverlayProjections).

    // -----------------------------------------------------------------------
    // Subtle Pre-Warm Compile on Real GPUs
    // -----------------------------------------------------------------------
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // -----------------------------------------------------------------------
    // Emissive Highlight Registry & Animation State
    // -----------------------------------------------------------------------
    const partEmissiveMap: Record<PartId, { mats: (THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial)[]; color: THREE.Color; baseIntensity: number }> = {
      akar: {
        mats: [rootPrimaryMat, rootSecondaryMat, rootAxillaryMat],
        color: new THREE.Color('#d49d56'),
        baseIntensity: 0.0,
      },
      batang: {
        mats: [stemOuterMat, stemCoreMat, propaguleLeafMat, slipLeafMat],
        color: new THREE.Color('#e0c470'),
        baseIntensity: 0.0,
      },
      daun: {
        mats: [leafMat],
        color: new THREE.Color('#5fb878'),
        baseIntensity: 0.0,
      },
      bunga: {
        mats: [redBractMat, floretMat],
        color: new THREE.Color('#e04b3e'),
        baseIntensity: 0.14,
      },
      buah: {
        mats: [fruitletMat, fruitInnerMat, cutFaceMat, fruitAxisMat, crownLeafMat],
        color: new THREE.Color('#f0ad28'),
        baseIntensity: 0.0,
      },
    };

    const subPartMatMap: Record<SubPartId, (THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial)[]> = {
      akar_serabut: [rootPrimaryMat, rootSecondaryMat],
      akar_aksilari: [rootAxillaryMat],
      teras_batang: [stemOuterMat, stemCoreMat],
      sulur_tanah: [propaguleLeafMat],
      sulur_tangkai: [slipLeafMat],
      jambul: [crownLeafMat],
      roset_daun: [leafMat],
      stomata_cam: [leafMat],
      jantung_merah: [redBractMat],
      kuntum_bunga: [floretMat],
      buah_majmuk: [fruitletMat],
      paksi_tengah: [fruitAxisMat],
      isi_kuning: [fruitInnerMat, cutFaceMat],
    };

    const allHighlightMats: (THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial)[] = [
      rootPrimaryMat,
      rootSecondaryMat,
      rootAxillaryMat,
      stemOuterMat,
      stemCoreMat,
      propaguleLeafMat,
      slipLeafMat,
      leafMat,
      crownLeafMat,
      redBractMat,
      floretMat,
      fruitletMat,
      fruitInnerMat,
      cutFaceMat,
      fruitAxisMat,
    ];
    const matBaseColors = new Map<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial, { color: THREE.Color; base: number }>();
    (Object.keys(partEmissiveMap) as PartId[]).forEach((pid) => {
      const entry = partEmissiveMap[pid];
      entry.mats.forEach((m) => {
        matBaseColors.set(m, { color: entry.color, base: entry.baseIntensity });
      });
    });
    const matGlowState = new Map<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial, number>();
    allHighlightMats.forEach((m) => matGlowState.set(m, matBaseColors.get(m)?.base ?? 0));

    let currentCutaway = 1.0; // 1 = open, 0 = closed front block
    let currentExplode = 0.0;
    let currentFleshCut = 0.0;
    let currentRedHeart = 0.0;

    let camTransitionActive = false;
    let verticalPanPending = 0.0;
    _camGoalPos.set(...OVERVIEW_CAMERA.pos);
    _camGoalTarget.set(...OVERVIEW_CAMERA.target);

    // Stop scripted camera glide the instant user drags/zooms/pans manually
    controls.addEventListener('start', () => {
      camTransitionActive = false;
      verticalPanPending = 0.0;
    });

    // -----------------------------------------------------------------------
    // Projection Helper for Crisp Bilingual DOM Pins, SVG Leaders & Depth Markers
    // -----------------------------------------------------------------------
    const updateOverlayProjections = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;

      const selectedId = stateRef.current.selectedPart;
      const hoveredId = stateRef.current.hoveredPart;

      for (let i = 0; i < PARTS.length; i++) {
        const p = PARTS[i];
        const el = pinElsRef.current[p.id];
        const svgRef = leaderSvgRefs.current[p.id];

        // Track exploded or red-heart shifted positions cleanly
        let px = p.pinAnchor[0];
        let py = p.pinAnchor[1];
        let pz = p.pinAnchor[2];
        let ax = p.labelOffset[0];
        let ay = p.labelOffset[1];
        let az = p.labelOffset[2];
        if (p.id === 'buah') {
          py += currentExplode * 1.15 + currentRedHeart * 2.15;
          ay += currentExplode * 1.15 + currentRedHeart * 1.5;
        } else if (p.id === 'bunga') {
          py += currentExplode * 0.55;
          ay += currentExplode * 0.55;
        } else if (p.id === 'akar') {
          py -= currentExplode * 0.35;
          ay -= currentExplode * 0.35;
        } else if (p.id === 'daun') {
          px += currentExplode * 0.45;
          ax += currentExplode * 0.7;
        } else if (p.id === 'batang') {
          py += currentExplode * 0.1;
          ay += currentExplode * 0.1;
        }

        const isFruitHidden = p.id === 'buah' && currentRedHeart > 0.78;

        // Project anchor dot (mesh side)
        _projVec.set(px, py, pz).project(camera);
        const anchorVis = _projVec.z >= -1 && _projVec.z <= 1;
        const dx = ((_projVec.x + 1) / 2) * w;
        const dy = ((-_projVec.y + 1) / 2) * h;

        // Project pin label position
        _projVec.set(ax, ay, az).project(camera);
        const labelVis = _projVec.z >= -1 && _projVec.z <= 1;
        const lx = ((_projVec.x + 1) / 2) * w;
        const ly = ((-_projVec.y + 1) / 2) * h;

        const visible = !isFruitHidden && labelVis;
        const isActive = selectedId === p.id;
        const isHovered = hoveredId === p.id;

        if (svgRef.group && svgRef.halo && svgRef.line && svgRef.dotRing && svgRef.dot) {
          const lineVis = visible && anchorVis;
          const x1 = dx.toFixed(1);
          const y1 = dy.toFixed(1);
          const x2 = lx.toFixed(1);
          const y2 = ly.toFixed(1);

          svgRef.halo.setAttribute('x1', x1);
          svgRef.halo.setAttribute('y1', y1);
          svgRef.halo.setAttribute('x2', x2);
          svgRef.halo.setAttribute('y2', y2);

          svgRef.line.setAttribute('x1', x1);
          svgRef.line.setAttribute('y1', y1);
          svgRef.line.setAttribute('x2', x2);
          svgRef.line.setAttribute('y2', y2);

          svgRef.dotRing.setAttribute('cx', x1);
          svgRef.dotRing.setAttribute('cy', y1);
          svgRef.dot.setAttribute('cx', x1);
          svgRef.dot.setAttribute('cy', y1);

          const strokeColor = isActive || isHovered ? p.accentHex : '#f5ecd8';
          svgRef.line.setAttribute('stroke', strokeColor);
          svgRef.line.setAttribute('stroke-width', isActive ? '1.85' : isHovered ? '1.65' : '1.4');
          svgRef.dot.setAttribute('fill', strokeColor);
          svgRef.dot.setAttribute('r', isActive ? '3.3' : '2.7');
          svgRef.dotRing.setAttribute('r', isActive ? '5.4' : '4.5');

          const lineOpacity = !lineVis
            ? '0'
            : selectedId
              ? isActive
                ? '1'
                : isHovered
                  ? '0.9'
                  : '0.26'
              : isHovered
                ? '1'
                : '0.86';
          svgRef.group.style.opacity = lineOpacity;
        }

        if (!el) continue;
        el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
      }

      // Active sub-part pinpoint marker right on the 3D specimen
      const subEl = subPinElRef.current;
      if (subEl) {
        const subId = stateRef.current.selectedSubPart;
        if (subId) {
          const { part, sub } = SUB_PART_MAP[subId];
          let sx = sub.anchor[0];
          let sy = sub.anchor[1];
          let sz = sub.anchor[2];
          if (part.id === 'buah' || subId === 'jambul') {
            sy += currentExplode * 1.15 + currentRedHeart * 2.15;
          } else if (part.id === 'bunga') {
            sy += currentExplode * 0.55;
          } else if (subId === 'akar_serabut') {
            sy -= currentExplode * 0.35;
          } else if (part.id === 'daun') {
            sx += currentExplode * 0.55;
          } else if (part.id === 'batang') {
            sy += currentExplode * 0.1;
          }
          _projVec.set(sx, sy, sz).project(camera);
          const vis = _projVec.z >= -1 && _projVec.z <= 1;
          const x = ((_projVec.x + 1) / 2) * w;
          const y = ((-_projVec.y + 1) / 2) * h;
          subEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          subEl.style.opacity = vis ? '1' : '0';
        } else {
          subEl.style.opacity = '0';
        }
      }

      // Peat soil cutaway depth markers (0 cm, 20 cm, 30 cm)
      const depthCoords: [keyof typeof depthElsRef.current, number][] = [
        ['d0', 0.0],
        ['d20', -2.0],
        ['d30', -3.0],
      ];
      for (const [key, yCoord] of depthCoords) {
        const dEl = depthElsRef.current[key];
        if (!dEl) continue;
        _projVec.set(-blockW / 2 - 0.16, yCoord, 0.04).project(camera);
        const vis = _projVec.z >= -1 && _projVec.z <= 1 && currentCutaway > 0.25;
        const x = ((_projVec.x + 1) / 2) * w;
        const y = ((-_projVec.y + 1) / 2) * h;
        dEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-100%, -50%)`;
        dEl.style.opacity = vis ? Math.min(1, currentCutaway).toFixed(2) : '0';
      }
    };

    // -----------------------------------------------------------------------
    // Coalesced On-Demand Render Loop + Software WebGL Fence Pacing
    // -----------------------------------------------------------------------
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const st = stateRef.current;

        const dampRate = isSoftwareGl ? 36 : 7.5;
        let stillMoving = false;

        // 1. Peat soil front cutaway
        const targetCutaway = st.peatCutaway ? 1.0 : 0.0;
        currentCutaway = THREE.MathUtils.damp(currentCutaway, targetCutaway, dampRate, dt);
        if (Math.abs(currentCutaway - targetCutaway) > 0.005) stillMoving = true;
        else currentCutaway = targetCutaway;

        frontSoil.visible = currentCutaway < 0.99;
        frontSoil.position.z = frontDepth / 2 + currentCutaway * 1.45;
        const fOp = 1 - currentCutaway;
        frontCutMaterials.forEach((m) => {
          m.opacity = fOp;
        });
        horizonLines.visible = currentCutaway > 0.08;
        zoneBar0_20.visible = currentCutaway > 0.08;
        zoneBar20_30.visible = currentCutaway > 0.08;

        // 2. Exploded morphology view
        const targetExplode = st.explodeAmount;
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, dampRate, dt);
        if (Math.abs(currentExplode - targetExplode) > 0.004) stillMoving = true;
        else currentExplode = targetExplode;

        // Fan leaves radially outward when exploding OR gently part front leaves when inspecting Batang
        const batangFocusOpen = st.selectedPart === 'batang' ? 1.0 : 0.0;
        const targetOpacity =
          st.selectedPart === 'batang'
            ? 0.42
            : st.redHeartStage
              ? 0.85
              : 1.0;
        leafMat.opacity = THREE.MathUtils.damp(leafMat.opacity, targetOpacity, dampRate, dt);
        if (Math.abs(leafMat.opacity - targetOpacity) > 0.01) stillMoving = true;

        for (const item of leafItems) {
          const frontSideFactor = Math.sin(item.angle) > 0.15 ? batangFocusOpen * 0.52 : 0;
          const openTotal = Math.max(currentExplode, frontSideFactor);
          const push = openTotal * THREE.MathUtils.lerp(1.25, 0.45, item.tierNorm);
          item.pivot.position.set(
            item.basePos.x + item.radialDir.x * push,
            item.basePos.y + currentExplode * 0.15,
            item.basePos.z + item.radialDir.z * push
          );
          item.pivot.rotation.x = item.baseRotX + openTotal * 0.28;
        }

        // Shift anatomical vertical layers cleanly in explode mode
        akarGroup.position.y = -currentExplode * 0.35;
        batangGroup.position.y = currentExplode * 0.1;

        // 3. Red Heart Stage toggle
        const targetRedHeart = st.redHeartStage ? 1.0 : 0.0;
        currentRedHeart = THREE.MathUtils.damp(currentRedHeart, targetRedHeart, dampRate, dt);
        if (Math.abs(currentRedHeart - targetRedHeart) > 0.005) stillMoving = true;
        else currentRedHeart = targetRedHeart;

        // In Red Heart Stage, the mature fruit smoothly glides upward & shrinks out so the crimson inflorescence takes center stage!
        buahGroup.position.y = 2.74 + currentExplode * 1.15 + currentRedHeart * 2.15;
        const fruitScale = Math.max(0.001, 1.0 - currentRedHeart * 0.99);
        buahGroup.scale.setScalar(fruitScale);
        buahGroup.visible = fruitScale > 0.03;

        bungaGroup.position.y = 2.66 + currentExplode * 0.55;
        redHeartConeGroup.scale.setScalar(THREE.MathUtils.lerp(0.18, 1.18, currentRedHeart));
        redHeartConeGroup.visible = currentRedHeart > 0.05 || st.selectedPart === 'bunga';

        // 4. Golden-Yellow Flesh Cutaway wedge
        const targetFlesh = st.fleshCutaway ? 1.0 : 0.0;
        currentFleshCut = THREE.MathUtils.damp(currentFleshCut, targetFlesh, dampRate, dt);
        if (Math.abs(currentFleshCut - targetFlesh) > 0.005) stillMoving = true;
        else currentFleshCut = targetFlesh;
        fruitWedgeGroup.position.copy(wedgeSlideDir).multiplyScalar(currentFleshCut * 0.92);
        fruitWedgeGroup.rotation.y = currentFleshCut * 0.22;

        // 5. Emissive rim lighting for active part or specific clicked sub-part
        let activeFocusLightIntensity = 0;
        const activeSubId = st.selectedSubPart;
        const activeSubMats = activeSubId ? new Set(subPartMatMap[activeSubId]) : null;

        for (const mat of allHighlightMats) {
          const meta = matBaseColors.get(mat);
          if (!meta) continue;
          let goal = meta.base;
          if (activeSubMats) {
            if (activeSubMats.has(mat)) {
              goal = activeSubId === 'kuntum_bunga' ? 0.92 : 0.78;
            }
          } else if (st.selectedPart && partEmissiveMap[st.selectedPart].mats.includes(mat)) {
            goal = 0.52;
          } else if (st.hoveredPart && partEmissiveMap[st.hoveredPart].mats.includes(mat)) {
            goal = 0.28;
          }
          const prev = matGlowState.get(mat) ?? meta.base;
          const next = THREE.MathUtils.damp(prev, goal, dampRate * 1.2, dt);
          if (Math.abs(next - goal) > 0.008) stillMoving = true;
          matGlowState.set(mat, next);
          mat.emissive.copy(meta.color);
          mat.emissiveIntensity = next;
        }

        if (activeSubId) {
          const { part, sub } = SUB_PART_MAP[activeSubId];
          activeFocusLightIntensity = 2.0;
          focusPointLight.color.set(activeSubId === 'kuntum_bunga' ? '#a584f0' : part.accentHex);
          focusPointLight.position.set(sub.anchor[0] * 1.4, sub.anchor[1] + 0.35, sub.anchor[2] * 1.4 + 1.05);
        } else if (st.selectedPart) {
          const p = PARTS.find((item) => item.id === st.selectedPart);
          if (p) {
            activeFocusLightIntensity = 1.65;
            focusPointLight.color.set(p.accentHex);
            focusPointLight.position.set(p.pinAnchor[0] * 1.6, p.pinAnchor[1] + 0.4, p.pinAnchor[2] * 1.6 + 1.2);
          }
        }
        focusPointLight.intensity = THREE.MathUtils.damp(focusPointLight.intensity, activeFocusLightIntensity, dampRate, dt);

        // 6. One-shot eased camera preset transitions (releases immediately on arrival or user input)
        if (camTransitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, dampRate * 0.9, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, dampRate * 0.9, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, dampRate * 0.9, dt);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, dampRate * 0.9, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, dampRate * 0.9, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, dampRate * 0.9, dt);

          if (
            camera.position.distanceTo(_camGoalPos) < 0.03 &&
            controls.target.distanceTo(_camGoalTarget) < 0.03
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            camTransitionActive = false;
          } else {
            stillMoving = true;
          }
        }

        // 7. Smooth vertical Y pan (moves camera and target together)
        if (Math.abs(verticalPanPending) > 0.0005) {
          const step =
            verticalPanPending - THREE.MathUtils.damp(verticalPanPending, 0, dampRate * 1.15, dt);
          const nextTargetY = THREE.MathUtils.clamp(controls.target.y + step, -3.2, 5.4);
          const applied = nextTargetY - controls.target.y;
          controls.target.y += applied;
          camera.position.y += applied;
          verticalPanPending -= step;
          if (Math.abs(verticalPanPending) <= 0.001 || Math.abs(applied) < 0.00001) {
            verticalPanPending = 0;
          } else {
            stillMoving = true;
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged) stillMoving = true;

        renderer.render(scene, camera);
        updateOverlayProjections();

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);

    const queueVerticalPan = (dy: number) => {
      camTransitionActive = false;
      verticalPanPending = THREE.MathUtils.clamp(verticalPanPending + dy, -3.5, 3.5);
      requestRender();
    };

    // Expose camera control actions to React callbacks
    sceneActionsRef.current = {
      focusPart: (partId: PartId) => {
        const part = PARTS.find((p) => p.id === partId);
        if (!part) return;
        verticalPanPending = 0;
        _camGoalPos.set(...part.cameraPos);
        _camGoalTarget.set(...part.cameraTarget);
        camTransitionActive = true;
        requestRender();
      },
      resetCamera: () => {
        verticalPanPending = 0;
        _camGoalPos.set(...OVERVIEW_CAMERA.pos);
        _camGoalTarget.set(...OVERVIEW_CAMERA.target);
        camTransitionActive = true;
        requestRender();
      },
      panVertical: queueVerticalPan,
      requestRender,
    };

    // -----------------------------------------------------------------------
    // Layer-1 Raycasting (Hover & Click Selection on Canvas)
    // -----------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;

    const getHitPartId = (clientX: number, clientY: number): PartId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(worldGroup.children, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData?.partId) {
            return obj.userData.partId as PartId;
          }
          obj = obj.parent;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 40) return;
      lastHoverCheck = now;
      const hit = getHitPartId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      if (hit !== stateRef.current.hoveredPart) {
        setHoveredPart(hit);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist > 6) return; // drag orbit, not click
      const hit = getHitPartId(e.clientX, e.clientY);
      if (hit) {
        selectPart(hit, true);
      }
    };

    // Shift + Scroll wheel smoothly pans camera & target vertically along Y
    const onShiftWheel = (e: WheelEvent) => {
      if (!e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      const rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (rawDelta === 0) return;
      const clamped = Math.sign(rawDelta) * Math.min(Math.abs(rawDelta), 120);
      queueVerticalPan(-clamped * 0.0085);
    };

    renderer.domElement.addEventListener('wheel', onShiftWheel, { passive: false, capture: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize Observer
    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // First draw
    requestRender();

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('wheel', onShiftWheel, { capture: true });
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [selectPart]);

  // -------------------------------------------------------------------------
  // Active Part Resolution for Inspector
  // -------------------------------------------------------------------------
  const activePartData = PARTS.find((p) => p.id === selectedPart) ?? PARTS[0];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0c1411] select-none">
      {/* Dedicated WebGL Mount Container (never unmounted by React UI state) */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full"
        aria-label="Interactive 3D MD2 Pineapple Morphology Scene"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0c1411] text-[#eef2ef] p-6">
          <div className="max-w-sm text-center border border-white/10 rounded-xl bg-[#111a16] p-6">
            <p className="font-display text-lg font-semibold mb-1">Konteks 3D Terhenti</p>
            <p className="text-xs text-[#9fb1a7] mb-4">WebGL rendering context was interrupted.</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-medium bg-[#e8a832] text-[#111a16] rounded-lg hover:bg-[#f0b94f] transition-colors"
            >
              Muat Semula / Reload
            </button>
          </div>
        </div>
      )}

      {/* Subtle Peat Cutaway Depth Ticks (quiet text only, no boxed badges) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div
          ref={(el) => {
            depthElsRef.current.d0 = el;
          }}
          className="absolute top-0 left-0 pr-1 text-[10px] font-mono-tech text-[#c9bfa8]/80 transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          0 cm
        </div>
        <div
          ref={(el) => {
            depthElsRef.current.d20 = el;
          }}
          className="absolute top-0 left-0 pr-1 text-[10px] font-mono-tech text-[#f2cb72]/90 transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          20 cm
        </div>
        <div
          ref={(el) => {
            depthElsRef.current.d30 = el;
          }}
          className="absolute top-0 left-0 pr-1 text-[10px] font-mono-tech text-[#bfa888]/85 transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          30 cm
        </div>
      </div>

      {/* High-Contrast Projected SVG Leader Lines & Anchor Dots */}
      <svg
        className="pointer-events-none absolute inset-0 z-10 w-full h-full overflow-hidden"
        aria-hidden="true"
      >
        {PARTS.map((part) => (
          <g
            key={part.id}
            ref={(el) => {
              leaderSvgRefs.current[part.id].group = el;
            }}
            style={{ opacity: 0, transition: 'opacity 140ms ease' }}
          >
            <line
              ref={(el) => {
                leaderSvgRefs.current[part.id].halo = el;
              }}
              stroke="rgba(10,16,13,0.82)"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <line
              ref={(el) => {
                leaderSvgRefs.current[part.id].line = el;
              }}
              stroke="#f5ecd8"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle
              ref={(el) => {
                leaderSvgRefs.current[part.id].dotRing = el;
              }}
              r="4.5"
              fill="rgba(10,16,13,0.9)"
            />
            <circle
              ref={(el) => {
                leaderSvgRefs.current[part.id].dot = el;
              }}
              r="2.7"
              fill="#f5ecd8"
            />
          </g>
        ))}
      </svg>

      {/* 5 Subtle Clickable 3D Pins with Stacked Bilingual Labels */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {PARTS.map((part) => {
          const isActive = selectedPart === part.id;
          const isHover = hoveredPart === part.id;
          return (
            <button
              key={part.id}
              ref={(el) => {
                pinElsRef.current[part.id] = el;
              }}
              type="button"
              onClick={() => selectPart(part.id, true)}
              onMouseEnter={() => setHoveredPart(part.id)}
              onMouseLeave={() => setHoveredPart((prev) => (prev === part.id ? null : prev))}
              style={{
                opacity: 0,
                borderColor: isActive
                  ? part.accentHex
                  : isHover
                    ? 'rgba(255,255,255,0.34)'
                    : 'rgba(255,255,255,0.14)',
              }}
              className={`absolute top-0 left-0 px-3 py-1.5 rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a832] cursor-pointer ${
                isActive
                  ? 'bg-[#16221d]/95 shadow-lg'
                  : 'bg-[#0e1713]/88 hover:bg-[#14201b]/95'
              }`}
            >
              <BilingualLabel
                ms={part.labelMs}
                en={part.labelEn}
                msClass="text-[12px] font-semibold text-[#f1f5f2] leading-tight"
                enClass="text-[10px] text-[#9eb0a5] leading-tight"
                align="center"
              />
            </button>
          );
        })}
      </div>

      {/* Active Sub-Part Pinpoint Marker on 3D Model */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div
          ref={subPinElRef}
          className="absolute top-0 left-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full border bg-[#0e1713]/92 shadow-lg transition-opacity duration-150"
          style={{
            opacity: 0,
            borderColor: selectedSubPart ? SUB_PART_MAP[selectedSubPart].part.accentHex : 'rgba(255,255,255,0.2)',
          }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: selectedSubPart ? SUB_PART_MAP[selectedSubPart].part.accentHex : '#e8a832',
            }}
          />
          {selectedSubPart && (
            <BilingualLabel
              ms={SUB_PART_MAP[selectedSubPart].sub.nameMs}
              en={SUB_PART_MAP[selectedSubPart].sub.nameEn}
              msClass="text-[11px] font-semibold text-[#f5f8f6] leading-tight"
              enClass="text-[9px] text-[#a6b6ad] leading-tight"
            />
          )}
        </div>
      </div>

      {/* Top-Left: Minimal Title Only */}
      <header className="pointer-events-none absolute top-6 left-6 z-20">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#f2f5f3] leading-none">
          Nanas MD2
        </h1>
        <p className="mt-1 text-xs text-[#91a399] leading-none">
          MD2 Pineapple
        </p>
      </header>

      {/* Top-Right: Single Reset Button */}
      <div className="absolute top-6 right-6 z-20">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/12 bg-[#101915]/90 text-[#e4ece7] hover:text-white hover:border-[#e8a832]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a832]"
          title="Reset Camera (R)"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#e8a832] shrink-0" />
          <BilingualLabel
            ms="Set Semula"
            en="Reset"
            msClass="text-[11px] font-medium text-[#eef2ef] leading-none"
            enClass="text-[9px] text-[#8ea095] leading-tight"
          />
        </button>
      </div>

      {/* Right-Side Compact Info Card (Sub-Parts Only, Zero Paragraphs) */}
      <aside
        aria-label="Anatomical Part Details"
        className={`absolute top-[78px] right-6 z-20 w-[min(320px,calc(100vw-48px))] flex flex-col rounded-xl border border-white/12 bg-[#0f1814]/94 shadow-2xl transition-all duration-200 ease-out ${
          toolsOpen ? 'max-h-[calc(100vh-355px)]' : 'max-h-[calc(100vh-170px)]'
        } ${
          inspectorOpen && selectedPart
            ? 'opacity-100 translate-x-0 pointer-events-auto'
            : 'opacity-0 translate-x-4 pointer-events-none'
        }`}
      >
        {/* Header: Stacked Bilingual Title + Compact Stat Subline */}
        <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 border-b border-white/8">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h2 className="font-display text-lg font-semibold text-[#f3f6f4] leading-tight">
                {activePartData.labelMs}
              </h2>
              <span
                className="text-[11px] font-mono-tech font-medium"
                style={{ color: activePartData.accentHex }}
              >
                {activePartData.subtitleMs}
              </span>
            </div>
            <p className="text-[11px] text-[#96a99e] leading-tight mt-0.5">
              {activePartData.labelEn}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setInspectorOpen(false);
              setSelectedSubPart(null);
            }}
            className="p-1 -mr-1 rounded-lg text-[#95a89d] hover:text-white hover:bg-white/8 transition-colors cursor-pointer shrink-0"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clickable Sub-Part List (Stacked Name + Tiny 1-Line Function) */}
        <div className="overflow-y-auto botanical-scroll p-2 space-y-1">
          {activePartData.subParts.map((sub) => {
            const isSubActive = selectedSubPart === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => selectSubPart(sub)}
                style={{
                  borderColor: isSubActive ? activePartData.accentHex : 'transparent',
                }}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                  isSubActive
                    ? 'bg-[#1a2923] shadow-sm'
                    : 'bg-transparent hover:bg-white/6'
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-[12px] font-semibold text-[#f1f5f2] leading-tight">
                    {sub.nameMs}
                  </span>
                  <span className="text-[10px] text-[#98aba0] leading-tight">
                    {sub.nameEn}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#d5e0d9] leading-tight">
                  {sub.fnMs}
                </p>
                <p className="text-[10px] text-[#83968b] leading-tight">
                  {sub.fnEn}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Bottom Bar: Single Slim Row (Prev + 5 Parts + Next + Collapsed Tools Popover) */}
      <nav
        aria-label="Part navigation"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-32px)]"
      >
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl border border-white/12 bg-[#0f1814]/94 shadow-2xl">
          <button
            type="button"
            onClick={() => stepPart(-1)}
            className="p-2 rounded-lg text-[#b3c3b9] hover:text-white hover:bg-white/8 transition-colors cursor-pointer shrink-0"
            aria-label="Previous part"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {PARTS.map((p) => {
              const active = selectedPart === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPart(p.id, true)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#1c2c25] text-white border-white/20'
                      : 'border-transparent text-[#98aba0] hover:text-[#eef2ef] hover:bg-white/6'
                  }`}
                >
                  <BilingualLabel
                    ms={p.labelMs}
                    en={p.labelEn}
                    msClass="text-[11px] font-semibold leading-tight"
                    enClass="text-[9px] text-[#8ea095] leading-tight"
                    align="center"
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepPart(1)}
            className="p-2 rounded-lg text-[#b3c3b9] hover:text-white hover:bg-white/8 transition-colors cursor-pointer shrink-0"
            aria-label="Next part"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="mx-1 h-7 w-px bg-white/10 shrink-0" aria-hidden="true" />

          {/* Single Collapsed Tools Popover */}
          <div ref={toolsRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                toolsOpen
                  ? 'border-[#e8a832]/65 bg-[#e8a832]/14 text-[#f5d78c]'
                  : 'border-transparent text-[#c8d4cd] hover:text-white hover:bg-white/8'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <BilingualLabel
                ms="Alat"
                en="Tools"
                msClass="text-[11px] font-medium leading-tight"
                enClass="text-[9px] text-[#8ea095] leading-tight"
              />
            </button>

            {toolsOpen && (
              <div className="absolute bottom-[calc(100%+12px)] right-0 w-64 rounded-xl border border-white/14 bg-[#0f1814]/97 shadow-2xl p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => setPeatCutaway((v) => !v)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    peatCutaway
                      ? 'border-[#e8a832]/55 bg-[#e8a832]/12 text-[#f5d78c]'
                      : 'border-transparent text-[#d0dcd4] hover:bg-white/6'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <BilingualLabel
                      ms="Tanah Gambut"
                      en="Peat Cutaway"
                      msClass="text-[11px] font-medium leading-tight"
                      enClass="text-[9px] text-[#92a49a] leading-tight"
                    />
                  </span>
                  <span className="text-[10px] font-mono-tech uppercase">
                    {peatCutaway ? 'On' : 'Off'}
                  </span>
                </button>

                <div
                  className={`rounded-lg border px-3 py-2 transition-colors ${
                    explodeAmount > 0.05
                      ? 'border-[#5fb878]/50 bg-[#5fb878]/10 text-[#b8e8c4]'
                      : 'border-transparent text-[#d0dcd4]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExplodeAmount((v) => (v > 0.25 ? 0 : 1))}
                    className="w-full flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Expand className="w-3.5 h-3.5 shrink-0" />
                      <BilingualLabel
                        ms="Belah"
                        en="Explode"
                        msClass="text-[11px] font-medium leading-tight"
                        enClass="text-[9px] text-[#92a49a] leading-tight"
                      />
                    </span>
                    <span className="text-[10px] font-mono-tech uppercase">
                      {explodeAmount > 0.05 ? `${Math.round(explodeAmount * 100)}%` : 'Off'}
                    </span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explodeAmount}
                    onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                    aria-label="Explode Amount"
                    className="botanical-slider w-full mt-2"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setRedHeartStage((v) => !v)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    redHeartStage
                      ? 'border-[#d45248]/60 bg-[#d45248]/15 text-[#f7b8b3]'
                      : 'border-transparent text-[#d0dcd4] hover:bg-white/6'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Flower2 className="w-3.5 h-3.5 shrink-0" />
                    <BilingualLabel
                      ms="Jantung Merah"
                      en="Red Heart"
                      msClass="text-[11px] font-medium leading-tight"
                      enClass="text-[9px] text-[#92a49a] leading-tight"
                    />
                  </span>
                  <span className="text-[10px] font-mono-tech uppercase">
                    {redHeartStage ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (redHeartStage) setRedHeartStage(false);
                    setFleshCutaway((v) => !v);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    fleshCutaway && !redHeartStage
                      ? 'border-[#e8a832]/55 bg-[#e8a832]/12 text-[#f6d98a]'
                      : 'border-transparent text-[#d0dcd4] hover:bg-white/6'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Scissors className="w-3.5 h-3.5 shrink-0" />
                    <BilingualLabel
                      ms="Isi Buah"
                      en="Flesh Cut"
                      msClass="text-[11px] font-medium leading-tight"
                      enClass="text-[9px] text-[#92a49a] leading-tight"
                    />
                  </span>
                  <span className="text-[10px] font-mono-tech uppercase">
                    {fleshCutaway && !redHeartStage ? 'On' : 'Off'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
