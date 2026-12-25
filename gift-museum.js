// 🏛️ متحفنا: قاعة ثلاثية الأبعاد معلّقين فيها تصاوركم، تمشي فيها بصبعك ولا بالكلافي.
import {
  CanvasTexture, Color, DoubleSide, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, SRGBColorSpace, Scene, WebGLRenderer,
} from "./assets/vendor/three.js";

const css = `
.mus{position:relative;height:100svh;overflow:hidden;background:#0d0a14;touch-action:none}
.mus canvas{display:block;width:100%;height:100%}
.mus-hint{position:absolute;top:1rem;left:50%;translate:-50%;z-index:3;background:rgb(13 10 20/.72);color:#e8e4ff;
  font-size:.9rem;padding:.5rem 1.1rem;border-radius:999px;white-space:nowrap;pointer-events:none;transition:opacity 1s}
.mus-stick{position:absolute;bottom:1.6rem;inset-inline-start:1.6rem;z-index:3;width:7.2rem;height:7.2rem;border-radius:50%;
  background:rgb(255 255 255/.08);border:1.5px solid rgb(255 255 255/.22);touch-action:none}
.mus-knob{position:absolute;left:50%;top:50%;width:3rem;height:3rem;border-radius:50%;background:rgb(255 255 255/.4);
  transform:translate(-50%,-50%);pointer-events:none}
@media (hover:hover) and (pointer:fine){.mus-stick{opacity:.45}}
`;

const paper = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
};

const loadImg = (src) => new Promise((ok) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = src;
});

// لفّ النص العربي على الكانفا
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const raw of String(text).split("\n")) {
    let line = "";
    for (const word of raw.split(/\s+/).filter(Boolean)) {
      const probe = line ? `${line} ${word}` : word;
      if (ctx.measureText(probe).width > maxWidth && line) { lines.push(line); line = word; }
      else line = probe;
    }
    lines.push(line);
  }
  return lines;
}

export async function render(root, g) {
  try { await document.fonts.load('700 60px Alexandria'); } catch { /* نكمّلو بالخط العادي */ }

  const host = document.createElement("div");
  host.className = "mus";
  host.innerHTML = `<style>${css}</style>
    <p class="mus-hint">لوّج بصبعك 👆 وامشي بالجويستيك (ولا بأسهم الكلافي)</p>
    <div class="mus-stick"><div class="mus-knob"></div></div>`;
  root.replaceChildren(host);

  const photos = (await Promise.all(g.ph.map(async (p) => ({ img: await loadImg(p.d), c: p.c })))).filter((p) => p.img);
  const perSide = Math.ceil(Math.max(photos.length, 1) / 2);
  const ROOM_W = 8, ROOM_H = 4.2, ROOM_L = Math.max(13, 6 + perSide * 3.6);

  const scene = new Scene();
  scene.background = new Color("#161022");

  const camera = new PerspectiveCamera(72, 1, 0.1, 100);
  camera.position.set(0, 1.6, -1.2);
  let yaw = 0, pitch = 0; // نطلّو على عمق القاعة

  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  host.append(renderer.domElement);

  const mat = (texture) => new MeshBasicMaterial({ map: texture, side: DoubleSide });
  const plane = (w, h, texture) => new Mesh(new PlaneGeometry(w, h), mat(texture));

  // الحيوط والقاعدة والسقف: مرسومين بالكانفا (إضاءة "مخبوزة"، خفيفة على التليفون)
  const wallTex = (warm) => paper(512, 512, (ctx) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, warm ? "#2c2440" : "#282040");
    grad.addColorStop(0.55, "#3a3054");
    grad.addColorStop(1, "#211a33");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "rgb(255 255 255/.045)";
    for (let i = 0; i < 70; i++) ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    ctx.fillStyle = "#171226";
    ctx.fillRect(0, 472, 512, 40); // بلينت تحت
  });
  const floorTex = paper(512, 512, (ctx) => {
    ctx.fillStyle = "#241b2f";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgb(0 0 0/.35)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      ctx.strokeRect(i * 64, 0, 64, 512);
      ctx.fillStyle = i % 2 ? "rgb(255 255 255/.025)" : "rgb(0 0 0/.06)";
      ctx.fillRect(i * 64, 0, 64, 512);
    }
    const spot = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
    spot.addColorStop(0, "rgb(255 220 160/.1)");
    spot.addColorStop(1, "transparent");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, 512, 512);
  });

  const floor = plane(ROOM_W, ROOM_L, floorTex);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -ROOM_L / 2);
  const ceil = plane(ROOM_W, ROOM_L, wallTex());
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, ROOM_H, -ROOM_L / 2);
  const left = plane(ROOM_L, ROOM_H, wallTex(true));
  left.rotation.y = Math.PI / 2;
  left.position.set(-ROOM_W / 2, ROOM_H / 2, -ROOM_L / 2);
  const right = plane(ROOM_L, ROOM_H, wallTex(true));
  right.rotation.y = -Math.PI / 2;
  right.position.set(ROOM_W / 2, ROOM_H / 2, -ROOM_L / 2);
  const far = plane(ROOM_W, ROOM_H, wallTex());
  far.position.set(0, ROOM_H / 2, -ROOM_L);
  const near = plane(ROOM_W, ROOM_H, wallTex());
  near.rotation.y = Math.PI;
  near.position.set(0, ROOM_H / 2, 0);
  scene.add(floor, ceil, left, right, far, near);

  // لوحة تصويرة: كادر + تصويرة + تعليقة، الكل في كانفا واحدة
  const artwork = ({ img, c }) => {
    const S = 640, PAD = 46, MAT = 26;
    const ratio = img.height / img.width;
    const iw = S - (PAD + MAT) * 2, ih = Math.round(iw * Math.min(ratio, 1.25));
    const capH = c ? 86 : 0;
    const H = ih + (PAD + MAT) * 2 + capH;
    const tex = paper(S, H, (ctx) => {
      ctx.fillStyle = "#120d1d"; ctx.fillRect(0, 0, S, H); // الكادر
      ctx.fillStyle = "#4a3a2a"; ctx.fillRect(8, 8, S - 16, H - capH - 16);
      ctx.fillStyle = "#f6f2e9"; ctx.fillRect(PAD, PAD, S - PAD * 2, H - capH - PAD * 2); // الماط
      ctx.drawImage(img, PAD + MAT, PAD + MAT, iw, ih);
      if (c) {
        ctx.fillStyle = "#e9e2f6";
        ctx.font = "600 34px Alexandria, Tahoma, sans-serif";
        ctx.textAlign = "center";
        ctx.direction = "rtl";
        ctx.fillText(c.length > 44 ? c.slice(0, 43) + "…" : c, S / 2, H - capH / 2 + 10, S - 60);
      }
    });
    const w = 1.7;
    return plane(w, (w * H) / S, tex);
  };

  photos.forEach((p, i) => {
    const art = artwork(p);
    const side = i % 2 ? 1 : -1;
    const z = -4 - Math.floor(i / 2) * 3.6;
    art.position.set(side * (ROOM_W / 2 - 0.06), 1.75, z);
    art.rotation.y = side * -Math.PI / 2;
    scene.add(art);
  });

  // حائط العنوان (مدخل) وحائط الرسالة (عمق القاعة)
  const titleText = g.ttl || (g.to ? `متحف ${g.to}` : "متحفنا الصغير");
  const banner = plane(4.6, 1.15, paper(1024, 256, (ctx) => {
    ctx.fillStyle = "#1c1530"; ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#ffc915"; ctx.lineWidth = 6; ctx.strokeRect(14, 14, 996, 228);
    ctx.fillStyle = "#ffc915";
    ctx.font = "700 86px Alexandria, Tahoma, sans-serif";
    ctx.textAlign = "center"; ctx.direction = "rtl";
    ctx.fillText(titleText, 512, 158, 920);
  }));
  banner.position.set(0, 2.2, -0.02);
  banner.rotation.y = Math.PI;
  scene.add(banner);

  if (g.msg || g.from) {
    const endTex = paper(1024, 1024, (ctx) => {
      ctx.fillStyle = "#241b3d"; ctx.fillRect(0, 0, 1024, 1024);
      ctx.strokeStyle = "rgb(255 201 21/.6)"; ctx.lineWidth = 5; ctx.strokeRect(40, 40, 944, 944);
      ctx.fillStyle = "#ffe9a8";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.font = "700 58px Alexandria, Tahoma, sans-serif";
      let y = 160;
      if (g.to) { ctx.fillText(`إلى ${g.to} 🤍`, 512, y, 880); y += 110; }
      ctx.fillStyle = "#f1ecff";
      ctx.font = "500 44px Alexandria, Tahoma, sans-serif";
      for (const line of wrapText(ctx, g.msg || "", 860).slice(0, 12)) {
        ctx.fillText(line, 512, y, 880);
        y += 72;
      }
      if (g.from) {
        ctx.fillStyle = "#ffc915";
        ctx.font = "700 48px Alexandria, Tahoma, sans-serif";
        ctx.fillText(`— ${g.from}`, 512, Math.min(y + 60, 950), 880);
      }
    });
    const end = plane(3.6, 3.6, endTex);
    end.position.set(0, 1.95, -ROOM_L + 0.02);
    scene.add(end);
  }

  /* -------- التحكم -------- */
  const keys = {};
  addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
  addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  // اللفّ: جرّ بالصبع ولا بالفأرة على المشهد
  let dragging = null;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== dragging.id) return;
    yaw -= (e.clientX - dragging.x) * 0.0042;
    pitch = Math.max(-0.7, Math.min(0.7, pitch - (e.clientY - dragging.y) * 0.0032));
    dragging.x = e.clientX; dragging.y = e.clientY;
  });
  addEventListener("pointerup", (e) => { if (dragging?.id === e.pointerId) dragging = null; });

  // الجويستيك
  const stick = host.querySelector(".mus-stick");
  const knob = host.querySelector(".mus-knob");
  let joy = { x: 0, y: 0 };
  const setKnob = (x, y) => { knob.style.transform = `translate(calc(-50% + ${x * 34}px), calc(-50% + ${y * 34}px))`; };
  stick.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    stick.setPointerCapture(e.pointerId);
    const r = stick.getBoundingClientRect();
    const move = (ev) => {
      let x = (ev.clientX - r.left - r.width / 2) / (r.width / 2);
      let y = (ev.clientY - r.top - r.height / 2) / (r.height / 2);
      const len = Math.hypot(x, y) || 1;
      if (len > 1) { x /= len; y /= len; }
      joy = { x, y };
      setKnob(x, y);
    };
    const up = () => {
      joy = { x: 0, y: 0 };
      setKnob(0, 0);
      stick.removeEventListener("pointermove", move);
      stick.removeEventListener("pointerup", up);
      stick.removeEventListener("pointercancel", up);
    };
    move(e);
    stick.addEventListener("pointermove", move);
    stick.addEventListener("pointerup", up);
    stick.addEventListener("pointercancel", up);
  });

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);

  const hint = host.querySelector(".mus-hint");
  setTimeout(() => { hint.style.opacity = "0"; }, 6000);

  let lastT = performance.now();
  let alive = true;
  const loop = (now) => {
    if (!alive) return;
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    let fwd = -joy.y, strafe = joy.x;
    if (keys.w || keys.arrowup || keys.z) fwd += 1;
    if (keys.s || keys.arrowdown) fwd -= 1;
    if (keys.a || keys.arrowleft || keys.q) strafe -= 1;
    if (keys.d || keys.arrowright) strafe += 1;
    const speed = 2.6 * dt;
    camera.position.x += (-Math.sin(yaw) * fwd + Math.cos(yaw) * strafe) * speed;
    camera.position.z += (-Math.cos(yaw) * fwd - Math.sin(yaw) * strafe) * speed;
    camera.position.x = Math.max(-ROOM_W / 2 + 0.5, Math.min(ROOM_W / 2 - 0.5, camera.position.x));
    camera.position.z = Math.max(-ROOM_L + 0.6, Math.min(-0.6, camera.position.z));
    camera.position.y = 1.6 + Math.sin(now / 420) * 0.012 * (Math.abs(fwd) + Math.abs(strafe));
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // كي تتبدل الهدية في البريفيو، نسكرو المشهد القديم
  const observer = new MutationObserver(() => {
    if (!host.isConnected) { alive = false; renderer.dispose(); observer.disconnect(); }
  });
  observer.observe(root, { childList: true });
}
