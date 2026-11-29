import * as THREE from 'three';
import { StationId } from '../types/mpi';
import {
  createContactShadowTexture,
  createCylinderScaleTexture,
  createGrassTexture,
  createRulerTexture,
  createSignboardTexture,
  createWoodTexture,
} from './textures';

/**
 * Deterministic terrain height function so every tree, rock, station, and the avatar
 * sits flush on the ground (`groundHeightAt(x, z)`) with zero floating objects.
 */
export function getGroundHeight(x: number, z: number): number {
  // Flat central exploration clearing & river channel dip along x ≈ -4..+2
  const riverCenter = -2.2 + Math.sin(z * 0.14) * 2.2;
  const distToRiver = Math.abs(x - riverCenter);
  const riverDip = distToRiver < 3.4 ? -0.65 * Math.cos((distToRiver / 3.4) * (Math.PI / 2)) : 0;

  // Keep station clearings gently leveled
  const radialDist = Math.hypot(x, z);
  const hillFactor = Math.max(0, (radialDist - 15) / 24);
  const gentleHills =
    (Math.sin(x * 0.11) * Math.cos(z * 0.1) * 1.4 + Math.cos(x * 0.06 + z * 0.08) * 1.1) *
    Math.min(1.6, hillFactor * 2.2);

  return Math.max(-0.65, riverDip + gentleHills);
}

export interface RangerAvatarRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  bodyGroup: THREE.Group;
}

/**
 * Composite 10-part Penjaga Alam Avatar (bottom-center grounded at y = 0).
 */
export function createRangerAvatar(shadowTex: THREE.CanvasTexture): RangerAvatarRig {
  const group = new THREE.Group();

  // Contact shadow disc
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.85, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.05 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.6, metalness: 0.0 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.2 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x78552b, roughness: 0.75, metalness: 0.05 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.85 });

  // Left & Right Legs (pivoted at hip y = 0.72)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.72, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.56, 12), pantsMat);
    thigh.position.y = -0.28;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.28), bootMat);
    boot.position.set(0, -0.62, 0.04);
    boot.castShadow = true;
    legPivot.add(thigh, boot);
    return legPivot;
  };

  const leftLeg = makeLeg(-0.16);
  const rightLeg = makeLeg(0.16);
  group.add(leftLeg, rightLeg);

  // Upper body group
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.72;
  group.add(bodyGroup);

  // Torso (ranger vest)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.68, 14), tunicMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Belt & brass buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 14), bootMat);
  belt.position.y = 0.08;
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.09, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 })
  );
  buckle.position.set(0, 0.08, 0.23);
  bodyGroup.add(belt, buckle);

  // Backpack (satchel for measurement tools)
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.2), strapMat);
  pack.position.set(0, 0.36, -0.26);
  pack.castShadow = true;
  bodyGroup.add(pack);

  // Head + Eyes + Ranger Hat
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), skinMat);
  head.position.y = 0.88;
  head.castShadow = true;
  bodyGroup.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
  leftEye.position.set(-0.08, 0.9, 0.19);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
  rightEye.position.set(0.08, 0.9, 0.19);
  bodyGroup.add(leftEye, rightEye);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.04, 20), hatMat);
  hatBrim.position.y = 1.04;
  hatBrim.castShadow = true;
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.18, 16), hatMat);
  hatCrown.position.y = 1.14;
  const hatEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), visorMat);
  hatEmblem.position.set(0, 1.13, 0.21);
  bodyGroup.add(hatBrim, hatCrown, hatEmblem);

  // Arms
  const makeArm = (xOffset: number, withScanner: boolean) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.6, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.48, 10), tunicMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    hand.position.y = -0.48;
    armPivot.add(sleeve, hand);
    if (withScanner) {
      const scannerBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.2), visorMat);
      scannerBody.position.set(0, -0.5, 0.1);
      armPivot.add(scannerBody);
    }
    return armPivot;
  };

  const leftArm = makeArm(-0.33, false);
  const rightArm = makeArm(0.33, true);
  bodyGroup.add(leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm, bodyGroup };
}

export interface InteractiveStationHandles {
  id: StationId;
  root: THREE.Group;
  beaconRing: THREE.Mesh;
  hitProxy: THREE.Mesh;
  // Station-specific animated sub-parts
  bridgeRepairPlank?: THREE.Mesh;
  balanceBeam?: THREE.Group;
  waterColumn?: THREE.Mesh;
  submergedRock?: THREE.Mesh;
  windmillBlades?: THREE.Group;
  towerCrystal?: THREE.Mesh;
  towerSolar?: THREE.Group;
}

export interface WorldHandles {
  stations: Record<StationId, InteractiveStationHandles>;
  riverMesh: THREE.Mesh;
  disposables: Array<{ dispose: () => void }>;
}

export function buildNatureWorld(
  scene: THREE.Scene,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): WorldHandles {
  const disposables: Array<{ dispose: () => void }> = [];

  const grassTex = createGrassTexture(maxAnisotropy);
  const woodTex = createWoodTexture(maxAnisotropy, '#7c4d2b');
  const darkWoodTex = createWoodTexture(maxAnisotropy, '#52341e');
  const rulerTex = createRulerTexture(maxAnisotropy);
  const cylScaleTex = createCylinderScaleTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  disposables.push(grassTex, woodTex, darkWoodTex, rulerTex, cylScaleTex, shadowTex);

  // 1. Extended Rolling Terrain (never boxed in floating walls!)
  const terrainGeo = new THREE.PlaneGeometry(110, 110, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, getGroundHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.92,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);
  disposables.push(terrainGeo, terrainMat);

  // 2. Winding River Strip with animated vertex ripple
  const riverGeo = new THREE.PlaneGeometry(6.8, 96, 18, 64);
  riverGeo.rotateX(-Math.PI / 2);
  const rPos = riverGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const z = rPos.getZ(i);
    const curveX = -2.2 + Math.sin(z * 0.14) * 2.2;
    rPos.setX(i, x + curveX);
    rPos.setY(i, -0.28);
  }
  riverGeo.computeVertexNormals();
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.14,
    metalness: 0.35,
    transparent: true,
    opacity: 0.86,
  });
  const riverMesh = new THREE.Mesh(riverGeo, riverMat);
  riverMesh.receiveShadow = true;
  scene.add(riverMesh);
  disposables.push(riverGeo, riverMat);

  // 3. Instanced Pine Trees & Rocks along outer perimeter & groves (> 60 trees!)
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 2.2, 8);
  trunkGeo.translate(0, 1.1, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9, metalness: 0.02 });
  const foliageGeo = new THREE.ConeGeometry(1.55, 3.8, 9);
  foliageGeo.translate(0, 3.4, 0);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1e6b43, roughness: 0.82, metalness: 0.02 });

  const treeCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < 84; i++) {
    const angle = (i / 84) * Math.PI * 2 + (i % 3) * 0.12;
    const ring = i < 44 ? 21 + (i % 5) * 2.5 : 31 + (i % 6) * 2.2;
    const tx = Math.cos(angle) * ring + Math.sin(i * 1.7) * 1.8;
    const tz = Math.sin(angle) * ring + Math.cos(i * 2.1) * 1.8;
    const riverDist = Math.abs(tx - (-2.2 + Math.sin(tz * 0.14) * 2.2));
    if (riverDist < 4.8) continue;
    treeCoords.push([tx, getGroundHeight(tx, tz), tz]);
  }

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const foliage = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCoords.length);
  trunks.castShadow = !isSoftwareGl;
  foliage.castShadow = !isSoftwareGl;
  foliage.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  treeCoords.forEach(([x, y, z], idx) => {
    const s = 0.85 + ((idx * 17) % 30) / 100; // ±15% natural scale variation
    dummy.position.set(x, y, z);
    dummy.rotation.y = (idx * 1.37) % (Math.PI * 2);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);
    foliage.setMatrixAt(idx, dummy.matrix);
    tintColor.setHSL(0.38 + ((idx % 7) - 3) * 0.012, 0.52, 0.25 + (idx % 4) * 0.03);
    foliage.setColorAt(idx, tintColor);
  });
  trunks.instanceMatrix.needsUpdate = true;
  foliage.instanceMatrix.needsUpdate = true;
  if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  foliage.computeBoundingSphere();
  scene.add(trunks, foliage);
  disposables.push(trunkGeo, trunkMat, foliageGeo, foliageMat);

  // Instanced Boulders along riverbanks & hills
  const rockGeo = new THREE.DodecahedronGeometry(0.65, 1);
  rockGeo.translate(0, 0.32, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, metalness: 0.08 });
  const rockCount = 38;
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rocks.castShadow = !isSoftwareGl;
  rocks.receiveShadow = true;
  for (let i = 0; i < rockCount; i++) {
    const z = -22 + (i / rockCount) * 44;
    const riverX = -2.2 + Math.sin(z * 0.14) * 2.2;
    const side = i % 2 === 0 ? 3.5 : -3.5;
    const rx = riverX + side + Math.sin(i * 3.1) * 0.8;
    const ry = getGroundHeight(rx, z);
    const s = 0.65 + (i % 5) * 0.18;
    dummy.position.set(rx, ry - 0.1, z);
    dummy.rotation.set(i * 0.4, i * 1.1, 0);
    dummy.scale.set(s * 1.2, s * 0.75, s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
    tintColor.setHSL(0.6, 0.08, 0.42 + (i % 4) * 0.04);
    rocks.setColorAt(i, tintColor);
  }
  rocks.instanceMatrix.needsUpdate = true;
  if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
  rocks.computeBoundingSphere();
  scene.add(rocks);
  disposables.push(rockGeo, rockMat);

  // Shared materials for 4 stations
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.04 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.85, metalness: 0.04 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
  disposables.push(woodMat, darkWoodMat, steelMat, brassMat);

  const makeStationBeacon = (colorHex: number, title: string, subtitle: string, hexStr: string) => {
    const ringGeo = new THREE.TorusGeometry(2.1, 0.07, 10, 42);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.4,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.12;

    // Wooden signpost beside station
    const postGroup = new THREE.Group();
    postGroup.position.set(-2.3, 0, 1.6);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), darkWoodMat);
    pole.position.y = 1.1;
    pole.castShadow = true;
    const signTex = createSignboardTexture(maxAnisotropy, title, subtitle, hexStr);
    const boardMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5, metalness: 0.1 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 0.12), boardMat);
    board.position.y = 2.15;
    board.castShadow = true;
    postGroup.add(pole, board);

    // Simplified collision proxy for fast raycasting (layer 1)
    const proxyGeo = new THREE.BoxGeometry(4.6, 4.2, 4.6);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.y = 2.0;
    proxy.layers.enable(1);

    disposables.push(ringGeo, ringMat, signTex, boardMat, proxyGeo, proxyMat);
    return { ring, postGroup, proxy };
  };

  // ==================== POS 1: JEMBATAN KAYU (PANJANG & SATUAN BAKU) ====================
  const pos1Root = new THREE.Group();
  const p1x = -10;
  const p1z = 6;
  pos1Root.position.set(p1x, getGroundHeight(p1x, p1z), p1z);
  const b1 = makeStationBeacon(0xf59e0b, 'POS 1: JEMBATAN', 'Panjang & Satuan SI', '#f59e0b');
  pos1Root.add(b1.ring, b1.postGroup, b1.proxy);

  // Composite bridge structure (2 abutment piers + side rails + animated repair plank + ruler bar)
  const leftPier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 2.4), darkWoodMat);
  leftPier.position.set(-1.7, 0.35, 0);
  leftPier.castShadow = true;
  leftPier.receiveShadow = true;

  const rightPier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 2.4), darkWoodMat);
  rightPier.position.set(1.7, 0.35, 0);
  rightPier.castShadow = true;
  rightPier.receiveShadow = true;

  // Support beams spanning the gap
  for (const zOff of [-0.85, 0.85]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 0.2), darkWoodMat);
    beam.position.set(0, 0.62, zOff);
    beam.castShadow = true;
    pos1Root.add(beam);
  }

  // Interactive 3D Yellow Ruler Bar next to the gap
  const rulerMat = new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.35, metalness: 0.15 });
  const rulerMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.45), rulerMat);
  rulerMesh.position.set(0, 0.76, 1.45);
  rulerMesh.castShadow = true;
  disposables.push(rulerMat);

  // Repair Plank (initially elevated/tilted aside, slides smoothly into place y = 0.74 when Pos 1 completed!)
  const bridgeRepairPlank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 2.2), woodMat);
  bridgeRepairPlank.position.set(0, 1.9, -1.6);
  bridgeRepairPlank.rotation.z = 0.18;
  bridgeRepairPlank.castShadow = true;

  // Boundary measurement stakes
  for (const sx of [-1.0, 1.0]) {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 8), brassMat);
    stake.position.set(sx, 0.7, 1.25);
    stake.castShadow = true;
    pos1Root.add(stake);
  }

  pos1Root.add(leftPier, rightPier, rulerMesh, bridgeRepairPlank);
  b1.proxy.userData.stationId = 'pos1';
  scene.add(pos1Root);

  // ==================== POS 2: STASIUN HIDROLOGI (BESARAN POKOK & NERACA) ====================
  const pos2Root = new THREE.Group();
  const p2x = 11;
  const p2z = 5;
  pos2Root.position.set(p2x, getGroundHeight(p2x, p2z), p2z);
  const b2 = makeStationBeacon(0x06b6d4, 'POS 2: HIDROLOGI', 'Besaran Pokok & Neraca', '#06b6d4');
  pos2Root.add(b2.ring, b2.postGroup, b2.proxy);

  // Field Research Table (legs + tabletop)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.8), woodMat);
  tableTop.position.set(0, 1.05, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  pos2Root.add(tableTop);
  for (const [lx, lz] of [[-1.35, -0.7], [1.35, -0.7], [-1.35, 0.7], [1.35, 0.7]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 1.05, 8), darkWoodMat);
    leg.position.set(lx, 0.52, lz);
    leg.castShadow = true;
    pos2Root.add(leg);
  }

  // 3D Balance Scale (Neraca Lengan) on table
  const scaleStand = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 1.15, 12), steelMat);
  scaleStand.position.set(-0.4, 1.7, 0);
  scaleStand.castShadow = true;

  const balanceBeam = new THREE.Group();
  balanceBeam.position.set(-0.4, 2.25, 0);
  balanceBeam.rotation.z = 0.22; // Initially tilted until balanced!
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.1), brassMat);
  const leftPan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.08, 16), steelMat);
  leftPan.position.set(-0.78, -0.35, 0);
  const rightPan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.08, 16), steelMat);
  rightPan.position.set(0.78, -0.35, 0);
  // Sample river stone on left pan
  const sampleStone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
  );
  sampleStone.position.set(-0.78, -0.2, 0);
  balanceBeam.add(beamBar, leftPan, rightPan, sampleStone);

  // 3D Thermometer stand beside scale
  const thermoBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.1, 0.08), steelMat);
  thermoBack.position.set(0.95, 1.68, -0.2);
  const thermoTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, roughness: 0.25 })
  );
  thermoTube.position.set(0.95, 1.68, -0.14);

  pos2Root.add(scaleStand, balanceBeam, thermoBack, thermoTube);
  b2.proxy.userData.stationId = 'pos2';
  scene.add(pos2Root);

  // ==================== POS 3: KEBUN KONSERVASI (BESARAN TURUNAN & GELAS UKUR) ====================
  const pos3Root = new THREE.Group();
  const p3x = 10;
  const p3z = -10;
  pos3Root.position.set(p3x, getGroundHeight(p3x, p3z), p3z);
  const b3 = makeStationBeacon(0x10b981, 'POS 3: KONSERVASI', 'Turunan & Gelas Ukur', '#10b981');
  pos3Root.add(b3.ring, b3.postGroup, b3.proxy);

  // Soil Nursery Bed with 4 boundary meter stakes
  const soilBed = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.22, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 })
  );
  soilBed.position.set(-0.6, 0.11, -0.6);
  soilBed.receiveShadow = true;
  pos3Root.add(soilBed);

  // Lab Pedestal + 3D Graduated Cylinder (Gelas Ukur)
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 1.0, 12), darkWoodMat);
  ped.position.set(1.65, 0.5, 0.6);
  ped.castShadow = true;
  pos3Root.add(ped);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 0.5,
    map: cylScaleTex,
    depthWrite: false,
  });
  const cylinderGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.35, 22, 1, true), glassMat);
  cylinderGlass.position.set(1.65, 1.68, 0.6);
  cylinderGlass.renderOrder = 3;

  const waterColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 1.0, 20),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, transparent: true, opacity: 0.78 })
  );
  waterColumn.position.set(1.65, 1.02, 0.6);
  waterColumn.scale.y = 0.45; // 40 mL default

  const submergedRock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
  );
  submergedRock.position.set(1.65, 2.55, 0.6);

  // Spinning Windmill / Anemometer Tower (Kecepatan Angin)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.3, 10), steelMat);
  mast.position.set(-1.6, 1.65, -1.6);
  mast.castShadow = true;
  const windmillBlades = new THREE.Group();
  windmillBlades.position.set(-1.6, 3.2, -1.45);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), brassMat);
  windmillBlades.add(hub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.04), steelMat);
    const angle = (i * Math.PI * 2) / 3;
    blade.position.set(Math.sin(angle) * 0.52, Math.cos(angle) * 0.52, 0);
    blade.rotation.z = -angle;
    windmillBlades.add(blade);
  }

  pos3Root.add(cylinderGlass, waterColumn, submergedRock, mast, windmillBlades);
  disposables.push(glassMat);
  b3.proxy.userData.stationId = 'pos3';
  scene.add(pos3Root);

  // ==================== POS 4: MENARA PENJAGA ALAM (EVALUASI & KRISTAL) ====================
  const pos4Root = new THREE.Group();
  const p4x = -9;
  const p4z = -11;
  pos4Root.position.set(p4x, getGroundHeight(p4x, p4z), p4z);
  const b4 = makeStationBeacon(0x8b5cf6, 'POS 4: MENARA', 'Aplikasi & Evaluasi', '#8b5cf6');
  pos4Root.add(b4.ring, b4.postGroup, b4.proxy);

  // Stone Base Platform
  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.35, 0.5, 8), rockMat);
  towerBase.position.y = 0.25;
  towerBase.receiveShadow = true;
  towerBase.castShadow = true;

  // 4 Timber Pillars + Upper Deck + Roof
  for (const [px, pz] of [[-1.0, -1.0], [1.0, -1.0], [-1.0, 1.0], [1.0, 1.0]]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 3.2, 8), darkWoodMat);
    pillar.position.set(px, 2.1, pz);
    pillar.castShadow = true;
    pos4Root.add(pillar);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.2, 2.7), woodMat);
  deck.position.y = 3.6;
  deck.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.35, 4), tunicMatForRoof());
  roof.position.y = 4.95;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  // Rotating Solar Dish
  const towerSolar = new THREE.Group();
  towerSolar.position.set(1.65, 3.95, 0);
  const solarPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.06, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.7 })
  );
  solarPanel.rotation.z = 0.45;
  towerSolar.add(solarPanel);

  // Central Energy Crystal (glows bright emerald when Pos 4 / KKM 75 is cleared)
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.3,
  });
  const towerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
  towerCrystal.position.set(0, 4.25, 0);
  disposables.push(crystalMat);

  pos4Root.add(towerBase, deck, roof, towerSolar, towerCrystal);
  b4.proxy.userData.stationId = 'pos4';
  scene.add(pos4Root);

  function tunicMatForRoof() {
    const m = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.7, metalness: 0.08 });
    disposables.push(m);
    return m;
  }

  return {
    stations: {
      pos1: {
        id: 'pos1',
        root: pos1Root,
        beaconRing: b1.ring,
        hitProxy: b1.proxy,
        bridgeRepairPlank,
      },
      pos2: {
        id: 'pos2',
        root: pos2Root,
        beaconRing: b2.ring,
        hitProxy: b2.proxy,
        balanceBeam,
      },
      pos3: {
        id: 'pos3',
        root: pos3Root,
        beaconRing: b3.ring,
        hitProxy: b3.proxy,
        waterColumn,
        submergedRock,
        windmillBlades,
      },
      pos4: {
        id: 'pos4',
        root: pos4Root,
        beaconRing: b4.ring,
        hitProxy: b4.proxy,
        towerCrystal,
        towerSolar,
      },
    },
    riverMesh,
    disposables,
  };
}
