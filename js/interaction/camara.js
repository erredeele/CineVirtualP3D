import * as THREE from "three";
import { ROOM_CONFIG } from "../scene/crearSala.js";
import {
  WALKABLE_ZONES,
  TELEPORT_SPOTS,
  getComplexFloorHeight,
  getComplexCeilingHeight,
  getZoneInfoAt
} from "../scene/complexConfig.js";

/**
 * Controlador de cámara en primera persona y transiciones suaves
 * para todo el complejo Cineplanet 3D (Lobby, Boletería, Dulcería, Pasillo, Baños y 4 Salas).
 */
export function crearControlCamara(camera, domElement, colliders = []) {
  const EYE_HEIGHT = 1.65;
  const PLAYER_RADIUS = 0.34;
  const WALK_SPEED = 5.4;
  const SPRINT_MULT = 1.65;
  const VERTICAL_SPEED = 3.2;

  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const keys = new Set();

  let isDragging = false;
  let pointerMoved = false;
  let lastX = 0;
  let lastY = 0;

  let seatedSeat = null;
  let verticalOffset = 0;
  let onStateChange = null;
  let lastZoneId = "";

  // Transición suave entre puntos
  const transition = {
    active: false,
    elapsed: 0,
    duration: 1.0,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startQuat: new THREE.Quaternion(),
    endQuat: new THREE.Quaternion(),
    startFov: 60,
    endFov: 60
  };

  function lookAtPoint(fromPos, targetPos) {
    const m = new THREE.Matrix4().lookAt(fromPos, targetPos, new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }

  function applySpotImmediate(spotKey) {
    const spot = TELEPORT_SPOTS[spotKey] || TELEPORT_SPOTS.lobby;
    camera.position.copy(spot.pos);
    camera.quaternion.copy(lookAtPoint(spot.pos, spot.look));
    euler.setFromQuaternion(camera.quaternion, "YXZ");
    camera.fov = spot.fov || 60;
    camera.updateProjectionMatrix();
    verticalOffset = 0;
    seatedSeat = null;
    lastZoneId = getZoneInfoAt(camera.position.x, camera.position.z).id;
  }

  // Iniciar en el Lobby Principal mirando hacia Boletería, Dulcería y Control de Entradas
  applySpotImmediate("lobby");

  function notifyChange() {
    if (typeof onStateChange === "function") {
      const zone = getZoneInfoAt(camera.position.x, camera.position.z);
      onStateChange({
        seatedSeat,
        isSeated: Boolean(seatedSeat),
        zoneId: zone.id,
        zoneLabel: zone.label
      });
    }
  }

  function startTransition(endPos, lookTarget, duration = 0.95, endFov = 58) {
    transition.active = true;
    transition.elapsed = 0;
    transition.duration = duration;
    transition.startPos.copy(camera.position);
    transition.endPos.copy(endPos);
    transition.startQuat.copy(camera.quaternion);
    transition.endQuat.copy(lookAtPoint(endPos, lookTarget));
    transition.startFov = camera.fov;
    transition.endFov = endFov;
  }

  function goToSpot(spotKey, duration = 0.95) {
    const spot = TELEPORT_SPOTS[spotKey];
    if (!spot) return;
    seatedSeat = null;
    verticalOffset = 0;
    startTransition(spot.pos.clone(), spot.look.clone(), duration, spot.fov || 58);
    notifyChange();
  }

  function sitOnSeat(seatInfo) {
    if (!seatInfo) return;
    seatedSeat = seatInfo;
    verticalOffset = 0;

    const targetPos = seatInfo.cameraPos.clone();
    const lookTarget = seatInfo.lookTarget
      ? seatInfo.lookTarget.clone()
      : ROOM_CONFIG.screenCenter.clone().add(new THREE.Vector3(0, -0.15, 0));
    startTransition(targetPos, lookTarget, 1.05, 52);
    notifyChange();
  }

  function goToOverview() {
    const zone = getZoneInfoAt(camera.position.x, camera.position.z);
    const roomId = seatedSeat ? seatedSeat.roomId : zone.id;
    if (TELEPORT_SPOTS[roomId] && roomId.startsWith("sala")) {
      goToSpot(roomId, 0.95);
      return;
    }
    goToSpot("lobby", 0.95);
  }

  function standUpInPlace() {
    if (!seatedSeat) return;
    const aisleX = seatedSeat.aisleX ?? (seatedSeat.side === -1 ? -0.45 : 0.45);
    const standZ = THREE.MathUtils.clamp(seatedSeat.worldPos.z, -5.0, 8.6);
    const standY = getComplexFloorHeight(aisleX, standZ) + EYE_HEIGHT;
    const lookTarget = seatedSeat.lookTarget || new THREE.Vector3(0, standY - 0.1, -9.25);
    seatedSeat = null;
    verticalOffset = 0;
    startTransition(
      new THREE.Vector3(aisleX, standY, standZ),
      lookTarget,
      0.65,
      60
    );
    notifyChange();
  }

  function isInsideWalkableZones(x, z) {
    for (let i = 0; i < WALKABLE_ZONES.length; i++) {
      const zRect = WALKABLE_ZONES[i];
      if (x >= zRect.minX && x <= zRect.maxX && z >= zRect.minZ && z <= zRect.maxZ) {
        return true;
      }
    }
    return false;
  }

  function collidesAt(x, z) {
    // 1. Debe estar dentro de alguna zona caminable válida del complejo
    if (!isInsideWalkableZones(x, z)) {
      return true;
    }

    // 2. Verificar colisión contra mobiliario, mostradores y bloques de butacas
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (
        x + PLAYER_RADIUS > box.minX &&
        x - PLAYER_RADIUS < box.maxX &&
        z + PLAYER_RADIUS > box.minZ &&
        z - PLAYER_RADIUS < box.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  function isTypingInInput(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }

  window.addEventListener("keydown", (e) => {
    if (isTypingInInput(e.target)) return;

    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "PageUp", "PageDown"].includes(code)) {
      e.preventDefault();
    }

    if (code === "Escape") {
      if (seatedSeat) {
        goToOverview();
      }
      return;
    }

    if (
      seatedSeat &&
      ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)
    ) {
      standUpInPlace();
    }

    keys.add(code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    isDragging = false;
  });

  domElement.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    isDragging = true;
    pointerMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      pointerMoved = true;
    }

    if (transition.active) {
      transition.active = false;
      euler.setFromQuaternion(camera.quaternion, "YXZ");
    }

    const sensitivity = seatedSeat ? 0.0022 : 0.0028;
    euler.y -= dx * sensitivity;
    euler.x -= dy * sensitivity;

    if (seatedSeat) {
      euler.x = THREE.MathUtils.clamp(euler.x, -0.45, 0.55);
      euler.y = THREE.MathUtils.clamp(euler.y, -1.05, 1.05);
    } else {
      euler.x = THREE.MathUtils.clamp(euler.x, -Math.PI * 0.44, Math.PI * 0.44);
    }

    camera.quaternion.setFromEuler(euler);
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  domElement.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + Math.sign(e.deltaY) * 2.2, 34, 78);
      camera.updateProjectionMatrix();
    },
    { passive: false }
  );

  function update(delta) {
    if (transition.active) {
      transition.elapsed += delta;
      const t = Math.min(1, transition.elapsed / transition.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      camera.position.lerpVectors(transition.startPos, transition.endPos, ease);
      camera.quaternion.slerpQuaternions(transition.startQuat, transition.endQuat, ease);
      camera.fov = THREE.MathUtils.lerp(transition.startFov, transition.endFov, ease);
      camera.updateProjectionMatrix();

      if (t >= 1) {
        transition.active = false;
        euler.setFromQuaternion(camera.quaternion, "YXZ");
        notifyChange();
      }
      return;
    }

    if (seatedSeat) return;

    const forwardInput =
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
      (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const strafeInput =
      (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    const verticalInput =
      (keys.has("PageUp") || keys.has("KeyE") ? 1 : 0) -
      (keys.has("PageDown") || keys.has("KeyQ") ? 1 : 0);

    if (verticalInput !== 0) {
      verticalOffset = THREE.MathUtils.clamp(verticalOffset + verticalInput * VERTICAL_SPEED * delta, -0.3, 2.2);
    }

    if (forwardInput !== 0 || strafeInput !== 0) {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      forward.y = 0;
      if (forward.lengthSq() > 0.0001) forward.normalize();

      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      right.y = 0;
      if (right.lengthSq() > 0.0001) right.normalize();

      const moveDir = new THREE.Vector3();
      moveDir.addScaledVector(forward, forwardInput);
      moveDir.addScaledVector(right, strafeInput);
      if (moveDir.lengthSq() > 0.0001) moveDir.normalize();

      const isSprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
      const speed = WALK_SPEED * (isSprinting ? SPRINT_MULT : 1.0) * delta;
      const nextX = camera.position.x + moveDir.x * speed;
      const nextZ = camera.position.z + moveDir.z * speed;

      // Deslizamiento independiente por eje para caminar suave junto a paredes y puertas
      if (!collidesAt(nextX, camera.position.z)) {
        camera.position.x = nextX;
      }
      if (!collidesAt(camera.position.x, nextZ)) {
        camera.position.z = nextZ;
      }

      // Notificar si cambió de zona (Lobby → Pasillo → Sala 04 → Baños, etc.)
      const curZone = getZoneInfoAt(camera.position.x, camera.position.z);
      if (curZone.id !== lastZoneId) {
        lastZoneId = curZone.id;
        notifyChange();
      }
    }

    // Ajuste vertical suave a la altura de piso/gradas del punto actual
    const floorY = getComplexFloorHeight(camera.position.x, camera.position.z);
    const maxCeil = getComplexCeilingHeight(camera.position.x, camera.position.z) - 0.55;
    const targetY = THREE.MathUtils.clamp(floorY + EYE_HEIGHT + verticalOffset, floorY + 1.0, maxCeil);
    camera.position.y += (targetY - camera.position.y) * Math.min(1, delta * 10);
  }

  return {
    update,
    sitOnSeat,
    goToSpot,
    goToOverview,
    standUpInPlace,
    wasDragGesture: () => pointerMoved,
    getSeatedSeat: () => seatedSeat,
    getCurrentZone: () => getZoneInfoAt(camera.position.x, camera.position.z),
    setOnStateChange: (cb) => {
      onStateChange = cb;
    }
  };
}
