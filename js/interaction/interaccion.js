import * as THREE from "three";

/**
 * Raycasting interactivo para:
 * 1) Las butacas de todas las salas (hover + clic para sentarse)
 * 2) Quioscos de autocompra, Boletería y Dulcería del Lobby Principal
 */
export function crearInteraccion({
  camera,
  domElement,
  seatsSystem,
  extraInteractiveObjects = [],
  cameraController,
  tooltipEl,
  onSeatSelected,
  onFacilityClick
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let hoveredSeat = null;
  let hoveredFacility = null;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(event) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findSeatByObject(obj) {
    let curr = obj;
    while (curr) {
      if (curr.userData && curr.userData.seatInfo) {
        return curr.userData.seatInfo;
      }
      curr = curr.parent;
    }
    return null;
  }

  function showTooltip(text, clientX, clientY) {
    if (!tooltipEl) return;
    tooltipEl.textContent = text;
    tooltipEl.style.left = `${clientX + 14}px`;
    tooltipEl.style.top = `${clientY - 12}px`;
    tooltipEl.classList.add("visible");
  }

  function hideTooltip() {
    if (!tooltipEl) return;
    tooltipEl.classList.remove("visible");
  }

  domElement.addEventListener("pointerdown", (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  domElement.addEventListener("pointermove", (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    // 1. Verificar butacas de todas las salas (rango 24 m)
    const seatHits = raycaster.intersectObjects(seatsSystem.interactiveMeshes, false);
    const seat = seatHits.length > 0 && seatHits[0].distance < 24 ? findSeatByObject(seatHits[0].object) : null;

    if (seat) {
      hoveredFacility = null;
      if (seat !== hoveredSeat) {
        hoveredSeat = seat;
        seatsSystem.setHoveredSeat(seat);
      }
      domElement.style.cursor = "pointer";
      showTooltip(`Butaca ${seat.code} · Haz clic para sentarte`, e.clientX, e.clientY);
      return;
    }

    if (hoveredSeat) {
      hoveredSeat = null;
      seatsSystem.setHoveredSeat(null);
    }

    // 2. Verificar elementos interactivos del Lobby (Quioscos, Boletería, Dulcería)
    if (extraInteractiveObjects.length > 0) {
      const facHits = raycaster.intersectObjects(extraInteractiveObjects, false);
      const hit = facHits.length > 0 && facHits[0].distance < 18 ? facHits[0].object : null;
      if (hit && hit.userData && hit.userData.interactiveType) {
        hoveredFacility = hit.userData;
        domElement.style.cursor = "pointer";
        showTooltip(hit.userData.label || "Interactuar", e.clientX, e.clientY);
        return;
      }
    }

    hoveredFacility = null;
    domElement.style.cursor = "grab";
    hideTooltip();
  });

  domElement.addEventListener("pointerleave", () => {
    if (hoveredSeat) {
      hoveredSeat = null;
      seatsSystem.setHoveredSeat(null);
    }
    hoveredFacility = null;
    hideTooltip();
  });

  domElement.addEventListener("click", (e) => {
    const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moveDist > 6 || cameraController.wasDragGesture()) {
      return;
    }

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    // Clic en butaca de cualquier sala
    const seatHits = raycaster.intersectObjects(seatsSystem.interactiveMeshes, false);
    if (seatHits.length > 0 && seatHits[0].distance < 24) {
      const seat = findSeatByObject(seatHits[0].object);
      if (seat) {
        seatsSystem.setSelectedSeat(seat);
        cameraController.sitOnSeat(seat);
        if (typeof onSeatSelected === "function") {
          onSeatSelected(seat);
        }
        return;
      }
    }

    // Clic en Quiosco, Boletería o Dulcería
    if (extraInteractiveObjects.length > 0) {
      const facHits = raycaster.intersectObjects(extraInteractiveObjects, false);
      if (facHits.length > 0 && facHits[0].distance < 18) {
        const data = facHits[0].object.userData;
        if (data && data.interactiveType && typeof onFacilityClick === "function") {
          onFacilityClick(data);
        }
      }
    }
  });
}
