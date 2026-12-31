import * as THREE from "three";
import { COMPLEX_BOUNDS, FLOOR_LEVEL, SALAS_CONFIG } from "./complexConfig.js";
import { crearLetreroTexto, crearPanelCineplanet } from "./texturas.js";

/**
 * Construye:
 * 1) Pasillo Principal de Salas (X: -59..+20, Z: 9.5..16.0) con señalética luminosa,
 *    vigas LED y acceso directo a las 4 Salas, SS.HH. y Lobby.
 * 2) SS.HH. (Baños Damas y Caballeros transitables, X: +9.5..+19.5, Z: 0.5..9.5)
 *    con lavamanos, espejos retroiluminados, secadores, urinarios y cubículos con puertas.
 */
export function crearPasilloYBanios(scene, texturas) {
  const root = new THREE.Group();
  root.name = "PasilloYBaniosCineplanet";
  const colliders = [];

  const { pasillo, sshh } = COMPLEX_BOUNDS;
  const pWidth = pasillo.maxX - pasillo.minX; // 79 m
  const pCenterX = (pasillo.minX + pasillo.maxX) * 0.5; // -19.5
  const pDepth = pasillo.maxZ - pasillo.minZ; // 6.5 m
  const pCenterZ = (pasillo.minZ + pasillo.maxZ) * 0.5; // 12.75
  const pH = pasillo.height; // 5.8 m
  const wallH = pH;

  // Materiales base del pasillo
  const matCarpet = new THREE.MeshStandardMaterial({
    map: texturas.carpet.map,
    roughness: 0.9,
    metalness: 0.05
  });

  const matAcoustic = new THREE.MeshStandardMaterial({
    map: texturas.acousticWall.map,
    roughness: 0.85,
    metalness: 0.08
  });

  const matCeiling = new THREE.MeshStandardMaterial({
    map: texturas.ceiling.map,
    roughness: 0.88,
    metalness: 0.05
  });

  const matNavy = new THREE.MeshStandardMaterial({
    color: 0x0b1f4d,
    roughness: 0.5,
    metalness: 0.18
  });

  const matBlack = new THREE.MeshStandardMaterial({
    color: 0x111520,
    roughness: 0.72,
    metalness: 0.15
  });

  const matMetal = new THREE.MeshStandardMaterial({
    color: 0xb0bccd,
    roughness: 0.28,
    metalness: 0.85
  });

  const blueLed = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 1.35,
    roughness: 0.2
  });

  const magentaLed = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 1.3,
    roughness: 0.2
  });

  const warmLed = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.2,
    roughness: 0.2
  });

  // ---------------------------------------------------------------------------
  // 1. PISO, TECHO Y PAREDES DEL PASILLO PRINCIPAL
  // ---------------------------------------------------------------------------
  const pFloor = new THREE.Mesh(new THREE.BoxGeometry(pWidth, 0.24, pDepth + 0.5), matCarpet);
  pFloor.position.set(pCenterX, FLOOR_LEVEL - 0.12, pCenterZ + 0.15);
  pFloor.receiveShadow = true;
  root.add(pFloor);

  // Alfombra central guía azul real a lo largo del pasillo
  const runnerMat = new THREE.MeshStandardMaterial({ color: 0x102a63, roughness: 0.88 });
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(pWidth - 1.2, 2.5), runnerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(pCenterX, FLOOR_LEVEL + 0.008, pCenterZ + 0.15);
  root.add(runner);

  // Líneas LED guía en zócalos Norte y Sur
  const northFloorLed = new THREE.Mesh(new THREE.BoxGeometry(pWidth - 1.0, 0.04, 0.04), blueLed);
  northFloorLed.position.set(pCenterX, FLOOR_LEVEL + 0.02, pasillo.minZ + 0.34);
  root.add(northFloorLed);

  const pCeiling = new THREE.Mesh(new THREE.BoxGeometry(pWidth, 0.25, pDepth + 0.6), matCeiling);
  pCeiling.position.set(pCenterX, FLOOR_LEVEL + pH + 0.125, pCenterZ + 0.15);
  root.add(pCeiling);

  // Vigas arquitectónicas LED cada 6 m en el techo del pasillo
  for (let bx = Math.ceil(pasillo.minX / 6) * 6; bx <= pasillo.maxX; bx += 6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, pDepth), matNavy);
    beam.position.set(bx, FLOOR_LEVEL + pH - 0.12, pCenterZ + 0.15);
    root.add(beam);

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, pDepth - 0.8),
      Math.abs(bx) % 12 === 0 ? magentaLed : blueLed
    );
    strip.position.set(bx, FLOOR_LEVEL + pH - 0.25, pCenterZ + 0.15);
    root.add(strip);
  }

  // Paredes extremas Oeste y Este con puertas de emergencia
  const exitMat = new THREE.MeshStandardMaterial({
    map: texturas.brand.exitSign,
    emissiveMap: texturas.brand.exitSign,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 1.35,
    roughness: 0.2
  });

  [
    { x: pasillo.minX, dir: 1 },
    { x: pasillo.maxX, dir: -1 }
  ].forEach(({ x, dir }) => {
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, pDepth + 0.6), matAcoustic);
    endWall.position.set(x - dir * 0.15, FLOOR_LEVEL + wallH * 0.5, pCenterZ + 0.15);
    root.add(endWall);

    const emDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 1.5), matBlack);
    emDoor.position.set(x + dir * 0.04, FLOOR_LEVEL + 1.175, pCenterZ + 0.15);
    root.add(emDoor);

    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.1), matMetal);
    pushBar.position.set(x + dir * 0.10, FLOOR_LEVEL + 1.05, pCenterZ + 0.15);
    root.add(pushBar);

    const exFace = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.34), exitMat);
    exFace.position.set(x + dir * 0.08, FLOOR_LEVEL + 2.75, pCenterZ + 0.15);
    exFace.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    root.add(exFace);
  });

  // Tramos de pared Norte (Z = 9.65) cerrando exactamente los huecos entre Salas y SS.HH.
  const orderedRoomBounds = SALAS_CONFIG.slice().sort((a, b) => a.minX - b.minX);
  const lastRoomBounds = orderedRoomBounds[orderedRoomBounds.length - 1];
  const northGaps = [
    [pasillo.minX, orderedRoomBounds[0].minX],
    ...orderedRoomBounds.slice(0, -1).map((room, index) => [
      room.maxX,
      orderedRoomBounds[index + 1].minX
    ]),
    [lastRoomBounds.maxX, sshh.minX],
    [sshh.maxX, pasillo.maxX]
  ].filter(([x0, x1]) => x1 > x0);
  northGaps.forEach(([x0, x1]) => {
    const w = x1 - x0;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, 0.3), matAcoustic);
    seg.position.set((x0 + x1) * 0.5, FLOOR_LEVEL + wallH * 0.5, 9.65);
    root.add(seg);
  });

  // Pared Sur del Pasillo (Z = 16.15), perforada entre X=-19.5 y X=-12.5 para el paso al Lobby
  const lobbyOpenMinX = -19.5;
  const lobbyOpenMaxX = -12.5;
  const southLeftW = lobbyOpenMinX - pasillo.minX;
  const southRightW = pasillo.maxX - lobbyOpenMaxX;

  const southLeft = new THREE.Mesh(new THREE.BoxGeometry(southLeftW, wallH, 0.3), matAcoustic);
  southLeft.position.set(pasillo.minX + southLeftW * 0.5, FLOOR_LEVEL + wallH * 0.5, 16.15);
  root.add(southLeft);

  const southRight = new THREE.Mesh(new THREE.BoxGeometry(southRightW, wallH, 0.3), matAcoustic);
  southRight.position.set(lobbyOpenMaxX + southRightW * 0.5, FLOOR_LEVEL + wallH * 0.5, 16.15);
  root.add(southRight);

  // Dintel superior sobre el arco de acceso al Lobby (Y: 1.62+3.65 hasta techo)
  const archH = 3.65;
  const topArchH = wallH - archH;
  const southTop = new THREE.Mesh(new THREE.BoxGeometry(lobbyOpenMaxX - lobbyOpenMinX, topArchH, 0.3), matNavy);
  southTop.position.set((lobbyOpenMinX + lobbyOpenMaxX) * 0.5, FLOOR_LEVEL + archH + topArchH * 0.5, 16.15);
  root.add(southTop);

  [
    { x: -48.5, texture: texturas.complex.moviePosters.doomsday },
    { x: -31.0, texture: texturas.complex.moviePosters.dune },
    { x: -6.5, texture: texturas.complex.moviePosters.spiderman }
  ].forEach(({ x, texture }) => {
    const poster = crearPanelCineplanet(texture, matMetal, 1.45, 2.9);
    poster.rotation.y = Math.PI;
    poster.position.set(x, FLOOR_LEVEL + 2.75, 16.0);
    root.add(poster);
  });

  // Bancos de espera distribuidos junto a la pared Sur del pasillo
  const matSeat = new THREE.MeshStandardMaterial({
    map: texturas.velvet.map,
    color: 0x1e3a8a,
    roughness: 0.72,
    metalness: 0.08
  });

  [-52.5, -40.0, -24.0, -8.0, 11.0].forEach((benchX, index) => {
    const bench = new THREE.Group();
    bench.name = `BancoPasillo_${index + 1}`;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 0.72), matSeat);
    seat.position.set(0, 0.58, 0);
    bench.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.82, 0.16), matSeat);
    back.position.set(0, 1.05, 0.38);
    bench.add(back);

    [-1.62, 1.62].forEach((sideX) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.72), matMetal);
      arm.position.set(sideX, 0.78, -0.12);
      bench.add(arm);

      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.18), matMetal);
      leg.position.set(sideX * 0.82, 0.26, 0);
      bench.add(leg);
    });

    bench.position.set(benchX, FLOOR_LEVEL, 14.55);
    root.add(bench);

    colliders.push({
      name: `BancoPasillo_${index + 1}`,
      minX: benchX - 1.55,
      maxX: benchX + 1.55,
      minZ: 14.10,
      maxZ: 15.15
    });
  });

  // ---------------------------------------------------------------------------
  // 2. LETREROS LUMINOSOS SOBRE CADA SALA Y SEÑALIZACIÓN DIRECCIONAL
  // ---------------------------------------------------------------------------
  SALAS_CONFIG.forEach((s) => {
    const signTex = texturas.brand.salaSigns[Number(s.numero) - 1];
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.85,
      roughness: 0.25
    });

    const housing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.25, 0.16), matNavy);
    housing.position.set(s.doorX, FLOOR_LEVEL + 3.45, 9.88);
    root.add(housing);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.12), signMat);
    face.position.set(s.doorX, FLOOR_LEVEL + 3.45, 9.97);
    root.add(face);

    // Franja luminosa sobre el marco de puerta
    const doorLed = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.05, 0.06),
      new THREE.MeshStandardMaterial({
        color: s.accentHex,
        emissive: new THREE.Color(s.accentHex),
        emissiveIntensity: 1.5
      })
    );
    doorLed.position.set(s.doorX, FLOOR_LEVEL + 2.66, 9.90);
    root.add(doorLed);
  });

  // Señales colgantes direccionales en el techo del pasillo
  const dirSigns = [
    { x: -17.0, z: 13.0, title: "← SALAS 01 · 02    |    SALA 04 · SS.HH. →", sub: "SALA 03 PRIME VIP AL FRENTE", accent: "#e11d48", rotY: 0 },
    { x: -42.5, z: 13.0, title: "← SALA 01 (2D)  ·  SALA 02 (3D) →", sub: "SALIDA AL LOBBY", accent: "#3b82f6", rotY: 0 },
    { x: 6.5, z: 13.0, title: "SALA 04 DIGITAL   |   SS.HH. BAÑOS →", sub: "← LOBBY · DULCERÍA", accent: "#06b6d4", rotY: 0 }
  ];
  dirSigns.forEach((ds) => {
    const tex = crearLetreroTexto(ds.title, ds.sub, ds.accent);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.78,
      roughness: 0.25
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.82, 0.12), matNavy);
    box.position.set(ds.x, FLOOR_LEVEL + pH - 0.95, ds.z);
    box.rotation.y = ds.rotY;
    root.add(box);

    // Doble cara para leerlo caminando en ambos sentidos
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(3.66, 0.72), mat);
    f1.position.set(ds.x, FLOOR_LEVEL + pH - 0.95, ds.z + 0.068);
    root.add(f1);

    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(3.66, 0.72), mat);
    f2.position.set(ds.x, FLOOR_LEVEL + pH - 0.95, ds.z - 0.068);
    f2.rotation.y = Math.PI;
    root.add(f2);

    // Varillas de suspensión al techo
    [-1.4, 1.4].forEach((ox) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8), matMetal);
      rod.position.set(ds.x + ox, FLOOR_LEVEL + pH - 0.32, ds.z);
      root.add(rod);
    });
  });

  // Papeleras / estaciones de reciclaje en el pasillo
  [-38.5, -22.5, -8.5, 8.5].forEach((bx) => {
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.78, 16), matMetal);
    bin.position.set(bx, FLOOR_LEVEL + 0.39, 10.18);
    root.add(bin);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 16), matNavy);
    lid.position.set(bx, FLOOR_LEVEL + 0.80, 10.18);
    root.add(lid);
  });

  // ---------------------------------------------------------------------------
  // 3. SS.HH. — BAÑOS DAMAS Y CABALLEROS (X: 9.5..19.5, Z: 0.5..9.5, Y = 1.62)
  // ---------------------------------------------------------------------------
  const bathGroup = new THREE.Group();
  bathGroup.name = "ServiciosHigienicos";

  const bW = sshh.maxX - sshh.minX; // 10.0 m
  const bD = sshh.maxZ - sshh.minZ; // 9.0 m
  const bCX = sshh.centerX; // 14.5
  const bCZ = (sshh.minZ + sshh.maxZ) * 0.5; // 5.0
  const bH = sshh.height; // 4.6 m

  const matBathFloor = new THREE.MeshStandardMaterial({
    map: texturas.complex.bathFloorTile,
    roughness: 0.32,
    metalness: 0.08
  });

  const matBathWall = new THREE.MeshStandardMaterial({
    map: texturas.complex.bathWallTile,
    roughness: 0.38,
    metalness: 0.06
  });

  const matPorcelain = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.16,
    metalness: 0.05
  });

  const matMarble = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.22,
    metalness: 0.18
  });

  const matMirror = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.05,
    metalness: 0.94
  });

  const matPartitionMen = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.45,
    metalness: 0.15
  });

  const matPartitionWomen = new THREE.MeshStandardMaterial({
    color: 0x9f1239,
    roughness: 0.45,
    metalness: 0.15
  });

  // Piso y techo del baño
  const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.24, bD), matBathFloor);
  bathFloor.position.set(bCX, FLOOR_LEVEL - 0.12, bCZ);
  bathFloor.receiveShadow = true;
  bathGroup.add(bathFloor);

  const bathCeiling = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.2, bD), matPorcelain);
  bathCeiling.position.set(bCX, FLOOR_LEVEL + bH + 0.1, bCZ);
  bathGroup.add(bathCeiling);

  // Paneles luminosos LED en el techo del baño
  [12.0, 17.0].forEach((lx) => {
    [3.5, 7.2].forEach((lz) => {
      const ledPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.05, 0.8),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: new THREE.Color(0xf0f9ff),
          emissiveIntensity: 1.5
        })
      );
      ledPanel.position.set(lx, FLOOR_LEVEL + bH - 0.03, lz);
      bathGroup.add(ledPanel);
    });
  });

  // Paredes perimetrales de SS.HH.
  const bathNorth = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, 0.25), matBathWall);
  bathNorth.position.set(bCX, FLOOR_LEVEL + bH * 0.5, sshh.minZ - 0.125);
  bathGroup.add(bathNorth);

  const bathWest = new THREE.Mesh(new THREE.BoxGeometry(0.25, bH, bD), matBathWall);
  bathWest.position.set(sshh.minX - 0.125, FLOOR_LEVEL + bH * 0.5, bCZ);
  bathGroup.add(bathWest);

  const bathEast = new THREE.Mesh(new THREE.BoxGeometry(0.25, bH, bD), matBathWall);
  bathEast.position.set(sshh.maxX + 0.125, FLOOR_LEVEL + bH * 0.5, bCZ);
  bathGroup.add(bathEast);

  // Pared Sur del baño (Z = 9.65, compartida con Pasillo, vano de 2.6 m en X=14.5)
  const bDoorHalf = 1.30;
  const bDoorH = 2.55;
  const bSideW = bW * 0.5 - bDoorHalf; // 3.7 m

  const bSouthL = new THREE.Mesh(new THREE.BoxGeometry(bSideW, pH, 0.3), matAcoustic);
  bSouthL.position.set(sshh.minX + bSideW * 0.5, FLOOR_LEVEL + pH * 0.5, 9.65);
  bathGroup.add(bSouthL);

  const bSouthR = new THREE.Mesh(new THREE.BoxGeometry(bSideW, pH, 0.3), matAcoustic);
  bSouthR.position.set(sshh.maxX - bSideW * 0.5, FLOOR_LEVEL + pH * 0.5, 9.65);
  bathGroup.add(bSouthR);

  const bTopH = pH - bDoorH;
  const bSouthTop = new THREE.Mesh(new THREE.BoxGeometry(bDoorHalf * 2, bTopH, 0.3), matAcoustic);
  bSouthTop.position.set(bCX, FLOOR_LEVEL + bDoorH + bTopH * 0.5, 9.65);
  bathGroup.add(bSouthTop);

  // Marco y letrero luminoso "SS.HH. · BAÑOS" mirando al pasillo
  const sshhTex = crearLetreroTexto("🚻  SS.HH. · BAÑOS", "CABALLEROS  |  DAMAS", "#38bdf8");
  const sshhMat = new THREE.MeshStandardMaterial({
    map: sshhTex,
    emissiveMap: sshhTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.9,
    roughness: 0.2
  });
  const sshhBox = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.95, 0.14), matNavy);
  sshhBox.position.set(bCX, FLOOR_LEVEL + 3.35, 9.88);
  bathGroup.add(sshhBox);

  const sshhFace = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 0.84), sshhMat);
  sshhFace.position.set(bCX, FLOOR_LEVEL + 3.35, 9.96);
  bathGroup.add(sshhFace);

  // Muro divisor central entre Caballeros (Oeste: X 9.5..14.5) y Damas (Este: X 14.5..19.5)
  // Va desde Z = 0.5 hasta Z = 6.6 dejando un vestíbulo amplio de ingreso (Z = 6.6..9.5)
  const divWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, bH, 6.1), matBathWall);
  divWall.position.set(bCX, FLOOR_LEVEL + bH * 0.5, 3.55);
  bathGroup.add(divWall);

  // Letreros interiores CABALLEROS (azul) y DAMAS (magenta) en el vestíbulo
  const menTex = crearLetreroTexto("♂  CABALLEROS", "", "#3b82f6", "#0b1f4d");
  const menSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.52),
    new THREE.MeshStandardMaterial({ map: menTex, emissiveMap: menTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.85 })
  );
  menSign.position.set(12.1, FLOOR_LEVEL + 2.75, 6.65);
  bathGroup.add(menSign);

  const womenTex = crearLetreroTexto("♀  DAMAS", "", "#ec4899", "#3b0726");
  const womenSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.52),
    new THREE.MeshStandardMaterial({ map: womenTex, emissiveMap: womenTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.85 })
  );
  womenSign.position.set(16.9, FLOOR_LEVEL + 2.75, 6.65);
  bathGroup.add(womenSign);

  // Helper para crear un inodoro de porcelana
  function crearInodoro(x, z) {
    const wc = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 12), matPorcelain);
    base.position.set(0, 0.21, 0.08);
    wc.add(base);
    const bowl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.48), matPorcelain);
    bowl.position.set(0, 0.44, 0.08);
    wc.add(bowl);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.44, 0.18), matPorcelain);
    tank.position.set(0, 0.68, -0.14);
    wc.add(tank);
    wc.position.set(x, FLOOR_LEVEL, z);
    return wc;
  }

  // Helper para construir una mitad de baño (Caballeros o Damas)
  function construirAlaBano({ side, minX, maxX, partMat, includeUrinals }) {
    const isMen = side === "men";
    // 1) 3 Cubículos con inodoros en pared Norte (Z = 0.6..2.2)
    const stallW = (maxX - minX) / 3;
    for (let i = 0; i < 3; i++) {
      const sx0 = minX + i * stallW;
      const scx = sx0 + stallW * 0.5;

      // Puerta y marco frontal del cubículo en Z = 2.15
      const door = new THREE.Mesh(new THREE.BoxGeometry(stallW - 0.18, 1.95, 0.05), partMat);
      door.position.set(scx, FLOOR_LEVEL + 1.12, 2.15);
      bathGroup.add(door);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.08), matMetal);
      handle.position.set(scx + stallW * 0.34, FLOOR_LEVEL + 1.05, 2.18);
      bathGroup.add(handle);

      if (i > 0) {
        const divider = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.05, 1.65), partMat);
        divider.position.set(sx0, FLOOR_LEVEL + 1.15, 1.35);
        bathGroup.add(divider);
      }

      bathGroup.add(crearInodoro(scx, 1.1));
    }

    // 2) Encimera de granito con 3 lavamanos + espejo retroiluminado en pared exterior
    const sinkWallX = isMen ? minX + 0.32 : maxX - 0.32;
    const mirrorX = isMen ? minX + 0.05 : maxX - 0.05;
    const inward = isMen ? 1 : -1;

    const counter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 3.2), matMarble);
    counter.position.set(sinkWallX, FLOOR_LEVEL + 0.86, 4.4);
    bathGroup.add(counter);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 3.16), matNavy);
    apron.position.set(sinkWallX, FLOOR_LEVEL + 0.72, 4.4);
    bathGroup.add(apron);

    // Espejo amplio con marco LED
    const mirrorBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.24, 3.14),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xe0f2fe),
        emissiveIntensity: 1.1
      })
    );
    mirrorBack.position.set(mirrorX, FLOOR_LEVEL + 1.68, 4.4);
    bathGroup.add(mirrorBack);

    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.12), matMirror);
    mirrorGlass.position.set(mirrorX + inward * 0.03, FLOOR_LEVEL + 1.68, 4.4);
    mirrorGlass.rotation.y = isMen ? Math.PI / 2 : -Math.PI / 2;
    bathGroup.add(mirrorGlass);

    // 3 lavabos con grifos cromados
    [3.35, 4.4, 5.45].forEach((sz) => {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.12, 16), matPorcelain);
      basin.position.set(sinkWallX + inward * 0.02, FLOOR_LEVEL + 0.90, sz);
      bathGroup.add(basin);

      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8), matMetal);
      faucet.position.set(sinkWallX - inward * 0.18, FLOOR_LEVEL + 0.98, sz);
      bathGroup.add(faucet);

      const spout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), matMetal);
      spout.position.set(sinkWallX - inward * 0.12, FLOOR_LEVEL + 1.05, sz);
      bathGroup.add(spout);
    });

    // Secador de manos eléctrico + papelera
    const dryer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.24), matMetal);
    dryer.position.set(mirrorX + inward * 0.08, FLOOR_LEVEL + 1.32, 6.22);
    bathGroup.add(dryer);

    const trash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.32), matMetal);
    trash.position.set(mirrorX + inward * 0.20, FLOOR_LEVEL + 0.28, 6.22);
    bathGroup.add(trash);

    // 3) Urinarios con mamparas en el muro divisor para Caballeros
    if (includeUrinals) {
      [3.3, 4.35, 5.4].forEach((uz) => {
        const urinal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.58, 0.34), matPorcelain);
        urinal.position.set(maxX - 0.16, FLOOR_LEVEL + 0.95, uz);
        bathGroup.add(urinal);
      });
      [3.82, 4.88].forEach((dz) => {
        const uDiv = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.92, 0.04), partMat);
        uDiv.position.set(maxX - 0.24, FLOOR_LEVEL + 1.05, dz);
        bathGroup.add(uDiv);
      });
    }
  }

  construirAlaBano({
    side: "men",
    minX: 9.65,
    maxX: 14.35,
    partMat: matPartitionMen,
    includeUrinals: true
  });

  construirAlaBano({
    side: "women",
    minX: 14.65,
    maxX: 19.35,
    partMat: matPartitionWomen,
    includeUrinals: false
  });

  // Colisionadores internos del baño (encimeras de lavabos)
  colliders.push(
    { name: "SSHH_LavabosHombres", minX: 9.5, maxX: 10.45, minZ: 2.6, maxZ: 6.45 },
    { name: "SSHH_LavabosMujeres", minX: 18.55, maxX: 19.5, minZ: 2.6, maxZ: 6.45 }
  );

  root.add(bathGroup);
  scene.add(root);

  return { group: root, colliders };
}
