import * as THREE from "three";
import { FLOOR_LEVEL, SALAS_CONFIG } from "./complexConfig.js";
import { crearButacas } from "./crearButacas.js";

/**
 * Construye las Salas 01 (2D Clásica), 02 (3D RealD) y 03 (Prime VIP)
 * con arquitectura y asientos interactivos compartidos con la Sala 04.
 */
export function crearSalasExtras(scene, texturas) {
  const root = new THREE.Group();
  root.name = "SalasExtrasCineplanet";

  const colliders = [];
  const seats = [];
  const interactiveMeshes = [];
  const screenConfigs = [];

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

  const matWood = new THREE.MeshStandardMaterial({
    map: texturas.woodStage.map,
    bumpMap: texturas.woodStage.bumpMap,
    bumpScale: 0.03,
    roughnessMap: texturas.woodStage.roughnessMap,
    roughness: 0.48,
    metalness: 0.08
  });

  const matMatteBlack = new THREE.MeshStandardMaterial({
    color: 0x111520,
    roughness: 0.78,
    metalness: 0.12
  });

  const matNavy = new THREE.MeshStandardMaterial({
    color: 0x0b1f4d,
    roughness: 0.55,
    metalness: 0.16
  });

  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x9aa6b8,
    roughness: 0.35,
    metalness: 0.8
  });

  const exitMat = new THREE.MeshStandardMaterial({
    map: texturas.brand.exitSign,
    emissiveMap: texturas.brand.exitSign,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 1.25,
    roughness: 0.2
  });

  const extraSalas = SALAS_CONFIG.filter((s) => !s.isMain);
  const ledMaterials = {};
  const lampMaterials = {};

  extraSalas.forEach((cfg) => {
    const salaGroup = new THREE.Group();
    salaGroup.name = `Sala_${cfg.numero}`;

    const { centerX, width, frontZ, backZ, height, rows, tierStartZ, tierDepth, vip } = cfg;
    const halfW = width * 0.5;
    const totalDepth = backZ - frontZ;
    const centerZ = (frontZ + backZ) * 0.5;
    const stageFrontZ = frontZ + 3.2;
    const aisleHalfW = vip ? 1.15 : 1.05;
    const columnZOffsets = [4.6, 8.55, 12.45, 16.35];

    const accentLedMat = new THREE.MeshStandardMaterial({
      color: cfg.accentHex,
      emissive: new THREE.Color(cfg.accentHex),
      emissiveIntensity: 1.2,
      roughness: 0.25
    });
    const stepLedMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: new THREE.Color(0xff9914),
      emissiveIntensity: 1.4,
      roughness: 0.25
    });
    const blueLedMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: new THREE.Color(0x1546a0),
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.15
    });
    const magentaLedMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: new THREE.Color(0xe11d48),
      emissiveIntensity: 1.0,
      roughness: 0.25,
      metalness: 0.15
    });
    ledMaterials[cfg.id] = [stepLedMat, blueLedMat, magentaLedMat, accentLedMat];
    lampMaterials[cfg.id] = [];

    // 1. Piso base y escenario frontal
    const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, totalDepth), matCarpet);
    baseFloor.position.set(centerX, -0.1, centerZ);
    baseFloor.receiveShadow = true;
    salaGroup.add(baseFloor);

    const stageDepth = stageFrontZ - frontZ;
    const stageHeight = 0.55;
    const stage = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, stageHeight, stageDepth), matWood);
    stage.position.set(centerX, stageHeight * 0.5, frontZ + stageDepth * 0.5);
    stage.receiveShadow = true;
    salaGroup.add(stage);

    const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.06, 0.08), matMetal);
    stageTrim.position.set(centerX, stageHeight - 0.03, stageFrontZ + 0.01);
    salaGroup.add(stageTrim);

    const stageLed = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, 0.035, 0.03), magentaLedMat);
    stageLed.position.set(centerX, 0.08, stageFrontZ + 0.015);
    salaGroup.add(stageLed);

    // 2. Gradas escalonadas hasta nivel FLOOR_LEVEL (1.62)
    const tierBaseHeight = 0.18;
    const tierRise = (FLOOR_LEVEL - tierBaseHeight) / Math.max(rows - 1, 1);
    const sharedSeatSystem = crearButacas(scene, texturas, [{
      ...cfg,
      tierBaseHeight,
      tierRise,
      screenCenter: new THREE.Vector3(centerX, 3.35, frontZ + 0.65),
      aisleHalfWidth: aisleHalfW
    }]);
    seats.push(...sharedSeatSystem.seats);
    interactiveMeshes.push(...sharedSeatSystem.interactiveMeshes);

    for (let r = 0; r < rows; r++) {
      const tierTopY = r === rows - 1 ? FLOOR_LEVEL : tierBaseHeight + r * tierRise;
      const zStart = tierStartZ + r * tierDepth;
      const zCenter = zStart + tierDepth * 0.5;

      const riser = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, tierTopY, tierDepth), matCarpet);
      riser.position.set(centerX, tierTopY * 0.5, zCenter);
      riser.receiveShadow = true;
      salaGroup.add(riser);

      const noseBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.04, 0.05), matMatteBlack);
      noseBar.position.set(centerX, tierTopY - 0.015, zStart - 0.005);
      salaGroup.add(noseBar);

      // LED en el pasillo central de cada peldaño
      const led = new THREE.Mesh(new THREE.BoxGeometry(aisleHalfW * 2 - 0.12, 0.028, 0.035), stepLedMat);
      led.position.set(centerX, tierTopY - 0.015, zStart - 0.015);
      salaGroup.add(led);

      if (r > 0) {
        const previousY = tierBaseHeight + (r - 1) * tierRise;
        const middleY = previousY + tierRise * 0.5;
        const subStepDepth = 0.42;
        const subStep = new THREE.Mesh(
          new THREE.BoxGeometry(aisleHalfW * 2 - 0.06, middleY, subStepDepth),
          matCarpet
        );
        subStep.position.set(centerX, middleY * 0.5, zStart - subStepDepth * 0.5);
        subStep.receiveShadow = true;
        salaGroup.add(subStep);

        const subStepLed = new THREE.Mesh(
          new THREE.BoxGeometry(aisleHalfW * 2 - 0.18, 0.024, 0.032),
          stepLedMat
        );
        subStepLed.position.set(centerX, middleY - 0.012, zStart - subStepDepth - 0.012);
        salaGroup.add(subStepLed);
      }

      [-aisleHalfW + 0.06, aisleHalfW - 0.06].forEach((sideX) => {
        const guide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, tierDepth - 0.1), stepLedMat);
        guide.position.set(centerX + sideX, tierTopY + 0.008, zCenter);
        salaGroup.add(guide);
      });

    }

    // Rellano trasero nivelado con el pasillo (Y = 1.62)
    const rearStartZ = tierStartZ + rows * tierDepth;
    const rearDepth = backZ - rearStartZ + 0.35;
    const rearLanding = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, FLOOR_LEVEL, rearDepth), matCarpet);
    rearLanding.position.set(centerX, FLOOR_LEVEL * 0.5, rearStartZ + rearDepth * 0.5);
    rearLanding.receiveShadow = true;
    salaGroup.add(rearLanding);

    [-1, 1].forEach((side) => {
      const wallX = centerX + side * (halfW - 0.04);
      const frontRun = tierStartZ - frontZ;
      const frontBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, frontRun), matNavy);
      frontBaseboard.position.set(wallX, 0.11, frontZ + frontRun * 0.5);
      salaGroup.add(frontBaseboard);

      const frontBlueLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, frontRun - 0.2), blueLedMat);
      frontBlueLine.position.set(centerX + side * (halfW - 0.08), 0.22, frontZ + frontRun * 0.5);
      salaGroup.add(frontBlueLine);

      for (let row = 0; row < rows; row++) {
        const rowTopY = row === rows - 1 ? FLOOR_LEVEL : tierBaseHeight + row * tierRise;
        const rowStartZ = tierStartZ + row * tierDepth;
        const rowCenterZ = rowStartZ + tierDepth * 0.5;
        const rowBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, tierDepth), matNavy);
        rowBaseboard.position.set(wallX, rowTopY + 0.1, rowCenterZ);
        salaGroup.add(rowBaseboard);

        const rowBlueLine = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.035, tierDepth - 0.06),
          blueLedMat
        );
        rowBlueLine.position.set(centerX + side * (halfW - 0.08), rowTopY + 0.21, rowCenterZ);
        salaGroup.add(rowBlueLine);
      }

      const rearRun = backZ - rearStartZ;
      const rearBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, rearRun), matNavy);
      rearBaseboard.position.set(wallX, FLOOR_LEVEL + 0.11, rearStartZ + rearRun * 0.5);
      salaGroup.add(rearBaseboard);

      const rearBlueLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, rearRun - 0.2), blueLedMat);
      rearBlueLine.position.set(
        centerX + side * (halfW - 0.08),
        FLOOR_LEVEL + 0.22,
        rearStartZ + rearRun * 0.5
      );
      salaGroup.add(rearBlueLine);
    });

    // 3. Butacas compartidas con Sala 04

    // 4. Paredes acústicas (con puerta real abierta en Z = 9.5) y techo
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.3), matMatteBlack);
    frontWall.position.set(centerX, height * 0.5, frontZ - 0.15);
    salaGroup.add(frontWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, totalDepth), matAcoustic);
    leftWall.position.set(centerX - halfW - 0.15, height * 0.5, centerZ);
    salaGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, totalDepth), matAcoustic);
    rightWall.position.set(centerX + halfW + 0.15, height * 0.5, centerZ);
    salaGroup.add(rightWall);

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, totalDepth), matCeiling);
    ceiling.position.set(centerX, height + 0.125, centerZ);
    salaGroup.add(ceiling);

    [3.8, 7.5, 11.2, 14.9, 18.2].forEach((offset) => {
      const beamZ = frontZ + offset;
      if (beamZ <= frontZ || beamZ >= backZ) return;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.22, 0.38), matNavy);
      beam.position.set(centerX, height - 0.11, beamZ);
      salaGroup.add(beam);

      const beamAccent = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.03, 0.04), blueLedMat);
      beamAccent.position.set(centerX, height - 0.225, beamZ + 0.14);
      salaGroup.add(beamAccent);
    });

    // Pared trasera Z=9.65 perforada en centerX (vano 2.44 m ancho x 2.55 m alto)
    const doorHalfW = 1.22;
    const doorH = 2.55;
    const doorTopY = FLOOR_LEVEL + doorH;
    const sideW = halfW - doorHalfW;

    const bwLeft = new THREE.Mesh(new THREE.BoxGeometry(sideW, height, 0.3), matAcoustic);
    bwLeft.position.set(centerX - halfW + sideW * 0.5, height * 0.5, backZ + 0.15);
    salaGroup.add(bwLeft);

    const bwRight = new THREE.Mesh(new THREE.BoxGeometry(sideW, height, 0.3), matAcoustic);
    bwRight.position.set(centerX + halfW - sideW * 0.5, height * 0.5, backZ + 0.15);
    salaGroup.add(bwRight);

    const topH = height - doorTopY;
    const bwTop = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2, topH, 0.3), matAcoustic);
    bwTop.position.set(centerX, doorTopY + topH * 0.5, backZ + 0.15);
    salaGroup.add(bwTop);

    const bwSub = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2, FLOOR_LEVEL, 0.3), matMatteBlack);
    bwSub.position.set(centerX, FLOOR_LEVEL * 0.5, backZ + 0.15);
    salaGroup.add(bwSub);

    // Marco y hojas abiertas hacia adentro
    [-doorHalfW - 0.15, doorHalfW + 0.15].forEach((ox) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.30, doorH + 0.2, 0.42), matNavy);
      jamb.position.set(centerX + ox, FLOOR_LEVEL + (doorH + 0.2) * 0.5, backZ + 0.08);
      salaGroup.add(jamb);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorHalfW * 2 + 0.6, 0.36, 0.42), matNavy);
    lintel.position.set(centerX, doorTopY + 0.18, backZ + 0.08);
    salaGroup.add(lintel);

    [-1, 1].forEach((side) => {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.07, doorH - 0.08, 1.08), matMatteBlack);
      leaf.position.set(centerX + side * (doorHalfW - 0.12), FLOOR_LEVEL + doorH * 0.5, backZ - 0.55);
      salaGroup.add(leaf);
    });

    // Cabina superior y proyector orientado hacia la pantalla
    const boothY = height - 1.0;
    const boothHousing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.42), matMatteBlack);
    boothHousing.position.set(centerX, boothY, backZ - 0.18);
    salaGroup.add(boothHousing);

    const boothTrim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.3, 0.06), matMetal);
    boothTrim.position.set(centerX, boothY, backZ - 0.39);
    salaGroup.add(boothTrim);

    const boothGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 0.82),
      new THREE.MeshPhysicalMaterial({
        color: 0x0c1b36,
        roughness: 0.08,
        metalness: 0.2,
        transmission: 0.45,
        transparent: true,
        opacity: 0.65
      })
    );
    boothGlass.position.set(centerX, boothY, backZ - 0.425);
    boothGlass.rotation.y = Math.PI;
    salaGroup.add(boothGlass);

    const projectorBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.55), matNavy);
    projectorBody.position.set(centerX, boothY - 0.12, backZ - 0.02);
    salaGroup.add(projectorBody);

    const projectorLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 24),
      new THREE.MeshBasicMaterial({ color: 0xcbe4ff })
    );
    projectorLens.position.set(centerX, boothY - 0.12, backZ - 0.31);
    projectorLens.rotation.y = Math.PI;
    salaGroup.add(projectorLens);

    // Altavoces envolventes laterales y traseros
    function crearAltavoz() {
      const speaker = new THREE.Group();
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.30), matMatteBlack);
      speaker.add(cabinet);

      const grille = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.54, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.65, metalness: 0.45 })
      );
      grille.position.z = 0.15;
      speaker.add(grille);

      const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.02), accentLedMat);
      indicator.position.set(0, -0.26, 0.17);
      speaker.add(indicator);
      return speaker;
    }

    const speakerObstacles = [
      { z: frontZ + 2.05, halfDepth: 0.805 },
      { z: backZ - 1.65, halfDepth: 0.805 },
      ...columnZOffsets
        .map((offset) => frontZ + offset)
        .filter((z) => z > frontZ + 1.5 && z < backZ - 1.2)
        .map((z) => ({ z, halfDepth: 0.275 }))
    ];
    [3.325, 6.575, 10.5, 13.9]
      .map((offset) => frontZ + offset)
      .filter((speakerZ) => speakerObstacles.every(
        ({ z, halfDepth }) => Math.abs(speakerZ - z) > halfDepth + 0.26
      ))
      .forEach((speakerZ) => {
        [-1, 1].forEach((side) => {
          const speaker = crearAltavoz();
          speaker.position.set(centerX + side * (halfW - 0.22), 5.35, speakerZ);
          speaker.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
          speaker.rotation.x = 0.22;
          salaGroup.add(speaker);
        });
      });

    [-1, 1].forEach((side) => {
      const speaker = crearAltavoz();
      speaker.position.set(
        centerX + side * Math.min(3.2, halfW * 0.65),
        5.45,
        backZ - 0.22
      );
      speaker.rotation.y = Math.PI;
      speaker.rotation.x = 0.2;
      salaGroup.add(speaker);
    });

    // Columnas y líneas LED laterales como las de Sala 04
    [-1, 1].forEach((side) => {
      columnZOffsets.forEach((offset, idx) => {
        const pz = frontZ + offset;
        if (pz > frontZ + 1.5 && pz < backZ - 1.2) {
          const xCol = centerX + side * (halfW - 0.12);
          const faceOffset = -side * 0.14;
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, height - 0.3, 0.55), matNavy);
          pil.position.set(xCol, height * 0.5, pz);
          salaGroup.add(pil);

          const verticalLed = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, height - 1.1, 0.05),
            idx % 2 === 0 ? magentaLedMat : blueLedMat
          );
          verticalLed.position.set(xCol + faceOffset, height * 0.52, pz);
          salaGroup.add(verticalLed);
        }
      });
    });

    // 5. Pantalla luminosa widescreen con la función actual de esta sala
    const scrW = vip ? 7.8 : 9.2;
    const scrH = scrW * (9 / 16);
    const scrY = 3.35;
    const scrZ = frontZ + 0.65;

    screenConfigs.push({
      roomId: cfg.id,
      screenConfig: {
        screenCenter: new THREE.Vector3(centerX, scrY, scrZ),
        screenWidth: scrW,
        screenHeight: scrH
      },
      initialScreenTexture: texturas.brand.welcome,
      initialSourceLabel: "Pantalla de bienvenida Cineplanet"
    });

    // Puertas y letreros de salida en los laterales
    const exitZ = frontZ + 4.25;
    [-1, 1].forEach((side) => {
      const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 1.05), matMatteBlack);
      exitDoor.position.set(centerX + side * (halfW - 0.04), 1.125, exitZ);
      salaGroup.add(exitDoor);

      const exitBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.72), matMetal);
      exitBar.position.set(centerX + side * (halfW - 0.11), 1.05, exitZ);
      salaGroup.add(exitBar);

      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.86), matMatteBlack);
      signBox.position.set(centerX + side * (halfW - 0.07), 2.58, exitZ);
      salaGroup.add(signBox);

      const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.29), exitMat);
      signFace.position.set(centerX + side * (halfW - 0.13), 2.58, exitZ);
      signFace.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      salaGroup.add(signFace);
    });

    root.add(salaGroup);

    // Colisionadores internos (escenario + bloques de butacas izquierdo y derecho)
    const blockMaxZ = rearStartZ - 0.15;
    // Los límites de las butacas siguen el mismo margen de paso que Sala 04.
    colliders.push(
      {
        name: `Sala${cfg.numero}_Escenario`,
        minX: cfg.minX,
        maxX: cfg.maxX,
        minZ: frontZ,
        maxZ: stageFrontZ + 0.2
      },
      {
        name: `Sala${cfg.numero}_ButacasIzq`,
        minX: centerX - 6.05,
        maxX: centerX - 1.18,
        minZ: tierStartZ + 0.15,
        maxZ: blockMaxZ - 0.05
      },
      {
        name: `Sala${cfg.numero}_ButacasDer`,
        minX: centerX + 1.18,
        maxX: centerX + 6.05,
        minZ: tierStartZ + 0.15,
        maxZ: blockMaxZ - 0.05
      }
    );
  });

  scene.add(root);
  return {
    group: root,
    colliders,
    seats,
    interactiveMeshes,
    screenConfigs,
    ledMaterials,
    lampMaterials
  };
}
