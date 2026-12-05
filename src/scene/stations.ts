import * as THREE from "three";
import { categories, profile, projects, skills } from "../data";

/* Shared materials — dark, slightly metallic, so props read as real hardware in low light */
const M = {
  metal: new THREE.MeshStandardMaterial({ color: 0x1a1a1f, metalness: 0.8, roughness: 0.35 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x0d0d10, metalness: 0.4, roughness: 0.6 }),
  bezel: new THREE.MeshStandardMaterial({ color: 0x0a0a0c, metalness: 0.6, roughness: 0.4 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.92 }),
  line: new THREE.LineBasicMaterial({ color: 0x3c3c44 }),
  led: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.4) }),
  red: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a2a).multiplyScalar(1.6) }),
};

export const blinkers: THREE.Mesh[] = [];

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, edges = false) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), M.line));
  return m;
}

/** Monospace text rendered to a canvas — used for monitor screens and floor labels. */
export function textTexture(lines: string[], opts: { w?: number; h?: number; title?: string; floor?: boolean } = {}) {
  const w = opts.w ?? 768;
  const h = opts.h ?? 432;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  if (!opts.floor) {
    g.fillStyle = "#040506";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.35)";
    g.lineWidth = 2;
    g.strokeRect(14, 14, w - 28, h - 28);
  }
  let y = opts.floor ? 70 : 64;
  if (opts.title) {
    g.fillStyle = "#ffffff";
    g.font = `700 ${opts.floor ? 64 : 34}px "JetBrains Mono", monospace`;
    g.fillText(opts.title.toUpperCase(), 36, y);
    y += opts.floor ? 56 : 22;
    if (!opts.floor) {
      g.fillStyle = "rgba(255,255,255,.25)";
      g.fillRect(36, y, w - 72, 2);
      y += 36;
    }
  }
  g.font = `400 ${opts.floor ? 30 : 24}px "JetBrains Mono", monospace`;
  for (const line of lines) {
    g.fillStyle = line.startsWith("//") ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.85)";
    g.fillText(line.toUpperCase(), 36, y);
    y += opts.floor ? 40 : 34;
  }
  if (!opts.floor) {
    // scanlines
    g.fillStyle = "rgba(0,0,0,.25)";
    for (let i = 0; i < h; i += 3) g.fillRect(0, i, w, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const texLoader = new THREE.TextureLoader();
function imageTexture(url: string) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A monitor: bezel + glowing screen + small stand. */
function monitor(w: number, h: number, map: THREE.Texture, stand = true) {
  const g = new THREE.Group();
  g.add(box(w + 0.08, h + 0.08, 0.06, M.bezel));
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, color: new THREE.Color(0xffffff).multiplyScalar(0.95), toneMapped: false }),
  );
  screen.position.z = 0.032;
  g.add(screen);
  if (stand) {
    g.add(box(0.06, 0.35, 0.06, M.metal, 0, -h / 2 - 0.17, -0.04));
    g.add(box(0.4, 0.02, 0.25, M.metal, 0, -h / 2 - 0.35, -0.04));
  }
  return g;
}

function desk(w: number, d: number) {
  const g = new THREE.Group();
  g.add(box(w, 0.06, d, M.metal, 0, 0.95, 0, true));
  for (const sx of [-1, 1]) g.add(box(0.06, 0.95, d - 0.1, M.dark, sx * (w / 2 - 0.1), 0.47, 0));
  return g;
}

function tyre(y: number) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.14, 18, 40), M.rubber);
  t.rotation.x = Math.PI / 2;
  t.position.y = y;
  t.castShadow = true;
  return t;
}

/** Floor mat + edge lines + painted zone label + ceiling light cluster + key light. */
function zoneBase(label: string, sub: string) {
  const g = new THREE.Group();
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.5), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.9 }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = 0.003;
  mat.receiveShadow = true;
  g.add(mat);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(7, 5.5)), M.line);
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = 0.005;
  g.add(edge);

  const floorText = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.8),
    new THREE.MeshBasicMaterial({ map: textTexture([sub], { w: 1024, h: 256, title: label, floor: true }), transparent: true, opacity: 0.55, depthWrite: false }),
  );
  floorText.rotation.x = -Math.PI / 2;
  floorText.position.set(-1.6, 0.006, 2.3);
  g.add(floorText);

  // ceiling disc lights
  const disc = new THREE.CircleGeometry(0.5, 32);
  const discMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.15) });
  for (const [x, z] of [
    [-1.1, 0],
    [0, 0.6],
    [1.1, 0],
    [0, -0.6],
  ]) {
    const d = new THREE.Mesh(disc, discMat);
    d.rotation.x = Math.PI / 2;
    d.position.set(x, 4.4, z);
    g.add(d);
  }
  const spot = new THREE.SpotLight(0xffffff, 55, 14, 0.75, 0.7, 1.4);
  spot.position.set(0, 4.3, 1.4);
  spot.target.position.set(0, 0.8, -0.3);
  g.add(spot, spot.target);
  return g;
}

function blinkLed(x: number, y: number, z: number, mat = M.led) {
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.01), mat.clone());
  l.position.set(x, y, z);
  l.userData.phase = Math.random() * 10;
  blinkers.push(l);
  return l;
}

/* ── 02 · ENGINEERING BAY (skills) ───────────────────────── */
export function engineeringBay() {
  const g = zoneBase("02 // engineering bay", "systems · skills · tooling");
  const d = desk(3.4, 1.1);
  d.position.z = -0.6;
  g.add(d);

  const cols = [categories.slice(0, 2), categories.slice(2, 5), categories.slice(5)];
  const screens = cols.map((cats, i) =>
    textTexture(
      cats.flatMap((c) => [`// ${c.part}`, ...skills.filter((s) => s.category === c.id).slice(0, 4).map((s) => `${s.name.padEnd(18, ".")}${s.level}`)]),
      { title: i === 1 ? "systems diagnostics" : i === 0 ? "powertrain" : "support" },
    ),
  );
  screens.forEach((tex, i) => {
    const m = monitor(1.1, 0.62, tex);
    m.position.set((i - 1) * 1.15, 1.65, -0.85 + (i === 1 ? -0.1 : 0));
    m.rotation.y = (1 - i) * 0.32;
    g.add(m);
  });

  // server rack with blinking LEDs
  const rack = box(0.8, 2.3, 0.8, M.dark, 2.6, 1.15, -1.2, true);
  g.add(rack);
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 4; c++) g.add(blinkLed(2.35 + c * 0.08, 0.4 + r * 0.22, -0.79));

  // tool cabinet
  const cab = box(1.2, 1.0, 0.6, M.metal, -2.6, 0.5, -1.2, true);
  g.add(cab);
  for (let i = 0; i < 4; i++) g.add(box(1.1, 0.012, 0.012, M.bezel, -2.6, 0.2 + i * 0.22, -0.89));
  return g;
}

/* ── 03 · SCREEN WALL (projects) ─────────────────────────── */
export function screenWall() {
  const g = zoneBase("03 // screen wall", "builds · deployments");
  // frame posts
  for (const x of [-2.75, 2.75]) g.add(box(0.12, 3.4, 0.12, M.metal, x, 1.7, -1.6));
  g.add(box(5.6, 0.1, 0.12, M.metal, 0, 3.4, -1.6));

  projects.slice(0, 6).forEach((p, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tex = p.image ? imageTexture(p.image) : textTexture([p.class, "", p.tagline.slice(0, 40)], { title: p.name });
    const m = monitor(1.6, 0.9, tex, false);
    m.position.set((col - 1) * 1.75, 2.75 - row * 1.05, -1.55);
    g.add(m);
  });

  // operator console
  const c = box(3.2, 0.9, 0.7, M.dark, 0, 0.45, 0.3, true);
  g.add(c);
  const top = box(3.2, 0.05, 0.75, M.metal, 0, 0.92, 0.3);
  top.rotation.x = -0.18;
  g.add(top);
  for (let i = 0; i < 10; i++) g.add(blinkLed(-1.3 + i * 0.28, 0.75, 0.66));
  return g;
}

/* ── 04 · DRIVER'S CORNER (about) ────────────────────────── */
export function driversCorner() {
  const g = zoneBase("04 // driver's corner", "file · history · laps");

  // lockers
  for (let i = 0; i < 3; i++) {
    const l = box(0.62, 2.1, 0.55, M.metal, -2.4 + i * 0.66, 1.05, -1.7, true);
    g.add(l);
    for (let s = 0; s < 4; s++) g.add(box(0.36, 0.015, 0.01, M.bezel, l.position.x, 1.75 + s * 0.06, -1.42));
  }
  // driver file screen
  const file = monitor(
    1.7,
    1.0,
    textTexture(
      [
        `name.............${profile.name}`,
        `role.............full-stack / ai`,
        `team.............${profile.team}`,
        "academy..........nsut · b.tech cse",
        "cgpa.............8.05",
        "base.............new delhi, in",
        "// off track: badminton · sketching",
      ],
      { title: "driver file" },
    ),
    false,
  );
  file.position.set(1.1, 1.85, -1.75);
  g.add(file);
  g.add(box(0.08, 1.4, 0.08, M.metal, 1.1, 0.7, -1.8));

  // tyre stacks
  for (const [x, z, n] of [
    [2.5, -0.6, 4],
    [2.9, 0.4, 3],
    [-0.4, -0.9, 2],
  ] as const)
    for (let k = 0; k < n; k++) {
      const t = tyre(0.14 + k * 0.28);
      t.position.x = x;
      t.position.z = z;
      g.add(t);
    }

  // bench
  g.add(box(1.6, 0.08, 0.4, M.metal, -1.7, 0.45, -0.6, true));
  for (const sx of [-0.7, 0.7]) g.add(box(0.06, 0.45, 0.35, M.dark, -1.7 + sx, 0.22, -0.6));
  return g;
}

/* ── 05 · PIT WALL COMMS (contact) ───────────────────────── */
export function pitWall() {
  const g = zoneBase("05 // pit wall comms", "team radio · channel 27");
  // console
  g.add(box(3.6, 1.05, 0.8, M.dark, 0, 0.52, -0.4, true));
  const top = box(3.6, 0.05, 0.9, M.metal, 0, 1.06, -0.35);
  top.rotation.x = -0.22;
  g.add(top);
  // gantry with screens
  for (const x of [-1.8, 1.8]) g.add(box(0.08, 2.4, 0.08, M.metal, x, 1.2, -0.85));
  g.add(box(3.7, 0.08, 0.1, M.metal, 0, 2.4, -0.85));
  const screens = [
    textTexture(["// status", "channel......open", "latency......low", "encryption...on"], { title: "team radio" }),
    textTexture([profile.email, "linkedin/dhruv-rai", "github/drxquantam"], { title: "direct lines" }),
    textTexture(["// availability", "full-time roles", "internships", "freelance builds"], { title: "open to" }),
  ];
  screens.forEach((t, i) => {
    const m = monitor(1.05, 0.6, t, false);
    m.position.set((i - 1) * 1.15, 1.95, -0.8);
    m.rotation.x = 0.12;
    g.add(m);
  });
  // antenna mast with red beacon
  g.add(box(0.05, 3.8, 0.05, M.metal, 2.6, 1.9, -1.4));
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), M.red.clone());
  beacon.position.set(2.6, 3.85, -1.4);
  beacon.userData.phase = 0;
  beacon.userData.slow = true;
  blinkers.push(beacon);
  g.add(beacon);
  // "on air" box
  g.add(box(0.5, 0.18, 0.08, M.red, -1.5, 2.6, -0.85));
  return g;
}
