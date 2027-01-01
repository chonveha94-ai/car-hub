import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, Lightbulb, Crosshair, Box } from 'lucide-react';

function classifyVehicle(car) {
  const brand = String(car?.brand || '').toLowerCase();
  const model = String(car?.model || '').toLowerCase();
  const cat = String(car?.category || '').toLowerCase();

  const isElectric =
    cat.includes('electric') ||
    model.includes('taycan') ||
    model.includes('spectre') ||
    model.includes('e-tron');

  const isSuv =
    model.includes('urus') ||
    model.includes('dbx') ||
    model.includes('cullinan') ||
    model.includes('xm') ||
    model.includes('x5') ||
    model.includes('cayenne') ||
    model.includes('q8') ||
    model.includes('purosangue');

  const isOpenTop =
    model.includes('spyder') ||
    model.includes('roadster') ||
    model.includes('barchetta') ||
    model.includes('droptail') ||
    model.includes('boat tail') ||
    model.includes('elva') ||
    model.includes('dawn') ||
    model.includes('targa') ||
    model.includes('mistral') ||
    model.includes('z8');

  const isLuxurySaloon =
    !isSuv &&
    !isOpenTop &&
    (brand.includes('rolls') ||
      model.includes('phantom') ||
      model.includes('ghost') ||
      model.includes('wraith') ||
      model.includes('panamera') ||
      model.includes('s8') ||
      model.includes('m5') ||
      model.includes('rs7') ||
      model.includes('rs6') ||
      model.includes('rs4'));

  const hasWing =
    !isSuv &&
    !isLuxurySaloon &&
    (cat.includes('track') ||
      model.includes('gt3') ||
      model.includes('gt2') ||
      model.includes('gt4') ||
      model.includes('sto') ||
      model.includes('svj') ||
      model.includes('senna') ||
      model.includes('bolide') ||
      model.includes('veneno') ||
      model.includes('vulcan') ||
      model.includes('tsr') ||
      model.includes('huayra r') ||
      model.includes('zonda') ||
      model.includes('attack') ||
      model.includes('imola') ||
      model.includes('nismo') ||
      model.includes('csl'));

  const isHypercar = cat.includes('hypercar') && !isOpenTop;

  let archetype = 'supercar';
  if (isSuv) archetype = 'suv';
  else if (isOpenTop) archetype = 'open-top';
  else if (isLuxurySaloon) archetype = 'luxury';
  else if (isHypercar) archetype = 'hypercar';

  return { archetype, hasWing, isElectric, isBugatti: brand.includes('bugatti'), isRolls: brand.includes('rolls'), isLambo: brand.includes('lamborghini') };
}

function getSignaturePalette(car) {
  const brand = String(car?.brand || '').toLowerCase();
  const model = String(car?.model || '').toLowerCase();

  if (model.includes('voiture noire') || model.includes('black badge') || model.includes('bolide')) {
    return { body: 0x111318, accent: 0xf59e0b, caliper: 0xe11d48, rim: 0xd4d8e2 };
  }
  if (model.includes('veyron super sport') || model.includes('pur sport')) {
    return { body: 0x181c24, accent: 0xf97316, caliper: 0xf97316, rim: 0xe2e8f0 };
  }
  if (brand.includes('bugatti')) {
    return { body: 0x0d2b6b, accent: 0x38bdf8, caliper: 0xe11d48, rim: 0xe5e7eb };
  }
  if (brand.includes('lamborghini')) {
    if (model.includes('revuelto') || model.includes('sterrato')) {
      return { body: 0xea580c, accent: 0x111318, caliper: 0xf59e0b, rim: 0x262a33 };
    }
    return { body: 0x65a30d, accent: 0x111318, caliper: 0xf59e0b, rim: 0x22262e };
  }
  if (brand.includes('ferrari')) {
    return { body: 0xc8102e, accent: 0xf59e0b, caliper: 0xf59e0b, rim: 0xd9dde6 };
  }
  if (brand.includes('mclaren')) {
    return { body: 0xf97316, accent: 0x111318, caliper: 0xf59e0b, rim: 0x272b35 };
  }
  if (brand.includes('aston')) {
    return { body: 0x0b4a3e, accent: 0x84cc16, caliper: 0x84cc16, rim: 0xd8dce4 };
  }
  if (brand.includes('zenvo')) {
    return { body: 0x991b1b, accent: 0xf59e0b, caliper: 0xf59e0b, rim: 0x22262e };
  }
  if (brand.includes('porsche')) {
    if (model.includes('spyder') || model.includes('gt3') || model.includes('gt4')) {
      return { body: 0xcfd6df, accent: 0xe11d48, caliper: 0xe11d48, rim: 0x262a33 };
    }
    return { body: 0xb91c1c, accent: 0xf59e0b, caliper: 0xf59e0b, rim: 0xdce1ea };
  }
  if (brand.includes('koenigsegg')) {
    return { body: 0x1e293b, accent: 0xf59e0b, caliper: 0xf59e0b, rim: 0xd4d8e0 };
  }
  if (brand.includes('pagani')) {
    return { body: 0x8c7853, accent: 0xf59e0b, caliper: 0xe11d48, rim: 0xe5d3a6 };
  }
  if (brand.includes('rolls')) {
    return { body: 0x132245, accent: 0xe2e8f0, caliper: 0xf59e0b, rim: 0xe5e7eb };
  }
  if (brand.includes('bmw')) {
    return { body: 0x0e4d3b, accent: 0xe11d48, caliper: 0xe11d48, rim: 0xdce1ea };
  }
  if (brand.includes('audi')) {
    return { body: 0x64748b, accent: 0xe11d48, caliper: 0xe11d48, rim: 0x272b35 };
  }
  if (brand.includes('nissan')) {
    if (model.includes('r34')) {
      return { body: 0x1d4ed8, accent: 0xe11d48, caliper: 0xf59e0b, rim: 0xe5e7eb };
    }
    return { body: 0xe2e8f0, accent: 0xe11d48, caliper: 0xe11d48, rim: 0x1f242d };
  }
  return { body: 0x1e293b, accent: 0xf59e0b, caliper: 0xe11d48, rim: 0xdce1ea };
}

function createBodyProfileShape(archetype) {
  const s = new THREE.Shape();
  if (archetype === 'suv') {
    s.moveTo(-2.22, 0.36);
    s.lineTo(-2.24, 0.78);
    s.bezierCurveTo(-2.12, 1.02, -1.65, 1.1, -1.12, 1.16);
    s.bezierCurveTo(-0.78, 1.56, -0.45, 1.68, 0.15, 1.68);
    s.lineTo(1.42, 1.64);
    s.bezierCurveTo(1.88, 1.55, 2.08, 1.24, 2.22, 0.92);
    s.lineTo(2.22, 0.42);
    s.lineTo(-2.22, 0.36);
    return s;
  }

  if (archetype === 'luxury') {
    s.moveTo(-2.4, 0.28);
    s.lineTo(-2.42, 0.76);
    s.bezierCurveTo(-2.25, 0.96, -1.6, 0.98, -0.92, 1.0);
    s.bezierCurveTo(-0.55, 1.38, -0.15, 1.46, 0.55, 1.45);
    s.bezierCurveTo(1.22, 1.44, 1.72, 1.16, 2.28, 0.94);
    s.lineTo(2.38, 0.34);
    s.lineTo(-2.4, 0.28);
    return s;
  }

  if (archetype === 'open-top') {
    // Low sleek roadster body without roof dome
    s.moveTo(-2.22, 0.22);
    s.bezierCurveTo(-2.26, 0.48, -1.96, 0.66, -1.42, 0.74);
    s.bezierCurveTo(-0.98, 0.8, -0.58, 0.82, -0.35, 0.82);
    s.lineTo(0.88, 0.86);
    s.bezierCurveTo(1.48, 0.94, 1.98, 0.88, 2.22, 0.68);
    s.lineTo(2.2, 0.28);
    s.lineTo(-2.22, 0.22);
    return s;
  }

  if (archetype === 'hypercar') {
    // Ultra-low aerodynamic hypercar silhouette
    s.moveTo(-2.3, 0.18);
    s.bezierCurveTo(-2.34, 0.42, -1.95, 0.64, -1.3, 0.74);
    s.bezierCurveTo(-0.78, 1.12, -0.25, 1.18, 0.38, 1.14);
    s.bezierCurveTo(1.02, 1.08, 1.65, 0.9, 2.28, 0.72);
    s.lineTo(2.24, 0.24);
    s.lineTo(-2.3, 0.18);
    return s;
  }

  // Default sculpted supercar / GT profile
  s.moveTo(-2.24, 0.2);
  s.bezierCurveTo(-2.28, 0.46, -1.9, 0.68, -1.26, 0.78);
  s.bezierCurveTo(-0.78, 1.18, -0.2, 1.24, 0.48, 1.2);
  s.bezierCurveTo(1.12, 1.14, 1.72, 0.94, 2.22, 0.74);
  s.lineTo(2.2, 0.26);
  s.lineTo(-2.24, 0.2);
  return s;
}

function createCanopyShape(archetype) {
  const s = new THREE.Shape();
  if (archetype === 'suv') {
    s.moveTo(-1.02, 1.14);
    s.bezierCurveTo(-0.72, 1.54, -0.35, 1.64, 0.2, 1.64);
    s.lineTo(1.32, 1.6);
    s.bezierCurveTo(1.74, 1.52, 1.9, 1.32, 1.96, 1.14);
    s.lineTo(-1.02, 1.14);
    return s;
  }
  if (archetype === 'luxury') {
    s.moveTo(-0.88, 0.98);
    s.bezierCurveTo(-0.5, 1.36, -0.1, 1.43, 0.56, 1.42);
    s.bezierCurveTo(1.16, 1.4, 1.55, 1.18, 1.75, 0.98);
    s.lineTo(-0.88, 0.98);
    return s;
  }
  // Low teardrop cockpit glass for hypercar/supercar
  s.moveTo(-1.12, 0.76);
  s.bezierCurveTo(-0.68, 1.15, -0.15, 1.2, 0.45, 1.16);
  s.bezierCurveTo(0.95, 1.11, 1.3, 0.95, 1.52, 0.8);
  s.lineTo(-1.12, 0.76);
  return s;
}

function buildWheel({ radius, width, rimColor, caliperColor }) {
  const wheelGroup = new THREE.Group();

  // Tire
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 36);
  tireGeo.rotateX(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x131519,
    roughness: 0.78,
    metalness: 0.08
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  wheelGroup.add(tire);

  // Outer alloy rim lip
  const rimGeo = new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width * 1.02, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    metalness: 0.9,
    roughness: 0.18
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  wheelGroup.add(rim);

  // Dark inner wheel well
  const innerGeo = new THREE.CylinderGeometry(radius * 0.63, radius * 0.63, width * 1.04, 28);
  innerGeo.rotateX(Math.PI / 2);
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.5, metalness: 0.4 });
  wheelGroup.add(new THREE.Mesh(innerGeo, innerMat));

  // Brake disc
  const discGeo = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, width * 0.35, 24);
  discGeo.rotateX(Math.PI / 2);
  const discMat = new THREE.MeshStandardMaterial({ color: 0x8b95a5, metalness: 0.85, roughness: 0.32 });
  wheelGroup.add(new THREE.Mesh(discGeo, discMat));

  // Painted brake caliper
  const calGeo = new THREE.BoxGeometry(radius * 0.28, radius * 0.42, width * 0.55);
  const calMat = new THREE.MeshStandardMaterial({ color: caliperColor, metalness: 0.35, roughness: 0.3 });
  const caliper = new THREE.Mesh(calGeo, calMat);
  caliper.position.set(radius * 0.32, 0.04, 0);
  wheelGroup.add(caliper);

  // 10 Forged spokes
  const spokeGeo = new THREE.BoxGeometry(radius * 0.64, 0.036, 0.032);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI) / 5;
    const spoke = new THREE.Mesh(spokeGeo, rimMat);
    spoke.rotation.z = angle;
    spoke.position.z = width * 0.48;
    wheelGroup.add(spoke);
    const spokeBack = spoke.clone();
    spokeBack.position.z = -width * 0.48;
    wheelGroup.add(spokeBack);
  }

  // Center lock nut
  const hubGeo = new THREE.CylinderGeometry(radius * 0.14, radius * 0.14, width * 1.08, 16);
  hubGeo.rotateX(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({ color: caliperColor, metalness: 0.8, roughness: 0.25 });
  wheelGroup.add(new THREE.Mesh(hubGeo, hubMat));

  return wheelGroup;
}

function buildSculptedCar(car) {
  const { archetype, hasWing, isElectric, isBugatti, isRolls } = classifyVehicle(car);
  const palette = getSignaturePalette(car);
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: palette.body,
    metalness: 0.72,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06
  });

  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x151820,
    metalness: 0.45,
    roughness: 0.32,
    clearcoat: 0.65
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    transmission: 0.25,
    opacity: 0.94,
    transparent: true
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    metalness: 0.82,
    roughness: 0.2
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 3.2,
    roughness: 0.1
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e3c,
    emissive: 0xe11d48,
    emissiveIntensity: 3.0,
    roughness: 0.12
  });

  const bodyWidth = archetype === 'suv' ? 1.88 : archetype === 'luxury' ? 1.84 : 1.94;
  const extrudeDepth = bodyWidth - 0.32;

  // Main sculpted fuselage
  const profile = createBodyProfileShape(archetype);
  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.14,
    bevelThickness: 0.16
  });
  bodyGeo.translate(0, 0, -extrudeDepth / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Glass greenhouse OR open-top roadster cockpit
  if (archetype === 'open-top') {
    // Raked windshield
    const wsGeo = new THREE.BoxGeometry(0.68, 0.05, bodyWidth * 0.72);
    const ws = new THREE.Mesh(wsGeo, glassMat);
    ws.position.set(-0.62, 0.98, 0);
    ws.rotation.z = 0.56;
    root.add(ws);

    // Dark recessed interior cockpit tub
    const tubGeo = new THREE.BoxGeometry(1.12, 0.18, bodyWidth * 0.68);
    const tub = new THREE.Mesh(tubGeo, carbonMat);
    tub.position.set(0.18, 0.78, 0);
    root.add(tub);

    // Twin sculpted speedster buttresses & roll hoops
    [-0.36, 0.36].forEach((zOff) => {
      const hoopGeo = new THREE.TorusGeometry(0.14, 0.028, 12, 24, Math.PI);
      const hoop = new THREE.Mesh(hoopGeo, accentMat);
      hoop.position.set(0.54, 0.9, zOff);
      hoop.rotation.y = Math.PI / 2;
      root.add(hoop);

      const buttressGeo = new THREE.BoxGeometry(0.68, 0.14, 0.28);
      const buttress = new THREE.Mesh(buttressGeo, bodyMat);
      buttress.position.set(0.95, 0.9, zOff);
      buttress.rotation.z = -0.14;
      root.add(buttress);
    });
  } else {
    const canopyDepth = bodyWidth * 0.68;
    const canopyGeo = new THREE.ExtrudeGeometry(createCanopyShape(archetype), {
      depth: canopyDepth,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.07,
      bevelThickness: 0.08
    });
    canopyGeo.translate(0, 0, -canopyDepth / 2);
    const canopy = new THREE.Mesh(canopyGeo, glassMat);
    canopy.position.y = 0.02;
    root.add(canopy);
  }

  // Front carbon splitter & side skirts
  const noseX = archetype === 'luxury' ? -2.42 : -2.28;
  const splitterGeo = new THREE.BoxGeometry(0.56, 0.06, bodyWidth * 1.02);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(noseX + 0.18, archetype === 'suv' ? 0.34 : 0.17, 0);
  root.add(splitter);

  const skirtGeo = new THREE.BoxGeometry(2.35, 0.08, bodyWidth * 1.03);
  const skirt = new THREE.Mesh(skirtGeo, carbonMat);
  skirt.position.set(0, archetype === 'suv' ? 0.35 : 0.18, 0);
  root.add(skirt);

  // Side intake blades (left & right)
  [-bodyWidth * 0.51, bodyWidth * 0.51].forEach((zPos) => {
    const intakeGeo = new THREE.BoxGeometry(0.86, 0.26, 0.06);
    const intake = new THREE.Mesh(intakeGeo, isBugatti ? accentMat : carbonMat);
    intake.position.set(0.32, archetype === 'suv' ? 0.72 : 0.52, zPos);
    root.add(intake);

    // Sleek wing mirrors
    const mirrorGeo = new THREE.BoxGeometry(0.18, 0.07, 0.16);
    const mirror = new THREE.Mesh(mirrorGeo, bodyMat);
    mirror.position.set(-0.72, archetype === 'suv' ? 1.16 : 0.88, zPos * 1.07);
    root.add(mirror);
  });

  // Brand-signature front grille details
  if (isRolls) {
    const grilleGeo = new THREE.BoxGeometry(0.08, 0.44, 0.62);
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.95, roughness: 0.1 });
    const grille = new THREE.Mesh(grilleGeo, chromeMat);
    grille.position.set(noseX - 0.04, 0.58, 0);
    root.add(grille);
  } else if (isBugatti) {
    const shoeGeo = new THREE.TorusGeometry(0.22, 0.032, 12, 24);
    shoeGeo.rotateY(Math.PI / 2);
    const shoe = new THREE.Mesh(shoeGeo, accentMat);
    shoe.position.set(noseX - 0.03, 0.42, 0);
    root.add(shoe);
  }

  // Glowing LED Headlights (left & right)
  const hlY = archetype === 'suv' ? 0.84 : archetype === 'luxury' ? 0.68 : 0.54;
  [-bodyWidth * 0.34, bodyWidth * 0.34].forEach((zPos) => {
    const hlGeo = new THREE.BoxGeometry(0.12, 0.065, 0.38);
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(noseX + 0.04, hlY, zPos);
    hl.rotation.y = zPos > 0 ? -0.22 : 0.22;
    root.add(hl);
  });

  // Full-width glowing crimson rear LED tail lightbar + rear diffuser
  const tailX = archetype === 'luxury' ? 2.38 : 2.26;
  const tlY = archetype === 'suv' ? 0.96 : archetype === 'luxury' ? 0.78 : 0.68;
  const tlGeo = new THREE.BoxGeometry(0.08, 0.06, bodyWidth * 0.82);
  const tailbar = new THREE.Mesh(tlGeo, taillightMat);
  tailbar.position.set(tailX + 0.02, tlY, 0);
  root.add(tailbar);

  const diffGeo = new THREE.BoxGeometry(0.24, 0.22, bodyWidth * 0.9);
  const diffuser = new THREE.Mesh(diffGeo, carbonMat);
  diffuser.position.set(tailX - 0.05, archetype === 'suv' ? 0.42 : 0.28, 0);
  root.add(diffuser);

  // Quad / Dual exhaust pipes (omitted on all-electric vehicles)
  if (!isElectric) {
    const exhaustMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.95, roughness: 0.14 });
    const pipeOffsets = [-0.42, -0.26, 0.26, 0.42];
    pipeOffsets.forEach((zOff) => {
      const pipeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.16, 16);
      pipeGeo.rotateZ(Math.PI / 2);
      const pipe = new THREE.Mesh(pipeGeo, exhaustMat);
      pipe.position.set(tailX + 0.05, archetype === 'suv' ? 0.4 : 0.29, zOff);
      root.add(pipe);
    });
  }

  // Swan-neck Motorsport Rear Wing for Track & Winged Hypercars
  if (hasWing) {
    const wingY = 1.18;
    const bladeGeo = new THREE.BoxGeometry(0.36, 0.04, bodyWidth * 1.06);
    const blade = new THREE.Mesh(bladeGeo, carbonMat);
    blade.position.set(tailX - 0.12, wingY, 0);
    blade.rotation.z = 0.09;
    blade.castShadow = true;
    root.add(blade);

    // Endplates with accent trim
    [-bodyWidth * 0.53, bodyWidth * 0.53].forEach((zPos) => {
      const epGeo = new THREE.BoxGeometry(0.42, 0.22, 0.03);
      const ep = new THREE.Mesh(epGeo, accentMat);
      ep.position.set(tailX - 0.12, wingY - 0.02, zPos);
      root.add(ep);
    });

    // Twin swan-neck uprights
    [-0.36, 0.36].forEach((zPos) => {
      const strutGeo = new THREE.BoxGeometry(0.08, 0.42, 0.04);
      const strut = new THREE.Mesh(strutGeo, carbonMat);
      strut.position.set(tailX - 0.24, wingY - 0.2, zPos);
      strut.rotation.z = -0.22;
      root.add(strut);
    });
  }

  // 4 Forged Wheels + Wheel Arches
  const wheelRadius = archetype === 'suv' ? 0.44 : 0.37;
  const wheelWidth = archetype === 'suv' ? 0.3 : 0.28;
  const frontX = archetype === 'luxury' ? -1.5 : -1.42;
  const rearX = archetype === 'luxury' ? 1.52 : 1.44;
  const trackZ = bodyWidth * 0.5;

  const wheelPositions = [
    [frontX, wheelRadius, trackZ],
    [frontX, wheelRadius, -trackZ],
    [rearX, wheelRadius, trackZ],
    [rearX, wheelRadius, -trackZ]
  ];

  wheelPositions.forEach(([x, y, z]) => {
    const w = buildWheel({
      radius: wheelRadius,
      width: wheelWidth,
      rimColor: palette.rim,
      caliperColor: palette.caliper
    });
    w.position.set(x, y, z);
    root.add(w);
  });

  // Shift entire vehicle vertically so tires rest cleanly on y = 0
  return { group: root, headlightMat, taillightMat };
}

export default function ThreeCarShowroom({ car }) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const lightsRef = useRef({ headlightMat: null, taillightMat: null });

  const [autoRotate, setAutoRotate] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(-4.6, 2.05, 4.35);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio HDR-like Reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Showroom Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.85);
    rimLight.position.set(-6, 3.5, -5);
    scene.add(rimLight);

    const redAccentLight = new THREE.PointLight(0xe11d48, 1.4, 14);
    redAccentLight.position.set(4, 1.6, -4);
    scene.add(redAccentLight);

    // Luxury Circular Turntable Plinth + Glowing Gold Ring
    const plinthGeo = new THREE.CylinderGeometry(3.25, 3.45, 0.14, 64);
    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e121b,
      metalness: 0.6,
      roughness: 0.22,
      clearcoat: 0.8
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.07;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const ringGeo = new THREE.TorusGeometry(3.24, 0.022, 12, 96);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.01;
    scene.add(ring);

    // Build Vehicle Model
    const { group: carGroup, headlightMat, taillightMat } = buildSculptedCar(car);
    scene.add(carGroup);
    lightsRef.current = { headlightMat, taillightMat };

    // OrbitControls (mouse drag + wheel zoom + mobile touch orbit & pinch zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(0, 0.58, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.65;
    controlsRef.current = controls;

    let animId = 0;
    function animate() {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [car?.id, car?.brand, car?.model, car?.category]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const { headlightMat, taillightMat } = lightsRef.current;
    if (headlightMat) headlightMat.emissiveIntensity = lightsOn ? 3.2 : 0.1;
    if (taillightMat) taillightMat.emissiveIntensity = lightsOn ? 3.0 : 0.15;
  }, [lightsOn]);

  function handleResetCamera() {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(-4.6, 2.05, 4.35);
    controlsRef.current.target.set(0, 0.58, 0);
    controlsRef.current.update();
  }

  return (
    <div className="viewer-3d-stage">
      <div
        ref={containerRef}
        className="three-showroom-canvas"
        aria-label={`Interactive 3D showroom for ${car?.brand} ${car?.model}`}
      />

      {/* Interactive 3D Studio Controls (bottom-right, pointer-events auto on buttons only) */}
      <div className="studio-3d-controls">
        <button
          type="button"
          className={`studio-3d-btn ${autoRotate ? 'active' : ''}`}
          onClick={() => setAutoRotate((v) => !v)}
          title="Toggle auto-rotate"
        >
          <RotateCw size={13} />
          <span>Spin</span>
        </button>
        <button
          type="button"
          className={`studio-3d-btn ${lightsOn ? 'active' : ''}`}
          onClick={() => setLightsOn((v) => !v)}
          title="Toggle LED lights"
        >
          <Lightbulb size={13} />
          <span>Lights</span>
        </button>
        <button
          type="button"
          className="studio-3d-btn"
          onClick={handleResetCamera}
          title="Reset camera angle"
        >
          <Crosshair size={13} />
          <span>Reset</span>
        </button>
      </div>

      <div className="viewer-3d-hint">
        <Box size={13} color="var(--gold)" />
        <span>
          {car?.brand} {car?.model} 3D Studio • Drag to rotate • Pinch or scroll to zoom
        </span>
      </div>
    </div>
  );
}
