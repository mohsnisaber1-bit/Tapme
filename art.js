// رسم البطاقات: النماذج، الخطوط، والعناصر. يخدم في فضاء الحريف وفي السلّة.
import qrcode from "./assets/vendor/qr.js";

// 1600 × 1010 = بطاقة 85.6 × 54 مم. الزايد للقصّ: 3 مم من كل جيهة.
export const W = 1600;
export const H = 1010;
export const BLEED = 56;
const X0 = -BLEED;
const Y0 = -BLEED;
const FW = W + BLEED * 2;
const FH = H + BLEED * 2;
const TAU = Math.PI * 2;

export const FONTS = {
  modern: { label: "عصري", family: "Alexandria", weight: 700, light: 500 },
  strong: { label: "قوي", family: "Lalezar", weight: 400, light: 400 },
  kufi: { label: "كوفي", family: "Reem Kufi", weight: 700, light: 500 },
  soft: { label: "رايق", family: "El Messiri", weight: 700, light: 500 },
  ruqaa: { label: "رقعة", family: "Aref Ruqaa", weight: 700, light: 700 },
};
export const loadFont = (key) => {
  const f = FONTS[key];
  return Promise.all([f.weight, f.light].map((w) => document.fonts.load(`${w} 40px "${f.family}"`, "قرّب Tapme 25")));
};

/* ---------- أدوات الرسم ---------- */

const fillAll = (ctx, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(X0, Y0, FW, FH);
};
const disc = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};
const circle = (ctx, x, y, r, color, width) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
};
function starPath(ctx, x, y, r, points = 5, inner = 0.46, turn = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i * Math.PI) / points;
    const d = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
}
function clip(ctx, path, draw) {
  ctx.save();
  ctx.beginPath();
  path();
  ctx.clip();
  draw();
  ctx.restore();
}
function waves(ctx, x, y, size, line, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = line;
  ctx.lineCap = "round";
  for (const r of [0.32, 0.66, 1]) {
    ctx.beginPath();
    ctx.arc(x, y, r * size, -0.72, 0.72);
    ctx.stroke();
  }
}

/* ---------- الرسمات ---------- */

// زليج: نجوم ثمانية وصلبان بيناتهم
function zellige(ctx, c, x, y, w, h, tile) {
  clip(ctx, () => ctx.rect(x, y, w, h), () => {
    ctx.fillStyle = c.a;
    ctx.fillRect(x, y, w, h);
    const inner = 1 / (Math.SQRT2 * Math.cos(Math.PI / 8) ** 2) * 0.925;
    for (let ty = y; ty < y + h + tile; ty += tile) {
      for (let tx = x; tx < x + w + tile; tx += tile) {
        ctx.fillStyle = c.bg;
        starPath(ctx, tx, ty, tile * 0.5, 8, inner, 0);
        ctx.fill();
        ctx.fillStyle = c.a;
        starPath(ctx, tx, ty, tile * 0.32, 8, inner, 0);
        ctx.fill();
        ctx.fillStyle = c.b;
        starPath(ctx, tx, ty, tile * 0.23, 8, inner, 0);
        ctx.fill();
        disc(ctx, tx, ty, tile * 0.07, c.bg);
        // الصليب الصغير بين أربعة نجوم
        ctx.fillStyle = c.b;
        starPath(ctx, tx + tile / 2, ty + tile / 2, tile * 0.2, 4, 0.52, 0);
        ctx.fill();
        disc(ctx, tx + tile / 2, ty + tile / 2, tile * 0.05, c.a);
      }
    }
  });
}

function coffee(ctx, c, x, y, s) {
  disc(ctx, x + 14 * s, y + 26 * s, 505 * s, "rgb(0 0 0 / .16)");
  disc(ctx, x, y, 500 * s, c.a);
  circle(ctx, x, y, 440 * s, c.bg, 9 * s);
  // اليد متاع الكاس
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.62);
  ctx.strokeStyle = c.a;
  ctx.lineWidth = 58 * s;
  ctx.beginPath();
  ctx.ellipse(365 * s, 0, 105 * s, 82 * s, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = c.bg;
  ctx.lineWidth = 9 * s;
  for (const k of [[105 + 29, 82 + 29], [105 - 29, 82 - 29]]) {
    ctx.beginPath();
    ctx.ellipse(365 * s, 0, k[0] * s, k[1] * s, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  disc(ctx, x, y, 335 * s, c.bg);
  disc(ctx, x, y, 326 * s, c.a);
  disc(ctx, x, y, 288 * s, c.b);
  // رسمة الحليب: أوراق فوق بعضها وقلب
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  const heart = (k, dy) => {
    ctx.beginPath();
    ctx.moveTo(0, dy + 120 * k);
    ctx.bezierCurveTo(-210 * k, dy - 20 * k, -120 * k, dy - 170 * k, 0, dy - 70 * k);
    ctx.bezierCurveTo(120 * k, dy - 170 * k, 210 * k, dy - 20 * k, 0, dy + 120 * k);
    ctx.fill();
  };
  [[1.42, 34], [1.17, 22], [0.93, 8], [0.7, -8], [0.44, -26]].forEach(([k, dy], i) => {
    ctx.fillStyle = i % 2 ? c.b : c.a;
    heart(k * s, dy * s);
  });
  ctx.restore();
}

function pepper(ctx, c, x, y, turn, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(s, s);
  ctx.fillStyle = c.a;
  ctx.beginPath();
  ctx.moveTo(-34, -120);
  ctx.bezierCurveTo(-74, -20, -40, 110, 78, 172);
  ctx.bezierCurveTo(38, 104, 62, -10, 38, -120);
  ctx.bezierCurveTo(20, -146, -18, -146, -34, -120);
  ctx.fill();
  ctx.strokeStyle = "rgb(255 255 255 / .5)";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-26, -78);
  ctx.quadraticCurveTo(-38, -10, -12, 52);
  ctx.stroke();
  ctx.fillStyle = c.b;
  ctx.beginPath();
  ctx.moveTo(-44, -108);
  ctx.quadraticCurveTo(0, -172, 48, -108);
  ctx.quadraticCurveTo(24, -122, 4, -104);
  ctx.quadraticCurveTo(-18, -122, -44, -108);
  ctx.fill();
  ctx.strokeStyle = c.b;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(2, -140);
  ctx.quadraticCurveTo(4, -178, 30, -196);
  ctx.stroke();
  ctx.restore();
}
const PEPPERS = [
  [70, 60, 0.5, 1.05], [330, 90, -0.9, 0.9], [560, 40, 2.4, 0.8], [120, 400, -2.3, 1.1], [400, 370, 0.25, 1.05],
  [40, 720, 0.9, 0.95], [300, 700, 2.7, 1.1], [545, 640, -0.6, 0.75], [130, 985, -0.4, 1], [440, 960, 1.6, 0.95], [700, 900, 0.1, 0.72], [690, 250, 1.1, 0.6],
];

function hair(ctx, c, side) {
  const n = 30;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    ctx.strokeStyle = i % 5 === 2 ? c.b : c.a;
    ctx.lineWidth = 9 + 13 * Math.sin(t * Math.PI);
    ctx.lineCap = "round";
    ctx.beginPath();
    if (side === "front") {
      ctx.moveTo(-90 + t * 700, -80);
      ctx.bezierCurveTo(330 + t * 420, 250 + t * 60, -330 + t * 520, 520 + t * 90, 120 + t * 470, 1100);
    } else {
      ctx.moveTo(1230 + t * 480, -80);
      ctx.bezierCurveTo(1420 + t * 300, 300, 1060 + t * 460, 640, 1330 + t * 420, 1100);
    }
    ctx.stroke();
  }
}

function pole(ctx, c, x, y, w, h) {
  const r = w / 2;
  clip(ctx, () => ctx.roundRect(x, y, w, h, r * 0.5), () => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, w, h);
    for (let i = -3; i < h / 100 + 3; i++) {
      ctx.fillStyle = i % 2 ? c.a : c.b;
      const top = y + i * 124;
      ctx.beginPath();
      ctx.moveTo(x, top + w * 0.62);
      ctx.lineTo(x + w, top);
      ctx.lineTo(x + w, top + 62);
      ctx.lineTo(x, top + w * 0.62 + 62);
      ctx.fill();
    }
    ctx.fillStyle = "rgb(0 0 0 / .13)";
    ctx.fillRect(x, y, w * 0.16, h);
    ctx.fillStyle = "rgb(255 255 255 / .35)";
    ctx.fillRect(x + w * 0.68, y, w * 0.1, h);
  });
  ctx.fillStyle = c.fg;
  for (const cy of [y - 30, y + h - 26]) {
    ctx.beginPath();
    ctx.roundRect(x - 26, cy, w + 52, 56, 22);
    ctx.fill();
  }
  disc(ctx, x + r, y - 62, 52, c.fg);
  disc(ctx, x + r, y + h + 62, 52, c.fg);
}

function awning(ctx, c, height) {
  const n = 9;
  const w = FW / n;
  for (let i = 0; i < n; i++) {
    const x = X0 + i * w;
    ctx.fillStyle = "rgb(0 0 0 / .1)";
    ctx.beginPath();
    ctx.arc(x + w / 2, height + 22, w / 2, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = i % 2 ? "#fff" : c.a;
    ctx.fillRect(x, Y0, w + 1, height - Y0);
    ctx.beginPath();
    ctx.arc(x + w / 2, height, w / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = c.b;
  ctx.fillRect(X0, height - 34, FW, 20);
}

function arcs(ctx, c, x, y) {
  for (let r = 150; r < 1750; r += 62) circle(ctx, x, y, r, c.a, 15);
}

function geometry(ctx, c, x, cols) {
  const s = FH / 3;
  const shapes = [
    [c.a, c.bg, 0], [c.b, c.a, 4], [c.fg, c.b, 2], [c.bg, c.b, 5], [c.fg, c.a, 1], [c.b, c.fg, 3], [c.a, c.fg, 5], [c.b, c.bg, 1], [c.a, c.b, 0],
  ];
  for (let i = 0; i < cols * 3; i++) {
    const cx = x + (i % cols) * s;
    const cy = Y0 + Math.floor(i / cols) * s;
    const [back, front, kind] = shapes[i % shapes.length];
    clip(ctx, () => ctx.rect(cx, cy, s + 1, s + 1), () => {
      ctx.fillStyle = back;
      ctx.fillRect(cx, cy, s + 1, s + 1);
      if (kind < 4) {
        const px = cx + (kind % 2 ? s : 0);
        const py = cy + (kind > 1 ? s : 0);
        disc(ctx, px, py, s, front);
        disc(ctx, px, py, s * 0.45, back);
      } else if (kind === 4) {
        disc(ctx, cx + s / 2, cy + s / 2, s * 0.36, front);
      } else {
        ctx.fillStyle = front;
        for (let k = 0; k < 4; k++) ctx.fillRect(cx, cy + k * (s / 4), s, s / 8);
      }
    });
  }
}

function beach(ctx, c, sunX) {
  disc(ctx, sunX, 560, 330, c.a);
  // الشمس تتقصّ شرايح كي تهبط للبحر
  ctx.fillStyle = c.bg;
  [[520, 10], [575, 18], [632, 26]].forEach(([y, h]) => ctx.fillRect(sunX - 340, y, 680, h));
  const sea = (y, amp, color, shift) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(X0, FH);
    for (let x = X0; x <= W + BLEED; x += 20) ctx.lineTo(x, y + Math.sin(x / 105 + shift) * amp);
    ctx.lineTo(W + BLEED, FH);
    ctx.fill();
  };
  sea(690, 13, c.b, 0);
  ctx.globalAlpha = 0.55;
  sea(775, 15, c.a, 2);
  ctx.globalAlpha = 1;
  sea(803, 15, c.b, 2);
  ctx.globalAlpha = 0.55;
  sea(960, 17, c.a, 4);
  ctx.globalAlpha = 1;
  sea(988, 17, c.b, 4);
}

/* ---------- النماذج ---------- */

const RIGHT = {
  logo: { x: 1490, y: 105, s: 200, align: "right" },
  title: { x: 1490, y: 500, s: 142, align: "right" },
  sub: { x: 1490, y: 615, s: 60, align: "right" },
  stars: { x: 1490, y: 690, s: 74, align: "right", off: true },
  tap: { x: 1490, y: 905, s: 56, align: "right" },
};
const BACK = {
  name: { x: 1490, y: 250, s: 104, align: "right" },
  info: { x: 1490, y: 400, s: 54, align: "right" },
  qr: { x: 110, y: 275, s: 460, align: "left" },
};
const make = (t) => ({ font: "modern", wide: 820, ...t, front: { ...RIGHT, ...t.front }, back: { ...BACK, ...t.back } });

export const TEMPLATES = {
  star: make({
    label: "النجمة", ready: true, use: "تقييم Google", title: "قيّمنا على Google", sub: "رايك يهمّنا برشة", wide: 760,
    colors: { bg: "#2438e8", a: "#ffd21f", b: "#ff8a1f", fg: "#ffffff" },
    front: { title: { x: 1490, y: 380, s: 128, align: "right" }, stars: { x: 1490, y: 560, s: 98, align: "right" }, sub: { x: 1490, y: 760, s: 60, align: "right" } },
    back: { name: { x: 1490, y: 300, s: 100, align: "right" }, info: { x: 1490, y: 430, s: 54, align: "right" } },
    art(ctx, c, side) {
      const [x, y, r] = side === "front" ? [190, 555, 590] : [90, 1000, 560];
      ctx.lineJoin = "round";
      ctx.lineWidth = 90;
      ctx.fillStyle = ctx.strokeStyle = c.b;
      starPath(ctx, x + 34, y + 40, r, 5, 0.5, -1.35);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle = c.a;
      starPath(ctx, x, y, r, 5, 0.5, -1.35);
      ctx.fill(); ctx.stroke();
    },
  }),
  zellige: make({
    label: "زليج", use: "مطعم ولا دار ضيافة", title: "دار الجدود", sub: "ماكلة تونسية", font: "soft", wide: 760,
    colors: { bg: "#0d3b66", a: "#f7f1e3", b: "#e9a01b", fg: "#ffffff" },
    front: { title: { x: 1490, y: 500, s: 158, align: "right" } },
    art(ctx, c, side) {
      if (side === "front") {
        zellige(ctx, c, X0, Y0, 690, FH, 281);
        ctx.fillStyle = c.b;
        ctx.fillRect(634, Y0, 18, FH);
      } else {
        zellige(ctx, c, X0, 838, FW, 260, 230);
        ctx.fillStyle = c.b;
        ctx.fillRect(X0, 820, FW, 18);
      }
    },
    back: { qr: { x: 110, y: 150, s: 460, align: "left" }, name: { x: 1490, y: 240, s: 110, align: "right" }, info: { x: 1490, y: 385, s: 54, align: "right" } },
  }),
  coffee: make({
    label: "كابوسان", use: "قهوة", title: "قهوة الحومة", sub: "إكسبراس، كابوسان ولمّة", font: "strong", wide: 650,
    colors: { bg: "#e4432b", a: "#fff3dc", b: "#4a1d12", fg: "#fff3dc" },
    front: { title: { x: 1490, y: 500, s: 178, align: "right" }, sub: { x: 1490, y: 650, s: 64, align: "right" } },
    art(ctx, c, side) {
      if (side === "front") coffee(ctx, c, 265, 530, 1.12);
      else {
        circle(ctx, 1290, 900, 330, c.b, 26);
        circle(ctx, 1290, 900, 292, c.b, 7);
      }
    },
  }),
  pepper: make({
    label: "فلفل", use: "فاست فود ولا مطعم", title: "فريكاسي الحي", sub: "حار كيما تحب", font: "strong", wide: 730,
    colors: { bg: "#ffd9a0", a: "#d92818", b: "#1f6b3a", fg: "#5a120b" },
    front: { title: { x: 1490, y: 500, s: 172, align: "right" }, sub: { x: 1490, y: 655, s: 66, align: "right" } },
    art(ctx, c, side) {
      const list = side === "front" ? PEPPERS : [[1450, 860, 0.4, 1], [1180, 950, -0.9, 0.9], [900, 985, 1.7, 0.75]];
      list.forEach(([x, y, turn, s]) => pepper(ctx, c, x, y, turn, s));
    },
  }),
  hair: make({
    label: "حرير", use: "صالون ولا تجميل", title: "صالون ياسمين", sub: "شعر، ماكياج وعرايس", font: "ruqaa", wide: 760,
    colors: { bg: "#ffd3de", a: "#8c1440", b: "#f0688f", fg: "#6d0c30" },
    front: { title: { x: 1490, y: 490, s: 164, align: "right" }, sub: { x: 1490, y: 620, s: 60, align: "right" } },
    art: (ctx, c, side) => hair(ctx, c, side),
    back: { name: { x: 1190, y: 250, s: 112, align: "right" }, info: { x: 1190, y: 390, s: 50, align: "right" }, qr: { x: 100, y: 470, s: 420, align: "left" } },
  }),
  barber: make({
    label: "حجّام", use: "حجّام", title: "حلاقة سامي", sub: "قصّة نظيفة، لحية مريقلة", font: "strong", wide: 880,
    colors: { bg: "#10243f", a: "#e0312d", b: "#2f7fe0", fg: "#ffffff" },
    front: { title: { x: 1490, y: 500, s: 186, align: "right" }, sub: { x: 1490, y: 635, s: 62, align: "right" } },
    art(ctx, c, side) {
      if (side === "front") pole(ctx, c, 165, 175, 240, 660);
      else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X0, 880, FW, 200);
        ctx.clip();
        for (let i = -2; i < 24; i++) {
          ctx.fillStyle = ["#fff", c.a, "#fff", c.b][((i % 4) + 4) % 4];
          ctx.beginPath();
          ctx.moveTo(i * 76, 1080); ctx.lineTo(i * 76 + 110, 880); ctx.lineTo(i * 76 + 186, 880); ctx.lineTo(i * 76 + 76, 1080);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    back: { qr: { x: 110, y: 190, s: 460, align: "left" } },
  }),
  shop: make({
    label: "حانوت", use: "حانوت ولا عطرية", title: "عطرية البركة", sub: "كل ما يلزم الدار", font: "strong", wide: 1300,
    colors: { bg: "#fff6e0", a: "#0c8a57", b: "#f4b41a", fg: "#0a3f2a" },
    front: {
      logo: { x: 110, y: 760, s: 180, align: "left" }, title: { x: 800, y: 665, s: 200, align: "center" }, sub: { x: 800, y: 798, s: 66, align: "center" },
      stars: { x: 800, y: 405, s: 70, align: "center", off: true }, tap: { x: 800, y: 920, s: 54, align: "center" },
    },
    art: (ctx, c, side) => awning(ctx, c, side === "front" ? 300 : 90),
    back: { name: { x: 1490, y: 390, s: 116, align: "right" }, info: { x: 1490, y: 530, s: 54, align: "right" }, qr: { x: 110, y: 350, s: 460, align: "left" } },
  }),
  geometry: make({
    label: "هندسة", use: "فريلانس ولا وكالة", title: "مريم بن سالم", sub: "ديزاينر", wide: 730,
    colors: { bg: "#f1ecff", a: "#ff5a36", b: "#7c5cff", fg: "#1c1440" },
    front: { title: { x: 1490, y: 500, s: 122, align: "right" }, sub: { x: 1490, y: 630, s: 62, align: "right" } },
    art: (ctx, c, side) => (side === "front" ? geometry(ctx, c, X0, 2) : geometry(ctx, c, W + BLEED - FH / 3, 1)),
    back: { name: { x: 1190, y: 260, s: 92, align: "right" }, info: { x: 1190, y: 395, s: 50, align: "right" }, qr: { x: 90, y: 480, s: 420, align: "left" } },
  }),
  beach: make({
    label: "شطّ", use: "نزل، سياحة ولا سهرية", title: "شطّ المرسى", sub: "بحر، شمس وجوّ", font: "kufi", wide: 800,
    colors: { bg: "#ffb59a", a: "#ffe9a8", b: "#0b5a78", fg: "#0c3a4e" },
    front: { title: { x: 1490, y: 380, s: 176, align: "right" }, sub: { x: 1490, y: 500, s: 66, align: "right" }, stars: { x: 1490, y: 560, s: 74, align: "right", off: true }, tap: { x: 1490, y: 900, s: 56, align: "right", light: true } },
    art: (ctx, c, side) => beach(ctx, c, side === "front" ? 400 : 1250),
    back: { name: { x: 1490, y: 200, s: 110, align: "right" }, info: { x: 1490, y: 335, s: 52, align: "right" }, qr: { x: 110, y: 130, s: 460, align: "left" } },
  }),
  night: make({
    label: "ليلي", use: "بروفيل فخم", title: "ياسين الطرابلسي", sub: "محامي لدى التعقيب", font: "soft", wide: 1100,
    colors: { bg: "#17102a", a: "#2a1f47", b: "#ffc915", fg: "#ffffff" },
    front: { title: { x: 1490, y: 270, s: 132, align: "right" }, sub: { x: 1490, y: 380, s: 60, align: "right" }, logo: { x: 110, y: 100, s: 190, align: "left" } },
    art(ctx, c, side) {
      const x = side === "front" ? 200 : 1450;
      arcs(ctx, c, x, 640);
      if (side === "front") waves(ctx, x - 20, 640, 250, 40, c.b);
    },
  }),
  plain: make({
    label: "ورقة بيضا", use: "ابدا من الصفر", title: "اسم مشروعك", sub: "جملة تعرّف بيك", wide: 1300,
    colors: { bg: "#ffffff", a: "#1d1233", b: "#ffc915", fg: "#1d1233" },
    front: {
      logo: { x: 800, y: 120, s: 230, align: "center" }, title: { x: 800, y: 540, s: 160, align: "center" }, sub: { x: 800, y: 680, s: 64, align: "center" },
      stars: { x: 800, y: 725, s: 74, align: "center", off: true }, tap: { x: 800, y: 900, s: 56, align: "center" },
    },
    art() {},
  }),
};

export const PALETTES = [
  ["#17102a", "#2a1f47", "#ffc915", "#ffffff"], ["#2438e8", "#ffd21f", "#ff8a1f", "#ffffff"], ["#e4432b", "#fff3dc", "#4a1d12", "#fff3dc"],
  ["#0d3b66", "#f7f1e3", "#e9a01b", "#ffffff"], ["#ffd3de", "#8c1440", "#f0688f", "#6d0c30"], ["#0b4f3f", "#f2c14e", "#e85d3a", "#fff8e6"],
  ["#fff6e0", "#0c8a57", "#f4b41a", "#0a3f2a"], ["#f1ecff", "#ff5a36", "#7c5cff", "#1c1440"], ["#111111", "#3a3a3a", "#e8e2d4", "#ffffff"], ["#c9f0ff", "#0a6ebd", "#ff6b4a", "#07304f"],
];

/* ---------- التصميم: النموذج + اللي بدّلو الحريف ---------- */

export const SAMPLE_INFO = "+216 20 123 456\n@tapme.example";
export const HINT = "قرّب تليفونك هنا";
export const ELEMENTS = {
  front: ["logo", "title", "sub", "stars", "tap"],
  back: ["name", "info", "qr"],
};
export const sideOf = (key) => (ELEMENTS.front.includes(key) ? "front" : "back");
const LIMITS = { title: 60, sub: 80, tap: 40, info: 200, link: 300 };
const SIZES = { logo: [90, 520], title: [50, 330], sub: [30, 180], stars: [36, 190], tap: [30, 130], name: [50, 260], info: [30, 110], qr: [340, 760] };
export const sizeRange = (key) => SIZES[key];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function normalizeLink(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
    return /^https?:$/.test(url.protocol) && /\.[^.]{2,}$/.test(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
}

// ما نثيقو في حتى تصميم جا من رابط ولا من التسجيل: كل حاجة تتثبّت
export function clean(raw) {
  const t = Object.hasOwn(TEMPLATES, raw?.t) ? raw.t : "star";
  const d = { t, text: {}, colors: {}, pos: {} };
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof raw?.text?.[key] === "string") d.text[key] = raw.text[key].slice(0, max);
  }
  for (const key of ["bg", "a", "b", "fg"]) {
    if (/^#[0-9a-f]{6}$/i.test(raw?.colors?.[key])) d.colors[key] = raw.colors[key];
  }
  if (Object.hasOwn(FONTS, raw?.font)) d.font = raw.font;
  for (const key of [...ELEMENTS.front, ...ELEMENTS.back]) {
    const p = raw?.pos?.[key];
    if (!p || typeof p !== "object") continue;
    const q = {};
    if (Number.isFinite(p.x)) q.x = clamp(Math.round(p.x), 0, W);
    if (Number.isFinite(p.y)) q.y = clamp(Math.round(p.y), 0, H);
    if (Number.isFinite(p.s)) q.s = clamp(Math.round(p.s), ...SIZES[key]);
    if (typeof p.off === "boolean") q.off = p.off;
    d.pos[key] = q;
  }
  for (const key of ["logo", "photo"]) {
    if (/^data:image\/(png|jpeg|webp);base64,/.test(raw?.[key])) d[key] = raw[key];
  }
  if (raw?.round) d.round = true;
  d.dim = clamp(Number(raw?.dim) || 0, 0, 80);
  return d;
}

export function resolve(d) {
  const t = TEMPLATES[d.t];
  const pos = {};
  for (const [key, p] of Object.entries({ ...t.front, ...t.back })) pos[key] = { ...p, ...d.pos[key] };
  return {
    t, pos,
    colors: { ...t.colors, ...d.colors },
    font: d.font || t.font,
    text: { title: t.title, sub: t.sub, tap: HINT, info: SAMPLE_INFO, link: "", ...d.text },
  };
}

// التصميم في رابط، باش يتبعث في ميساج. التصاور كبار: نقولو كان إنها موجودة
export function encode(d) {
  const { logo, photo, ...rest } = d;
  const bytes = new TextEncoder().encode(JSON.stringify({ ...rest, has: [logo && "logo", photo && "photo"].filter(Boolean) }));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decode(text) {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (ch) => ch.charCodeAt(0));
  const raw = JSON.parse(new TextDecoder().decode(bytes));
  return { design: clean(raw), missing: Array.isArray(raw.has) && raw.has.length > 0 };
}

/* ---------- الألوان ---------- */

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
export const readable = (bg) => (contrast(bg, "#ffffff") >= contrast(bg, "#17102a") ? "#ffffff" : "#17102a");

/* ---------- العناصر ---------- */

const images = new Map();
export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (!images.has(src)) {
    const image = new Image();
    const promise = new Promise((done) => {
      image.onload = () => done(image);
      image.onerror = () => done(null);
    });
    images.set(src, { image, promise });
    image.src = src;
  }
  return images.get(src).promise;
}
const ready = (src) => {
  const image = src && images.get(src)?.image;
  return image?.complete && image.naturalWidth ? image : null;
};

export function qrMatrix(value, level = "M") {
  const code = qrcode(0, level);
  code.addData(value);
  code.make();
  return code;
}
function drawQR(ctx, value, x, y, size, color) {
  const code = qrMatrix(value);
  const n = code.getModuleCount();
  const cell = size / (n + 8); // 4 مربّعات فارغة من كل جيهة، باش يتقرا
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, cell * 2);
  ctx.fill();
  ctx.fillStyle = color;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (code.isDark(r, c)) ctx.fillRect(x + (c + 4) * cell, y + (r + 4) * cell, cell + 0.6, cell + 0.6);
    }
  }
}

// يقسم على زوز سطورة كي يلزم، ومبعد يصغّر حتى يدخل
function fit(ctx, text, size, max, font) {
  const set = (s) => (ctx.font = font(s));
  const widest = (lines) => Math.max(...lines.map((line) => ctx.measureText(line).width));
  let lines = text.split("\n").slice(0, 5);
  set(size);
  if (lines.length === 1 && widest(lines) > max) {
    const words = text.split(" ");
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const width = widest(pair);
      if (!best || width < best.width) best = { pair, width };
    }
    if (best) lines = best.pair;
  }
  const width = widest(lines);
  if (width > max) size *= max / width;
  set(size);
  return { lines, size, width: widest(lines) };
}

const left = (p, width) => (p.align === "right" ? p.x - width : p.align === "center" ? p.x - width / 2 : p.x);

function drawText(ctx, value, p, { family, weight, color, max, gap = 1.3 }) {
  if (!value.trim()) return null;
  const { lines, size, width } = fit(ctx, value, p.s, max, (s) => `${weight} ${s}px "${family}", Alexandria, sans-serif`);
  ctx.fillStyle = color;
  ctx.textAlign = p.align;
  const top = p.y - size * 0.95;
  // السطر الأول يطلع كي يكونو زوز، باش ما يغطّيش اللي تحتو
  const lift = p.up ? (lines.length - 1) * size * gap : 0;
  lines.forEach((line, i) => {
    // نومرو ولا إيميل: من اليسار لليمين، وإلا الـ + يمشي لتالي
    ctx.direction = /[\u0600-\u06ff]/.test(line) ? "rtl" : "ltr";
    ctx.fillText(line, p.x, p.y - lift + i * size * gap);
  });
  ctx.direction = "rtl";
  return { x: left(p, width), y: top - lift, w: width, h: size * 1.35 + (lines.length - 1) * size * gap };
}

// يرسم وجه ويرجّع وين جات كل حاجة (باش نجّمو نشدّوها ونجبدوها)
export function drawSide(ctx, d, side, { scale = 1, bleed = 0, final = false, sampleQR = "" } = {}) {
  const { t, pos, colors: c, font: fontKey, text } = resolve(d);
  const font = FONTS[fontKey];
  const boxes = {};
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(bleed, bleed);
  ctx.direction = "rtl";
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  fillAll(ctx, c.bg);

  const photo = side === "front" ? ready(d.photo) : null;
  if (photo) {
    const k = Math.max(FW / photo.naturalWidth, FH / photo.naturalHeight);
    const w = photo.naturalWidth * k;
    const h = photo.naturalHeight * k;
    ctx.drawImage(photo, W / 2 - w / 2, H / 2 - h / 2, w, h);
    if (d.dim) {
      ctx.globalAlpha = d.dim / 100;
      fillAll(ctx, c.bg);
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.save();
    t.art(ctx, c, side);
    ctx.restore();
  }

  const shown = (key) => sideOf(key) === side && !pos[key].off;
  const base = { family: font.family, color: c.fg };
  const wide = photo ? 1380 : t.wide;

  if (shown("logo")) {
    const image = ready(d.logo);
    if (image) {
      const p = pos.logo;
      const ratio = d.round ? 1 : clamp(image.naturalWidth / image.naturalHeight, 0.4, 3);
      const h = ratio > 1 ? p.s / Math.sqrt(ratio) : p.s;
      const w = h * ratio;
      const x = left(p, w);
      ctx.save();
      if (d.round) {
        ctx.beginPath();
        ctx.arc(x + w / 2, p.y + h / 2, h / 2, 0, TAU);
        ctx.clip();
        const k = Math.max(w / image.naturalWidth, h / image.naturalHeight);
        ctx.drawImage(image, x + w / 2 - (image.naturalWidth * k) / 2, p.y + h / 2 - (image.naturalHeight * k) / 2, image.naturalWidth * k, image.naturalHeight * k);
      } else ctx.drawImage(image, x, p.y, w, h);
      ctx.restore();
      boxes.logo = { x, y: p.y, w, h };
    }
  }
  if (shown("title")) boxes.title = drawText(ctx, text.title, { ...pos.title, up: true }, { ...base, weight: font.weight, max: wide, gap: 1.18 });
  if (shown("sub")) boxes.sub = drawText(ctx, text.sub, pos.sub, { ...base, weight: font.light, max: wide });
  if (shown("stars")) {
    const p = pos.stars;
    const step = p.s * 1.22;
    const w = step * 4 + p.s;
    const x = left(p, w);
    ctx.fillStyle = ctx.strokeStyle = c.b === c.bg ? c.fg : contrast(c.a, c.bg) > contrast(c.b, c.bg) ? c.a : c.b;
    ctx.lineWidth = p.s * 0.09;
    for (let i = 0; i < 5; i++) {
      starPath(ctx, x + p.s / 2 + i * step, p.y + p.s / 2, p.s * 0.46);
      ctx.fill();
      ctx.stroke();
    }
    boxes.stars = { x, y: p.y, w, h: p.s };
  }
  if (shown("tap") && text.tap.trim()) {
    const p = pos.tap;
    const color = p.light && !d.colors.fg ? "#ffffff" : c.fg;
    ctx.font = `${font.light} ${p.s}px "${font.family}", Alexandria, sans-serif`;
    const words = Math.min(ctx.measureText(text.tap).width, 1100);
    const icon = p.s * 0.95;
    const w = words + icon + p.s * 0.45;
    const x = left(p, w);
    ctx.fillStyle = color;
    ctx.textAlign = "right";
    ctx.fillText(text.tap, x + w, p.y, 1100);
    waves(ctx, x + p.s * 0.06, p.y - p.s * 0.3, icon * 0.8, p.s * 0.13, color);
    boxes.tap = { x, y: p.y - p.s, w, h: p.s * 1.35 };
  }
  const beside = pos.qr.off || t.back.qr.y > 440 ? 1080 : t.back.name.x - 640;
  if (shown("name")) boxes.name = drawText(ctx, text.title, { ...pos.name, up: true }, { ...base, weight: font.weight, max: beside, gap: 1.18 });
  if (shown("info")) boxes.info = drawText(ctx, text.info, pos.info, { ...base, weight: font.light, max: beside, gap: 1.6 });
  if (shown("qr")) {
    const p = pos.qr;
    const value = normalizeLink(text.link) || sampleQR;
    const x = left(p, p.s);
    if (value) {
      const color = [c.bg, c.fg, c.a].find((k) => contrast(k, "#ffffff") >= 7) || "#17102a";
      try {
        drawQR(ctx, value, x, p.y, p.s, color);
        boxes.qr = { x, y: p.y, w: p.s, h: p.s };
      } catch {
        // الرابط أطول من اللازم للـ QR
      }
    } else if (!final) {
      ctx.fillStyle = "rgb(255 255 255 / .92)";
      ctx.beginPath();
      ctx.roundRect(x, p.y, p.s, p.s, 24);
      ctx.fill();
      ctx.fillStyle = "#574d6b";
      ctx.textAlign = "center";
      ctx.font = `600 ${p.s * 0.2}px Alexandria, sans-serif`;
      ctx.fillText("QR", x + p.s / 2, p.y + p.s * 0.48);
      ctx.font = `500 ${p.s * 0.085}px Alexandria, sans-serif`;
      ctx.fillText("زيد الرابط متاعك", x + p.s / 2, p.y + p.s * 0.66);
      boxes.qr = { x, y: p.y, w: p.s, h: p.s };
    }
  }
  ctx.restore();
  for (const key of Object.keys(boxes)) if (!boxes[key]) delete boxes[key];
  return boxes;
}

export const prepare = (d) => Promise.all([loadFont(resolve(d).font), loadFont("modern"), loadImage(d.logo), loadImage(d.photo)]);

const newCanvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
export const toBlob = (canvas, type = "image/png", quality) => new Promise((done) => canvas.toBlob(done, type, quality));

// ملف للطباعة: وجه واحد، 1712 × 1122 بالزايد متاع القصّ
export async function printSide(d, side) {
  await prepare(d);
  const canvas = newCanvas(FW, FH);
  drawSide(canvas.getContext("2d"), d, side, { bleed: BLEED, final: true });
  return canvas;
}

// تصويرة وحدة فيها الوجهين
export async function picture(d, { width = 1400, sides = ["front", "back"], background = "#e9e5f1", pad = 0.05 } = {}) {
  await prepare(d);
  const gap = width * pad;
  const scale = (width - gap * 2) / W;
  const h = H * scale;
  const canvas = newCanvas(width, gap + (h + gap) * sides.length);
  const ctx = canvas.getContext("2d");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  sides.forEach((side, i) => {
    ctx.save();
    ctx.translate(gap, gap + i * (h + gap));
    ctx.beginPath();
    ctx.roundRect(0, 0, W * scale, h, 62 * scale);
    ctx.clip();
    drawSide(ctx, d, side, { scale, final: true });
    ctx.restore();
  });
  return canvas;
}
