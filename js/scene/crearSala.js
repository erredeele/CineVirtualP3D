import * as THREE from "three";

/**
 * Configuración espacial única de la Sala 04 Digital (Sala Principal Interactiva).
 */
export const ROOM_CONFIG = {
  width: 15.0,          // X de -7.5 a +7.5
  halfWidth: 7.5,
  frontZ: -10.0,        // Pared detrás de la pantalla
  backZ: 9.5,           // Pared trasera con pórtico abierto al Pasillo Principal
  height: 7.4,          // Techo
  stageFrontZ: -6.8,
  stageHeight: 0.55,
  screenCenter: new THREE.Vector3(0, 3.65, -9.25),
  screenWidth: 10.8,
  screenHeight: 6.075,
  projectorLensPos: new THREE.Vector3(0, 5.38, 9.10),
  aisleHalfWidth: 1.15,
  tierStartZ: -3.80,
  tierDepth: 1.95,
  tierBaseHeight: 0.18,
  tierRise: 0.36,
  rows: ["A", "B", "C", "D", "E"],
  seatsPerSide: 4
};

/**
 * Construye toda la arquitectura de la Sala 04 Digital con pórtico abierto
 * hacia el Pasillo Principal del complejo Cineplanet.
 */
export function crearSala(scene, texturas) {
  const group = new THREE.Group();
  group.name = "SalaCineplanet04";

  const {
    width,
    halfWidth,
    frontZ,
    backZ,
    height,
    stageFrontZ,
    stageHeight,
    tierStartZ,
    tierDepth,
    tierBaseHeight,
    tierRise,
    rows,
    aisleHalfWidth
  } = ROOM_CONFIG;

  const totalDepth = backZ - frontZ; // 19.5 m
  const centerZ = (frontZ + backZ) * 0.5;

  const matCarpet = new THREE.MeshStandardMaterial({
    map: texturas.carpet.map,
    bumpMap: texturas.carpet.bumpMap,
    bumpScale: 0.03,
    roughnessMap: texturas.carpet.roughnessMap,
    roughness: 0.92,
    metalness: 0.04
  });

  const matAcoustic = new THREE.MeshStandardMaterial({
    map: texturas.acousticWall.map,
    bumpMap: texturas.acousticWall.bumpMap,
    bumpScale: 0.04,
    roughnessMap: texturas.acousticWall.roughnessMap,
    roughness: 0.88,
    metalness: 0.06
  });

  const matCeiling = new THREE.MeshStandardMaterial({
    map: texturas.ceiling.map,
    bumpMap: texturas.ceiling.bumpMap,
    bumpScale: 0.02,
    roughnessMap: texturas.ceiling.roughnessMap,
    roughness: 0.9,
    metalness: 0.05
  });

  const matWoodStage = new THREE.MeshStandardMaterial({
    map: texturas.woodStage.map,
    bumpMap: texturas.woodStage.bumpMap,
    bumpScale: 0.03,
    roughnessMap: texturas.woodStage.roughnessMap,
    roughness: 0.48,
    metalness: 0.08
  });

  const matNavyDark = new THREE.MeshStandardMaterial({
    color: 0x0b1f4d,
    roughness: 0.55,
    metalness: 0.15
  });

  const matElectricBlue = new THREE.MeshStandardMaterial({
    color: 0x1546a0,
    roughness: 0.42,
    metalness: 0.22
  });

  const matMatteBlack = new THREE.MeshStandardMaterial({
    color: 0x11141c,
    roughness: 0.78,
    metalness: 0.12
  });

  const matBrushedMetal = new THREE.MeshStandardMaterial({
    color: 0x9aa6b8,
    roughness: 0.34,
    metalness: 0.82
  });

  const stepLedMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: new THREE.Color(0xff9914),
    emissiveIntensity: 1.55,
    roughness: 0.25,
    metalness: 0.1
  });

  const blueLedMaterial = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: new THREE.Color(0x1546a0),
    emissiveIntensity: 1.1,
    roughness: 0.25,
    metalness: 0.15
  });

  const magentaLedMaterial = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 1.0,
    roughness: 0.25,
    metalness: 0.15
  });

  // ---------------------------------------------------------------------------
  // 1. PISO BASE, ESCENARIO DE MADERA Y GRADAS ESCALONADAS
  // ---------------------------------------------------------------------------
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, totalDepth), matCarpet);
  baseFloor.position.set(0, -0.1, centerZ);
  baseFloor.receiveShadow = true;
  group.add(baseFloor);

  const stageDepth = stageFrontZ - frontZ;
  const stageMesh = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, stageHeight, stageDepth), matWoodStage);
  stageMesh.position.set(0, stageHeight * 0.5, frontZ + stageDepth * 0.5);
  stageMesh.receiveShadow = true;
  stageMesh.castShadow = true;
  group.add(stageMesh);

  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.06, 0.08), matBrushedMetal);
  stageTrim.position.set(0, stageHeight - 0.03, stageFrontZ + 0.01);
  group.add(stageTrim);

  const stageLed = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, 0.035, 0.03), magentaLedMaterial);
  stageLed.position.set(0, 0.08, stageFrontZ + 0.015);
  group.add(stageLed);

  const tierCount = rows.length;
  const maxTierY = tierBaseHeight + (tierCount - 1) * tierRise; // 1.62

  for (let i = 0; i < tierCount; i++) {
    const tierTopY = tierBaseHeight + i * tierRise;
    const zStart = tierStartZ + i * tierDepth;
    const zCenter = zStart + tierDepth * 0.5;

    const riser = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, tierTopY, tierDepth), matCarpet);
    riser.position.set(0, tierTopY * 0.5, zCenter);
    riser.receiveShadow = true;
    riser.castShadow = true;
    group.add(riser);

    const noseBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.04, 0.05), matMatteBlack);
    noseBar.position.set(0, tierTopY - 0.015, zStart - 0.005);
    group.add(noseBar);

    const mainStepLed = new THREE.Mesh(
      new THREE.BoxGeometry(aisleHalfWidth * 2 - 0.14, 0.026, 0.035),
      stepLedMaterial
    );
    mainStepLed.position.set(0, tierTopY - 0.012, zStart - 0.015);
    group.add(mainStepLed);

    if (i > 0) {
      const prevY = tierBaseHeight + (i - 1) * tierRise;
      const midY = prevY + tierRise * 0.5;
      const subStepDepth = 0.42;
      const subStep = new THREE.Mesh(
        new THREE.BoxGeometry(aisleHalfWidth * 2 - 0.06, midY, subStepDepth),
        matCarpet
      );
      subStep.position.set(0, midY * 0.5, zStart - subStepDepth * 0.5);
      subStep.receiveShadow = true;
      group.add(subStep);

      const subLed = new THREE.Mesh(
        new THREE.BoxGeometry(aisleHalfWidth * 2 - 0.18, 0.024, 0.032),
        stepLedMaterial
      );
      subLed.position.set(0, midY - 0.012, zStart - subStepDepth - 0.012);
      group.add(subLed);
    }

    [-aisleHalfWidth + 0.06, aisleHalfWidth - 0.06].forEach((sideX) => {
      const guide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, tierDepth - 0.1), stepLedMaterial);
      guide.position.set(sideX, tierTopY + 0.008, zCenter);
      group.add(guide);
    });
  }

  // Rellano superior trasero (conectado al nivel 1.62 del Pasillo)
  const rearStartZ = tierStartZ + tierCount * tierDepth; // 5.95
  const rearDepth = backZ - rearStartZ + 0.35; // Extiende hasta empalmar bajo el vano de puerta
  const rearLanding = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, maxTierY, rearDepth), matCarpet);
  rearLanding.position.set(0, maxTierY * 0.5, rearStartZ + rearDepth * 0.5);
  rearLanding.receiveShadow = true;
  group.add(rearLanding);

  // ---------------------------------------------------------------------------
  // 2. PAREDES ACÚSTICAS (CON VANO REAL EN PARED TRASERA) Y TECHO
  // ---------------------------------------------------------------------------
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.3), matMatteBlack);
  frontWall.position.set(0, height * 0.5, frontZ - 0.15);
  frontWall.receiveShadow = true;
  group.add(frontWall);

  // Pared trasera perforada en el centro para pasar al Pasillo Principal (vano X: -1.2..+1.2, Y: 1.62..4.17)
  const doorHalfW = 1.22;
  const doorH = 2.55;
  const doorTopY = maxTierY + doorH; // 4.17
  const sideSegW = halfWidth - doorHalfW; // 6.28

  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, height, 0.3), matAcoustic);
  backWallLeft.position.set(-halfWidth + sideSegW * 0.5, height * 0.5, backZ + 0.15);
  backWallLeft.receiveShadow = true;
  group.add(backWallLeft);

  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, height, 0.3), matAcoustic);
  backWallRight.position.set(halfWidth - sideSegW * 0.5, height * 0.5, backZ + 0.15);
  backWallRight.receiveShadow = true;
  group.add(backWallRight);

  const topHeaderH = height - doorTopY;
  const backWallTop = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2, topHeaderH, 0.3), matAcoustic);
  backWallTop.position.set(0, doorTopY + topHeaderH * 0.5, backZ + 0.15);
  backWallTop.receiveShadow = true;
  group.add(backWallTop);

  // Zócalo bajo el vano (de Y=0 a Y=1.62) para cerrar visualmente debajo del piso
  const backWallSub = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2, maxTierY, 0.3), matMatteBlack);
  backWallSub.position.set(0, maxTierY * 0.5, backZ + 0.15);
  group.add(backWallSub);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, totalDepth), matAcoustic);
  leftWall.position.set(-halfWidth - 0.15, height * 0.5, centerZ);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, totalDepth), matAcoustic);
  rightWall.position.set(halfWidth + 0.15, height * 0.5, centerZ);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const ceilingMesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, totalDepth), matCeiling);
  ceilingMesh.position.set(0, height + 0.125, centerZ);
  ceilingMesh.receiveShadow = true;
  group.add(ceilingMesh);

  [-6.2, -2.5, 1.2, 4.9, 8.2].forEach((beamZ) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.22, 0.38), matNavyDark);
    beam.position.set(0, height - 0.11, beamZ);
    group.add(beam);

    const beamAccent = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.03, 0.04), blueLedMaterial);
    beamAccent.position.set(0, height - 0.225, beamZ + 0.14);
    group.add(beamAccent);
  });

  [-1, 1].forEach((side) => {
    const wallX = side * (halfWidth - 0.04);
    const zocaloFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 6.2), matNavyDark);
    zocaloFront.position.set(wallX, 0.11, -6.9);
    group.add(zocaloFront);

    const ledFront = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 6.0), blueLedMaterial);
    ledFront.position.set(side * (halfWidth - 0.08), 0.22, -6.9);
    group.add(ledFront);

    for (let i = 0; i < tierCount; i++) {
      const yBase = tierBaseHeight + i * tierRise;
      const zCenter = tierStartZ + (i + 0.5) * tierDepth;
      const zocalo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, tierDepth), matNavyDark);
      zocalo.position.set(wallX, yBase + 0.1, zCenter);
      group.add(zocalo);

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, tierDepth - 0.06), blueLedMaterial);
      led.position.set(side * (halfWidth - 0.08), yBase + 0.21, zCenter);
      group.add(led);
    }

    const rDepth = backZ - rearStartZ;
    const zocaloRear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, rDepth), matNavyDark);
    zocaloRear.position.set(wallX, maxTierY + 0.11, rearStartZ + rDepth * 0.5);
    group.add(zocaloRear);

    const ledRear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, rDepth - 0.2), blueLedMaterial);
    ledRear.position.set(side * (halfWidth - 0.08), maxTierY + 0.22, rearStartZ + rDepth * 0.5);
    group.add(ledRear);
  });

  // ---------------------------------------------------------------------------
  // 3. COLUMNAS ARQUITECTÓNICAS Y LÍNEAS LED LATERALES
  // ---------------------------------------------------------------------------
  const columnPositionsZ = [-5.4, -1.45, 2.45, 6.35];

  [-1, 1].forEach((side) => {
    const xCol = side * (halfWidth - 0.12);
    const faceOffset = -side * 0.14;

    columnPositionsZ.forEach((zCol, idx) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.24, height - 0.3, 0.55), matNavyDark);
      pilaster.position.set(xCol, height * 0.5, zCol);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      group.add(pilaster);

      const vStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, height - 1.1, 0.05),
        idx % 2 === 0 ? magentaLedMaterial : blueLedMaterial
      );
      vStrip.position.set(xCol + faceOffset, height * 0.52, zCol);
      group.add(vStrip);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. PÓRTICO DE INGRESO ABIERTO AL PASILLO, SEÑALÉTICA Y CABINA / PROYECTOR
  // ---------------------------------------------------------------------------
  const porticoGroup = new THREE.Group();
  const doorBaseY = maxTierY;

  // Jambas laterales y dintel del pórtico abierto
  [-doorHalfW - 0.18, doorHalfW + 0.18].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.36, doorH + 0.25, 0.44), matNavyDark);
    jamb.position.set(jx, doorBaseY + (doorH + 0.25) * 0.5, backZ + 0.08);
    porticoGroup.add(jamb);
  });

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2 + 0.72, 0.78, 0.44), matNavyDark);
  lintel.position.set(0, doorTopY + 0.39, backZ + 0.08);
  porticoGroup.add(lintel);

  // Hojas de puertas dobles abiertas a 82° hacia los costados internos del ingreso
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (doorHalfW - 0.03), doorBaseY + doorH * 0.5, backZ - 0.05);
    pivot.rotation.y = side * 1.38;

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, doorH - 0.06, 0.07), matMatteBlack);
    leaf.position.set(-side * 0.56, 0, 0);
    pivot.add(leaf);

    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.055, 0.08), matBrushedMetal);
    pushBar.position.set(-side * 0.56, -0.18, -0.05);
    pivot.add(pushBar);

    porticoGroup.add(pivot);
  });

  // Logotipo oficial Cineplanet sobre el pórtico (cara interior)
  const logoMat = new THREE.MeshStandardMaterial({
    map: texturas.brand.logo,
    emissiveMap: texturas.brand.logo,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.1
  });
  const porticoLogo = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.72), logoMat);
  porticoLogo.position.set(0, doorTopY + 0.39, backZ - 0.155);
  porticoLogo.rotation.y = Math.PI;
  porticoGroup.add(porticoLogo);

  group.add(porticoGroup);

  // Cabina de proyección superior trasera con proyector 3D
  const boothY = 5.65;
  const boothHousing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.38, 0.42), matMatteBlack);
  boothHousing.position.set(0, boothY, backZ - 0.18);
  group.add(boothHousing);

  const boothTrim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.48, 0.06), matBrushedMetal);
  boothTrim.position.set(0, boothY, backZ - 0.39);
  group.add(boothTrim);

  const boothGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 1.0),
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1b36,
      roughness: 0.08,
      metalness: 0.2,
      transmission: 0.45,
      transparent: true,
      opacity: 0.65
    })
  );
  boothGlass.position.set(0, boothY, backZ - 0.41);
  boothGlass.rotation.y = Math.PI;
  group.add(boothGlass);

  const projectorBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.55), matElectricBlue);
  projectorBody.position.set(0, boothY - 0.05, backZ - 0.05);
  group.add(projectorBody);

  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.34, 24), matBrushedMetal);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, ROOM_CONFIG.projectorLensPos.y, backZ - 0.32);
  group.add(lensBarrel);

  const projectorLensMat = new THREE.MeshBasicMaterial({ color: 0xcbe4ff });
  const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.115, 24), projectorLensMat);
  lensGlass.position.copy(ROOM_CONFIG.projectorLensPos);
  lensGlass.rotation.y = Math.PI;
  group.add(lensGlass);

  // ---------------------------------------------------------------------------
  // 6. ALTAVOCES ENVOLVENTES Y LETREROS VERDES DE SALIDA
  // ---------------------------------------------------------------------------
  function crearAltavoz() {
    const spk = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.30), matMatteBlack);
    box.castShadow = true;
    spk.add(box);

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.54, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.65, metalness: 0.45 })
    );
    grille.position.z = 0.15;
    spk.add(grille);

    const ledDot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.02), blueLedMaterial);
    ledDot.position.set(0, -0.26, 0.17);
    spk.add(ledDot);
    return spk;
  }

  const speakerZs = [-6.65, -3.4, 0.5, 4.4];
  [-1, 1].forEach((side) => {
    speakerZs.forEach((sz) => {
      const spk = crearAltavoz();
      spk.position.set(side * (halfWidth - 0.22), 5.35, sz);
      spk.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      spk.rotation.x = 0.22;
      group.add(spk);
    });
  });

  [-3.2, 3.2].forEach((sx) => {
    const spk = crearAltavoz();
    spk.position.set(sx, 5.45, backZ - 0.22);
    spk.rotation.y = Math.PI;
    spk.rotation.x = 0.2;
    group.add(spk);
  });

  const exitMat = new THREE.MeshStandardMaterial({
    map: texturas.brand.exitSign,
    emissiveMap: texturas.brand.exitSign,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 1.35,
    roughness: 0.2
  });

  [-1, 1].forEach((side) => {
    const exZ = -5.75;
    const exDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 1.05), matMatteBlack);
    exDoor.position.set(side * (halfWidth - 0.04), 1.125, exZ);
    group.add(exDoor);

    const exBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.72), matBrushedMetal);
    exBar.position.set(side * (halfWidth - 0.11), 1.05, exZ);
    group.add(exBar);

    const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.86), matMatteBlack);
    signBox.position.set(side * (halfWidth - 0.07), 2.58, exZ);
    group.add(signBox);

    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.29), exitMat);
    signFace.position.set(side * (halfWidth - 0.13), 2.58, exZ);
    signFace.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    group.add(signFace);
  });

  scene.add(group);

  // Colisionadores internos de Sala 04 (escenario + 2 bloques de butacas)
  const colliders = [
    { name: "Sala04_Escenario", minX: -7.5, maxX: 7.5, minZ: -10.0, maxZ: -6.52 },
    { name: "Sala04_ButacasIzq", minX: -6.05, maxX: -1.18, minZ: -3.65, maxZ: 5.75 },
    { name: "Sala04_ButacasDer", minX: 1.18, maxX: 6.05, minZ: -3.65, maxZ: 5.75 }
  ];

  return {
    group,
    colliders,
    stepLedMaterial,
    blueLedMaterial,
    magentaLedMaterial,
    ledMaterials: [stepLedMaterial, blueLedMaterial, magentaLedMaterial],
    lampMaterials: [],
    projectorLensMat
  };
}
