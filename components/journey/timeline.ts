/**
 * The scroll-driven "From Halvad to the World" journey.
 *
 * Everything that moves is a pure function of the scroll progress `p` (0 → 1),
 * so the scene is deterministic: the same scroll position always shows the
 * same frame. World units are metres; the road runs along +X at z = 0,
 * the port and sea lie at the +X end.
 */

export const PORT_X = 190; // crane + berth centre
export const BERTH_Z = -19; // ship centreline at the quay
export const SEA_Y = -1.2; // water level (quay / land are at y = 0)
export const COAST_X = 148; // land ends here, harbour basin beyond

export const CONTAINER = { L: 12.19, H: 2.59, W: 2.44 };
export const TRAILER_DECK_Y = 1.45;
export const CONTAINER_ON_TRUCK_Y = TRAILER_DECK_Y + CONTAINER.H / 2;
export const SPREADER_GAP = 0.15 + CONTAINER.H / 2; // spreader centre → container centre
export const SPREADER_PARK_Y = 22;
/** Our container's slot on the ship, in ship-local coordinates. */
export const SHIP_SLOT = { x: 0, y: 5.3 + CONTAINER.H * 2 + CONTAINER.H / 2, z: 0 };

// ---------------------------------------------------------------- helpers

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const easeIn = (t: number) => t * t;
export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

/** Trapezoidal speed profile: accelerate, cruise at constant speed, brake. */
export function cruise(t: number, accel = 0.12, brake = 0.2) {
  const v = 1 / (1 - accel / 2 - brake / 2);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < accel) return (v * t * t) / (2 * accel);
  if (t < 1 - brake) return v * (accel / 2 + (t - accel));
  const r = 1 - t;
  return 1 - (v * r * r) / (2 * brake);
}

/** Distance along a move with smooth acceleration and braking (no overshoot). */
function travel(p: number, a: number, b: number, from: number, to: number, ease = smoother) {
  return lerp(from, to, ease(seg(p, a, b)));
}

// ---------------------------------------------------------------- phases

export const PHASE = {
  heroEnd: 0.06,
  forkIn: [0.07, 0.115] as const,
  forkDrop: [0.115, 0.13] as const,
  forkOut: [0.13, 0.165] as const,
  doors: [0.15, 0.19] as const,
  drive: [0.2, 0.48] as const,
  spreaderDown: [0.488, 0.512] as const,
  lift: [0.512, 0.536] as const,
  traverse: [0.536, 0.572] as const,
  lower: [0.572, 0.598] as const,
  release: [0.598, 0.624] as const,
  truckLeave: [0.61, 0.68] as const,
  shipSail: [0.645, 1] as const,
  plane: [0.735, 0.9] as const,
};

/** Text chapters shown over the scene: [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd]. */
export const CHAPTER_WINDOWS: Record<string, [number, number, number, number]> = {
  hero: [-1, -1, 0.035, 0.07],
  source: [0.075, 0.09, 0.17, 0.19],
  verify: [0.205, 0.225, 0.3, 0.325],
  road: [0.335, 0.355, 0.445, 0.47],
  port: [0.5, 0.52, 0.61, 0.635],
  ocean: [0.68, 0.7, 0.82, 0.845],
  world: [0.875, 0.9, 2, 2],
};

/** Progress values the side tracker jumps to. */
export const TRACKER_STOPS = [
  { id: "source", label: "Source", p: 0.13 },
  { id: "verify", label: "Verify", p: 0.26 },
  { id: "road", label: "Road", p: 0.4 },
  { id: "port", label: "Port", p: 0.56 },
  { id: "ocean", label: "Ocean", p: 0.76 },
];

// ---------------------------------------------------------------- ship path

type V2 = { x: number; z: number };
const SHIP_PATH: [V2, V2, V2, V2] = [
  { x: PORT_X, z: BERTH_Z },
  { x: PORT_X + 90, z: BERTH_Z },
  { x: PORT_X + 190, z: BERTH_Z - 30 },
  { x: PORT_X + 330, z: BERTH_Z - 120 },
];

function bezier(t: number, [a, b, c, d]: [V2, V2, V2, V2]): V2 {
  const u = 1 - t;
  const w0 = u * u * u, w1 = 3 * u * u * t, w2 = 3 * u * t * t, w3 = t * t * t;
  return { x: a.x * w0 + b.x * w1 + c.x * w2 + d.x * w3, z: a.z * w0 + b.z * w1 + c.z * w2 + d.z * w3 };
}

// ---------------------------------------------------------------- state

export type JourneyState = {
  p: number;
  time: number;
  truckX: number;
  truckSpeed: number; // 0..1, for exhaust / vibration
  wheelDist: number; // metres travelled (wheels rotate by dist / radius)
  doorAngle: number; // 0 closed … DOOR_OPEN
  fork: { x: number; z: number; rotY: number; forkY: number; carrying: boolean; visible: boolean };
  palletLoaded: boolean;
  container: { x: number; y: number; z: number; yaw: number; roll: number; mode: "truck" | "crane" | "ship" };
  trolleyZ: number;
  spreaderY: number;
  ship: { x: number; y: number; z: number; yaw: number; roll: number; pitch: number; speed: number };
  plane: { x: number; y: number; z: number; visible: boolean; bank: number; yaw: number };
  sunset: number; // 0 → 1 warms the light towards the end
  dusk: number; // 0 → 1 golden hour of the last chapter
  /** Unit vector towards the sun: late afternoon behind the truck, swinging ahead of the ship at sea. */
  sun: [number, number, number];
};

// late-afternoon key light from behind the truck: long shadows fall forward onto the road
export const SUN_DAY: Vec3 = [-0.72, 0.5, 0.42];
const SUN_EVENING: Vec3 = [0.55, 0.3, -0.78];
// the last chapter: sun just above the horizon, ahead of the ship and inside the frame
export const SUN_DUSK: Vec3 = [0.655, 0.105, -0.755];

export const DOOR_OPEN = 1.95;

export function createState(): JourneyState {
  return {
    p: 0, time: 0, truckX: 0, truckSpeed: 0, wheelDist: 0, doorAngle: DOOR_OPEN,
    fork: { x: -17.5, z: 0, rotY: 0, forkY: 1.62, carrying: true, visible: true },
    palletLoaded: false,
    container: { x: 0, y: CONTAINER_ON_TRUCK_Y, z: 0, yaw: 0, roll: 0, mode: "truck" },
    trolleyZ: 0, spreaderY: SPREADER_PARK_Y,
    ship: { x: PORT_X, y: SEA_Y, z: BERTH_Z, yaw: 0, roll: 0, pitch: 0, speed: 0 },
    plane: { x: 0, y: 60, z: 0, visible: false, bank: 0, yaw: 0 },
    sunset: 0, dusk: 0,
    sun: [...SUN_DAY],
  };
}

/** Ship-local → world for our container slot (yaw about Y, then the slot offset). */
export function shipSlotWorld(ship: JourneyState["ship"]) {
  const c = Math.cos(ship.yaw), s = Math.sin(ship.yaw);
  // ship yaw rotates its +X (bow) towards -Z for positive yaw
  const lx = SHIP_SLOT.x, lz = SHIP_SLOT.z;
  return {
    x: ship.x + lx * c + lz * s,
    y: ship.y + SHIP_SLOT.y,
    z: ship.z - lx * s + lz * c,
  };
}

export function computeState(s: JourneyState, p: number, time: number, calm: boolean) {
  s.p = p;
  s.time = time;

  // --- truck
  const [d0, d1] = PHASE.drive;
  const [l0, l1] = PHASE.truckLeave;
  const driveX = travel(p, d0, d1, 0, PORT_X, cruise);
  const leaveX = travel(p, l0, l1, 0, 80, easeIn);
  s.truckX = driveX + leaveX;
  const dp = 0.0025;
  const ahead = travel(p + dp, d0, d1, 0, PORT_X, cruise) + travel(p + dp, l0, l1, 0, 80, easeIn);
  s.truckSpeed = Math.min(1, Math.abs(ahead - s.truckX) / 2.2);
  s.wheelDist = s.truckX;

  // --- forklift loads the last pallet, then the doors close
  const fIn = seg(p, ...PHASE.forkIn);
  const fOut = seg(p, ...PHASE.forkOut);
  s.fork.x = lerp(lerp(-17.5, -7.3, smoother(fIn)), -18.5, smoother(fOut));
  s.fork.z = 0;
  s.fork.rotY = 0;
  const drop = seg(p, ...PHASE.forkDrop);
  // forks carry the pallet just above the container floor (1.51 m), then set it down
  s.fork.forkY = lerp(1.62, 1.48, smooth(drop));
  s.fork.carrying = drop < 0.99;
  s.palletLoaded = !s.fork.carrying;
  s.fork.visible = p < PHASE.drive[0] + 0.12;
  s.doorAngle = lerp(DOOR_OPEN, 0, smoother(seg(p, ...PHASE.doors)));

  // --- ship (berthed until it sails)
  const sail = seg(p, ...PHASE.shipSail);
  const st = smoother(sail) * 0.6 + sail * 0.4;
  const pos = bezier(st, SHIP_PATH);
  const pos2 = bezier(Math.min(1, st + 0.002), SHIP_PATH);
  const yaw = sail > 0 ? Math.atan2(-(pos2.z - pos.z), pos2.x - pos.x) : 0;
  const bob = calm ? 0 : Math.sin(time * 0.9) * 0.07;
  s.ship.x = pos.x;
  s.ship.z = pos.z;
  s.ship.y = SEA_Y + bob;
  s.ship.yaw = yaw;
  s.ship.speed = clamp01(Math.hypot(pos2.x - pos.x, pos2.z - pos.z) / 0.6);
  // barely any motion alongside the quay, a gentle roll once under way
  const sway = 0.15 + 0.85 * s.ship.speed;
  s.ship.roll = calm ? 0 : Math.sin(time * 0.7) * 0.012 * sway;
  s.ship.pitch = calm ? 0 : Math.sin(time * 0.55 + 1) * 0.006 * sway;

  // --- crane: spreader picks the container off the truck and sets it on the ship
  const slot = shipSlotWorld(s.ship);
  const truckTopY = CONTAINER_ON_TRUCK_Y + SPREADER_GAP;
  const shipTopY = slot.y + SPREADER_GAP;
  const down = seg(p, ...PHASE.spreaderDown);
  const lift = seg(p, ...PHASE.lift);
  const trav = seg(p, ...PHASE.traverse);
  const lower = seg(p, ...PHASE.lower);
  const rel = seg(p, ...PHASE.release);
  let sy = lerp(SPREADER_PARK_Y, truckTopY, smoother(down));
  sy = lerp(sy, 21, smoother(lift));
  sy = lerp(sy, shipTopY, smoother(lower));
  sy = lerp(sy, SPREADER_PARK_Y, smoother(rel));
  s.spreaderY = sy;
  s.trolleyZ = lerp(lerp(0, BERTH_Z, smoother(trav)), BERTH_Z + 8, smoother(rel));

  if (p < PHASE.lift[0]) {
    s.container.mode = "truck";
    s.container.x = s.truckX;
    s.container.y = CONTAINER_ON_TRUCK_Y;
    s.container.z = 0;
    s.container.yaw = 0;
    s.container.roll = 0;
  } else if (p < PHASE.lower[1]) {
    s.container.mode = "crane";
    s.container.x = PORT_X;
    s.container.y = sy - SPREADER_GAP;
    s.container.z = s.trolleyZ;
    s.container.yaw = calm ? 0 : Math.sin(time * 1.3) * 0.004 * (1 - lower);
    s.container.roll = 0;
  } else {
    s.container.mode = "ship";
    s.container.x = slot.x;
    s.container.y = slot.y;
    s.container.z = slot.z;
    s.container.yaw = s.ship.yaw;
    s.container.roll = s.ship.roll;
  }

  // --- cargo plane crosses the sky over the ship
  const pl = seg(p, ...PHASE.plane);
  s.plane.visible = pl > 0 && pl < 1;
  // crosses above the ship as the sea-side camera (p ≈ 0.8) sees it, ~190 m out, heading the same way
  const A: Vec3 = [-28, 36, 168], B: Vec3 = [172, 45, 10];
  s.plane.x = s.ship.x + lerp(A[0], B[0], pl);
  s.plane.y = SEA_Y + lerp(A[1], B[1], pl);
  s.plane.z = s.ship.z + lerp(A[2], B[2], pl);
  s.plane.yaw = Math.atan2(-(B[2] - A[2]), B[0] - A[0]);
  s.plane.bank = Math.sin(pl * Math.PI) * 0.1;

  s.sunset = smooth(seg(p, 0.6, 1));
  const k = smoother(seg(p, 0.6, 0.72));
  const dusk = (s.dusk = smoother(seg(p, 0.79, 0.91)));
  let len = 0;
  for (let i = 0; i < 3; i++) {
    s.sun[i] = lerp(lerp(SUN_DAY[i], SUN_EVENING[i], k), SUN_DUSK[i], dusk);
    len += s.sun[i] * s.sun[i];
  }
  len = Math.sqrt(len);
  for (let i = 0; i < 3; i++) s.sun[i] /= len;
  return s;
}

// ---------------------------------------------------------------- camera

export type Vec3 = [number, number, number];
type CamKey = {
  p: number;
  pos: (s: JourneyState) => Vec3;
  target: (s: JourneyState) => Vec3;
  /** Horizontal screen shift of the subject on wide screens (+ = subject to the right). */
  sx: number;
  /** Vertical shift on portrait screens (+ = subject higher, leaving room for a caption below). */
  sy: number;
  /** Portrait framing where the wide shot would push the subject out of a narrow frame. */
  tall?: { pos: (s: JourneyState) => Vec3; target: (s: JourneyState) => Vec3 };
};

const T = (s: JourneyState) => s.truckX;
const S = (s: JourneyState) => s.ship;
const C = (s: JourneyState) => s.container;

export const CAMERA_KEYS: CamKey[] = [
  { p: 0, pos: (s) => [T(s) + 13, 7.2, 31], target: (s) => [T(s) + 2.2, 2.6, 0], sx: 0.17, sy: -0.2 },
  { p: 0.055, pos: (s) => [T(s) + 9, 6.2, 27], target: (s) => [T(s) + 0.5, 2.4, 0], sx: 0.16, sy: -0.16 },
  { p: 0.12, pos: (s) => [T(s) - 19, 5.2, 13], target: (s) => [T(s) - 8.5, 1.6, -0.6], sx: -0.18, sy: 0.14 },
  { p: 0.185, pos: (s) => [T(s) - 15, 4.4, 15], target: (s) => [T(s) - 3, 2, 0], sx: -0.14, sy: 0.14 },
  { p: 0.26, pos: (s) => [T(s) + 22.5, 2.8, 17], target: (s) => [T(s) + 3, 2.4, 0], sx: 0.14, sy: 0.14 },
  { p: 0.3, pos: (s) => [T(s) + 17, 3, 22], target: (s) => [T(s) + 2.5, 2.4, 0], sx: 0.14, sy: 0.14 },
  { p: 0.355, pos: (s) => [T(s) + 2, 3.8, 24], target: (s) => [T(s) + 2, 2.5, 0], sx: -0.19, sy: 0.14 },
  { p: 0.42, pos: (s) => [T(s) - 13, 9.5, 29], target: (s) => [T(s) + 7, 3.4, -4], sx: -0.16, sy: 0.14 },
  { p: 0.49, pos: () => [PORT_X - 36, 10, 28], target: () => [PORT_X + 1, 5.5, -4], sx: 0.16, sy: 0.16 },
  // the crane: the camera rises with our container and follows it over to the ship
  { p: 0.53, pos: () => [PORT_X - 37, 17, 31], target: (s) => [PORT_X, 2 + C(s).y * 0.8, C(s).z * 0.6 - 3], sx: 0.17, sy: 0.16 },
  { p: 0.578, pos: () => [PORT_X - 40, 26, 27], target: (s) => [PORT_X, C(s).y - 2, C(s).z * 0.85 - 2], sx: 0.17, sy: 0.16 },
  { p: 0.625, pos: () => [PORT_X - 44, 29, 20], target: () => [PORT_X + 3, 11, -19], sx: 0.15, sy: 0.16 },
  { p: 0.665, pos: () => [PORT_X - 50, 46, -6], target: () => [PORT_X + 6, 6, -24], sx: 0, sy: 0.16 },
  { p: 0.72, pos: (s) => [S(s).x - 34, 13, S(s).z - 42], target: (s) => [S(s).x + 4, 7, S(s).z], sx: -0.15, sy: 0.16 },
  { p: 0.8, pos: (s) => [S(s).x - 56, 21, S(s).z - 64], target: (s) => [S(s).x - 6, 16, S(s).z], sx: -0.17, sy: 0.16 },
  // sweep across the wake, then let the ship sail off into the sunset (sun left, ship right)
  { p: 0.86, pos: (s) => [S(s).x - 108, 19, S(s).z - 18], target: (s) => [S(s).x + 6, 15, S(s).z - 12], sx: 0, sy: 0.04,
    tall: { pos: (s) => [S(s).x - 92, 20, S(s).z + 6], target: (s) => [S(s).x, 14, S(s).z - 4] } },
  { p: 0.915, pos: (s) => [S(s).x - 142, 15, S(s).z + 30], target: (s) => [S(s).x + 38, 28, S(s).z - 58], sx: 0, sy: -0.1,
    tall: { pos: (s) => [S(s).x - 51, 27, S(s).z + 51], target: (s) => [S(s).x - 4, 27, S(s).z - 4] } },
  { p: 1, pos: (s) => [S(s).x - 158, 19, S(s).z + 34], target: (s) => [S(s).x + 22, 32, S(s).z - 54], sx: 0, sy: -0.1,
    tall: { pos: (s) => [S(s).x - 57, 30, S(s).z + 58], target: (s) => [S(s).x - 4, 30, S(s).z - 4] } },
];

export type CameraFrame = { pos: Vec3; target: Vec3; sx: number; sy: number };

/** Uniform Catmull-Rom: passes through every key without stopping at it. */
function cr(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export function cameraAt(p: number, s: JourneyState, out: CameraFrame, tall = false): CameraFrame {
  const keys = CAMERA_KEYS;
  const last = keys.length - 1;
  let i = 0;
  while (i < last - 1 && p > keys[i + 1].p) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(last, i + 2)];
  let t = seg(p, k1.p, k2.p);
  // start from rest so the hero frame holds still at the very top of the page
  if (i === 0) t = smooth(t * 0.5) * 2;
  const shot = (k: CamKey) => (tall && k.tall) || k;
  const P = [k0, k1, k2, k3].map((k) => shot(k).pos(s));
  const Q = [k0, k1, k2, k3].map((k) => shot(k).target(s));
  for (let k = 0; k < 3; k++) {
    out.pos[k] = cr(P[0][k], P[1][k], P[2][k], P[3][k], t);
    out.target[k] = cr(Q[0][k], Q[1][k], Q[2][k], Q[3][k], t);
  }
  const e = smooth(t);
  out.sx = lerp(k1.sx, k2.sx, e);
  out.sy = lerp(k1.sy, k2.sy, e);
  return out;
}
