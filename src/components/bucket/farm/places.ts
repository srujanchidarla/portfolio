/**
 * Where things are in the farm scene (units ≈ metres).
 * Pin numbers match FARM_GROUPS in src/lib/bucket-list.ts.
 * The gate is at +z, the fields at -z: "front" is +z, "back" is -z.
 */

export type Vec3 = [number, number, number];

/** Pin label positions in the overview. */
export const PINS: Record<number, Vec3> = {
  1: [-3, 9.2, 3],
  2: [0, 4.6, -2.6],
  3: [2.6, 1.2, 18],
  4: [-7, 1.2, 13],
  5: [8, 2.2, 14],
  6: [3, 7.6, 3],
  7: [-2.8, 1.9, 15.5],
  8: [-12, 9.2, -1],
  9: [-7, 1.2, -3.4],
  10: [10, 1.2, -14],
  11: [-20, 4.6, -6],
  12: [-13.6, 2.2, -7.5],
  13: [-19.6, 4.3, 15],
  14: [-23.4, 1.2, 14.2],
  15: [24.1, 7.8, -20.6],
  16: [20, 4.6, 10],
  17: [20, 4.2, 1.6],
  18: [0, 3.6, 22],
  19: [-22.5, 4.4, 6.6],
  20: [-20, 3, -16],
  21: [-14.6, 1.3, 15.5],
  22: [-21, 1.1, 19],
};

/**
 * Camera for each pin in the overview: what to look at, and where to stand
 * around it (azimuth in degrees, 0 = from the gate side, 180 = from the back;
 * polar angle in degrees from straight down; distance).
 */
export const PIN_VIEWS: Record<number, { target: Vec3; azimuth: number; polar: number; distance: number }> = {
  1: { target: [0, 3.5, 3], azimuth: 25, polar: 64, distance: 30 },
  2: { target: [0, 4, -2.6], azimuth: 180, polar: 70, distance: 19 },
  3: { target: [0.5, 0, 15], azimuth: 12, polar: 52, distance: 22 },
  4: { target: [-7, 0, 13], azimuth: -25, polar: 55, distance: 15 },
  5: { target: [8, 2, 14], azimuth: 30, polar: 66, distance: 22 },
  6: { target: [0, 7, 3], azimuth: 30, polar: 38, distance: 22 },
  7: { target: [0.5, 1, 15], azimuth: -12, polar: 66, distance: 17 },
  8: { target: [-12, 4, -1], azimuth: -60, polar: 66, distance: 22 },
  9: { target: [-7, 0, -3.2], azimuth: -125, polar: 50, distance: 15 },
  10: { target: [10, 0, -14.5], azimuth: 160, polar: 55, distance: 34 },
  11: { target: [-20, 1.5, -6], azimuth: -95, polar: 66, distance: 20 },
  12: { target: [-14, 0.8, -7.5], azimuth: -150, polar: 60, distance: 15 },
  13: { target: [-19.6, 1.6, 15], azimuth: 30, polar: 62, distance: 14 },
  14: { target: [-22, 0.3, 15], azimuth: 20, polar: 56, distance: 15 },
  15: { target: [22, 3, -19], azimuth: 125, polar: 66, distance: 26 },
  16: { target: [20, 1.5, 10], azimuth: 40, polar: 66, distance: 22 },
  17: { target: [20, 1.5, 1.6], azimuth: 65, polar: 66, distance: 17 },
  18: { target: [0, 1.5, 22], azimuth: 0, polar: 72, distance: 18 },
  19: { target: [-22.5, 1.5, 6.6], azimuth: 55, polar: 64, distance: 14 },
  20: { target: [-20, 1, -15.5], azimuth: 118, polar: 58, distance: 21 },
  21: { target: [-14.6, 0.2, 15.5], azimuth: 10, polar: 50, distance: 9 },
  22: { target: [-21, 0.3, 18.6], azimuth: 15, polar: 56, distance: 14 },
};

export type Place = {
  id: string;
  label: string;
  inside: boolean;
  /** Where your feet are. */
  at: Vec3;
  /** What you face when you arrive. */
  look: Vec3;
};

/** Street-view style stops for walk mode. */
export const PLACES: Place[] = [
  { id: "gate", label: "Main gate", inside: false, at: [-1.4, 0, 20.6], look: [0.5, 2.6, 3] },
  { id: "path", label: "Garden path", inside: false, at: [1.2, 0, 12.5], look: [-6, 0.6, 13] },
  { id: "pond", label: "Lily pond", inside: false, at: [-4, 0, 15.8], look: [-7, 0, 13] },
  { id: "tree", label: "Under the big tree", inside: false, at: [4.2, 0, 17.4], look: [8, 1.6, 14] },
  { id: "lawn", label: "Front lawn", inside: false, at: [3.5, 0, 15], look: [0, 6.5, 3] },
  { id: "verandah", label: "Front verandah", inside: false, at: [0, 0.3, 9.4], look: [0, 1.6, 4] },
  { id: "living", label: "Living room", inside: true, at: [-0.2, 0, 6.2], look: [-4, 1.1, 3.2] },
  { id: "kitchen", label: "Kitchen", inside: true, at: [1.3, 0, 3], look: [5.6, 1.2, 4.6] },
  { id: "bedroom1", label: "Bedroom 1", inside: true, at: [-1.4, 0, 1.4], look: [-5, 0.8, 0.2] },
  { id: "stairs", label: "Stairs", inside: true, at: [-0.05, 0, 0.1], look: [5, 3.6, 0] },
  { id: "lounge", label: "Upstairs lounge", inside: true, at: [-1.6, 3.5, 1.9], look: [-2, 4.4, -3] },
  { id: "master", label: "Master bedroom", inside: true, at: [-1.4, 3.5, 3.2], look: [-5, 4.2, 5] },
  { id: "bedroom3", label: "Bedroom 3", inside: true, at: [2.9, 3.5, 3.2], look: [5, 4.2, 5.6] },
  { id: "balcony", label: "Balcony", inside: false, at: [-2, 3.525, -2.2], look: [8, 2.2, -16] },
  { id: "fields", label: "Fields", inside: false, at: [7.5, 0, -7.4], look: [12, 0.2, -16] },
  { id: "water", label: "Tank & borewell", inside: false, at: [-8.6, 0, 4], look: [-12, 4.5, -1] },
  { id: "shed", label: "Cattle shed & biogas", inside: false, at: [-14.5, 0, -1.6], look: [-20, 1, -6.5] },
  { id: "pond4", label: "4-in-1 pond", inside: false, at: [-15.4, 0, 11.2], look: [-20.5, 1.2, 15.2] },
  { id: "goats", label: "Goats on the manche", inside: false, at: [-17.4, 0, 4.4], look: [-22.5, 1.4, 6.8] },
  { id: "napier", label: "Napier grass", inside: false, at: [-14.4, 0, -10.2], look: [-22, 0.8, -16] },
  { id: "parking", label: "Parking & store", inside: false, at: [16.5, 0, 17], look: [20, 1, 9] },
];

/** Which walk-mode stop shows each pin best. */
export const PIN_PLACE: Record<number, string> = {
  1: "verandah",
  2: "balcony",
  3: "path",
  4: "pond",
  5: "tree",
  6: "lawn",
  7: "path",
  8: "water",
  9: "water",
  10: "fields",
  11: "shed",
  12: "shed",
  13: "pond4",
  14: "pond4",
  15: "fields",
  16: "parking",
  17: "parking",
  18: "gate",
  19: "goats",
  20: "napier",
  21: "pond4",
  22: "pond4",
};

export const EYE_HEIGHT = 1.62;
