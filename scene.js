// المشهد الثلاثي الأبعاد: بطاقتين وتليفون، يتحرّكو مع السكرول.
import * as T from "./assets/vendor/three.js";

const INK = "#1d1233";
const YELLOW = "#ffc915";
const FONT = "Alexandria, sans-serif";

/* ---------- الرسم على البطاقات ---------- */

// كل وجه يترسم مرتين: لون، ومبعد خريطة اللمعان (أخضر = خشونة، أزرق = معدن)
function faceTextures(w, h, draw) {
  const make = (mode) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = Math.round((1600 * h) / w);
    const ctx = canvas.getContext("2d");
    ctx.direction = "rtl";
    draw(ctx, canvas.width, canvas.height, mode);
    const texture = new T.CanvasTexture(canvas);
    texture.anisotropy = 8;
    if (mode === "color") texture.colorSpace = T.SRGBColorSpace;
    return texture;
  };
  return { map: make("color"), mr: make("mr") };
}
const mr = (rough, metal) => `rgb(0 ${Math.round(rough * 255)} ${Math.round(metal * 255)})`;

function waves(ctx, x, y, size, line) {
  ctx.lineWidth = line;
  ctx.lineCap = "round";
  for (const r of [0.32, 0.66, 1]) {
    ctx.beginPath();
    ctx.arc(x, y, r * size, -0.72, 0.72);
    ctx.stroke();
  }
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.46 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.lineWidth = r * 0.18;
  ctx.fill();
  ctx.stroke();
}

// أقواس ورنيش: ما يبانو كان كي يضربهم الضوء
function varnish(ctx, w, h, mode, colorLine, rough) {
  ctx.strokeStyle = mode === "color" ? colorLine : mr(rough, 0);
  ctx.lineWidth = 15;
  for (let r = 150; r < 1700; r += 62) {
    ctx.beginPath();
    ctx.arc(w * 0.13, h * 0.5, r, -Math.PI, Math.PI);
    ctx.stroke();
  }
}

function paint(ctx, mode, color, map) {
  ctx.fillStyle = ctx.strokeStyle = mode === "color" ? color : map;
}

function text(ctx, value, x, y, size, weight, align = "right") {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function drawProfile(ctx, w, h, mode) {
  paint(ctx, mode, INK, mr(0.46, 0.1));
  ctx.fillRect(0, 0, w, h);
  varnish(ctx, w, h, mode, "#23173d", 0.16);
  paint(ctx, mode, YELLOW, mr(0.24, 0.55));
  text(ctx, "Tapme", w - 110, 260, 190, 700);
  waves(ctx, 130, h / 2, 210, 34);
  paint(ctx, mode, "#fff", mr(0.4, 0));
  text(ctx, "قرّب تليفونك هنا", w - 110, h - 120, 76, 500);
}

function drawReview(ctx, w, h, mode) {
  paint(ctx, mode, YELLOW, mr(0.42, 0.05));
  ctx.fillRect(0, 0, w, h);
  varnish(ctx, w, h, mode, "#fcc30a", 0.16);
  paint(ctx, mode, INK, mr(0.22, 0.2));
  text(ctx, "قيّمنا على Google", w - 110, 235, 132, 700);
  for (let i = 0; i < 5; i++) star(ctx, w - 180 - i * 164, 440, 66);
  waves(ctx, 130, h / 2 + 130, 210, 34);
  text(ctx, "قرّب تليفونك هنا", w - 110, h - 215, 76, 500);
  text(ctx, "Tapme", w - 110, h - 95, 76, 700);
}

const drawBack = (bg, fg, line) => (ctx, w, h, mode) => {
  paint(ctx, mode, bg, mr(0.44, 0.08));
  ctx.fillRect(0, 0, w, h);
  varnish(ctx, w, h, mode, line, 0.16);
  paint(ctx, mode, fg, mr(0.24, 0.45));
  text(ctx, "Tapme", w / 2, h / 2 + 90, 270, 700, "center");
};

function drawSticker(ctx, w, h, mode) {
  paint(ctx, mode, "#fff", mr(0.3, 0));
  ctx.fillRect(0, 0, w, h);
  paint(ctx, mode, INK, mr(0.3, 0));
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.455, 0, 7);
  ctx.fill();
  paint(ctx, mode, YELLOW, mr(0.25, 0.4));
  ctx.save();
  ctx.translate(w / 2, h * 0.52);
  ctx.rotate(-Math.PI / 2);
  waves(ctx, 0, 0, 390, 62);
  ctx.restore();
  paint(ctx, mode, "#fff", mr(0.35, 0));
  text(ctx, "قرّب هنا", w / 2, h * 0.74, 190, 700, "center");
}

/* ---------- المجسّمات ---------- */

function roundedShape(w, h, r) {
  const s = new T.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

function roundedFace(w, h, r) {
  const geometry = new T.ShapeGeometry(roundedShape(w, h, r), 24);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return geometry;
}

function slab(w, h, r, depth, bevel, material) {
  const geometry = new T.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24,
  });
  geometry.translate(0, 0, -depth / 2);
  return new T.Mesh(geometry, material);
}

const faceMaterial = ({ map, mr }) =>
  new T.MeshPhysicalMaterial({
    map, roughnessMap: mr, metalnessMap: mr, roughness: 1, metalness: 1, clearcoat: 0.25, clearcoatRoughness: 0.22,
  });

const CARD = { w: 3.2, h: 2.02, r: 0.13 };

function makeCard(front, back, edge) {
  const card = new T.Group();
  const { w, h, r } = CARD;
  const inset = 0.012;
  card.add(slab(w, h, r, 0.03, 0.012, new T.MeshPhysicalMaterial({ color: edge, roughness: 0.35, clearcoat: 0.4 })));
  const face = roundedFace(w - inset * 2, h - inset * 2, r - inset);
  const a = new T.Mesh(face, faceMaterial(faceTextures(w, h, front)));
  a.position.z = 0.0285;
  const b = new T.Mesh(face, faceMaterial(faceTextures(w, h, back)));
  b.position.z = -0.0285;
  b.rotation.y = Math.PI;
  card.add(a, b);
  return card;
}

export const makeProfileCard = () => makeCard(drawProfile, drawBack(INK, YELLOW, "#23173d"), "#35235a");
export const makeReviewCard = () => makeCard(drawReview, drawBack(YELLOW, INK, "#fcc30a"), "#e9b300");

// بطاقة بتصميم الحريف: كل وجه canvas يتبدّل وقت ما نحبّو
function makeCustomCard(front, back) {
  const card = new T.Group();
  const { w, h, r } = CARD;
  const inset = 0.012;
  const edge = new T.MeshPhysicalMaterial({ color: "#fff", roughness: 0.4 });
  card.add(slab(w, h, r, 0.03, 0.012, edge));
  const face = roundedFace(w - inset * 2, h - inset * 2, r - inset);
  const textures = [front, back].map((canvas, i) => {
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const side = new T.Mesh(face, new T.MeshPhysicalMaterial({ map, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25 }));
    side.position.z = i ? -0.0285 : 0.0285;
    side.rotation.y = i ? Math.PI : 0;
    card.add(side);
    return map;
  });
  const update = (color) => {
    textures.forEach((map) => (map.needsUpdate = true));
    edge.color.set(color);
  };
  return { card, update };
}

// معاينة 3D في فضاء الحريف
export function startViewer({ canvas, front, back, calm }) {
  const { renderer, scene, camera } = makeStudio(canvas);
  const { card, update } = makeCustomCard(front, back);
  card.scale.setScalar(2.6);
  scene.add(card);
  let on = false;
  let raf = 0;
  let before = 0;
  let base = 0;
  let turn = 0;
  let tilt = 0;
  let drag = null;
  const resize = () => {
    if (!canvas.clientWidth) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener("pointerdown", (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    turn += (e.clientX - drag.x) * 0.011;
    tilt = Math.max(-0.9, Math.min(0.9, tilt + (e.clientY - drag.y) * 0.007));
    Object.assign(drag, { x: e.clientX, y: e.clientY });
  });
  const release = () => (drag = null);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  function frame(now) {
    raf = on && !document.hidden ? requestAnimationFrame(frame) : 0;
    const dt = Math.min((now - before) / 1000, 0.05);
    before = now;
    if (!drag) {
      const k = calm ? 1 : 1 - Math.exp(-dt * 4);
      turn += (base + Math.round((turn - base) / (Math.PI * 2)) * Math.PI * 2 - turn) * k;
      tilt += (0 - tilt) * k;
    }
    const sway = calm ? 0 : Math.sin(now / 1400);
    card.rotation.set(tilt - 0.12 + sway * 0.03, turn + 0.32 + sway * 0.12, 0.05);
    renderer.render(scene, camera);
  }
  const wake = () => {
    if (raf || !on || document.hidden) return;
    before = performance.now();
    raf = requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", wake);
  return {
    update,
    face(side) {
      const next = side === "back" ? Math.PI : 0;
      if (next === base) return;
      base = next;
      if (calm) turn = base;
    },
    toggle(value) {
      on = value;
      resize();
      wake();
    },
  };
}
export { makeCustomCard };

export function makeSticker() {
  const group = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.035, 96), new T.MeshPhysicalMaterial({ color: "#fff", roughness: 0.35 }));
  body.rotation.x = Math.PI / 2;
  const face = new T.Mesh(new T.CircleGeometry(1.198, 96), faceMaterial(faceTextures(1, 1, drawSticker)));
  face.position.z = 0.019;
  group.add(body, face);
  return group;
}

const PHONE = { w: 2.15, h: 4.5, r: 0.34 };

function makePhone() {
  const phone = new T.Group();
  const { w, h, r } = PHONE;
  phone.add(slab(w, h, r, 0.16, 0.05, new T.MeshPhysicalMaterial({ color: "#2b2338", metalness: 0.85, roughness: 0.28 })));

  const canvas = document.createElement("canvas");
  canvas.width = 820;
  canvas.height = 1760;
  const ctx = canvas.getContext("2d");
  ctx.direction = "rtl";
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;

  const bezel = new T.Mesh(roundedFace(w - 0.07, h - 0.07, r - 0.035), new T.MeshPhysicalMaterial({ color: "#08050d", roughness: 0.15 }));
  bezel.position.z = 0.1315;
  const screen = new T.Mesh(roundedFace(w - 0.17, h - 0.17, r - 0.085), new T.MeshBasicMaterial({ map: texture, toneMapped: false }));
  screen.position.z = 0.134;
  phone.add(bezel, screen);

  let last = null;
  // stage: 0 مسكّر، 1 صفحة التقييم. stars: قدّاش من نجمة شاعلة
  const setScreen = (stage, stars) => {
    const key = `${stage}/${stars}`;
    if (key === last) return;
    last = key;
    const { width: W, height: H } = canvas;
    if (!stage) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#5a4191");
      g.addColorStop(1, "#22153c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      text(ctx, "10:24", W / 2, 520, 210, 600, "center");
      text(ctx, "قرّبني من البطاقة", W / 2, 640, 58, 400, "center");
    } else {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#574d6b";
      text(ctx, "تقييم Google", W / 2, 210, 50, 400, "center");
      ctx.fillStyle = INK;
      text(ctx, "قهوة الحومة", W / 2, 330, 92, 700, "center");
      text(ctx, "كيفاش كانت التجربة؟", W / 2, 450, 54, 400, "center");
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = ctx.strokeStyle = i < stars ? "#f5b400" : "#e2dcee";
        star(ctx, W - 130 - i * 140, 610, 54);
      }
      ctx.strokeStyle = "#d3cce2";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(60, 740, W - 120, 480, 36);
      ctx.stroke();
      ctx.fillStyle = stars === 5 ? INK : "#7b718d";
      text(ctx, stars === 5 ? "قهوة بنينة وخدمة" : "أكتب رايك هنا", W - 105, 840, 54, 400);
      if (stars === 5) text(ctx, "ما نقصها شيء", W - 105, 925, 54, 400);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.roundRect(60, 1480, W - 120, 150, 36);
      ctx.fill();
      ctx.fillStyle = "#fff";
      text(ctx, "انشر", W / 2, 1576, 60, 600, "center");
    }
    texture.needsUpdate = true;
  };
  setScreen(0, 0);
  return { phone, setScreen };
}

/* ---------- الاستوديو: ضوء من علب بيضا كبار ---------- */

export function makeStudio(canvas, options = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, ...options });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const room = new T.Scene();
  room.background = new T.Color("#4b4260");
  const box = (w, h, x, y, z, power) => {
    const light = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power, power), side: T.DoubleSide }));
    light.position.set(x, y, z);
    light.lookAt(0, 0, 0);
    room.add(light);
  };
  box(7, 3, 0, 7, 3, 7);
  box(2, 8, -7, 1, 3, 5);
  box(2, 8, 7, 0, 2, 3.5);
  box(9, 2, 0, -1, 9, 1.4);
  const pmrem = new T.PMREMGenerator(renderer);
  const scene = new T.Scene();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.95;
  pmrem.dispose();

  const key = new T.DirectionalLight("#fff", 1.8);
  key.position.set(-3, 5, 7);
  scene.add(key);
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.z = 14;
  return { renderer, scene, camera };
}

export const loadFonts = () =>
  Promise.all(["500", "700"].map((w) => document.fonts.load(`${w} 40px Alexandria`, "قرّب Tapme")));

/* ---------- الحركة مع السكرول ---------- */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => x * x * (3 - 2 * x);

// frames: [[progress, [x,y,z, rx,ry,rz, scale]], ...]
function pose(frames, p) {
  let i = 0;
  while (i < frames.length - 2 && p > frames[i + 1][0]) i++;
  const [t0, a] = frames[i];
  const [t1, b] = frames[i + 1];
  const k = ease(clamp((p - t0) / (t1 - t0)));
  return a.map((v, n) => v + (b[n] - v) * k);
}
function apply(object, v) {
  object.position.set(v[0], v[1], v[2]);
  object.rotation.set(v[3], v[4], v[5]);
  object.scale.setScalar(v[6]);
}

export async function startShow({ section, canvas, intro, onFrame }) {
  await loadFonts();
  const { renderer, scene, camera } = makeStudio(canvas, { powerPreference: "high-performance" });
  const review = makeReviewCard();
  const profile = makeProfileCard();
  const { phone, setScreen } = makePhone();
  // spin = دورة المستعمل، فوق الوضعية متاع السكرول
  const reviewSpin = new T.Group();
  const profileSpin = new T.Group();
  reviewSpin.add(review);
  profileSpin.add(profile);
  scene.add(reviewSpin, profileSpin, phone);

  let frames;
  let width = 0;
  let height = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const H = 2 * 14 * Math.tan((14 * Math.PI) / 180);
    const W = H * camera.aspect;
    const wide = width > 860;
    const x = wide ? -W * 0.235 : 0;
    // في التليفون: البطاقات ياخذو كان البلاصة الفارغة تحت النص
    const free = H * (1 - (intro.offsetTop + intro.offsetHeight) / height);
    const s = wide ? Math.min(1.42, W / 7.6) : Math.min(1.25, W / 3.9, Math.max(0.45, free / 3.15));
    const y = wide ? -0.2 : -H / 2 + free / 2 - 0.14 * s;
    const f = wide ? 1.12 : 0.76;
    const py = wide ? -0.25 : -H * 0.19;
    const cx = wide ? 0.66 * f : W * 0.1;
    const cs = wide ? f * 1.12 : Math.min(0.8, W / 4.4);
    frames = {
      review: [
        [0, [x - 0.12 * s, y - 0.42 * s, 0.9, -0.16, 0.42, 0.1, s]],
        [0.14, [x - 0.12 * s, y - 0.42 * s, 0.9, -0.16, 0.42, 0.1, s]],
        [0.46, [x + cx, py + 0.85 * f, -0.5, -0.12, -0.3, -0.14, cs]],
        [1, [x + cx * 1.1, py + 0.95 * f, -0.5, -0.05, -0.16, -0.1, cs]],
      ],
      profile: [
        [0, [x + 0.3 * s, y + 0.72 * s, -0.8, -0.2, 0.5, 0.24, s]],
        [0.1, [x + 0.3 * s, y + 0.72 * s, -0.8, -0.2, 0.5, 0.24, s]],
        [0.38, [x - 1.5, H * 0.95, -1, -1.1, 1.6, 0.9, s]],
        [1, [x - 1.5, H * 1.2, -1, -1.1, 1.6, 0.9, s]],
      ],
      phone: [
        [0, [x - 0.9 * f, -H * 1.15, 1, -0.5, 0.5, 0.2, f]],
        [0.18, [x - 0.9 * f, -H * 1.15, 1, -0.5, 0.5, 0.2, f]],
        [0.42, [x - 0.95 * f, py - 0.75 * f, 1, -0.16, 0.42, 0.12, f]],
        [0.54, [x - 0.42 * f, py - 0.1 * f, 0.5, -0.06, 0.24, 0.05, f]],
        [0.72, [x - 0.5 * f, py - 0.2 * f, 0.7, -0.02, 0.2, 0.04, f]],
        [1, [x - 0.5 * f, py - 0.15 * f, 0.7, 0, 0.1, 0.02, f]],
      ],
    };
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // دوّر البطاقة بصبعك ولا بالسوريس
  let yaw = -3;
  let touched = false;
  let speed = 0;
  let drag = null;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  canvas.addEventListener("pointerdown", (e) => {
    drag = { id: e.pointerId, x: e.clientX };
    touched = true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    speed = (e.clientX - drag.x) * 0.011;
    yaw += speed;
    drag.x = e.clientX;
  });
  const release = () => (drag = null);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const contact = new T.Vector3();
  let p = null;
  let visible = true;
  let raf = 0;
  let before = 0;

  function frame(now) {
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    const dt = Math.min((now - before) / 1000, 0.05);
    before = now;
    const box = section.getBoundingClientRect();
    const target = clamp(-box.top / Math.max(1, box.height - innerHeight));
    p = p === null ? target : p + (target - p) * (1 - Math.exp(-dt * 9));

    if (!drag) {
      // ترجع وحدها لأقرب وجه، ومع السكرول ترجع ديما للوجه
      const turn = p > 0.08 || !touched ? Math.PI * 2 : Math.PI;
      const rest = Math.round((yaw + speed * 8) / turn) * turn;
      speed *= Math.exp(-dt * 4);
      yaw += speed + (rest - yaw) * (1 - Math.exp(-dt * 3.2));
    }
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 5));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 5));

    apply(reviewSpin, pose(frames.review, p));
    apply(profileSpin, pose(frames.profile, p));
    apply(phone, pose(frames.phone, p));
    review.rotation.y = yaw;
    profile.rotation.y = yaw * 0.92;
    const float = Math.sin(now / 1500);
    reviewSpin.position.y += float * 0.05;
    profileSpin.position.y -= float * 0.05;
    for (const o of [reviewSpin, profileSpin, phone]) {
      o.rotation.y += pointer.sx * 0.5;
      o.rotation.x += pointer.sy * 0.3;
    }

    setScreen(p > 0.57 ? 1 : 0, Math.round(clamp((p - 0.68) / 0.16) * 5));
    renderer.render(scene, camera);

    contact.set(0.2, PHONE.h * 0.36, 0).applyMatrix4(phone.matrixWorld).project(camera);
    onFrame({
      progress: p,
      flood: ease(clamp((p - 0.54) / 0.16)),
      x: ((contact.x + 1) / 2) * width,
      y: ((1 - contact.y) / 2) * height,
    });
  }
  const wake = () => {
    if (!raf && visible && !document.hidden) {
      before = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(section);
  document.addEventListener("visibilitychange", wake);
  wake();
}
