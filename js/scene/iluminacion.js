import * as THREE from "three";
import { SALAS_CONFIG } from "./complexConfig.js";

export function crearIluminacion(scene, {
  ledMaterials = {},
  lampMaterials = {},
  ledControllers = {}
} = {}) {
  const roomStates = new Map();
  const screenLights = new Map();
  const warmRoomLight = 0xffd6a0;

  function captureMaterials(materials = []) {
    return materials.map((material) => ({
      material,
      color: material.color.clone(),
      emissive: material.emissive.clone(),
      emissiveIntensity: material.emissiveIntensity
    }));
  }

  function addRoomLamp(roomId, position, color, intensity, distance, size = [0.8, 0.08, 0.45], visibleFixture = true) {
    let fixtureMaterial = null;
    if (visibleFixture) {
      fixtureMaterial = new THREE.MeshBasicMaterial({ color, toneMapped: false });
      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(size[0], size[1], size[2]),
        fixtureMaterial
      );
      fixture.position.copy(position);
      scene.add(fixture);
    }

    const light = new THREE.PointLight(color, intensity, distance, 1.5);
    light.position.copy(position);
    scene.add(light);

    const state = roomStates.get(roomId);
    state.lamps.push({
      light,
      baseIntensity: intensity,
      fixtureMaterial,
      baseColor: new THREE.Color(color)
    });
  }

  function addComplexLamp(position, color, intensity, distance) {
    const fixture = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.08, 0.5),
      new THREE.MeshBasicMaterial({ color, toneMapped: false })
    );
    fixture.position.set(position[0], position[1], position[2]);
    scene.add(fixture);

    const light = new THREE.PointLight(color, intensity, distance, 1.45);
    light.position.set(position[0], position[1] - 0.18, position[2]);
    scene.add(light);
  }

  SALAS_CONFIG.forEach((room) => {
    roomStates.set(room.id, {
      mode: "sala",
      cineFactor: 0,
      lamps: [],
      leds: captureMaterials(ledMaterials[room.id]),
      lampVisuals: captureMaterials(lampMaterials[room.id]),
      ledControllers: ledControllers[room.id] ? [ledControllers[room.id]] : [],
      sample: null
    });

    const lampY = room.height - 0.35;
    const centerZ = (room.frontZ + room.backZ) * 0.5;
    const offsets = room.width > 13 ? [-0.32, 0, 0.32] : [-0.28, 0.28];

    offsets.forEach((offset) => {
      addRoomLamp(
        room.id,
        new THREE.Vector3(room.centerX + room.width * offset, lampY, centerZ),
        warmRoomLight,
        room.id === "sala4" ? 34 : 30,
        15,
        [0.9, 0.08, 0.5]
      );
    });

    const screenLight = new THREE.PointLight(0x5288ff, 0, 20, 1.35);
    screenLight.position.set(room.centerX, 3.35, room.frontZ + 1.6);
    scene.add(screenLight);
    screenLights.set(room.id, screenLight);
  });

  const complexLamps = [
    { color: 0xf8fbff, intensity: 72, distance: 28, position: [-16.0, 8.0, 24.0] },
    { color: 0xffe8cc, intensity: 52, distance: 22, position: [-29.5, 6.0, 23.5] },
    { color: 0xfff0d4, intensity: 58, distance: 22, position: [-2.0, 6.0, 23.5] },
    { color: 0xdbeafe, intensity: 44, distance: 24, position: [-49.0, 6.0, 13.0] },
    { color: 0xdbeafe, intensity: 44, distance: 24, position: [-29.0, 6.0, 13.0] },
    { color: 0xdbeafe, intensity: 44, distance: 24, position: [-9.0, 6.0, 13.0] },
    { color: 0xdbeafe, intensity: 40, distance: 22, position: [11.0, 6.0, 13.0] }
  ];

  complexLamps.forEach((lamp) => {
    addComplexLamp(lamp.position, lamp.color, lamp.intensity, lamp.distance);
  });

  function setRoomMode(roomId, mode) {
    const state = roomStates.get(roomId);
    if (!state) return;
    state.mode = mode === "cine" ? "cine" : "sala";
  }

  function toggleRoomMode(roomId) {
    const state = roomStates.get(roomId);
    if (!state) return "sala";
    setRoomMode(roomId, state.mode === "sala" ? "cine" : "sala");
    return state.mode;
  }

  function setRoomVideoSample(roomId, sample) {
    const state = roomStates.get(roomId);
    if (state) state.sample = sample;
  }

  function update(delta) {
    roomStates.forEach((state, roomId) => {
      const targetCineFactor = state.mode === "cine" ? 1 : 0;
      state.cineFactor += (targetCineFactor - state.cineFactor) * Math.min(1, delta * 3);
      const lampFactor = THREE.MathUtils.lerp(1, 0.14, state.cineFactor);

      state.lamps.forEach(({ light, baseIntensity, fixtureMaterial, baseColor }) => {
        light.intensity = baseIntensity * lampFactor;
        if (fixtureMaterial) {
          fixtureMaterial.color.copy(baseColor).multiplyScalar(lampFactor);
        }
      });

      state.lampVisuals.forEach(({ material, color, emissive, emissiveIntensity }) => {
        material.color.copy(color).multiplyScalar(lampFactor);
        material.emissive.copy(emissive);
        material.emissiveIntensity = emissiveIntensity * lampFactor;
      });

      const ledFactor = 1 - state.cineFactor;
      state.leds.forEach(({ material, color, emissive, emissiveIntensity }) => {
        material.color.copy(color).multiplyScalar(ledFactor);
        material.emissive.copy(emissive);
        material.emissiveIntensity = emissiveIntensity * ledFactor;
      });
      state.ledControllers.forEach((setLedBrightnessFactor) => {
        setLedBrightnessFactor(ledFactor);
      });

      const sample = state.sample;
      const screenLight = screenLights.get(roomId);
      if (!sample || !screenLight) return;

      const targetIntensity = sample.hasVideo
        ? 2 + THREE.MathUtils.clamp(sample.brightness, 0, 1) * (sample.isPlaying ? 23 : 8)
        : 0;
      screenLight.color.lerp(sample.color, Math.min(1, delta * 4));
      screenLight.intensity += (targetIntensity - screenLight.intensity) * Math.min(1, delta * 5);
    });
  }

  return {
    getRoomMode: (roomId) => roomStates.get(roomId)?.mode ?? "sala",
    setRoomMode,
    toggleRoomMode,
    setRoomVideoSample,
    update
  };
}
