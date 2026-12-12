import * as T from "three";

const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

const W = 6.4; // tower width
const D = 5; // tower depth
const H = 4.3; // floor height
const FLOORS = 4;
const TOP = FLOORS * H + 0.3;

const DAY = { hemi: "#dfe4ff", ground: "#8a6a9c", hemiI: 1.7, sun: "#ffd2b0", sunI: 2.6, fog: "#dcc4ea", water: "#b4bdf2", room: 26 };
const NIGHT = { hemi: "#7f8be0", ground: "#231a45", hemiI: 0.75, sun: "#9fb2ff", sunI: 0.9, fog: "#2a2358", water: "#232a66", room: 34 };

/**
 * Builds the tower inside `host` and returns its controls.
 * `getProgress` gives the current stop: 0 = outside, 1..4 = floors, 5 = side, 6 = roof.
 */
export function createTower(host, { getProgress, onPick, calm, night }) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const phone = host.clientWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(34, 1, 0.1, 200);
  scene.fog = new T.Fog(DAY.fog, 42, 105);

  /* ---------- helpers ---------- */
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const flat = (color) => new T.MeshBasicMaterial({ color });
  const add = (parent, geo, mat, x, y, z) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (p, r1, r2, h, n, m, x = 0, y = 0, z = 0) => add(p, new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const instances = (parent, geo, mat, items, shadow) => {
    const im = new T.InstancedMesh(geo, mat, items.length);
    const o = new T.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z);
      o.scale.set(it.w || 1, it.h || 1, it.d || 1);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      if (it.color) im.setColorAt(i, new T.Color(it.color));
    });
    im.castShadow = im.receiveShadow = !!shadow;
    parent.add(im);
    return im;
  };

  const videos = [];
  const videoTexture = (src, stop) => {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", src });
    videos.push({ v, stop });
    const t = new T.VideoTexture(v);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const loader = new T.TextureLoader();
  const picture = (src) => {
    const t = loader.load(src, () => render());
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const screenMat = (map) => new T.MeshBasicMaterial({ map, toneMapped: false });

  /* ---------- light ---------- */
  const hemi = new T.HemisphereLight(DAY.hemi, DAY.ground, DAY.hemiI);
  const sun = new T.DirectionalLight(DAY.sun, DAY.sunI);
  sun.position.set(-12, 26, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 22, bottom: -20, near: 0.1, far: 120 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun);

  /* ---------- palette ---------- */
  const stone = M("#5d5f96");
  const stone2 = M("#6f71aa");
  const dark = M("#34365f");
  const wood = M("#7a4a3a");
  const belt = M("#2b2c4a");
  const red = M("#c2243f");
  const green = M("#3f9d78");
  const paper = M("#fff3dc");
  const gold = M("#e0a04a");
  const lit = flat("#ffc470");

  const envelope = (body, flap) => {
    const g = new T.Group();
    box(g, 0.62, 0.4, 0.07, body);
    const s = new T.Shape();
    s.moveTo(-0.31, 0.2);
    s.lineTo(0, -0.04);
    s.lineTo(0.31, 0.2);
    const k = new T.Mesh(new T.ShapeGeometry(s), flap);
    k.position.z = 0.04;
    g.add(k);
    return g;
  };

  /* ---------- water, islands, stars ---------- */
  const water = new T.Mesh(new T.PlaneGeometry(260, 260), M(DAY.water, { roughness: 0.3, metalness: 0.15 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.2;
  water.receiveShadow = true;
  scene.add(water);

  const grass = M("#4f9a4c");
  const dirt = M("#7a5340");
  const island = (cx, cz, r, h) => {
    const pts = [];
    for (let x = -r; x <= r; x++) {
      for (let z = -r; z <= r; z++) {
        const d = Math.hypot(x, z) + rnd() * 1.1;
        if (d < r) pts.push({ x: cx + x, y: Math.round((1 - d / r) * h * 2) / 2 - 0.5, z: cz + z });
      }
    }
    instances(scene, new T.BoxGeometry(1, 0.5, 1), grass, pts, true);
    instances(scene, new T.BoxGeometry(1, 2, 1), dirt, pts.map((p) => ({ ...p, y: p.y - 1.25 })), true);
  };
  island(0, 0, 8, 0.5);
  island(-6.3, 13.5, 4, 1);
  island(26, -42, 12, 6);

  const starPos = [];
  for (let i = 0; i < 420; i++) {
    const a = rnd() * Math.PI * 2;
    starPos.push(Math.cos(a) * 95, 4 + rnd() * 75, Math.sin(a) * 95);
  }
  const starGeo = new T.BufferGeometry();
  starGeo.setAttribute("position", new T.Float32BufferAttribute(starPos, 3));
  const starMat = new T.PointsMaterial({ color: "#fff4d8", size: 0.42, fog: false, transparent: true, opacity: 0 });
  const stars = new T.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------- shell ---------- */
  const tower = group(scene, 0, 0.2, 0);
  box(tower, W + 1.2, 0.6, D + 1.2, dark);
  const roomLights = [];
  const bricks = [];
  for (let f = 0; f < FLOORS; f++) {
    const y = f * H + 0.3;
    box(tower, W + 0.7, 0.35, D + 0.7, stone2, 0, y, 0);
    box(tower, W - 0.5, 0.06, D - 0.5, wood, 0, y + 0.2, 0);
    box(tower, W, H - 0.3, 0.4, stone, 0, y + H / 2, -D / 2 + 0.2);
    for (const s of [-1, 1]) {
      box(tower, 0.4, H - 0.3, D, stone, s * (W / 2 - 0.2), y + H / 2, 0);
      box(tower, 0.75, H, 0.75, stone2, s * (W / 2 - 0.05), y + H / 2, D / 2 - 0.05);
      for (let i = 0; i < 12; i++) {
        bricks.push({ x: s * (W / 2 + 0.02), y: y + 0.5 + rnd() * (H - 1), z: -D / 2 + 0.5 + rnd() * (D - 1.6) });
      }
      for (const z of [-0.8, 1]) {
        box(tower, 0.06, 1.15, 0.65, lit, s * (W / 2 + 0.02), y + 2.3, z);
        box(tower, 0.1, 0.14, 0.85, stone2, s * (W / 2 + 0.04), y + 1.66, z);
      }
    }
    const l = new T.PointLight("#ffb468", DAY.room, 9, 1.7);
    l.position.set(0, y + 3.4, 1.2);
    tower.add(l);
    roomLights.push(l);
  }
  instances(tower, new T.BoxGeometry(0.12, 0.28, 0.6), stone2, bricks);

  box(tower, W + 0.9, 0.5, D + 0.9, stone2, 0, TOP, 0);
  for (let i = 0; i < 6; i++) for (const z of [-1, 1]) box(tower, 0.65, 0.7, 0.5, stone2, -W / 2 + i * (W / 5), TOP + 0.55, z * (D / 2 + 0.15));
  for (let i = 1; i < 4; i++) for (const x of [-1, 1]) box(tower, 0.5, 0.7, 0.65, stone2, x * (W / 2 + 0.15), TOP + 0.55, -D / 2 + (i * D) / 4);
  box(tower, 2.6, 3.2, 2.6, stone, 1.2, TOP + 1.8, -0.9);
  cyl(tower, 0, 2.3, 3.4, 4, dark, 1.2, TOP + 5.05, -0.9).rotation.y = Math.PI / 4;
  box(tower, 0.9, 1.3, 0.08, lit, 1.2, TOP + 1.9, 0.42);
  box(tower, 0.08, 1.3, 0.12, dark, 1.2, TOP + 1.9, 0.46);
  const sx = -W / 2 - 0.7;
  box(tower, 1.7, 8, 1.7, stone, sx, TOP - 3, -D / 2);
  cyl(tower, 0, 1.6, 2.8, 4, dark, sx, TOP + 2.4, -D / 2).rotation.y = Math.PI / 4;
  for (const y of [-0.6, -3, -5.4]) {
    box(tower, 0.5, 0.9, 0.06, lit, sx, TOP + y, -D / 2 + 0.87);
    box(tower, 0.06, 0.9, 0.5, lit, sx - 0.87, TOP + y, -D / 2);
  }

  /* ---------- roof: the message beacon ---------- */
  const beacon = group(tower, -1.7, TOP + 1.1, 1);
  cyl(beacon, 0.3, 0.5, 0.9, 6, dark, 0, -0.35, 0);
  const env = envelope(M("#fff6df", { emissive: "#ffb860", emissiveIntensity: 0.7 }), flat("#d9963f"));
  env.scale.setScalar(1.9);
  beacon.add(env);
  const beaconLight = new T.PointLight("#ffb860", 30, 10);
  beaconLight.position.set(0, 1, 1);
  beacon.add(beaconLight);

  /* ---------- floor 1: the robot that sorts mail ---------- */
  const f1 = group(tower, 0, 0.55, 0);
  box(f1, 5.4, 0.16, 0.95, belt, 0, 0.95, 0.9);
  for (let i = 0; i < 5; i++) box(f1, 0.14, 0.9, 0.7, stone2, -2.4 + i * 1.2, 0.45, 0.9);
  const mails = Array.from({ length: 6 }, () => {
    const e = envelope(paper, gold);
    e.rotation.x = -Math.PI / 2;
    f1.add(e);
    return e;
  });
  const shell = M("#f4f2ff", { roughness: 0.4 });
  const bot = group(f1, 0, 0, -0.75);
  box(bot, 1.15, 1.2, 0.8, shell, 0, 1.15, 0);
  const head = group(bot, 0, 2.25, 0);
  box(head, 1.35, 0.95, 0.95, shell);
  box(head, 1.1, 0.62, 0.06, belt, 0, 0, 0.48);
  const eyes = [-0.26, 0.26].map((x) => box(head, 0.17, 0.24, 0.05, flat("#6ff0c0"), x, 0, 0.52));
  cyl(head, 0.03, 0.03, 0.4, 6, belt, 0, 0.65, 0);
  add(head, new T.SphereGeometry(0.1, 12, 10), flat("#ff5a6e"), 0, 0.88, 0);
  const arms = [-1, 1].map((s) => {
    const a = group(bot, s * 0.72, 1.55, 0);
    box(a, 0.22, 0.22, 1.35, shell, 0, 0, 0.62);
    box(a, 0.34, 0.2, 0.34, belt, 0, -0.05, 1.35);
    return a;
  });
  box(f1, 1, 0.7, 0.9, green, 2.05, 0.35, 2.02);
  box(f1, 1, 0.7, 0.9, red, 0.8, 0.35, 2.02);

  /* ---------- floor 2: the Notely library ---------- */
  const f2 = group(tower, 0, H + 0.55, 0);
  box(f2, 5.5, 3.5, 0.1, belt, 0, 1.75, -2.06);
  for (let r = 0; r < 5; r++) box(f2, 5.5, 0.1, 0.62, wood, 0, 0.12 + r * 0.82, -1.75);
  for (const x of [-2.72, 0, 2.72]) box(f2, 0.1, 3.4, 0.62, wood, x, 1.75, -1.75);
  const bookColors = ["#c2243f", "#e0a04a", "#3f9d78", "#4f8ef7", "#f4e3c8", "#8f6cc9", "#d9694a"];
  const books = [];
  for (let r = 0; r < 4; r++) {
    for (let x = -2.6; x < 2.6; ) {
      const w = 0.1 + rnd() * 0.12;
      const h = 0.46 + rnd() * 0.2;
      if (rnd() > 0.1 && Math.abs(x + w / 2) > 0.14) {
        books.push({ x: x + w / 2, y: 0.17 + r * 0.82 + h / 2, z: -1.68, w: w * 0.9, h, d: 0.42, color: bookColors[Math.floor(rnd() * bookColors.length)] });
      }
      x += w;
    }
  }
  instances(f2, new T.BoxGeometry(1, 1, 1), M("#ffffff"), books);
  box(f2, 4, 0.14, 1.25, wood, -0.1, 0.95, 0.35);
  for (const x of [-1.95, 1.75]) box(f2, 0.16, 0.9, 1.05, wood, x, 0.45, 0.35);
  box(f2, 2.75, 1.5, 0.12, belt, 0, 2.03, 0.1);
  box(f2, 0.26, 0.3, 0.2, belt, 0, 1.17, 0.05);
  box(f2, 0.95, 0.06, 0.5, belt, 0, 1.05, 0.1);
  const notely = add(f2, new T.PlaneGeometry(2.6, 1.366), screenMat(picture("/tower/notely.webp")), 0, 2.03, 0.17);
  notely.castShadow = false;
  for (let i = 0; i < 4; i++) box(f2, 0.62, 0.1, 0.46, M(bookColors[i]), 1.62, 1.07 + i * 0.1, 0.42).rotation.y = i * 0.25;
  box(f2, 0.7, 0.16, 0.55, paper, -1.65, 1.1, 0.45);
  const pages = Array.from({ length: 3 }, () => {
    const g = group(f2);
    box(g, 0.42, 0.56, 0.02, paper);
    for (let i = 0; i < 4; i++) box(g, i === 3 ? 0.16 : 0.28, 0.035, 0.01, belt, i === 3 ? -0.06 : 0, 0.16 - i * 0.1, 0.016);
    return g;
  });

  /* ---------- floor 3: the arcade ---------- */
  const f3 = group(tower, 0.35, 2 * H + 0.55, -0.5);
  const cab = M("#24264a");
  const trim = M("#2f9a70");
  const side = new T.Shape();
  [[-0.75, 0], [0.75, 0], [0.75, 1.25], [1.05, 1.4], [0.62, 1.75], [0.42, 2.75], [0.85, 2.95], [0.85, 3.35], [-0.75, 3.35]].forEach((p, i) =>
    i ? side.lineTo(...p) : side.moveTo(...p)
  );
  for (const x of [-0.92, 1.02]) add(f3, new T.ExtrudeGeometry(side, { depth: 0.1, bevelEnabled: false }), trim, x, 0, 0).rotation.y = -Math.PI / 2;
  box(f3, 1.86, 1.3, 1.4, cab, 0, 0.65, 0);
  box(f3, 1.86, 2, 0.9, cab, 0, 2.2, -0.3);
  box(f3, 1.86, 0.36, 1.5, trim, 0, 3.14, 0.03);
  box(f3, 1.86, 0.1, 0.62, cab, 0, 1.5, 0.78).rotation.x = 0.3;
  const game = add(f3, new T.PlaneGeometry(1.7, 0.96), screenMat(videoTexture("/tower/arcade.mp4", 3)), 0, 2.28, 0.56);
  game.rotation.x = -0.19;
  game.castShadow = false;
  cyl(f3, 0.035, 0.035, 0.3, 8, trim, -0.5, 1.7, 0.78);
  add(f3, new T.SphereGeometry(0.09, 16, 12), M("#c2243f", { roughness: 0.3 }), -0.5, 1.87, 0.78);
  ["#ffc470", "#6ff0c0", "#f4f2ff"].forEach((c, i) => {
    cyl(f3, 0.075, 0.075, 0.07, 16, M(c, { roughness: 0.4 }), 0.2 + i * 0.24, 1.585, 0.78).rotation.x = 0.3;
  });
  const glow = new T.PointLight("#a8b0ff", 8, 5);
  glow.position.set(0, 2.4, 1.8);
  f3.add(glow);

  /* ---------- floor 4: the cinema ---------- */
  const f4 = group(tower, 0, 3 * H + 0.55, 0);
  box(f4, 4.1, 2.4, 0.12, belt, -0.55, 2.05, -1.95);
  const film = add(f4, new T.PlaneGeometry(3.9, 2.19), screenMat(videoTexture("/tower/cinema.mp4", 4)), -0.55, 2.05, -1.88);
  film.castShadow = false;
  for (let i = 0; i < 3; i++) {
    box(f4, 0.8, 0.2, 0.7, red, -1.75 + i * 1.15, 0.55, 1.35);
    box(f4, 0.8, 0.75, 0.16, M("#a31c34"), -1.75 + i * 1.15, 0.85, 1.72);
  }

  /* ---------- the game's hero walks the whole way ---------- */
  const sheet = picture("/tower/hero.png");
  sheet.magFilter = sheet.minFilter = T.NearestFilter;
  sheet.generateMipmaps = false;
  sheet.repeat.set(1 / 16, 1 / 8);
  const hero = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.MeshBasicMaterial({ map: sheet, alphaTest: 0.5, side: T.DoubleSide }));
  scene.add(hero);
  const cell = (c) => sheet.offset.set(c / 16, 7 / 8);

  /* ---------- camera stops ---------- */
  const spots = [
    V(-6.1, 2.05, 13.6),
    V(-2, 1.85, 1.7),
    V(2.2, H + 1.85, 1.75),
    V(-1.75, 2 * H + 1.85, 1.2),
    V(2.15, 3 * H + 1.85, 0.5),
    V(-0.6, TOP + 1.6, 2),
    V(0.4, TOP + 1.6, 2),
  ];
  const shots = [
    [V(-4, 7.6, 50), V(-1, 10.7, 0)],
    [V(-3.6, 4.6, 14.5), V(0, 2.7, 0)],
    [V(2.6, H + 3.9, 14), V(0, H + 2.5, 0)],
    [V(3.2, 2 * H + 4, 13.6), V(0, 2 * H + 2.5, 0)],
    [V(-3, 3 * H + 4, 14.2), V(0, 3 * H + 2.5, 0)],
    [V(-20, TOP + 5, 21), V(-1.2, TOP - 0.5, 0)],
    [V(4.5, TOP + 4.2, 17), V(-0.1, TOP + 2.6, 0)],
  ];
  const last = shots.length - 1;
  const pos = V();
  const look = V();
  const mouse = { x: 0, y: 0 };

  function frame(p, t) {
    const i = Math.min(last - 1, Math.floor(p));
    const k = ease((p - i - 0.15) / 0.7);
    pos.lerpVectors(shots[i][0], shots[i + 1][0], k);
    look.lerpVectors(shots[i][1], shots[i + 1][1], k);
    // Phones stand further back, most of all outside the tower.
    const back = host.clientWidth < 760 ? 1.5 + 0.35 * (1 - clamp(p)) : 1;
    scene.fog.near = 50 * back;
    scene.fog.far = 110 * back;
    cam.position.copy(pos).sub(look).multiplyScalar(back).add(look);
    cam.position.x += mouse.x * 0.9;
    cam.position.y -= mouse.y * 0.5;
    cam.lookAt(look);

    hero.position.lerpVectors(spots[i], spots[i + 1], k);
    const moving = k > 0.02 && k < 0.98;
    if (moving) hero.position.y += Math.abs(Math.sin(k * 22)) * 0.18;
    cell(moving || p < 0.1 ? 3 + (Math.floor(t * (moving ? 8 : 2)) % 3) : Math.floor(t * 2) % 3);
    hero.rotation.y = Math.atan2(cam.position.x - hero.position.x, cam.position.z - hero.position.z);

    mails.forEach((e, n) => {
      const u = (t * 0.13 + n / 6) % 1;
      if (u < 0.72) {
        e.position.set(-2.6 + (u / 0.72) * (n % 2 ? 4.65 : 3.4), 1.07, 0.9);
      } else {
        const q = (u - 0.72) / 0.28;
        e.position.set(n % 2 ? 2.05 : 0.8, 1.07 + Math.sin(q * Math.PI) * 0.5 - q * 0.4, 0.9 + q * 1.1);
      }
    });
    head.rotation.y = Math.sin(t * 1.1) * 0.4;
    arms.forEach((a, n) => (a.rotation.x = 0.25 + Math.sin(t * 3 + n * 3.1) * 0.22));
    const blink = t % 3.4 < 0.12;
    eyes.forEach((e) => (e.scale.y = blink ? 0.1 : 1));

    pages.forEach((g, n) => {
      const u = (t * 0.16 + n / 3) % 1;
      const q = ease(u / 0.8);
      g.position.set(-1.65 + q * 1.1, 1.35 + Math.sin(q * Math.PI * 0.75) * 1.15, 0.5 + Math.sin(q * Math.PI) * 0.45 - q * 0.2);
      g.rotation.set(-1.4 * (1 - ease(q * 2.5)), Math.sin(t + n) * 0.15, (1 - q) * 0.25);
      g.scale.setScalar(Math.max(0.001, u > 0.8 ? 0 : 1 - ease((q - 0.75) / 0.25)));
    });

    env.rotation.y = Math.sin(t * 0.8) * 0.5;
    env.position.y = 1.15 + Math.sin(t * 1.6) * 0.12;
  }

  /* ---------- day and night ---------- */
  const a = new T.Color();
  const b = new T.Color();
  const blend = (target, key, n) => target.copy(a.set(DAY[key])).lerp(b.set(NIGHT[key]), n);
  const num = (key, n) => DAY[key] + (NIGHT[key] - DAY[key]) * n;
  let dusk = night ? 1 : 0;
  let duskGoal = dusk;
  function applySky(n) {
    blend(hemi.color, "hemi", n);
    blend(hemi.groundColor, "ground", n);
    blend(sun.color, "sun", n);
    blend(scene.fog.color, "fog", n);
    blend(water.material.color, "water", n);
    hemi.intensity = num("hemiI", n);
    sun.intensity = num("sunI", n);
    roomLights.forEach((l) => (l.intensity = num("room", n)));
    starMat.opacity = n;
    stars.visible = n > 0.01;
  }
  applySky(dusk);

  /* ---------- size, loop, input ---------- */
  function size() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    if (w < 760) cam.setViewOffset(w, h, 0, h * 0.2, w, h);
    else cam.setViewOffset(w, h, -w * 0.215, 0, w, h);
    cam.updateProjectionMatrix();
    if (shown !== null) render();
  }

  let shown = null;
  let clock = 3;
  let before = 0;
  let raf = 0;
  let paused = false;
  let dead = false;

  function render() {
    if (dead || shown === null) return;
    frame(shown, clock);
    renderer.render(scene, cam);
  }

  function tick(ms) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (ms - before) / 1000 || 0.016);
    before = ms;
    const want = clamp(getProgress(), 0, last);
    const settled = shown === want && dusk === duskGoal;
    if (calm && settled) return;
    if (!calm) clock += dt;
    shown = shown === null || calm ? want : shown + (want - shown) * (1 - Math.pow(0.002, dt));
    if (dusk !== duskGoal) {
      dusk = calm ? duskGoal : clamp(dusk + Math.sign(duskGoal - dusk) * dt * 1.2);
      applySky(dusk);
    }
    for (const { v, stop } of videos) {
      const near = Math.abs(shown - stop) < 0.95 || shown < 0.6;
      if (near && v.paused && !calm) v.play().catch(() => {});
      else if (near && calm && v.readyState === 0) {
        v.preload = "auto";
        v.addEventListener("seeked", render, { once: true });
        v.currentTime = 2;
      } else if (!near && !v.paused) v.pause();
    }
    render();
  }

  const onMove = (e) => {
    if (calm || e.pointerType === "touch") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const ray = new T.Raycaster();
  const at = new T.Vector2();
  const targets = [
    { mesh: notely, stop: 2, name: "notely" },
    { mesh: game, stop: 3, name: "game" },
    { mesh: film, stop: 4, name: "film" },
  ];
  const hit = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(at, cam);
    return targets.find((o) => Math.abs(shown - o.stop) < 0.35 && ray.intersectObject(o.mesh).length);
  };
  const onHover = (e) => (renderer.domElement.style.cursor = hit(e) ? "pointer" : "");
  const onClick = (e) => {
    const o = hit(e);
    if (o) onPick(o.name);
  };
  window.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("pointermove", onHover);
  renderer.domElement.addEventListener("click", onClick);
  const watcher = new ResizeObserver(size);
  watcher.observe(host);
  size();
  raf = requestAnimationFrame(tick);

  return {
    setNight(on) {
      duskGoal = on ? 1 : 0;
    },
    setPaused(on) {
      if (on === paused) return;
      paused = on;
      cancelAnimationFrame(raf);
      if (on) videos.forEach(({ v }) => v.pause());
      else raf = requestAnimationFrame(tick);
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      window.removeEventListener("pointermove", onMove);
      videos.forEach(({ v }) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
