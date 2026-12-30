import * as THREE from "three";
import { CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { ROOM_CONFIG } from "./crearSala.js";

/**
 * Extrae el ID de YouTube desde enlaces normales, youtu.be, Shorts, Live o embed.
 */
function extraerYouTubeId(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

/**
 * Crea geometría de cortina de teatro con pliegues verticales suaves.
 */
function crearGeometriaCortina(width, height) {
  const geo = new THREE.PlaneGeometry(width, height, 36, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const wave = Math.sin((x / width) * Math.PI * 12) * 0.095;
    pos.setZ(i, wave);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Construye la pantalla principal de Cineplanet, las cortinas motorizadas,
 * la capa CSS3D para YouTube y el motor de muestreo dinámico de color/brillo
 * seguro contra CORS y fugas de memoria.
 */
export function crearPantalla({
  scene,
  cssScene,
  texturas,
  videoElement,
  cssLayerElement,
  onStateChange,
  screenConfig = ROOM_CONFIG,
  initialScreenTexture = texturas.brand.welcome,
  initialSourceLabel = "Pantalla de bienvenida Cineplanet"
}) {
  const group = new THREE.Group();
  group.name = "SistemaPantallaCineplanet";

  const { screenCenter, screenWidth, screenHeight } = screenConfig;

  // ---------------------------------------------------------------------------
  // 1. MARCO ACÚSTICO, HALO CORPORATIVO Y PANTALLA PRINCIPAL
  // ---------------------------------------------------------------------------
  const frameDepth = 0.24;
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    roughness: 0.82,
    metalness: 0.14
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x9aa6b8,
    roughness: 0.34,
    metalness: 0.8
  });

  const haloMat = new THREE.MeshStandardMaterial({
    color: 0x1546a0,
    emissive: new THREE.Color(0x1546a0),
    emissiveIntensity: 0.9,
    roughness: 0.3
  });
  const haloBaseColor = haloMat.color.clone();
  let ledBrightnessFactor = 1;

  function setLedBrightnessFactor(factor) {
    ledBrightnessFactor = THREE.MathUtils.clamp(factor, 0, 1);
    haloMat.color.copy(haloBaseColor).multiplyScalar(ledBrightnessFactor);
  }

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(screenWidth + 0.56, screenHeight + 0.52, frameDepth),
    frameMat
  );
  backing.position.set(screenCenter.x, screenCenter.y, screenCenter.z - frameDepth * 0.5 - 0.02);
  backing.receiveShadow = true;
  group.add(backing);

  // Borde fino metálico + halo LED Cineplanet detrás de la pantalla
  const haloBack = new THREE.Mesh(
    new THREE.BoxGeometry(screenWidth + 0.72, screenHeight + 0.68, 0.06),
    haloMat
  );
  haloBack.position.set(screenCenter.x, screenCenter.y, screenCenter.z - frameDepth - 0.04);
  group.add(haloBack);

  const outerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(screenWidth + 0.60, screenHeight + 0.56, 0.04),
    trimMat
  );
  outerTrim.position.set(screenCenter.x, screenCenter.y, screenCenter.z - 0.05);
  group.add(outerTrim);

  // Superficie de proyección (inicia con la cortinilla/pantalla de bienvenida Cineplanet)
  const screenMaterial = new THREE.MeshBasicMaterial({
    map: initialScreenTexture,
    color: 0xffffff
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenWidth, screenHeight), screenMaterial);
  screenMesh.position.copy(screenCenter);
  group.add(screenMesh);

  // ---------------------------------------------------------------------------
  // 2. CORTINAS MOTORIZADAS CON ANIMACIÓN DE APERTURA Y CIERRE
  // ---------------------------------------------------------------------------
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x0d2b6b, // Azul marino Cineplanet profundo
    map: texturas.velvet.map,
    bumpMap: texturas.velvet.bumpMap,
    bumpScale: 0.03,
    roughnessMap: texturas.velvet.roughnessMap,
    roughness: 0.84,
    metalness: 0.06,
    side: THREE.DoubleSide
  });

  const halfCurtainW = screenWidth * 0.52;
  const curtainH = screenHeight + 0.58;
  const curtainGeo = crearGeometriaCortina(halfCurtainW, curtainH);

  // Pivotes en los extremos exteriores para escalar y recoger la tela con realismo
  const leftCurtainPivot = new THREE.Group();
  leftCurtainPivot.position.set(screenCenter.x - screenWidth * 0.5 - 0.25, screenCenter.y, screenCenter.z + 0.24);
  const leftCurtainMesh = new THREE.Mesh(curtainGeo, curtainMat);
  leftCurtainMesh.position.x = halfCurtainW * 0.5;
  leftCurtainMesh.castShadow = true;
  leftCurtainMesh.receiveShadow = true;
  leftCurtainPivot.add(leftCurtainMesh);
  group.add(leftCurtainPivot);

  const rightCurtainPivot = new THREE.Group();
  rightCurtainPivot.position.set(screenCenter.x + screenWidth * 0.5 + 0.25, screenCenter.y, screenCenter.z + 0.24);
  const rightCurtainMesh = new THREE.Mesh(curtainGeo, curtainMat);
  rightCurtainMesh.position.x = -halfCurtainW * 0.5;
  rightCurtainMesh.castShadow = true;
  rightCurtainMesh.receiveShadow = true;
  rightCurtainPivot.add(rightCurtainMesh);
  group.add(rightCurtainPivot);

  // Galería/cenefa superior con acento magenta Cineplanet
  const valance = new THREE.Mesh(new THREE.BoxGeometry(screenWidth + 1.4, 0.36, 0.52), frameMat);
  valance.position.set(screenCenter.x, screenCenter.y + screenHeight * 0.5 + 0.36, screenCenter.z + 0.16);
  group.add(valance);

  const valanceAccentMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 0.9
  });
  const valanceAccent = new THREE.Mesh(
    new THREE.BoxGeometry(screenWidth + 1.36, 0.045, 0.04),
    valanceAccentMat
  );
  valanceAccent.position.set(screenCenter.x, screenCenter.y + screenHeight * 0.5 + 0.20, screenCenter.z + 0.43);
  group.add(valanceAccent);

  scene.add(group);

  // Estado de cortinas (0 = cerradas, 1 = abiertas)
  let curtainOpenTarget = 1.0;
  let curtainProgress = 1.0;

  function applyCurtainTransform() {
    // Al abrir, la cortina se recoge en un 16% del ancho en los laterales
    const scaleX = THREE.MathUtils.lerp(1.04, 0.16, curtainProgress);
    leftCurtainPivot.scale.set(scaleX, 1, 1);
    rightCurtainPivot.scale.set(scaleX, 1, 1);
  }
  applyCurtainTransform();

  // ---------------------------------------------------------------------------
  // 3. ESTADO DEL REPRODUCTOR MULTIMEDIA (LOCAL, DIRECTO, HLS, YOUTUBE)
  // ---------------------------------------------------------------------------
  let sourceType = "welcome"; // "welcome" | "local" | "direct" | "hls" | "youtube"
  let sourceLabel = initialSourceLabel;
  let currentObjectUrl = null;
  let currentVideoTexture = null;
  let hlsInstance = null;

  // Estado YouTube CSS3D
  let ytObject = null;
  let ytIframe = null;
  let ytPlaying = false;
  let ytMuted = false;
  let ytVolume = 0.85;
  let ytInteractive = false;
  let ytThumbnailColor = new THREE.Color(0x2856b8);
  let ytThumbnailBrightness = 0.55;

  // Muestreador de color seguro (16x9 offscreen)
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = 16;
  sampleCanvas.height = 9;
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
  let corsBlocked = false;
  let mediaError = "";
  let sampleAccumulator = 0;

  const targetBounceColor = new THREE.Color(0x1b4db2);
  const smoothBounceColor = new THREE.Color(0x1b4db2);
  let targetBrightness = 0.35;
  let smoothBrightness = 0.35;
  let elapsedTime = 0;

  const notify = () => {
    if (typeof onStateChange === "function") {
      onStateChange({
        sourceType,
        sourceLabel,
        isPlaying: isPlaying(),
        isMuted: isMuted(),
        isYouTube: sourceType === "youtube",
        error: mediaError,
        ytInteractive,
        curtainsOpen: curtainOpenTarget > 0.5
      });
    }
  };

  /**
   * Libera limpiamente todos los recursos del video anterior para evitar fugas de memoria.
   */
  function cleanupCurrentSource() {
    // 1. Detener HLS si estaba activo
    if (hlsInstance) {
      try {
        hlsInstance.destroy();
      } catch (_) {
        // Ignorar errores de destrucción
      }
      hlsInstance = null;
    }

    // 2. Pausar y limpiar elemento <video>
    try {
      videoElement.pause();
      videoElement.removeAttribute("src");
      videoElement.load();
    } catch (_) {
      // Silencioso
    }

    // 3. Revocar ObjectURL anterior
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }

    // 4. Liberar textura de video anterior
    if (currentVideoTexture) {
      currentVideoTexture.dispose();
      currentVideoTexture = null;
    }

    // 5. Eliminar iframe de YouTube en CSS3D
    if (ytObject) {
      cssScene.remove(ytObject);
      ytObject = null;
      ytIframe = null;
    }
    ytPlaying = false;
    setYouTubeInteractive(false);
    cssLayerElement.classList.add("css3d-hidden");

    // 6. Restaurar pantalla de bienvenida por defecto
    screenMaterial.map = initialScreenTexture;
    screenMaterial.color.setHex(0xffffff);
    screenMaterial.needsUpdate = true;

    corsBlocked = false;
    mediaError = "";
    sourceType = "welcome";
  }

  function crearVideoTexture() {
    const vTex = new THREE.VideoTexture(videoElement);
    vTex.colorSpace = THREE.SRGBColorSpace;
    vTex.minFilter = THREE.LinearFilter;
    vTex.magFilter = THREE.LinearFilter;
    vTex.generateMipmaps = false;
    return vTex;
  }

  function isPlaying() {
    if (sourceType === "youtube") return ytPlaying;
    if (sourceType === "welcome") return false;
    return !videoElement.paused && !videoElement.ended;
  }

  function isMuted() {
    if (sourceType === "youtube") return ytMuted;
    return videoElement.muted;
  }

  function hasVideoLoaded() {
    return sourceType !== "welcome";
  }

  // Eventos del <video> HTML5 para sincronizar HUD
  videoElement.addEventListener("play", notify);
  videoElement.addEventListener("pause", notify);
  videoElement.addEventListener("ended", notify);
  videoElement.addEventListener("volumechange", notify);
  videoElement.addEventListener("loadedmetadata", () => {
    mediaError = "";
    notify();
  });
  videoElement.addEventListener("error", () => {
    if (sourceType === "welcome" || sourceType === "youtube") return;
    const messages = {
      1: "La carga del video fue cancelada.",
      2: "No se pudo leer el video. Revisa la conexión o la ruta.",
      3: "El formato o la codificación del video no es compatible.",
      4: "No se encontró el video o el servidor bloqueó la solicitud."
    };
    mediaError = messages[videoElement.error?.code] || "No se pudo cargar este video.";
    notify();
  });

  // ---------------------------------------------------------------------------
  // 4. CARGADORES DE FUENTES (PC LOCAL, YOUTUBE, DIRECTO MP4/WEBM, HLS M3U8)
  // ---------------------------------------------------------------------------
  function loadLocalFile(file) {
    if (!file) return { ok: false, error: "Selecciona un archivo de video." };
    cleanupCurrentSource();

    const objUrl = URL.createObjectURL(file);
    currentObjectUrl = objUrl;
    sourceType = "local";
    sourceLabel = `Archivo local: ${file.name}`;
    corsBlocked = false;
    mediaError = "";

    videoElement.crossOrigin = "anonymous";
    videoElement.src = objUrl;
    videoElement.load();

    currentVideoTexture = crearVideoTexture();
    screenMaterial.map = currentVideoTexture;
    screenMaterial.needsUpdate = true;

    curtainOpenTarget = 1.0;
    videoElement.play().catch(() => {
      // Si el navegador requiere interacción adicional, el botón Play lo inicia sin error
    });
    notify();
    return { ok: true, name: file.name };
  }

  function sampleYouTubeThumbnail(videoId) {
    ytThumbnailColor.setHex(0x2d62c8);
    ytThumbnailBrightness = 0.58;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        sampleCtx.drawImage(img, 0, 0, 16, 9);
        const data = sampleCtx.getImageData(0, 0, 16, 9).data;
        let r = 0, g = 0, b = 0;
        const count = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        r = r / count / 255;
        g = g / count / 255;
        b = b / count / 255;
        ytThumbnailColor.setRGB(
          THREE.MathUtils.clamp(r * 1.15, 0.12, 1),
          THREE.MathUtils.clamp(g * 1.15, 0.12, 1),
          THREE.MathUtils.clamp(b * 1.15, 0.14, 1)
        );
        ytThumbnailBrightness = THREE.MathUtils.clamp(0.299 * r + 0.587 * g + 0.114 * b + 0.25, 0.3, 0.95);
      } catch (_) {
        // Fallback silencioso si CORS bloquea la miniatura
      }
    };
    img.onerror = () => {
      // Fallback silencioso
    };
    img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }

  function sendYouTubeCommand(funcName, args = []) {
    if (!ytIframe || !ytIframe.contentWindow) return;
    try {
      ytIframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: funcName, args }),
        "*"
      );
    } catch (_) {
      // Silencioso
    }
  }

  function loadYouTube(videoId) {
    cleanupCurrentSource();

    sourceType = "youtube";
    sourceLabel = `YouTube (${videoId})`;
    ytPlaying = true;
    ytMuted = false;

    sampleYouTubeThumbnail(videoId);

    const wrapper = document.createElement("div");
    wrapper.style.width = "1280px";
    wrapper.style.height = "720px";
    wrapper.style.background = "#000000";
    wrapper.style.overflow = "hidden";

    const iframe = document.createElement("iframe");
    iframe.width = "1280";
    iframe.height = "720";
    iframe.style.border = "0";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.src = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    iframe.addEventListener("load", () => {
      sendYouTubeCommand("setVolume", [Math.round(ytVolume * 100)]);
    });

    wrapper.appendChild(iframe);
    ytIframe = iframe;

    const cssObj = new CSS3DObject(wrapper);
    cssObj.position.set(screenCenter.x, screenCenter.y, screenCenter.z + 0.03);
    const scale = screenWidth / 1280;
    cssObj.scale.set(scale, scale, scale);
    cssScene.add(cssObj);
    ytObject = cssObj;

    // Oscurecer respaldo WebGL bajo el iframe
    screenMaterial.map = null;
    screenMaterial.color.setHex(0x04060c);
    screenMaterial.needsUpdate = true;

    cssLayerElement.classList.remove("css3d-hidden");
    curtainOpenTarget = 1.0;
    notify();
  }

  function loadUrl(rawUrl) {
    const url = (rawUrl || "").trim();
    if (!url) return { ok: false, error: "Ingresa una URL de video." };

    // 1. Detectar YouTube (normal, Shorts, Live, youtu.be)
    const ytId = extraerYouTubeId(url);
    if (ytId) {
      loadYouTube(ytId);
      return { ok: true, type: "youtube" };
    }

    cleanupCurrentSource();
    corsBlocked = false;
    mediaError = "";

    const lower = url.toLowerCase();
    const isHls = lower.includes(".m3u8");
    const isRelativeLocal = !/^https?:\/\//i.test(url);

    // Para URLs locales (assets/videos/...) o externas intentamos CORS anónimo
    videoElement.crossOrigin = "anonymous";

    if (isHls) {
      sourceType = "hls";
      sourceLabel = `Stream HLS: ${url.split("/").pop() || "en vivo"}`;

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        hlsInstance.loadSource(url);
        hlsInstance.attachMedia(videoElement);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
          videoElement.play().catch(() => {});
        });
        hlsInstance.on(window.Hls.Events.ERROR, (_ev, data) => {
          if (data && data.fatal) {
            corsBlocked = true;
            mediaError = "No se pudo cargar el stream HLS.";
            notify();
          }
        });
      } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
        videoElement.src = url;
        videoElement.play().catch(() => {});
      }
    } else {
      sourceType = isRelativeLocal ? "local" : "direct";
      sourceLabel = isRelativeLocal
        ? `Video local: ${url}`
        : `Video directo: ${url.split("/").pop() || url}`;

      // Si el servidor externo rechaza CORS anónimo, reintentamos sin crossOrigin
      const onErrorFallback = () => {
        videoElement.removeEventListener("error", onErrorFallback);
        if (!isRelativeLocal && videoElement.crossOrigin === "anonymous") {
          corsBlocked = true;
          videoElement.removeAttribute("crossorigin");
          videoElement.src = url;
          videoElement.load();
          videoElement.play().catch(() => {});
        }
      };
      videoElement.addEventListener("error", onErrorFallback, { once: true });

      videoElement.src = url;
      videoElement.load();
      videoElement.play().catch(() => {});
    }

    currentVideoTexture = crearVideoTexture();
    screenMaterial.map = currentVideoTexture;
    screenMaterial.needsUpdate = true;
    curtainOpenTarget = 1.0;
    notify();
    return { ok: true, type: "video" };
  }

  // ---------------------------------------------------------------------------
  // 5. CONTROLES DE REPRODUCCIÓN, SONIDO, CORTINAS Y MODO CONTROL YT
  // ---------------------------------------------------------------------------
  function play() {
    if (!hasVideoLoaded()) return false;
    curtainOpenTarget = 1.0;

    if (sourceType === "youtube") {
      sendYouTubeCommand("playVideo");
      ytPlaying = true;
      notify();
      return true;
    }

    videoElement.play().catch(() => {});
    notify();
    return true;
  }

  function pause() {
    if (!hasVideoLoaded()) return false;

    if (sourceType === "youtube") {
      sendYouTubeCommand("pauseVideo");
      ytPlaying = false;
      notify();
      return true;
    }

    videoElement.pause();
    notify();
    return true;
  }

  function togglePlayPause() {
    if (!hasVideoLoaded()) return false;
    if (isPlaying()) {
      pause();
    } else {
      play();
    }
    return true;
  }

  function toggleMute() {
    if (sourceType === "youtube") {
      ytMuted = !ytMuted;
      sendYouTubeCommand(ytMuted ? "mute" : "unMute");
      notify();
      return ytMuted;
    }
    videoElement.muted = !videoElement.muted;
    notify();
    return videoElement.muted;
  }

  function setYouTubeInteractive(enabled) {
    ytInteractive = Boolean(enabled) && sourceType === "youtube";
    if (ytInteractive) {
      cssLayerElement.classList.add("yt-interactive");
    } else {
      cssLayerElement.classList.remove("yt-interactive");
    }
    notify();
    return ytInteractive;
  }

  function toggleCurtains() {
    curtainOpenTarget = curtainOpenTarget > 0.5 ? 0.0 : 1.0;
    notify();
    return curtainOpenTarget > 0.5;
  }

  function setCurtainsOpen(open) {
    curtainOpenTarget = open ? 1.0 : 0.0;
    notify();
  }

  function setVolume(volume) {
    const normalizedVolume = THREE.MathUtils.clamp(volume, 0, 1);
    if (sourceType === "youtube") {
      ytVolume = normalizedVolume;
      sendYouTubeCommand("setVolume", [Math.round(ytVolume * 100)]);
    } else {
      videoElement.volume = normalizedVolume;
    }
  }

  function seekToRatio(ratio) {
    if (!Number.isFinite(videoElement.duration) || videoElement.duration <= 0) return;
    videoElement.currentTime = THREE.MathUtils.clamp(ratio, 0, 1) * videoElement.duration;
  }

  function getTimeInfo() {
    return {
      current: Number.isFinite(videoElement.currentTime) ? videoElement.currentTime : 0,
      duration: Number.isFinite(videoElement.duration) ? videoElement.duration : 0
    };
  }

  // ---------------------------------------------------------------------------
  // 6. ACTUALIZACIÓN POR FRAME: CORTINAS, VISIBILIDAD CSS3D Y MUESTREO DE LUZ
  // ---------------------------------------------------------------------------
  const tmpCamDir = new THREE.Vector3();
  const tmpToScreen = new THREE.Vector3();

  function sampleScreenColor() {
    const playing = isPlaying();

    // Pantalla de bienvenida Cineplanet
    if (sourceType === "welcome") {
      targetBounceColor.setHex(0x1848a8);
      targetBrightness = 0.34;
      return;
    }

    // YouTube: usa la miniatura muestreada con variación cinematográfica suave
    if (sourceType === "youtube") {
      const pulse = playing
        ? 0.88 + 0.14 * Math.sin(elapsedTime * 1.9) + 0.06 * Math.sin(elapsedTime * 4.3)
        : 0.45;
      targetBounceColor.copy(ytThumbnailColor);
      targetBrightness = THREE.MathUtils.clamp(ytThumbnailBrightness * pulse, 0.25, 0.95);
      return;
    }

    // Video HTML5 con CORS permitido: muestreo real en tiempo real
    if (!corsBlocked && videoElement.readyState >= 2 && videoElement.videoWidth > 0) {
      try {
        sampleCtx.drawImage(videoElement, 0, 0, 16, 9);
        const data = sampleCtx.getImageData(0, 0, 16, 9).data;
        let r = 0, g = 0, b = 0;
        const count = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        r = r / count / 255;
        g = g / count / 255;
        b = b / count / 255;

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        targetBounceColor.setRGB(
          THREE.MathUtils.clamp(r * 1.18 + 0.05, 0.06, 1.0),
          THREE.MathUtils.clamp(g * 1.18 + 0.05, 0.06, 1.0),
          THREE.MathUtils.clamp(b * 1.18 + 0.06, 0.08, 1.0)
        );
        targetBrightness = THREE.MathUtils.clamp(lum * 1.45 + 0.12, 0.14, 1.0);
        return;
      } catch (_) {
        // CORS impide leer píxeles: cambiar a degradado seguro sin errores en consola
        corsBlocked = true;
      }
    }

    // Fallback seguro cuando CORS restringe lectura de píxeles
    const hue = (0.58 + 0.12 * Math.sin(elapsedTime * 0.35)) % 1.0;
    targetBounceColor.setHSL(hue, 0.55, 0.52);
    targetBrightness = playing ? 0.52 + 0.14 * Math.sin(elapsedTime * 1.4) : 0.24;
  }

  function update(dt, camera, isActive = true) {
    elapsedTime += dt;

    // 1. Animación fluida de cortinas motorizadas
    const curtainLerp = 1 - Math.exp(-3.2 * dt);
    if (Math.abs(curtainOpenTarget - curtainProgress) > 0.001) {
      curtainProgress = THREE.MathUtils.lerp(curtainProgress, curtainOpenTarget, curtainLerp);
      applyCurtainTransform();
    }

    // 2. Evitar que el iframe CSS3D flote cuando el usuario mira hacia atrás
    if (ytObject && camera && isActive) {
      camera.getWorldDirection(tmpCamDir);
      tmpToScreen.copy(screenCenter).sub(camera.position).normalize();
      const facingScreen = tmpCamDir.dot(tmpToScreen) > -0.05 && curtainProgress > 0.18;
      cssLayerElement.style.visibility = facingScreen ? "visible" : "hidden";
    }

    // 3. Muestreo de color/brillo a ~12 Hz y suavizado exponencial
    sampleAccumulator += dt;
    if (sampleAccumulator >= 0.08) {
      sampleAccumulator = 0;
      sampleScreenColor();
    }

    const lightLerp = 1 - Math.exp(-5.0 * dt);
    smoothBounceColor.lerp(targetBounceColor, lightLerp);
    smoothBrightness = THREE.MathUtils.lerp(smoothBrightness, targetBrightness, lightLerp);

    // Atenuar rebote si las cortinas están cerradas
    const effectiveBrightness = smoothBrightness * THREE.MathUtils.lerp(0.12, 1.0, curtainProgress);
    haloMat.emissive.copy(smoothBounceColor);
    haloMat.emissiveIntensity = (0.4 + effectiveBrightness * 0.75) * ledBrightnessFactor;
  }

  function getSampledLight() {
    return {
      color: smoothBounceColor,
      brightness: smoothBrightness * THREE.MathUtils.lerp(0.12, 1.0, curtainProgress),
      isPlaying: isPlaying(),
      curtainProgress
    };
  }

  return {
    group,
    ledMaterials: [valanceAccentMat],
    setLedBrightnessFactor,
    loadLocalFile,
    loadUrl,
    play,
    pause,
    togglePlayPause,
    toggleMute,
    hasVideoLoaded,
    isPlaying,
    isMuted,
    getSourceType: () => {
      if (sourceType === "welcome") return "none";
      if (sourceType === "youtube") return "youtube";
      return "video";
    },
    getSourceLabel: () => sourceLabel,
    getMediaError: () => mediaError,
    getCurtainsOpen: () => curtainOpenTarget > 0.5,
    getVolume: () => sourceType === "youtube" ? ytVolume : videoElement.volume,
    setVolume,
    seekToRatio,
    getTimeInfo,
    getSampledColor: () => smoothBounceColor,
    isYouTube: () => sourceType === "youtube",
    isYouTubeInteractive: () => ytInteractive,
    setYouTubeInteractive,
    toggleCurtains,
    setCurtainsOpen,
    getSampledLight,
    update,
    dispose: cleanupCurrentSource
  };
}
