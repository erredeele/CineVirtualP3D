import * as THREE from "three";
import { ROOM_CONFIG } from "./crearSala.js";
import { crearPlacaButaca, crearMarcadorFila } from "./texturas.js";

/**
 * Crea las 40 butacas ergonómicas estilo Cineplanet (Filas A–E, 8 por fila,
 * 4 a cada lado del pasillo central), con terciopelo texturizado, apoyabrazos
 * con portavasos y placas legibles de fila y número.
 */
export function crearButacas(scene, texturas, roomConfigs = [{
  ...ROOM_CONFIG,
  id: "sala4",
  nombre: "Sala 04",
  centerX: 0
}]) {
  const rootGroup = new THREE.Group();
  rootGroup.name = "BloquesButacasCineplanet";

  const seats = [];
  const interactiveMeshes = [];

  // Geometrías compartidas para máximo rendimiento en WebGL
  const geoSeatBase = new THREE.BoxGeometry(0.66, 0.14, 0.56);
  const geoSeatFrontLip = new THREE.CylinderGeometry(0.07, 0.07, 0.66, 12);
  geoSeatFrontLip.rotateZ(Math.PI / 2);

  const geoBackLower = new THREE.BoxGeometry(0.66, 0.56, 0.13);
  const geoBackUpper = new THREE.BoxGeometry(0.62, 0.34, 0.14);
  const geoHeadrest = new THREE.BoxGeometry(0.54, 0.18, 0.12);
  const geoBolster = new THREE.BoxGeometry(0.08, 0.78, 0.16);
  const geoPiping = new THREE.BoxGeometry(0.025, 0.66, 0.04);

  const geoArmrest = new THREE.BoxGeometry(0.12, 0.10, 0.58);
  const geoArmSupport = new THREE.BoxGeometry(0.09, 0.52, 0.44);
  const geoCupOuter = new THREE.CylinderGeometry(0.056, 0.048, 0.09, 16);
  const geoCupHole = new THREE.CylinderGeometry(0.042, 0.038, 0.095, 16);

  const geoPedestal = new THREE.BoxGeometry(0.32, 0.36, 0.28);
  const geoFootPlate = new THREE.BoxGeometry(0.46, 0.04, 0.42);
  const geoPlaque = new THREE.PlaneGeometry(0.22, 0.11);
  const geoRowBadge = new THREE.PlaneGeometry(0.16, 0.16);

  // Materiales compartidos para herrajes, apoyabrazos y portavasos
  const matFrameDark = new THREE.MeshStandardMaterial({
    color: 0x12151e,
    roughness: 0.72,
    metalness: 0.28
  });

  const matArmLeather = new THREE.MeshStandardMaterial({
    color: 0x181c28,
    roughness: 0.52,
    metalness: 0.12
  });

  const matCupRing = new THREE.MeshStandardMaterial({
    color: 0x8d99ae,
    roughness: 0.32,
    metalness: 0.78
  });

  const matCupVoid = new THREE.MeshStandardMaterial({
    color: 0x05070b,
    roughness: 0.95,
    metalness: 0.0
  });

  const matMagentaPiping = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: new THREE.Color(0x4a071a),
    emissiveIntensity: 0.35,
    roughness: 0.45,
    metalness: 0.12
  });

  // 4 asientos a cada lado del pasillo central, como en Sala 04
  const seatOffsetsX = [
    -5.20, -4.05, -2.90, -1.75, // Asientos 1, 2, 3, 4
    1.75, 2.90, 4.05, 5.20      // Asientos 5, 6, 7, 8
  ];

  roomConfigs.forEach((roomConfig) => {
    const {
      id: roomId,
      nombre: roomLabel,
      centerX = 0,
      rows: configuredRows,
      tierStartZ,
      tierDepth,
      tierBaseHeight,
      tierRise,
      screenCenter,
      aisleHalfWidth
    } = roomConfig;
    const rows = Array.isArray(configuredRows)
      ? configuredRows
      : Array.from({ length: configuredRows }, (_, index) => String.fromCharCode(65 + index));
    const seatPositionsX = seatOffsetsX.map((offset) => centerX + offset);

    rows.forEach((rowLetter, rowIdx) => {
      const floorY = tierBaseHeight + rowIdx * tierRise;
      const seatZ = tierStartZ + rowIdx * tierDepth + tierDepth * 0.56;
      const rowBadgeTex = crearMarcadorFila(rowLetter);

      seatPositionsX.forEach((seatX, colIdx) => {
        const seatNum = colIdx + 1;
        const code = `${rowLetter}${seatNum}`;

        const seatGroup = new THREE.Group();
        seatGroup.name = `Butaca_${roomId}_${code}`;
        seatGroup.position.set(seatX, floorY, seatZ);

        // Material de terciopelo propio por butaca (comparte texturas GPU) para permitir
        // hover y resaltado individual sin afectar a las demás
        const velvetMat = new THREE.MeshStandardMaterial({
          color: 0x164296, // Azul corporativo Cineplanet sobre textura terciopelo
          map: texturas.velvet.map,
          bumpMap: texturas.velvet.bumpMap,
          bumpScale: 0.025,
          roughnessMap: texturas.velvet.roughnessMap,
          roughness: 0.82,
          metalness: 0.05,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0.0
        });

        // Pedestal y placa base anclados a la grada
        const foot = new THREE.Mesh(geoFootPlate, matFrameDark);
        foot.position.set(0, 0.02, 0.02);
        foot.receiveShadow = true;
        seatGroup.add(foot);

        const pedestal = new THREE.Mesh(geoPedestal, matFrameDark);
        pedestal.position.set(0, 0.20, 0.04);
        pedestal.castShadow = true;
        seatGroup.add(pedestal);

        // Cojín de asiento ergonómico
        const cushion = new THREE.Mesh(geoSeatBase, velvetMat);
        cushion.position.set(0, 0.44, -0.02);
        cushion.castShadow = true;
        cushion.receiveShadow = true;
        seatGroup.add(cushion);

        const frontLip = new THREE.Mesh(geoSeatFrontLip, velvetMat);
        frontLip.position.set(0, 0.44, -0.30);
        seatGroup.add(frontLip);

        // Respaldo alto ergonómico inclinado ligeramente hacia atrás (+Z)
        const backGroup = new THREE.Group();
        backGroup.position.set(0, 0.50, 0.24);
        backGroup.rotation.x = 0.14; // Reclinación cómoda de sala moderna

        const backLower = new THREE.Mesh(geoBackLower, velvetMat);
        backLower.position.set(0, 0.28, 0);
        backLower.castShadow = true;
        backLower.receiveShadow = true;
        backGroup.add(backLower);

        const backUpper = new THREE.Mesh(geoBackUpper, velvetMat);
        backUpper.position.set(0, 0.68, -0.01);
        backUpper.castShadow = true;
        backUpper.receiveShadow = true;
        backGroup.add(backUpper);

        // Cabecera acolchada ergonómica
        const headrest = new THREE.Mesh(geoHeadrest, velvetMat);
        headrest.position.set(0, 0.88, -0.03);
        headrest.castShadow = true;
        backGroup.add(headrest);

        // Aletas laterales ergonómicas y ribete magenta Cineplanet
        [-0.31, 0.31].forEach((bx) => {
          const bolster = new THREE.Mesh(geoBolster, velvetMat);
          bolster.position.set(bx, 0.45, -0.04);
          bolster.castShadow = true;
          backGroup.add(bolster);

          const piping = new THREE.Mesh(geoPiping, matMagentaPiping);
          piping.position.set(bx * 1.07, 0.48, -0.10);
          backGroup.add(piping);
        });

        // Placa frontal y trasera legible con fila y número (A1..E8)
        const plaqueTex = crearPlacaButaca(code);
        const plaqueMat = new THREE.MeshStandardMaterial({
          map: plaqueTex,
          emissiveMap: plaqueTex,
          emissive: new THREE.Color(0x93c5fd),
          emissiveIntensity: 0.28,
          roughness: 0.32,
          metalness: 0.35
        });

        // Placa visible desde el frente (al caminar mirando hacia las butacas)
        const plaqueFront = new THREE.Mesh(geoPlaque, plaqueMat);
        plaqueFront.position.set(0, 0.90, -0.095);
        plaqueFront.rotation.y = Math.PI;
        backGroup.add(plaqueFront);

        // Placa visible desde atrás (al entrar desde el pasillo trasero)
        const plaqueBack = new THREE.Mesh(geoPlaque, plaqueMat);
        plaqueBack.position.set(0, 0.86, 0.085);
        backGroup.add(plaqueBack);

        // Carcasa trasera negra rígida del respaldo
        const backShell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.04), matFrameDark);
        backShell.position.set(0, 0.46, 0.062);
        backGroup.add(backShell);

        seatGroup.add(backGroup);

        // Apoyabrazos con portavasos integrado en ambos lados
        [-0.39, 0.39].forEach((ax) => {
          const support = new THREE.Mesh(geoArmSupport, matFrameDark);
          support.position.set(ax, 0.30, 0.04);
          support.castShadow = true;
          seatGroup.add(support);

          const arm = new THREE.Mesh(geoArmrest, matArmLeather);
          arm.position.set(ax, 0.59, -0.02);
          arm.castShadow = true;
          seatGroup.add(arm);

          // Portavasos en el extremo frontal del apoyabrazos
          const cupOuter = new THREE.Mesh(geoCupOuter, matCupRing);
          cupOuter.position.set(ax, 0.61, -0.26);
          seatGroup.add(cupOuter);

          const cupHole = new THREE.Mesh(geoCupHole, matCupVoid);
          cupHole.position.set(ax, 0.616, -0.26);
          seatGroup.add(cupHole);
        });

        // Indicador luminoso de fila (A–E) en el costado del pasillo central (asientos 4 y 5)
        if (seatNum === 4 || seatNum === 5) {
          const aisleSide = seatNum === 4 ? 1 : -1;
          const badgeMat = new THREE.MeshStandardMaterial({
            map: rowBadgeTex,
            emissiveMap: rowBadgeTex,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.75,
            roughness: 0.3
          });
          const badge = new THREE.Mesh(geoRowBadge, badgeMat);
          badge.position.set(aisleSide * 0.455, 0.42, -0.02);
          badge.rotation.y = aisleSide > 0 ? Math.PI / 2 : -Math.PI / 2;
          seatGroup.add(badge);
        }

        // Posición ocular exacta cuando el usuario se sienta en esta butaca
        const eyePosition = new THREE.Vector3(seatX, floorY + 1.18, seatZ - 0.08);
        const lookTarget = new THREE.Vector3(screenCenter.x, screenCenter.y - 0.05, screenCenter.z);

        const seatObj = {
          id: `${roomId}_${code}`,
          code,
          roomId,
          roomLabel,
          row: rowLetter,
          number: seatNum,
          label: `Fila ${rowLetter} · Asiento ${seatNum} (${roomLabel})`,
          group: seatGroup,
          velvetMat,
          plaqueMat,
          eyePosition,
          cameraPos: eyePosition,
          lookTarget,
          worldPos: new THREE.Vector3(seatX, floorY, seatZ),
          aisleX: seatX < centerX ? centerX - aisleHalfWidth : centerX + aisleHalfWidth,
          side: seatX < centerX ? -1 : 1,
          isHovered: false,
          isSelected: false,
          actualizarVisual() {
            if (this.isSelected) {
              this.velvetMat.emissive.setHex(0xe11d48);
              this.velvetMat.emissiveIntensity = 0.52;
              this.plaqueMat.emissiveIntensity = 0.95;
            } else if (this.isHovered) {
              this.velvetMat.emissive.setHex(0x2563eb);
              this.velvetMat.emissiveIntensity = 0.48;
              this.plaqueMat.emissiveIntensity = 0.78;
            } else {
              this.velvetMat.emissive.setHex(0x000000);
              this.velvetMat.emissiveIntensity = 0.0;
              this.plaqueMat.emissiveIntensity = 0.28;
            }
          }
        };

        seatGroup.traverse((child) => {
          if (child.isMesh) {
            child.userData.seatInfo = seatObj;
            interactiveMeshes.push(child);
          }
        });

        seats.push(seatObj);
        rootGroup.add(seatGroup);
      });
    });
  });

  scene.add(rootGroup);

  let currentHover = null;
  let currentSelected = null;

  function setHoveredSeat(seat) {
    if (currentHover === seat) return;
    if (currentHover) {
      currentHover.isHovered = false;
      currentHover.actualizarVisual();
    }
    currentHover = seat || null;
    if (currentHover) {
      currentHover.isHovered = true;
      currentHover.actualizarVisual();
    }
  }

  function setSelectedSeat(seat) {
    if (currentSelected === seat) return;
    if (currentSelected) {
      currentSelected.isSelected = false;
      currentSelected.actualizarVisual();
    }
    currentSelected = seat || null;
    if (currentSelected) {
      currentSelected.isSelected = true;
      currentSelected.actualizarVisual();
    }
  }

  return {
    group: rootGroup,
    seats,
    interactiveMeshes,
    setHoveredSeat,
    setSelectedSeat,
    getSelectedSeat: () => currentSelected
  };
}
