import * as THREE from "three";
import { CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { cargarTexturas } from "./scene/texturas.js";
import { crearSala } from "./scene/crearSala.js";
import { crearSalasExtras } from "./scene/crearSalasExtras.js";
import { crearPasilloYBanios } from "./scene/crearPasillo.js";
import { crearLobby } from "./scene/crearLobby.js";
import { crearButacas } from "./scene/crearButacas.js";
import { crearPantalla } from "./scene/crearPantalla.js";
import { crearIluminacion } from "./scene/iluminacion.js";
import { crearControlCamara } from "./interaction/camara.js";
import { crearInteraccion } from "./interaction/interaccion.js";

// ---------------------------------------------------------------------------
// 1. RENDERERS (WebGL + CSS3D superpuesto para YouTube)
// ---------------------------------------------------------------------------
const appContainer = document.getElementById("canvas-container");

const webglRenderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  alpha: false
});
webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
webglRenderer.setSize(window.innerWidth, window.innerHeight);
webglRenderer.outputColorSpace = THREE.SRGBColorSpace;
webglRenderer.toneMapping = THREE.ACESFilmicToneMapping;
webglRenderer.toneMappingExposure = 1.15;
webglRenderer.shadowMap.enabled = true;
webglRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
webglRenderer.domElement.className = "webgl-canvas";
appContainer.appendChild(webglRenderer.domElement);

const css3dRenderer = new CSS3DRenderer();
css3dRenderer.setSize(window.innerWidth, window.innerHeight);
css3dRenderer.domElement.className = "css3d-layer";
appContainer.appendChild(css3dRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060b16);
scene.fog = new THREE.FogExp2(0x060b16, 0.0042);

const css3dScene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 145);

// ---------------------------------------------------------------------------
// 2. CONSTRUCCIÓN DEL COMPLEJO CINEPLANET 3D (4 SALAS + LOBBY + PASILLO + BAÑOS)
// ---------------------------------------------------------------------------
const texturas = cargarTexturas(webglRenderer);

// Sala 04 Digital (Principal Interactiva)
const salaData = crearSala(scene, texturas);
const seatsSystem = crearButacas(scene, texturas);
// Salas 01 (2D), 02 (3D) y 03 (Prime VIP)
const salasExtras = crearSalasExtras(scene, texturas);
seatsSystem.seats.push(...salasExtras.seats);
seatsSystem.interactiveMeshes.push(...salasExtras.interactiveMeshes);

const pantallas = {};
let activeRoomId = null;
function crearVideoElemento() {
  const video = document.createElement("video");
  video.crossOrigin = "anonymous";
  video.playsInline = true;
  video.preload = "metadata";
  video.volume = 0.85;
  return video;
}

pantallas.sala4 = crearPantalla({
  scene,
  cssScene: css3dScene,
  texturas,
  videoElement: crearVideoElemento(),
  cssLayerElement: css3dRenderer.domElement,
  onStateChange: ({ error }) => {
    if (error && activeRoomId === "sala4") {
      mediaStatusEl.textContent = error;
      showToast(error);
    }
  }
});

salasExtras.screenConfigs.forEach(({ roomId, screenConfig, initialScreenTexture, initialSourceLabel }) => {
  pantallas[roomId] = crearPantalla({
    scene,
    cssScene: css3dScene,
    texturas,
    videoElement: crearVideoElemento(),
    cssLayerElement: css3dRenderer.domElement,
    screenConfig,
    initialScreenTexture,
    initialSourceLabel,
    onStateChange: ({ error }) => {
      if (error && activeRoomId === roomId) {
        mediaStatusEl.textContent = error;
        showToast(error);
      }
    }
  });
});

// Pasillo Principal + SS.HH. (Baños Damas y Caballeros)
const pasilloYBanios = crearPasilloYBanios(scene, texturas);

// Lobby Principal (Boletería, Quioscos, Dulcería y Control QR)
const lobbyData = crearLobby(scene, texturas);

// Iluminación del complejo completo
const roomLedMaterials = {
  sala1: [...salasExtras.ledMaterials.sala1, ...pantallas.sala1.ledMaterials],
  sala2: [...salasExtras.ledMaterials.sala2, ...pantallas.sala2.ledMaterials],
  sala3: [...salasExtras.ledMaterials.sala3, ...pantallas.sala3.ledMaterials],
  sala4: [...salaData.ledMaterials, ...pantallas.sala4.ledMaterials]
};
const roomLampMaterials = {
  sala1: salasExtras.lampMaterials.sala1,
  sala2: salasExtras.lampMaterials.sala2,
  sala3: salasExtras.lampMaterials.sala3,
  sala4: salaData.lampMaterials
};
const roomLedControllers = {
  sala1: pantallas.sala1.setLedBrightnessFactor,
  sala2: pantallas.sala2.setLedBrightnessFactor,
  sala3: pantallas.sala3.setLedBrightnessFactor,
  sala4: pantallas.sala4.setLedBrightnessFactor
};
const lighting = crearIluminacion(scene, {
  ledMaterials: roomLedMaterials,
  lampMaterials: roomLampMaterials,
  ledControllers: roomLedControllers
});

// Unificar todos los colisionadores del complejo
const allColliders = [
  ...salaData.colliders,
  ...salasExtras.colliders,
  ...pasilloYBanios.colliders,
  ...lobbyData.colliders
];

const cameraController = crearControlCamara(camera, webglRenderer.domElement, allColliders);

// ---------------------------------------------------------------------------
// 3. INTERFAZ Y ELEMENTOS DOM
// ---------------------------------------------------------------------------
const tooltipEl = document.getElementById("seat-tooltip");
const hudStatusEl = document.getElementById("hud-status");
const panelEl = document.getElementById("control-panel");
const btnTogglePanel = document.getElementById("btn-toggle-panel");
const btnLightMode = document.getElementById("btn-light-mode");
const btnOverview = document.getElementById("btn-overview");
const btnPlayPause = document.getElementById("btn-play-pause");
const btnMute = document.getElementById("btn-mute");
const btnCurtains = document.getElementById("btn-curtains");
const btnLoadUrl = document.getElementById("btn-load-url");
const btnInteractYt = document.getElementById("btn-interact-yt");
const inputVideoUrl = document.getElementById("input-video-url");
const inputLocalFile = document.getElementById("input-local-file");
const rangeVolume = document.getElementById("range-volume");
const rangeSeek = document.getElementById("range-seek");
const timeLabel = document.getElementById("video-time-label");
const mediaStatusEl = document.getElementById("media-status");
const roomMediaControls = document.getElementById("room-media-controls");
const roomProjectorHeading = document.getElementById("room-projector-heading");
const roomPlaybackHeading = document.getElementById("room-playback-heading");
const roomLightingHeading = document.getElementById("room-lighting-heading");
const toastEl = document.getElementById("toast-msg");
const teleportBtns = document.querySelectorAll("[data-spot]");

let toastTimer = null;
const roomNames = {
  sala1: "Sala 01 · 2D Clásica",
  sala2: "Sala 02 · 3D RealD",
  sala3: "Sala 03 · Prime VIP",
  sala4: "Sala 04 · Digital"
};
const roomUrlValues = new Map();
function getActivePantalla() {
  return activeRoomId ? pantallas[activeRoomId] : null;
}

function showToast(msg, duration = 3400) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), duration);
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateActiveTeleportButton(zoneId) {
  teleportBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.spot === zoneId);
  });
}

function updateHud() {
  const seat = cameraController.getSeatedSeat();
  const zone = cameraController.getCurrentZone();
  const roomId = Object.prototype.hasOwnProperty.call(pantallas, zone.id) ? zone.id : null;

  if (roomId !== activeRoomId) {
    if (activeRoomId && pantallas[activeRoomId].isPlaying()) {
      pantallas[activeRoomId].pause();
    }
    if (activeRoomId) pantallas[activeRoomId].setYouTubeInteractive(false);
    activeRoomId = roomId;
    ytInteractMode = false;
    css3dRenderer.domElement.classList.remove("interactive");
    roomMediaControls.hidden = !roomId;
    btnInteractYt.disabled = true;
    btnInteractYt.classList.remove("active");
    btnInteractYt.textContent = "🖱 Interactuar con YouTube";
    if (roomId) {
      roomProjectorHeading.textContent = `🎬 Proyector · ${roomNames[roomId]}`;
      roomPlaybackHeading.textContent = `🎛 Reproducción · ${roomNames[roomId]}`;
      roomLightingHeading.textContent = `💡 Ambiente · ${roomNames[roomId]}`;
      inputVideoUrl.value = roomUrlValues.get(roomId) || "";
    }
  }
  const pantalla = getActivePantalla();
  const mode = roomId ? lighting.getRoomMode(roomId) : "sala";
  const modeLabel = mode === "cine" ? "Modo Cine" : "Modo Sala";

  updateActiveTeleportButton(zone.id);

  if (seat) {
    const seatModeLabel = seat.roomId ? `${modeLabel} · ` : "";
    hudStatusEl.textContent = `${seat.roomLabel} · ${seatModeLabel}Sentado en ${seat.code}`;
  } else if (roomId) {
    hudStatusEl.textContent = `${roomNames[roomId]} · ${modeLabel} · Exploración libre`;
  } else {
    hudStatusEl.textContent = `${zone.label} · Exploración libre`;
  }

  if (pantalla) {
    btnLightMode.textContent = mode === "cine" ? "💡 Encender Lámparas" : "🌙 Modo Cine";
    btnLightMode.classList.toggle("active", mode === "cine");
    btnPlayPause.textContent = pantalla.isPlaying() ? "⏸ Pausar" : "▶ Reproducir";
    btnMute.textContent = pantalla.isMuted() ? "🔇 Silenciado" : "🔊 Audio";
    btnCurtains.textContent = pantalla.getCurtainsOpen() ? "🎭 Cerrar Telón" : "🎭 Abrir Telón";
    btnInteractYt.disabled = pantalla.getSourceType() !== "youtube";
    mediaStatusEl.textContent = pantalla.getMediaError() || pantalla.getSourceLabel();
    rangeVolume.value = String(pantalla.getVolume());
    const { current, duration } = pantalla.getTimeInfo();
    rangeSeek.value = duration > 0 ? String(Math.round((current / duration) * 1000)) : "0";
    timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  }
}

cameraController.setOnStateChange(({ isSeated }) => {
  if (!isSeated) {
    seatsSystem.setSelectedSeat(null);
  }
  updateHud();
});

// Interacción con botones de teletransporte del complejo
teleportBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const spotKey = btn.dataset.spot;
    seatsSystem.setSelectedSeat(null);
    cameraController.goToSpot(spotKey);
    showToast(`📍 Yendo a ${btn.textContent.trim()}`);
  });
});

// Interacción con butacas de todas las salas + servicios del Lobby
crearInteraccion({
  camera,
  domElement: webglRenderer.domElement,
  seatsSystem,
  extraInteractiveObjects: lobbyData.interactiveObjects,
  cameraController,
  tooltipEl,
  onSeatSelected: (seat) => {
    const pantalla = pantallas[seat.roomId];
    lighting.setRoomMode(seat.roomId, "cine");
    pantalla.setCurtainsOpen(true);

    if (pantalla.getSourceType() !== "none") {
      pantalla.play();
    }

    updateHud();
    showToast(`🎟 Sentado en butaca ${seat.code} · ${seat.roomLabel}`);
  },
  onFacilityClick: (data) => {
    if (data.interactiveType === "quiosco") {
      const filas = ["B", "C", "D"];
      const f = filas[Math.floor(Math.random() * filas.length)];
      const n = 2 + Math.floor(Math.random() * 5);
      showToast(`🎟 Quiosco #0${data.quioscoNum}: Entrada emitida · Sala 04 Digital · Butaca ${f}${n}`, 4200);
    } else if (data.interactiveType === "boleteria") {
      showToast("🎟 Boletería: 4 Salas hoy (2D S/18 · 3D S/24 · Prime VIP S/38 · Sala 04 Digital S/21)", 4200);
    } else if (data.interactiveType === "dulceria") {
      showToast("🍿 Dulcería: ¡Combo Dúo Cineplanet (Canchita Gigante + 2 Gaseosas) listo!", 4000);
    }
  }
});

// ---------------------------------------------------------------------------
// 4. EVENTOS DEL PANEL DE CONTROL
// ---------------------------------------------------------------------------
btnTogglePanel.addEventListener("click", () => {
  panelEl.classList.toggle("collapsed");
  btnTogglePanel.textContent = panelEl.classList.contains("collapsed") ? "☰ Panel" : "✕ Ocultar";
});

btnLightMode.addEventListener("click", () => {
  if (!activeRoomId) return;
  const mode = lighting.toggleRoomMode(activeRoomId);
  updateHud();
  showToast(mode === "cine" ? `${roomNames[activeRoomId]} en Modo Cine` : `Lámparas de ${roomNames[activeRoomId]} encendidas`);
});

btnOverview.addEventListener("click", () => {
  seatsSystem.setSelectedSeat(null);
  cameraController.goToOverview();
  updateHud();
});

btnCurtains.addEventListener("click", () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  const open = pantalla.toggleCurtains();
  updateHud();
  showToast(open ? `🎭 Telón de ${roomNames[activeRoomId]} abierto` : `🎭 Telón de ${roomNames[activeRoomId]} cerrado`);
});

btnPlayPause.addEventListener("click", async () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  if (pantalla.getSourceType() === "none") {
    showToast(`Carga un archivo o enlace de video para ${roomNames[activeRoomId]}.`);
    return;
  }
  await pantalla.togglePlayPause();
  updateHud();
});

btnMute.addEventListener("click", () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  pantalla.toggleMute();
  updateHud();
});

rangeVolume.addEventListener("input", () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  pantalla.setVolume(parseFloat(rangeVolume.value));
  updateHud();
});

let isSeeking = false;
rangeSeek.addEventListener("pointerdown", () => {
  isSeeking = true;
});
rangeSeek.addEventListener("pointerup", () => {
  isSeeking = false;
});
rangeSeek.addEventListener("input", () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  const ratio = parseFloat(rangeSeek.value) / 1000;
  pantalla.seekToRatio(ratio);
});

let ytInteractMode = false;
function setYoutubeInteractMode(enabled) {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  ytInteractMode = enabled && pantalla.getSourceType() === "youtube";
  pantalla.setYouTubeInteractive(ytInteractMode);
  css3dRenderer.domElement.classList.toggle("interactive", ytInteractMode);
  btnInteractYt.classList.toggle("active", ytInteractMode);
  btnInteractYt.textContent = ytInteractMode
    ? "🎮 Volver a Cámara 3D"
    : "🖱 Interactuar con YouTube";
}

btnInteractYt.addEventListener("click", () => {
  const pantalla = getActivePantalla();
  if (!pantalla) return;
  if (pantalla.getSourceType() !== "youtube") {
    showToast("Primero carga un enlace de YouTube.");
    return;
  }
  setYoutubeInteractMode(!ytInteractMode);
  showToast(
    ytInteractMode
      ? `Modo YouTube activo: haz clic sobre la pantalla de ${roomNames[activeRoomId]}.`
      : "Control de cámara 3D restaurado."
  );
});

// Carga de archivo local MP4 / WebM
inputLocalFile.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const pantalla = getActivePantalla();
  if (!pantalla) {
    showToast("Primero entra a una sala.");
    return;
  }

  setYoutubeInteractMode(false);
  const res = pantalla.loadLocalFile(file);
  if (res.ok) {
    mediaStatusEl.textContent = `${roomNames[activeRoomId]}: ${res.name}`;
    lighting.setRoomMode(activeRoomId, "cine");
    pantalla.setCurtainsOpen(true);
    btnInteractYt.disabled = true;
    showToast(`🎬 Reproduciendo en ${roomNames[activeRoomId]}: ${file.name}`);
  } else {
    showToast(res.error || "No se pudo cargar el archivo.");
  }
  inputLocalFile.value = "";
  updateHud();
});

// Carga desde URL (YouTube, MP4, WebM o HLS .m3u8)
async function handleLoadUrl() {
  const url = inputVideoUrl.value.trim();
  const pantalla = getActivePantalla();
  if (!pantalla) {
    showToast("Entra a una sala para usar sus controles de video.");
    return;
  }
  if (!url) {
    showToast("Pega una URL de YouTube, MP4/WebM o HLS (.m3u8).");
    return;
  }

  setYoutubeInteractMode(false);
  const res = await pantalla.loadUrl(url);
  if (res.ok) {
    roomUrlValues.set(activeRoomId, url);
    mediaStatusEl.textContent = res.type === "youtube"
      ? `YouTube en ${roomNames[activeRoomId]}`
      : `Video en ${roomNames[activeRoomId]}`;
    lighting.setRoomMode(activeRoomId, "cine");
    pantalla.setCurtainsOpen(true);
    btnInteractYt.disabled = res.type !== "youtube";
    showToast(
      res.type === "youtube"
        ? `▶ YouTube proyectado en ${roomNames[activeRoomId]}.`
        : `🎬 Video proyectado en ${roomNames[activeRoomId]}.`
    );
  } else {
    showToast(res.error || "No se pudo reproducir el enlace.");
  }
  updateHud();
}

btnLoadUrl.addEventListener("click", handleLoadUrl);
inputVideoUrl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleLoadUrl();
});
inputVideoUrl.addEventListener("input", () => {
  if (activeRoomId) roomUrlValues.set(activeRoomId, inputVideoUrl.value);
});

// Botones de demos rápidos
document.querySelectorAll("[data-demo-url]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!activeRoomId) {
      showToast("Entra a una sala para cargar el video de demostración.");
      return;
    }
    inputVideoUrl.value = btn.dataset.demoUrl;
    handleLoadUrl();
  });
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  webglRenderer.setSize(window.innerWidth, window.innerHeight);
  css3dRenderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// 5. BUCLE PRINCIPAL DE ANIMACIÓN
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();
let uiSyncAccumulator = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  cameraController.update(delta);
  const activePantalla = getActivePantalla();
  Object.entries(pantallas).forEach(([roomId, player]) => {
    player.update(delta, camera, roomId === activeRoomId);
    const sample = player.getSampledLight();
    lighting.setRoomVideoSample(roomId, {
      ...sample,
      hasVideo: player.getSourceType() !== "none"
    });
  });
  lighting.update(delta);

  const isYt = activePantalla && activePantalla.getSourceType() === "youtube";
  const showCss3d = Boolean(isYt && cameraController.getCurrentZone().id === activeRoomId);
  css3dRenderer.domElement.style.display = showCss3d ? "block" : "none";

  webglRenderer.render(scene, camera);
  if (showCss3d) {
    css3dRenderer.render(css3dScene, camera);
  }

  // Sincronización ligera de la barra de progreso
  uiSyncAccumulator += delta;
  if (uiSyncAccumulator >= 0.25) {
    uiSyncAccumulator = 0;
    if (activePantalla) {
      const { current, duration } = activePantalla.getTimeInfo();
      btnPlayPause.textContent = activePantalla.isPlaying() ? "⏸ Pausar" : "▶ Reproducir";
      btnMute.textContent = activePantalla.isMuted() ? "🔇 Silenciado" : "🔊 Audio";
      mediaStatusEl.textContent = activePantalla.getMediaError() || activePantalla.getSourceLabel();
      if (!isSeeking && duration > 0) {
        rangeSeek.value = String(Math.round((current / duration) * 1000));
      }
      timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    } else {
      rangeSeek.value = "0";
      timeLabel.textContent = "00:00 / 00:00";
    }
  }
}

updateHud();
animate();
