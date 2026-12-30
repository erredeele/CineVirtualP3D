import * as THREE from "three";
import { SALAS_CONFIG } from "./complexConfig.js";

const TEXTURE_BASE = "assets/textures/";

function crearTexturaRespaldo(colorHex = "#10224a") {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function cargarTex(loader, filename, {
  isColor = true,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8,
  fallbackColor = "#10224a",
  fallbackTexture = null,
  reportLoadError = false
} = {}) {
  const tex = loader.load(
    `${TEXTURE_BASE}${filename}`,
    (loaded) => {
      loaded.needsUpdate = true;
    },
    undefined,
    () => {
      if (reportLoadError) {
        console.error(`No se pudo cargar ${filename}; se mostrará el letrero de respaldo.`);
      }
      const fallback = fallbackTexture || crearTexturaRespaldo(fallbackColor);
      tex.image = fallback.image;
      tex.needsUpdate = true;
    }
  );

  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

function cargarConjuntoPBR(loader, prefix, repeatX, repeatY, anisotropy, fallbackColor) {
  return {
    map: cargarTex(loader, `${prefix}_color.jpg`, {
      isColor: true,
      repeatX,
      repeatY,
      anisotropy,
      fallbackColor
    }),
    bumpMap: cargarTex(loader, `${prefix}_bump.jpg`, {
      isColor: false,
      repeatX,
      repeatY,
      anisotropy
    }),
    roughnessMap: cargarTex(loader, `${prefix}_roughness.jpg`, {
      isColor: false,
      repeatX,
      repeatY,
      anisotropy
    })
  };
}

/**
 * Placa metálica de fila y número en cada butaca (A1–E8).
 */
export function crearPlacaButaca(codigo) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, "#0b1f4d");
  grad.addColorStop(1, "#1546a0");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = "#e11d48";
  ctx.fillRect(14, 14, 228, 12);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 66px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(codigo, 128, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Marcador luminoso de letra de fila (A–E).
 */
export function crearMarcadorFila(letra) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0b1f4d";
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 112, 112);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 74px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letra, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dibuja el ícono estrella Cineplanet en cualquier canvas 2D.
 */
function dibujarEstrellaCP(ctx, cx, cy, r, ringColor = "#e11d48") {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#1546a0";
  ctx.fill();
  ctx.lineWidth = Math.max(4, r * 0.14);
  ctx.strokeStyle = ringColor;
  ctx.stroke();

  // Estrella de 4 puntas
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r * 0.72 : r * 0.24;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Letrero luminoso superior de cada sala en el pasillo (SALA 01..04).
 */
export function crearLetreroSala(numero, formato, accentCss = "#e11d48", pelicula = "", logoImage = null) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#081738";
  ctx.fillRect(0, 0, 640, 256);

  // Franja izquierda azul corporativa
  ctx.fillStyle = "#1546a0";
  ctx.fillRect(10, 10, 150, 236);

  // Borde luminoso
  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 624, 240);

  const drawLogo = () => {
    const imageWidth = logoImage?.naturalWidth || logoImage?.width || 0;
    const imageHeight = logoImage?.naturalHeight || logoImage?.height || 0;
    ctx.fillStyle = "#1546a0";
    ctx.fillRect(10, 10, 150, 236);
    if (imageWidth > 0 && imageHeight > 0 && logoImage.complete !== false) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.drawImage(logoImage, 0, 0, imageWidth * 0.36, imageHeight, 18, 30, 134, 196);
      ctx.restore();
    } else {
      dibujarEstrellaCP(ctx, 85, 128, 52, accentCss);
    }
    tex.needsUpdate = true;
  };

  ctx.fillStyle = "#93c5fd";
  ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SALA", 190, 62);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 104px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(numero, 186, 158);

  ctx.fillStyle = accentCss;
  ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(formato, 340, 146);

  if (pelicula) {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(`EN FUNCIÓN: ${pelicula}`, 190, 214);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (logoImage && logoImage.complete === false && typeof logoImage.addEventListener === "function") {
    logoImage.addEventListener("load", drawLogo, { once: true });
  }
  drawLogo();
  return tex;
}

/**
 * Tablero digital superior de la Boletería (Cartelera, Salas y Tarifas en Soles).
 */
export function crearCarteleraHorarios() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#07132e";
  ctx.fillRect(0, 0, 1024, 384);

  ctx.fillStyle = "#e11d48";
  ctx.fillRect(0, 0, 1024, 62);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("BOLETERÍA CINEPLANET · CARTELERA HOY", 32, 43);

  ctx.textAlign = "right";
  ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("TARIFAS PERÚ (S/)", 992, 41);

  const filas = [
    ["SALA 01 · 2D", "AVENGERS: DOOMSDAY", "18:30 · 21:15", "S/ 18.00"],
    ["SALA 02 · 3D", "DUNE: PART THREE", "19:00 · 22:00", "S/ 24.00"],
    ["SALA 03 · VIP", "SPIDER-MAN: BRAND NEW DAY", "19:45 · 22:30", "S/ 38.00"],
    ["SALA 04 · DIG", "FUNCIÓN INTERACTIVA 3D", "CONTINUO", "S/ 21.00"]
  ];

  filas.forEach((row, idx) => {
    const y = 90 + idx * 68;
    ctx.fillStyle = idx % 2 === 0 ? "rgba(21, 70, 160, 0.35)" : "rgba(15, 35, 80, 0.25)";
    ctx.fillRect(22, y, 980, 56);

    ctx.textAlign = "left";
    ctx.fillStyle = "#60a5fa";
    ctx.font = "bold 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(row[0], 38, y + 36);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(row[1], 245, y + 36);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 23px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(row[2], 675, y + 36);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(row[3], 982, y + 36);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Menú luminoso superior de la Dulcería / Confitería.
 */
export function crearMenuDulceria() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0a1636";
  ctx.fillRect(0, 0, 1024, 384);

  const headGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  headGrad.addColorStop(0, "#1546a0");
  headGrad.addColorStop(1, "#e11d48");
  ctx.fillStyle = headGrad;
  ctx.fillRect(0, 0, 1024, 66);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DULCERÍA CINEPLANET · COMBOS & CANCHITA", 512, 46);

  const combos = [
    { name: "COMBO DÚO", desc: "1 Canchita Gigante\n+ 2 Gaseosas Medianas", price: "S/ 32.90", color: "#f59e0b" },
    { name: "COMBO PLANET", desc: "2 Canchitas Grandes\n+ 2 Gaseosas + Nachos", price: "S/ 45.90", color: "#e11d48" },
    { name: "COMBO PERSONAL", desc: "1 Canchita Mediana\n+ 1 Bebida + Chocolate", price: "S/ 21.50", color: "#3b82f6" },
    { name: "SNACKS EXTRA", desc: "Hot Dog · Nachos\nChocolates · Agua", price: "Desde S/ 8", color: "#10b981" }
  ];

  combos.forEach((c, i) => {
    const x = 24 + i * 248;
    ctx.fillStyle = "rgba(15, 31, 68, 0.9)";
    ctx.fillRect(x, 86, 232, 276);
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, 86, 232, 276);

    ctx.fillStyle = c.color;
    ctx.fillRect(x, 86, 232, 48);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(c.name, x + 116, 118);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 19px 'Segoe UI', Arial, sans-serif";
    c.desc.split("\n").forEach((line, li) => {
      ctx.fillText(line, x + 116, 182 + li * 30);
    });

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(c.price, x + 116, 326);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Pantalla táctil de los quioscos de autocompra de entradas.
 */
export function crearPantallaQuiosco(numero) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, "#0b1f4d");
  grad.addColorStop(1, "#061028");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 640);

  ctx.fillStyle = "#e11d48";
  ctx.fillRect(0, 0, 384, 72);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`QUIOSCO #0${numero}`, 192, 46);

  dibujarEstrellaCP(ctx, 192, 162, 54, "#e11d48");

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("COMPRA RÁPIDA", 192, 262);
  ctx.fillStyle = "#93c5fd";
  ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("ENTRADAS Y DULCERÍA", 192, 298);

  // Botones simulados táctiles
  const btns = [
    { txt: "🎟 COMPRAR ENTRADA", y: 345, bg: "#1546a0" },
    { txt: "🍿 PEDIR DULCERÍA", y: 425, bg: "#e11d48" },
    { txt: "📱 RETIRAR CON QR", y: 505, bg: "#0f766e" }
  ];
  btns.forEach((b) => {
    ctx.fillStyle = b.bg;
    ctx.fillRect(36, b.y, 312, 60);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, b.y, 312, 60);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(b.txt, 192, b.y + 38);
  });

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "17px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Haz clic aquí para emitir tu boleto", 192, 605);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Letrero luminoso direccional de techo/pasillo o Control de Tickets.
 */
export function crearLetreroTexto(titulo, subtitulo = "", accentCss = "#e11d48", bgHex = "#081738") {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 768, 192);

  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 752, 176);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 48px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(titulo, 384, subtitulo ? 74 : 96);

  if (subtitulo) {
    ctx.fillStyle = "#93c5fd";
    ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(subtitulo, 384, 136);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Panel decorativo Cineplanet con marco, para ubicarlo en paredes interiores. */
export function crearPanelCineplanet(texture, frameMaterial, width = 1.45, height = 2.9) {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.1),
    frameMaterial
  );
  const panelMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: new THREE.Color(0x5588ff),
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.15
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), panelMaterial);
  panel.position.z = 0.06;
  group.add(frame, panel);
  return group;
}

/**
 * Textura procedural de porcelanato oscuro (Lobby) o cerámico claro (SS.HH.).
 */
export function crearTexturaBaldosa({
  baseColor = "#131c31",
  groutColor = "#0a101f",
  tileCount = 4,
  repeatX = 10,
  repeatY = 6
} = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = groutColor;
  ctx.fillRect(0, 0, 512, 512);

  const step = 512 / tileCount;
  for (let gx = 0; gx < tileCount; gx++) {
    for (let gy = 0; gy < tileCount; gy++) {
      ctx.fillStyle = baseColor;
      ctx.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);
      // Brillo sutil en cada baldosa
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fillRect(gx * step + 3, gy * step + 3, step - 6, (step - 6) * 0.4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Carga las texturas PBR, Cineplanet y procedurales del complejo.
 */
export function cargarTexturas(renderer) {
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer ? Math.min(renderer.capabilities.getMaxAnisotropy(), 8) : 4;

  const acousticWall = cargarConjuntoPBR(loader, "acoustic_wall", 6, 2.5, maxAniso, "#0f234c");
  const carpet = cargarConjuntoPBR(loader, "carpet", 7, 9, maxAniso, "#0b1f4d");
  const ceiling = cargarConjuntoPBR(loader, "ceiling", 6, 8, maxAniso, "#121622");
  const velvet = cargarConjuntoPBR(loader, "velvet", 2, 2, maxAniso, "#1546a0");
  const woodStage = cargarConjuntoPBR(loader, "wood_stage", 5, 2, maxAniso, "#5a3822");

  const logo = cargarTex(loader, "logo.png", { isColor: true, anisotropy: maxAniso, fallbackColor: "#0b1f4d" });
  const brand = {
    logo,
    welcome: cargarTex(loader, "cineplanet_welcome.png", { isColor: true, anisotropy: maxAniso, fallbackColor: "#0b1f4d" }),
    panel: cargarTex(loader, "cineplanet_panel.png", { isColor: true, anisotropy: maxAniso, fallbackColor: "#0b1f4d" }),
    exitSign: cargarTex(loader, "exit_sign.png", { isColor: true, anisotropy: maxAniso, fallbackColor: "#0b6e38" }),
    salaSigns: SALAS_CONFIG.map((sala, index) => {
      const fallbackTexture = crearLetreroSala(
        sala.numero,
        sala.formato,
        sala.accentCss,
        sala.pelicula,
        logo.image
      );
      return cargarTex(loader, `sala_sign${index + 1}.png`, {
        isColor: true,
        anisotropy: maxAniso,
        fallbackTexture,
        reportLoadError: true
      });
    })
  };

  Object.values(brand).forEach((value) => {
    const textures = Array.isArray(value) ? value : [value];
    textures.forEach((texture) => {
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
    });
  });

  // Texturas procedurales de alta nitidez para Lobby, Pasillo y Baños
  const complex = {
    lobbyTile: crearTexturaBaldosa({
      baseColor: "#141e34",
      groutColor: "#090f1d",
      tileCount: 4,
      repeatX: 10,
      repeatY: 4
    }),
    bathFloorTile: crearTexturaBaldosa({
      baseColor: "#cbd5e1",
      groutColor: "#94a3b8",
      tileCount: 4,
      repeatX: 5,
      repeatY: 5
    }),
    bathWallTile: crearTexturaBaldosa({
      baseColor: "#e2e8f0",
      groutColor: "#94a3b8",
      tileCount: 4,
      repeatX: 6,
      repeatY: 2
    }),
    carteleraHorarios: crearCarteleraHorarios(),
    menuDulceria: crearMenuDulceria(),
    moviePosters: {
      doomsday: cargarTex(loader, "PosterDoomsday.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" }),
      dune: cargarTex(loader, "PosterDunePart3.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" }),
      conjuro: cargarTex(loader, "PosterElConjuro.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" }),
      nocheSinPaz: cargarTex(loader, "PosterNocheSinPaz.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" }),
      olaya: cargarTex(loader, "PosterOlaya.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" }),
      spiderman: cargarTex(loader, "PosterSpiderman.jpg", { isColor: true, anisotropy: maxAniso, fallbackColor: "#10224a" })
    }
  };

  return {
    acousticWall,
    carpet,
    ceiling,
    velvet,
    woodStage,
    brand,
    complex
  };
}
