import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { blinkers, driversCorner, engineeringBay, pitWall, screenWall } from "./stations";

export type View = "home" | "skills" | "projects" | "about" | "contact";
export type CarStatus =
  | { state: "loading"; progress: number }
  | { state: "ready" }
  | { state: "missing" }
  | { state: "error"; message: string };

type Shot = { pos: THREE.Vector3; target: THREE.Vector3; spin: number };
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Where each station stands in the hangar. Each one faces the car in the middle. */
const STATIONS: Record<Exclude<View, "home">, THREE.Vector3> = {
  skills: v(-13, 0, 3),
  projects: v(13, 0, 3),
  about: v(0, 0, -14),
  contact: v(-7, 0, 13),
};
const facing = (p: THREE.Vector3) => Math.atan2(-p.x, -p.z);

/** Camera framing for a station: `side` slides the station left/right of the HUD panels. */
function stationShot(p: THREE.Vector3, dist: number, height: number, side: number, look: number): Shot {
  const rot = facing(p);
  const fwd = v(Math.sin(rot), 0, Math.cos(rot));
  const right = v(Math.cos(rot), 0, -Math.sin(rot));
  return {
    pos: p.clone().addScaledVector(fwd, dist).addScaledVector(right, side).setY(height),
    target: p.clone().addScaledVector(right, side).setY(look),
    spin: 0.04,
  };
}

const SHOTS: Record<View, Shot> = {
  home: { pos: v(5.4, 1.35, 6.0), target: v(0, 0.9, 0), spin: 0.12 },
  skills: stationShot(STATIONS.skills, 5.6, 1.9, -2.0, 1.4),
  projects: stationShot(STATIONS.projects, 6.6, 2.0, 0, 1.9),
  about: stationShot(STATIONS.about, 5.4, 1.8, 2.0, 1.4),
  contact: stationShot(STATIONS.contact, 5.8, 1.8, 0, 1.6),
};

const CAR_URL = "/car.glb";
const CAR_LENGTH = 4.7; // world units the car is scaled to

export class GarageScene {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  private clock = new THREE.Clock();
  private turntable = new THREE.Group();
  private shot = SHOTS.home;
  private controls: OrbitControls;
  private flying = true; // camera is gliding to a page's preset angle
  private interacting = false;
  private dust!: THREE.Points;
  private hitboxes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private downAt = new THREE.Vector2();
  private running = false;
  private raf = 0;
  private resizeObs: ResizeObserver;
  private reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(
    private canvas: HTMLCanvasElement,
    private onStatus: (s: CarStatus) => void,
    private onPick: (v: View) => void = () => {},
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.75;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.22;
    this.scene.background = new THREE.Color(0x060607);
    this.scene.fog = new THREE.FogExp2(0x060607, 0.038);

    this.buildRoom();
    this.buildPlatform();
    this.buildDust();
    this.buildStations();
    this.scene.add(this.turntable);
    this.loadCar();

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.22, 0.3, 0.95));
    this.composer.addPass(new OutputPass());

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(canvas);
    this.resize();

    // free camera: drag = orbit, scroll/pinch = zoom, right-drag/two-finger = pan
    this.camera.position.copy(SHOTS.home.pos).multiplyScalar(1.6);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.copy(SHOTS.home.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 9.5; // scroll-zoom can't back the camera out of the scene
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04; // never below the floor
    this.controls.rotateSpeed = 0.6;
    this.controls.zoomSpeed = 0.8;
    this.controls.panSpeed = 0.6;
    this.controls.addEventListener("start", () => {
      this.flying = false; // user takes over the camera
      this.interacting = true;
    });
    this.controls.addEventListener("end", () => (this.interacting = false));

    // click a station in 3D to travel there
    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointerup", this.onUp);
    canvas.addEventListener("pointermove", this.onHover);
  }

  private pick(e: PointerEvent): View | null {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = this.raycaster.intersectObjects(this.hitboxes, false)[0];
    return (hit?.object.userData.view as View) ?? null;
  }
  private onDown = (e: PointerEvent) => this.downAt.set(e.clientX, e.clientY);
  private onUp = (e: PointerEvent) => {
    if (this.downAt.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 6) return; // was a drag
    const v = this.pick(e);
    if (v) this.onPick(v);
  };
  private onHover = (e: PointerEvent) => {
    if (e.buttons) return;
    this.canvas.style.cursor = this.pick(e) ? "pointer" : "grab";
  };

  // ── public ────────────────────────────────────────────
  setView(view: View) {
    this.shot = SHOTS[view];
    this.flying = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.resizeObs.disconnect();
    this.controls.dispose();
    this.canvas.removeEventListener("pointerdown", this.onDown);
    this.canvas.removeEventListener("pointerup", this.onUp);
    this.canvas.removeEventListener("pointermove", this.onHover);
    this.renderer.dispose();
  }

  // ── build ─────────────────────────────────────────────
  private buildRoom() {
    // polished concrete floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(80, 64),
      new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.45, metalness: 0.3 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // dark mat under the platform with thin edge lines
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.9 }));
    mat.rotation.x = -Math.PI / 2;
    mat.position.y = 0.002;
    mat.receiveShadow = true;
    this.scene.add(mat);
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(12, 12)),
      new THREE.LineBasicMaterial({ color: 0x3a3a40 }),
    );
    edge.rotation.x = -Math.PI / 2;
    edge.position.y = 0.004;
    this.scene.add(edge);

    // ceiling: hex grid of disc light panels (bloom makes them glow)
    const disc = new THREE.CircleGeometry(0.62, 40);
    const discMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    discMat.color.multiplyScalar(1.25);
    const rim = new THREE.RingGeometry(0.62, 0.7, 40);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x2a2a2e, side: THREE.DoubleSide });
    const ceiling = new THREE.Group();
    for (let row = -3; row <= 3; row++) {
      for (let col = -4; col <= 4; col++) {
        const x = col * 1.55 + (row % 2 ? 0.775 : 0);
        const z = row * 1.35;
        if (Math.hypot(x, z) > 5.6) continue;
        const d = new THREE.Mesh(disc, discMat);
        d.position.set(x, 0, z);
        d.rotation.x = Math.PI / 2;
        const r = new THREE.Mesh(rim, rimMat);
        r.position.set(x, 0.01, z);
        r.rotation.x = Math.PI / 2;
        ceiling.add(d, r);
      }
    }
    ceiling.position.y = 4.4;
    this.scene.add(ceiling);

    // ceiling truss frame
    const truss = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(12, 0.25, 9.5)),
      new THREE.LineBasicMaterial({ color: 0x55555c }),
    );
    truss.position.y = 4.55;
    this.scene.add(truss);

    // key lights from the ceiling panels
    const key = new THREE.SpotLight(0xffffff, 70, 20, 0.6, 0.7, 1.4);
    key.position.set(0, 5, 0.5);
    key.target.position.set(0, 0, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    this.scene.add(key, key.target);
    for (const [x, z] of [
      [-3.5, 3],
      [3.5, -3],
    ]) {
      const s = new THREE.SpotLight(0xdfe8ff, 22, 18, 0.6, 0.8, 1.4);
      s.position.set(x, 5, z);
      this.scene.add(s, s.target);
    }

    // far walls, mostly swallowed by fog
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), wallMat);
      w.position.set(Math.sin(a) * 34, 8, Math.cos(a) * 34);
      w.lookAt(0, 8, 0);
      this.scene.add(w);
    }
  }

  private buildPlatform() {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.3, 3.45, 0.14, 96),
      new THREE.MeshStandardMaterial({ color: 0x101013, metalness: 0.85, roughness: 0.25 }),
    );
    base.position.y = 0.07;
    base.receiveShadow = true;
    this.turntable.add(base);

    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.1) });
    const outer = new THREE.Mesh(new THREE.TorusGeometry(3.36, 0.008, 8, 160), glow);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 0.145;
    this.scene.add(outer); // static, doesn't spin

    // tick marks around the ring
    const ticks = new THREE.Group();
    const tickGeo = new THREE.BoxGeometry(0.02, 0.005, 0.18);
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x8a8a92 });
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const t = new THREE.Mesh(tickGeo, tickMat);
      t.position.set(Math.cos(a) * 3.0, 0.146, Math.sin(a) * 3.0);
      t.rotation.y = -a + Math.PI / 2;
      ticks.add(t);
    }
    this.turntable.add(ticks);

  }

  private buildStations() {
    const make = { skills: engineeringBay, projects: screenWall, about: driversCorner, contact: pitWall };
    for (const [view, pos] of Object.entries(STATIONS) as [keyof typeof STATIONS, THREE.Vector3][]) {
      const g = make[view]();
      g.position.copy(pos);
      g.rotation.y = facing(pos);
      this.scene.add(g);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5.5), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(pos).setY(2);
      hit.rotation.y = facing(pos);
      hit.userData.view = view;
      this.hitboxes.push(hit);
      this.scene.add(hit);

      // dashed route on the floor from the car to the station
      const pts = [v(0, 0.01, 0).addScaledVector(pos.clone().normalize(), 3.8), pos.clone().addScaledVector(pos.clone().normalize(), -3).setY(0.01)];
      const route = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineDashedMaterial({ color: 0x5a5a62, dashSize: 0.35, gapSize: 0.25 }),
      );
      route.computeLineDistances();
      this.scene.add(route);
    }
    const home = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 2.5, 24), new THREE.MeshBasicMaterial({ visible: false }));
    home.position.y = 1.2;
    home.userData.view = "home";
    this.hitboxes.push(home);
    this.scene.add(home);
  }

  private buildDust() {
    const n = 1400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = Math.random() * 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      g,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.018, transparent: true, opacity: 0.45, depthWrite: false }),
    );
    this.scene.add(this.dust);
  }

  private loadCar() {
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    this.onStatus({ state: "loading", progress: 0 });

    // check the file exists first so the HUD can say so clearly
    fetch(CAR_URL, { method: "HEAD" })
      .then((r) => {
        const type = r.headers.get("content-type") ?? "";
        if (!r.ok || type.includes("text/html")) throw new Error("missing");
        loader.load(
          CAR_URL,
          (gltf) => {
            const car = gltf.scene;
            const box = new THREE.Box3().setFromObject(car);
            const size = box.getSize(new THREE.Vector3());
            const scale = CAR_LENGTH / Math.max(size.x, size.z);
            car.scale.setScalar(scale);
            box.setFromObject(car);
            const center = box.getCenter(new THREE.Vector3());
            car.position.x -= center.x;
            car.position.z -= center.z;
            car.position.y -= box.min.y - 0.14; // sit on the platform
            // make long axis run along z so camera shots match
            if (size.x > size.z) car.rotation.y = Math.PI / 2;
            car.traverse((o) => {
              const m = o as THREE.Mesh;
              if (m.isMesh) {
                m.castShadow = true;
                m.receiveShadow = true;
                const mats = Array.isArray(m.material) ? m.material : [m.material];
                for (const mat of mats) {
                  const s = mat as THREE.MeshStandardMaterial;
                  if (s.envMapIntensity !== undefined) s.envMapIntensity = 4;
                }
              }
            });
            this.restyle(car);
            this.turntable.add(car);
            this.onStatus({ state: "ready" });
          },
          (e) => {
            if (e.total) this.onStatus({ state: "loading", progress: Math.round((e.loaded / e.total) * 100) });
          },
          (err) => {
            console.error("[garage] car failed to load", err);
            this.onStatus({ state: "error", message: `car model failed to load: ${(err as Error)?.message ?? err}` });
          },
        );
      })
      .catch((e: Error) =>
        this.onStatus(e.message === "missing" ? { state: "missing" } : { state: "error", message: `car request failed: ${e.message}` }),
      );
  }

  /** Dark futuristic paint job — applied by part name, so other models are left as-is. */
  private restyle(car: THREE.Object3D) {
    const env = 4;
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0x1a1b1f,
      metalness: 0.9,
      roughness: 0.38,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: env,
    });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xd8d8dc, metalness: 1, roughness: 0.22, envMapIntensity: env });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x0a0c10,
      metalness: 0.2,
      roughness: 0.02,
      transmission: 0.25,
      transparent: true,
      opacity: 0.85,
      envMapIntensity: env,
    });
    const set = (name: string, mat: THREE.Material) => {
      const o = car.getObjectByName(name) as THREE.Mesh | undefined;
      if (o?.isMesh) o.material = mat;
    };
    set("body", paint);
    for (const n of ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"]) set(n, chrome);
    set("glass", glass);
  }

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    // portrait screens: widen the lens so the car still fits
    this.camera.fov = w / h < 1 ? 50 : 32;
    this.camera.updateProjectionMatrix();
  }

  // ── loop ──────────────────────────────────────────────
  private loop = () => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const motion = this.reduceMotion ? 0 : 1;

    // turntable keeps slowly spinning unless the visitor is grabbing the camera
    if (!this.interacting) this.turntable.rotation.y += this.shot.spin * dt * motion;

    // server / console LEDs
    for (const b of blinkers) {
      const on = b.userData.slow ? Math.sin(t * 3) > 0 : Math.sin(t * 7 + b.userData.phase * 3) > 0.2;
      b.visible = on;
    }

    // dust drift
    this.dust.rotation.y += dt * 0.01 * motion;

    // camera glides to the page's preset angle, then hands control back
    if (this.flying) {
      const ease = 1 - Math.exp(-dt * 2.2);
      const goal = this.shot.pos.clone();
      if (this.camera.aspect < 1) goal.multiplyScalar(1.2);
      this.camera.position.lerp(goal, ease);
      this.controls.target.lerp(this.shot.target, ease);
      if (this.camera.position.distanceTo(goal) < 0.03) this.flying = false;
    }
    // keep panning inside the garage
    const tgt = this.controls.target;
    tgt.y = THREE.MathUtils.clamp(tgt.y, 0.2, 3);
    const flat = Math.hypot(tgt.x, tgt.z);
    if (flat > 17) tgt.multiplyScalar(17 / flat);
    this.controls.update(dt);

    this.composer.render();
  };
}
