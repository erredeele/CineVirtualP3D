import * as THREE from "three";

/**
 * Configuración espacial unificada del complejo Cineplanet 3D:
 * - 4 Salas (01: 2D Clásica, 02: 3D RealD, 03: Prime VIP, 04: Digital Principal)
 * - Pasillo Principal de distribución
 * - SS.HH. (Baños Damas y Caballeros transitables)
 * - Control de Entradas (QR)
 * - Lobby Principal con Boletería, Quioscos de Autocompra y Dulcería
 */
export const FLOOR_LEVEL = 1.62; // Nivel uniforme conectado al rellano trasero de Sala 04

export const SALAS_CONFIG = [
  {
    id: "sala1",
    numero: "01",
    nombre: "Sala 01",
    formato: "2D CLÁSICA",
    pelicula: "AVENGERS: DOOMSDAY",
    horario: "18:30 · 21:15",
    minX: -58.5,
    maxX: -43.5,
    centerX: -51.0,
    width: 15.0,
    frontZ: -10.0,
    backZ: 9.5,
    height: 7.4,
    doorX: -51.0,
    accentHex: 0x2563eb,
    accentCss: "#2563eb",
    rows: 5,
    seatsPerSide: 4,
    tierStartZ: -3.80,
    tierDepth: 1.95,
    vip: false
  },
  {
    id: "sala2",
    numero: "02",
    nombre: "Sala 02",
    formato: "3D REALD",
    pelicula: "DUNE: PART THREE",
    horario: "19:00 · 22:00",
    minX: -41.5,
    maxX: -26.5,
    centerX: -34.0,
    width: 15.0,
    frontZ: -10.0,
    backZ: 9.5,
    height: 7.4,
    doorX: -34.0,
    accentHex: 0x06b6d4,
    accentCss: "#06b6d4",
    rows: 5,
    seatsPerSide: 4,
    tierStartZ: -3.80,
    tierDepth: 1.95,
    vip: false
  },
  {
    id: "sala3",
    numero: "03",
    nombre: "Sala 03",
    formato: "PRIME VIP",
    pelicula: "SPIDER-MAN: BRAND NEW DAY",
    horario: "19:45 · 22:30",
    minX: -24.5,
    maxX: -9.5,
    centerX: -17.0,
    width: 15.0,
    frontZ: -10.0,
    backZ: 9.5,
    height: 7.4,
    doorX: -17.0,
    accentHex: 0xf59e0b,
    accentCss: "#f59e0b",
    rows: 5,
    seatsPerSide: 4,
    tierStartZ: -3.80,
    tierDepth: 1.95,
    vip: true
  },
  {
    id: "sala4",
    numero: "04",
    nombre: "Sala 04",
    formato: "DIGITAL",
    pelicula: "SALA PRINCIPAL INTERACTIVA",
    horario: "FUNCIÓN EN VIVO",
    minX: -7.5,
    maxX: 7.5,
    centerX: 0.0,
    width: 15.0,
    frontZ: -10.0,
    backZ: 9.5,
    height: 7.4,
    doorX: 0.0,
    accentHex: 0xe11d48,
    accentCss: "#e11d48",
    rows: 5,
    seatsPerSide: 4,
    tierStartZ: -3.80,
    tierDepth: 1.95,
    vip: false,
    isMain: true
  }
];

export const COMPLEX_BOUNDS = {
  pasillo: { minX: -59.0, maxX: 20.0, minZ: 9.5, maxZ: 16.0, height: 5.8 },
  lobby: { minX: -36.0, maxX: 4.0, centerX: -16.0, minZ: 16.5, maxZ: 31.5, height: 8.4 },
  sshh: { minX: 9.5, maxX: 19.5, centerX: 14.5, minZ: 0.5, maxZ: 9.5, height: 4.6 }
};

/**
 * Zonas caminables (rectángulos AABB permitidos, ya con margen de paredes y
 * conectores solapados en cada puerta para caminar sin enganches).
 */
const roomWalkableZones = SALAS_CONFIG.map((room) => {
  const stageFrontZ = room.frontZ + 3.2;
  return {
    name: `Sala${room.numero}`,
    minX: room.minX + 0.35,
    maxX: room.maxX - 0.35,
    minZ: stageFrontZ + 0.65,
    maxZ: room.backZ - 0.35
  };
});

const roomDoorWalkableZones = SALAS_CONFIG.map((room) => ({
  name: `PuertaSala${room.numero}`,
  minX: room.doorX - 0.9,
  maxX: room.doorX + 0.9,
  minZ: Math.min(room.backZ, COMPLEX_BOUNDS.pasillo.minZ) - 0.9,
  maxZ: Math.max(room.backZ, COMPLEX_BOUNDS.pasillo.minZ) + 0.9
}));

export const WALKABLE_ZONES = [
  ...roomWalkableZones,

  // Vanos de puertas conectando cada sala y SS.HH. con el Pasillo Principal
  ...roomDoorWalkableZones,
  { name: "PuertaSSHH", minX: 13.55, maxX: 15.45, minZ: 8.6, maxZ: 10.4 },

  // Pasillo Principal
  {
    name: "Pasillo",
    minX: COMPLEX_BOUNDS.pasillo.minX + 0.35,
    maxX: COMPLEX_BOUNDS.pasillo.maxX - 0.35,
    minZ: COMPLEX_BOUNDS.pasillo.minZ + 0.5,
    maxZ: COMPLEX_BOUNDS.pasillo.maxZ - 0.45
  },

  // Arco Control de Tickets (entre Lobby y Pasillo)
  { name: "PasoTickets", minX: -19.2, maxX: -12.8, minZ: 15.2, maxZ: 17.4 },

  // Lobby Principal (Boletería al Oeste, Dulcería al Este)
  { name: "Lobby", minX: -35.4, maxX: 3.4, minZ: 17.0, maxZ: 30.95 },

  // SS.HH. (Vestíbulo + Caballeros Oeste + Damas Este)
  { name: "SSHH_Vestibulo", minX: 10.05, maxX: 18.95, minZ: 6.45, maxZ: 9.05 },
  { name: "SSHH_Caballeros", minX: 10.05, maxX: 14.05, minZ: 2.35, maxZ: 6.9 },
  { name: "SSHH_Damas", minX: 14.95, maxX: 18.95, minZ: 2.35, maxZ: 6.9 }
];

/**
 * Puntos de teletransporte rápido para el panel lateral Cineplanet.
 */
export const TELEPORT_SPOTS = {
  lobby: {
    pos: new THREE.Vector3(-16.0, FLOOR_LEVEL + 1.65, 29.8),
    look: new THREE.Vector3(-16.0, FLOOR_LEVEL + 2.35, 16.5),
    fov: 60,
    label: "Lobby Principal"
  },
  boleteria: {
    pos: new THREE.Vector3(-23.0, FLOOR_LEVEL + 1.65, 23.2),
    look: new THREE.Vector3(-31.8, FLOOR_LEVEL + 1.9, 23.2),
    fov: 58,
    label: "Boletería y Quioscos"
  },
  dulceria: {
    pos: new THREE.Vector3(-8.8, FLOOR_LEVEL + 1.65, 23.5),
    look: new THREE.Vector3(0.5, FLOOR_LEVEL + 2.0, 23.5),
    fov: 58,
    label: "Dulcería Cineplanet"
  },
  pasillo: {
    pos: new THREE.Vector3(-16.0, FLOOR_LEVEL + 1.65, 13.0),
    look: new THREE.Vector3(0.0, FLOOR_LEVEL + 1.85, 12.0),
    fov: 60,
    label: "Pasillo de Salas"
  },
  banos: {
    pos: new THREE.Vector3(14.5, FLOOR_LEVEL + 1.65, 11.4),
    look: new THREE.Vector3(14.5, FLOOR_LEVEL + 1.65, 4.0),
    fov: 58,
    label: "SS.HH. (Baños)"
  },
  sala1: {
    pos: new THREE.Vector3(-51.0, FLOOR_LEVEL + 1.85, 7.6),
    look: new THREE.Vector3(-51.0, 3.0, -9.0),
    fov: 58,
    label: "Sala 01 · 2D Clásica"
  },
  sala2: {
    pos: new THREE.Vector3(-34.0, FLOOR_LEVEL + 1.85, 7.6),
    look: new THREE.Vector3(-34.0, 3.0, -9.0),
    fov: 58,
    label: "Sala 02 · 3D RealD"
  },
  sala3: {
    pos: new THREE.Vector3(-17.0, FLOOR_LEVEL + 1.85, 7.6),
    look: new THREE.Vector3(-17.0, 3.0, -9.0),
    fov: 58,
    label: "Sala 03 · Prime VIP"
  },
  sala4: {
    pos: new THREE.Vector3(0.0, 4.15, 7.65),
    look: new THREE.Vector3(0.0, 3.25, -9.25),
    fov: 58,
    label: "Sala 04 · Digital"
  }
};

/**
 * Calcula la altura exacta del piso en cualquier punto (x, z) del complejo.
 */
export function getComplexFloorHeight(x, z) {
  if (z >= 9.35) {
    return FLOOR_LEVEL;
  }

  // SS.HH. tiene piso nivelado al pasillo
  const { sshh } = COMPLEX_BOUNDS;
  if (x >= sshh.minX && x <= sshh.maxX && z >= sshh.minZ && z <= sshh.maxZ) {
    return FLOOR_LEVEL;
  }

  // Buscar en cuál de las 4 salas se encuentra el jugador
  for (let i = 0; i < SALAS_CONFIG.length; i++) {
    const s = SALAS_CONFIG[i];
    if (x >= s.minX && x <= s.maxX && z >= s.frontZ && z <= s.backZ) {
      const tierEndZ = s.tierStartZ + s.rows * s.tierDepth;
      if (z <= s.tierStartZ - 0.15) return 0.0;
      if (z >= tierEndZ) return FLOOR_LEVEL;
      const t = THREE.MathUtils.clamp(
        (z - (s.tierStartZ - 0.15)) / (tierEndZ - (s.tierStartZ - 0.15)),
        0,
        1
      );
      return THREE.MathUtils.lerp(0.0, FLOOR_LEVEL, t);
    }
  }

  return FLOOR_LEVEL;
}

/**
 * Devuelve la altura máxima de techo disponible en (x, z) para evitar salir del techo con Re Pág.
 */
export function getComplexCeilingHeight(x, z) {
  if (z >= 16.5) return COMPLEX_BOUNDS.lobby.height;
  if (z >= 9.5) return COMPLEX_BOUNDS.pasillo.height;
  const { sshh } = COMPLEX_BOUNDS;
  if (x >= sshh.minX && x <= sshh.maxX) return sshh.height;
  for (let i = 0; i < SALAS_CONFIG.length; i++) {
    const s = SALAS_CONFIG[i];
    if (x >= s.minX && x <= s.maxX) return s.height;
  }
  return 6.4;
}

/**
 * Devuelve el nombre legible de la zona donde está el usuario para el HUD superior.
 */
export function getZoneInfoAt(x, z) {
  if (z >= 16.5) {
    if (x <= -24.5) return { id: "boleteria", label: "Boletería y Quioscos" };
    if (x >= -7.0) return { id: "dulceria", label: "Dulcería Cineplanet" };
    return { id: "lobby", label: "Lobby Principal" };
  }
  if (z >= 9.5) {
    return { id: "pasillo", label: "Pasillo de Salas" };
  }
  const { sshh } = COMPLEX_BOUNDS;
  if (x >= sshh.minX && x <= sshh.maxX) {
    if (z < 6.6) {
      return x < sshh.centerX
        ? { id: "banos", label: "SS.HH. · Caballeros" }
        : { id: "banos", label: "SS.HH. · Damas" };
    }
    return { id: "banos", label: "SS.HH. (Baños)" };
  }
  for (let i = 0; i < SALAS_CONFIG.length; i++) {
    const s = SALAS_CONFIG[i];
    if (x >= s.minX && x <= s.maxX) {
      return { id: s.id, label: `${s.nombre} · ${s.formato}` };
    }
  }
  return { id: "lobby", label: "Cineplanet 3D" };
}
