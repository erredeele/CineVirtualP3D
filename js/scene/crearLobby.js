import * as THREE from "three";
import { COMPLEX_BOUNDS, FLOOR_LEVEL } from "./complexConfig.js";
import { crearLetreroTexto, crearPanelCineplanet, crearPantallaQuiosco } from "./texturas.js";

/**
 * Construye el Lobby Principal de Cineplanet:
 * - Fachada panorámica de vidrio con pórtico de ingreso y logotipo gigante
 * - Boletería / Taquilla (Oeste) con 4 módulos, cartelera de horarios y tarifas
 * - 3 Quioscos interactivos de autocompra de entradas
 * - Dulcería / Confitería (Este) con máquinas de canchita iluminadas, dispensadores de
 *   bebidas, vitrinas de snacks, menú luminoso y mesas altas
 * - Control de Entradas (QR) en el paso central al Pasillo de Salas
 * - Islas de sillones lounge y plantas decorativas
 */
export function crearLobby(scene, texturas) {
  const root = new THREE.Group();
  root.name = "LobbyPrincipalCineplanet";

  const colliders = [];
  const interactiveObjects = [];

  const { lobby } = COMPLEX_BOUNDS;
  const lW = lobby.maxX - lobby.minX; // 40 m (X: -36 a +4)
  const lCX = lobby.centerX; // -16
  const lD = lobby.maxZ - lobby.minZ; // 15 m (Z: 16.5 a 31.5)
  const lCZ = (lobby.minZ + lobby.maxZ) * 0.5; // 24.0
  const lH = lobby.height; // 8.4 m

  // Materiales
  const matFloorTile = new THREE.MeshStandardMaterial({
    map: texturas.complex.lobbyTile,
    roughness: 0.24,
    metalness: 0.14
  });

  const matCarpet = new THREE.MeshStandardMaterial({
    map: texturas.carpet.map,
    roughness: 0.9,
    metalness: 0.04
  });

  const matNavy = new THREE.MeshStandardMaterial({
    color: 0x0b1f4d,
    roughness: 0.48,
    metalness: 0.2
  });

  const matBlue = new THREE.MeshStandardMaterial({
    color: 0x1546a0,
    roughness: 0.4,
    metalness: 0.24
  });

  const matWall = new THREE.MeshStandardMaterial({
    color: 0x0e1a36,
    roughness: 0.72,
    metalness: 0.12
  });

  const matCeiling = new THREE.MeshStandardMaterial({
    map: texturas.ceiling.map,
    roughness: 0.88,
    metalness: 0.05
  });

  const matBlack = new THREE.MeshStandardMaterial({
    color: 0x101522,
    roughness: 0.65,
    metalness: 0.18
  });

  const matMetal = new THREE.MeshStandardMaterial({
    color: 0xb8c4d6,
    roughness: 0.26,
    metalness: 0.86
  });

  const matWood = new THREE.MeshStandardMaterial({
    map: texturas.woodStage.map,
    roughness: 0.42,
    metalness: 0.08
  });

  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.28
  });

  const blueLed = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 1.5,
    roughness: 0.2
  });

  const magentaLed = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 1.45,
    roughness: 0.2
  });

  const warmLed = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.35,
    roughness: 0.2
  });

  // ---------------------------------------------------------------------------
  // 1. PISO DE PORCELANATO, ALFOMBRA CENTRAL Y TECHO DE DOBLE ALTURA
  // ---------------------------------------------------------------------------
  const floor = new THREE.Mesh(new THREE.BoxGeometry(lW, 0.24, lD + 0.4), matFloorTile);
  floor.position.set(lCX, FLOOR_LEVEL - 0.12, lCZ);
  floor.receiveShadow = true;
  root.add(floor);

  // Avenida alfombrada central que conecta la puerta principal con el Control de Tickets
  const avenue = new THREE.Mesh(new THREE.PlaneGeometry(6.8, lD - 0.6), matCarpet);
  avenue.rotation.x = -Math.PI / 2;
  avenue.position.set(lCX, FLOOR_LEVEL + 0.01, lCZ);
  root.add(avenue);

  [-3.42, 3.42].forEach((ox) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, lD - 0.6), magentaLed);
    trim.position.set(lCX + ox, FLOOR_LEVEL + 0.01, lCZ);
    root.add(trim);
  });

  // Techo de doble altura con plafones LED flotantes
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(lW, 0.28, lD + 0.4), matCeiling);
  ceiling.position.set(lCX, FLOOR_LEVEL + lH + 0.14, lCZ);
  root.add(ceiling);

  // 3 Anillos / Plafones luminosos arquitectónicos en el techo del Lobby
  [-28.0, -16.0, -4.0].forEach((cx, idx) => {
    const coveW = idx === 1 ? 8.5 : 6.4;
    const coveD = idx === 1 ? 9.5 : 7.5;
    const cove = new THREE.Mesh(new THREE.BoxGeometry(coveW, 0.28, coveD), matNavy);
    cove.position.set(cx, FLOOR_LEVEL + lH - 0.18, lCZ);
    root.add(cove);

    const glowMat = idx === 1 ? magentaLed : blueLed;
    [-coveD * 0.5, coveD * 0.5].forEach((oz) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(coveW + 0.1, 0.06, 0.08), glowMat);
      bar.position.set(cx, FLOOR_LEVEL + lH - 0.34, lCZ + oz);
      root.add(bar);
    });
    [-coveW * 0.5, coveW * 0.5].forEach((ox) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, coveD + 0.1), glowMat);
      bar.position.set(cx + ox, FLOOR_LEVEL + lH - 0.34, lCZ);
      root.add(bar);
    });
  });

  // Paredes laterales Oeste (X=-36) y Este (X=+4)
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, lH, lD), matWall);
  westWall.position.set(lobby.minX - 0.15, FLOOR_LEVEL + lH * 0.5, lCZ);
  root.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, lH, lD), matWall);
  eastWall.position.set(lobby.maxX + 0.15, FLOOR_LEVEL + lH * 0.5, lCZ);
  root.add(eastWall);

  // Pared Norte alta del Lobby (sobre el pasillo, de Y = FLOOR_LEVEL+5.8 hasta FLOOR_LEVEL+8.4)
  const northUpperH = lH - 5.8;
  const northUpper = new THREE.Mesh(new THREE.BoxGeometry(lW, northUpperH, 0.3), matNavy);
  northUpper.position.set(lCX, FLOOR_LEVEL + 5.8 + northUpperH * 0.5, 16.35);
  root.add(northUpper);

  // Logotipo gigante oficial de Cineplanet centrado sobre el paso a salas (cara Sur mirando al Lobby)
  const logoMat = new THREE.MeshStandardMaterial({
    map: texturas.brand.logo,
    emissiveMap: texturas.brand.logo,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.2
  });
  const mainLogo = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.2), logoMat);
  mainLogo.position.set(lCX, FLOOR_LEVEL + 6.95, 16.52);
  root.add(mainLogo);

  [lCX - lW * 0.16, lCX + lW * 0.16].forEach((posterX) => {
    const poster = crearPanelCineplanet(texturas.brand.panel, matMetal, 1.2, 2.4);
    poster.position.set(posterX, FLOOR_LEVEL + 7.1, 16.5);
    root.add(poster);
  });

  // Pósteres de películas en la pared lateral Este del Lobby
  [
    { z: 19.5, texture: texturas.complex.moviePosters.conjuro },
    { z: 24.0, texture: texturas.complex.moviePosters.nocheSinPaz },
    { z: 28.5, texture: texturas.complex.moviePosters.olaya }
  ].forEach(({ z, texture }) => {
    const poster = crearPanelCineplanet(texture, matMetal, 1.45, 2.9);
    poster.rotation.y = -Math.PI / 2;
    poster.position.set(lobby.maxX - 0.08, FLOOR_LEVEL + 2.75, z);
    root.add(poster);
  });

  // ---------------------------------------------------------------------------
  // 2. FACHADA PANORÁMICA DE VIDRIO (Z = 31.5) Y PASEO EXTERIOR
  // ---------------------------------------------------------------------------
  const glassFacade = new THREE.Mesh(new THREE.PlaneGeometry(lW, lH - 0.6), matGlass);
  glassFacade.position.set(lCX, FLOOR_LEVEL + (lH - 0.6) * 0.5, lobby.maxZ);
  glassFacade.rotation.y = Math.PI;
  root.add(glassFacade);

  // Perfiles metálicos verticales de la fachada
  for (let mx = lobby.minX; mx <= lobby.maxX; mx += 4.0) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, lH, 0.22), matMetal);
    mullion.position.set(mx, FLOOR_LEVEL + lH * 0.5, lobby.maxZ);
    root.add(mullion);
  }
  [3.4, 6.2].forEach((hy) => {
    const transom = new THREE.Mesh(new THREE.BoxGeometry(lW, 0.14, 0.2), matMetal);
    transom.position.set(lCX, FLOOR_LEVEL + hy, lobby.maxZ);
    root.add(transom);
  });

  // Marco luminoso de puerta principal automática (X = -16, Z = 31.45)
  const entranceHeader = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.9, 0.35), matNavy);
  entranceHeader.position.set(lCX, FLOOR_LEVEL + 3.55, lobby.maxZ - 0.08);
  root.add(entranceHeader);

  const welcomeTex = crearLetreroTexto("BIENVENIDOS A CINEPLANET", "INGRESO PRINCIPAL · 4 SALAS", "#e11d48");
  const welcomeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.3, 0.76),
    new THREE.MeshStandardMaterial({ map: welcomeTex, emissiveMap: welcomeTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.85 })
  );
  welcomeFace.position.set(lCX, FLOOR_LEVEL + 3.55, lobby.maxZ - 0.27);
  welcomeFace.rotation.y = Math.PI;
  root.add(welcomeFace);

  // Terraza / vereda exterior detrás del vidrio para profundidad visual
  const exteriorFloor = new THREE.Mesh(
    new THREE.BoxGeometry(lW + 8, 0.24, 6.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 })
  );
  exteriorFloor.position.set(lCX, FLOOR_LEVEL - 0.12, lobby.maxZ + 3.0);
  root.add(exteriorFloor);

  // ---------------------------------------------------------------------------
  // 3. CONTROL DE ENTRADAS (QR) EN EL ARCO AL PASILLO (X = -16, Z = 16.4)
  // ---------------------------------------------------------------------------
  const ctrlHeaderTex = crearLetreroTexto("CONTROL DE ENTRADAS", "PRESENTA TU BOLETO O CÓDIGO QR", "#38bdf8");
  const ctrlHeader = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 0.95),
    new THREE.MeshStandardMaterial({ map: ctrlHeaderTex, emissiveMap: ctrlHeaderTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.9 })
  );
  ctrlHeader.position.set(lCX, FLOOR_LEVEL + 4.35, 16.34);
  root.add(ctrlHeader);

  // Podio central de lectura QR
  const podium = new THREE.Group();
  const podBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.08, 0.72), matNavy);
  podBase.position.set(0, 0.54, 0);
  podium.add(podBase);

  const podTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.80), matMetal);
  podTop.position.set(0, 1.12, 0);
  podium.add(podTop);

  const qrPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.05, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: new THREE.Color(0x16a34a), emissiveIntensity: 1.5 })
  );
  qrPad.position.set(0, 1.17, 0.1);
  podium.add(qrPad);

  const podStrip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.04), magentaLed);
  podStrip.position.set(0, 0.92, 0.37);
  podium.add(podStrip);

  podium.position.set(lCX, FLOOR_LEVEL, 16.45);
  root.add(podium);

  colliders.push({
    name: "PodioControlQR",
    minX: lCX - 0.78,
    maxX: lCX + 0.78,
    minZ: 15.88,
    maxZ: 17.02
  });

  // ---------------------------------------------------------------------------
  // 4. BOLETERÍA / TAQUILLA (LADO OESTE DEL LOBBY: X -35.6..-28.8, Z 19.6..27.4)
  // ---------------------------------------------------------------------------
  const bolGroup = new THREE.Group();
  bolGroup.name = "ZonaBoleteria";

  const bolCounter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.12, 7.6), matNavy);
  bolCounter.position.set(-29.8, FLOOR_LEVEL + 0.56, 23.5);
  bolCounter.userData = { interactiveType: "boleteria", label: "Boletería Cineplanet · Haz clic para ver cartelera" };
  interactiveObjects.push(bolCounter);
  bolGroup.add(bolCounter);

  const bolTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 7.8), matMetal);
  bolTop.position.set(-29.75, FLOOR_LEVEL + 1.16, 23.5);
  bolGroup.add(bolTop);

  const bolLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 7.5), magentaLed);
  bolLed.position.set(-29.08, FLOOR_LEVEL + 0.96, 23.5);
  bolGroup.add(bolLed);

  // Pared trasera de Boletería con tablero digital de horarios y tarifas
  const bolBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 7.8), matBlue);
  bolBack.position.set(-34.8, FLOOR_LEVEL + 2.2, 23.5);
  bolGroup.add(bolBack);

  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 2.55),
    new THREE.MeshStandardMaterial({
      map: texturas.complex.carteleraHorarios,
      emissiveMap: texturas.complex.carteleraHorarios,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.92,
      roughness: 0.2
    })
  );
  boardMesh.position.set(-34.62, FLOOR_LEVEL + 2.85, 23.5);
  boardMesh.rotation.y = Math.PI / 2;
  bolGroup.add(boardMesh);

  // Techo volado (marquesina) de Boletería
  const bolCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.48, 8.2), matNavy);
  bolCanopy.position.set(-32.2, FLOOR_LEVEL + 4.35, 23.5);
  bolGroup.add(bolCanopy);

  const bolSignTex = crearLetreroTexto("🎟  BOLETERÍA · TAQUILLA", "ENTRADAS · SOCIO CINEPLANET", "#e11d48");
  const bolSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.72),
    new THREE.MeshStandardMaterial({ map: bolSignTex, emissiveMap: bolSignTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.9 })
  );
  bolSignFace.position.set(-29.08, FLOOR_LEVEL + 4.35, 23.5);
  bolSignFace.rotation.y = Math.PI / 2;
  bolGroup.add(bolSignFace);

  // 4 terminales POS + divisores de vidrio en el mostrador de Boletería
  [20.6, 22.5, 24.5, 26.4].forEach((pz) => {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.48), matBlack);
    mon.position.set(-29.95, FLOOR_LEVEL + 1.42, pz);
    bolGroup.add(mon);

    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.26),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    scr.position.set(-30.02, FLOOR_LEVEL + 1.42, pz);
    scr.rotation.y = -Math.PI / 2;
    bolGroup.add(scr);
  });

  // Postes ordenadores de fila con cinta magenta
  [20.5, 23.5, 26.5].forEach((sz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.92, 10), matMetal);
    post.position.set(-27.2, FLOOR_LEVEL + 0.46, sz);
    bolGroup.add(post);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12), matBlack);
    base.position.set(-27.2, FLOOR_LEVEL + 0.02, sz);
    bolGroup.add(base);
  });
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 6.0), magentaLed);
  belt.position.set(-27.2, FLOOR_LEVEL + 0.84, 23.5);
  bolGroup.add(belt);

  root.add(bolGroup);

  colliders.push({
    name: "BloqueBoleteria",
    minX: -36.0,
    maxX: -28.8,
    minZ: 19.4,
    maxZ: 27.6
  });

  // ---------------------------------------------------------------------------
  // 5. 3 QUIOSCOS INTERACTIVOS DE AUTOCOMPRA (PARED NOROESTE DEL LOBBY)
  // ---------------------------------------------------------------------------
  [-32.5, -29.5, -26.5].forEach((kx, idx) => {
    const kiosk = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.88, 0.52), matNavy);
    body.position.set(0, 0.94, 0);
    body.userData = {
      interactiveType: "quiosco",
      quioscoNum: idx + 1,
      label: `Quiosco #0${idx + 1} · Haz clic para emitir tu entrada rápida`
    };
    interactiveObjects.push(body);
    kiosk.add(body);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.92, 0.06), magentaLed);
    trim.position.set(0, 0.94, 0.24);
    kiosk.add(trim);

    const screenTex = crearPantallaQuiosco(idx + 1);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 1.08),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.95,
        roughness: 0.15
      })
    );
    screen.position.set(0, 1.24, 0.28);
    screen.userData = body.userData;
    interactiveObjects.push(screen);
    kiosk.add(screen);

    kiosk.position.set(kx, FLOOR_LEVEL, 17.25);
    root.add(kiosk);
  });

  colliders.push({
    name: "QuioscosAutocompra",
    minX: -33.4,
    maxX: -25.6,
    minZ: 16.5,
    maxZ: 17.85
  });

  // ---------------------------------------------------------------------------
  // 6. DULCERÍA / CONFITERÍA (LADO ESTE DEL LOBBY: X -3.2..+3.8, Z 19.0..28.0)
  // ---------------------------------------------------------------------------
  const dulGroup = new THREE.Group();
  dulGroup.name = "ZonaDulceria";

  const dulCounter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.12, 8.6), matNavy);
  dulCounter.position.set(-2.2, FLOOR_LEVEL + 0.56, 23.5);
  dulCounter.userData = { interactiveType: "dulceria", label: "Dulcería Cineplanet · Haz clic para pedir un combo" };
  interactiveObjects.push(dulCounter);
  dulGroup.add(dulCounter);

  const dulTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 8.8), matWood);
  dulTop.position.set(-2.25, FLOOR_LEVEL + 1.16, 23.5);
  dulGroup.add(dulTop);

  const dulLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 8.5), warmLed);
  dulLed.position.set(-2.96, FLOOR_LEVEL + 0.96, 23.5);
  dulGroup.add(dulLed);

  // Vitrina de vidrio frontal con snacks y chocolates coloridos
  const showcaseGlass = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.58, 2.8), matGlass);
  showcaseGlass.position.set(-2.35, FLOOR_LEVEL + 1.49, 25.8);
  dulGroup.add(showcaseGlass);

  const candyColors = [0xef4444, 0xf59e0b, 0x3b82f6, 0x10b981, 0xec4899];
  for (let i = 0; i < 10; i++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.16, 0.22),
      new THREE.MeshStandardMaterial({ color: candyColors[i % candyColors.length], roughness: 0.35 })
    );
    box.position.set(-2.35 + (i % 2) * 0.24 - 0.12, FLOOR_LEVEL + 1.32, 24.75 + Math.floor(i / 2) * 0.52);
    dulGroup.add(box);
  }

  // 2 Máquinas de Canchita (Popcorn Poppers) iluminadas con montaña dorada
  [20.8, 22.8].forEach((pz) => {
    const popperBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), matBlack);
    popperBase.position.set(1.6, FLOOR_LEVEL + 0.5, pz);
    dulGroup.add(popperBase);

    const popperGlass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.15, 1.06), matGlass);
    popperGlass.position.set(1.6, FLOOR_LEVEL + 1.58, pz);
    dulGroup.add(popperGlass);

    const popcornPile = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42, 1),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 0.55,
        roughness: 0.78
      })
    );
    popcornPile.scale.set(1.05, 0.72, 1.05);
    popcornPile.position.set(1.6, FLOOR_LEVEL + 1.30, pz);
    dulGroup.add(popcornPile);

    const popperRoof = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.22, 1.14), magentaLed);
    popperRoof.position.set(1.6, FLOOR_LEVEL + 2.25, pz);
    dulGroup.add(popperRoof);
  });

  // 2 Dispensadores de Gaseosas con vasos
  [25.2, 26.8].forEach((dz) => {
    const soda = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.95), matMetal);
    soda.position.set(1.65, FLOOR_LEVEL + 1.52, dz);
    dulGroup.add(soda);

    const sodaBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.05), matNavy);
    sodaBase.position.set(1.65, FLOOR_LEVEL + 0.5, dz);
    dulGroup.add(sodaBase);

    const sodaBanner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.85), blueLed);
    sodaBanner.position.set(1.20, FLOOR_LEVEL + 1.85, dz);
    dulGroup.add(sodaBanner);
  });

  // Menú luminoso superior de Dulcería
  const menuMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 2.75),
    new THREE.MeshStandardMaterial({
      map: texturas.complex.menuDulceria,
      emissiveMap: texturas.complex.menuDulceria,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.95,
      roughness: 0.2
    })
  );
  menuMesh.position.set(2.85, FLOOR_LEVEL + 3.45, 23.5);
  menuMesh.rotation.y = -Math.PI / 2;
  dulGroup.add(menuMesh);

  // Marquesina superior de Dulcería
  const dulCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.52, 9.2), matNavy);
  dulCanopy.position.set(0.3, FLOOR_LEVEL + 5.1, 23.5);
  dulGroup.add(dulCanopy);

  const dulSignTex = crearLetreroTexto("🍿  DULCERÍA · CONFITERÍA", "CANCHITA · BEBIDAS · COMBOS", "#f59e0b");
  const dulSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 0.78),
    new THREE.MeshStandardMaterial({ map: dulSignTex, emissiveMap: dulSignTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.92 })
  );
  dulSignFace.position.set(-2.92, FLOOR_LEVEL + 5.1, 23.5);
  dulSignFace.rotation.y = -Math.PI / 2;
  dulGroup.add(dulSignFace);

  // 2 Mesas altas de espera frente a Dulcería
  [20.4, 22.8].forEach((tz) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.26, 1.05, 14), matMetal);
    leg.position.set(-6.4, FLOOR_LEVEL + 0.525, tz);
    dulGroup.add(leg);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 20), matWood);
    top.position.set(-6.4, FLOOR_LEVEL + 1.08, tz);
    dulGroup.add(top);

    colliders.push({
      name: `MesaDulceria_${tz}`,
      minX: -7.0,
      maxX: -5.8,
      minZ: tz - 0.58,
      maxZ: tz + 0.58
    });
  });

  root.add(dulGroup);

  colliders.push({
    name: "BloqueDulceria",
    minX: -3.25,
    maxX: 4.0,
    minZ: 18.8,
    maxZ: 28.2
  });

  // ---------------------------------------------------------------------------
  // 7. BANCOS DE ESPERA DEL LOBBY, IGUALES A LOS DEL PASILLO
  // ---------------------------------------------------------------------------
  const matSeat = new THREE.MeshStandardMaterial({
    map: texturas.velvet.map,
    color: 0x1e3a8a,
    roughness: 0.72,
    metalness: 0.08
  });

  [-25.5, -6.5].forEach((benchX, index) => {
    const bench = new THREE.Group();
    bench.name = `BancoLobby_${index + 1}`;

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

    bench.position.set(benchX, FLOOR_LEVEL, 26.2);
    root.add(bench);

    colliders.push({
      name: `BancoLobby_${index + 1}`,
      minX: benchX - 1.55,
      maxX: benchX + 1.55,
      minZ: 25.75,
      maxZ: 27.15
    });
  });

  scene.add(root);

  return { group: root, colliders, interactiveObjects };
}
