import {
  W, H, FONTS, TEMPLATES, PALETTES, ELEMENTS, clean, resolve, drawSide, prepare, loadFont, sideOf, sizeRange,
  normalizeLink, decode, contrast, readable, picture, printSide,
} from "./art.js?v=3";
import { el, money, loadDesigns, saveDesigns, loadCart, saveCart, lineOf, download, downloadPicture, fileName } from "./shared.js?v=3";

const config = window.TAPME;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SAMPLE_LINK = "https://mohsnisaber1-bit.github.io/Tapme/";
const NAMES = { title: "الاسم", sub: "الجملة", tap: "كلمة التقريب", stars: "النجوم", logo: "اللوغو", name: "الاسم (تالي)", info: "المعلومات", qr: "الـ QR" };

let design = clean({ t: "star" });
let id = null; // يتعطى كي يبدا الحريف يبدّل
let side = "front";
let selected = null;
let boxes = {};
let viewer = null;
let three = false;

/* ---------- الرسم ---------- */

const card = $("#card");
const ctx = card.getContext("2d");
const faces = ["front", "back"].map(() => Object.assign(document.createElement("canvas"), { width: W, height: H }));

function paint() {
  const width = Math.round(Math.min(W, card.clientWidth * Math.min(devicePixelRatio, 2)));
  if (width && card.width !== width) {
    card.width = width;
    card.height = Math.round((width * H) / W);
  }
  boxes = drawSide(ctx, design, side, { scale: card.width / W });
  if (three && viewer) {
    ["front", "back"].forEach((s, i) => drawSide(faces[i].getContext("2d"), design, s));
    viewer.update(resolve(design).colors.bg);
  }
  const box = selected && boxes[selected];
  $("#frame").hidden = !box;
  if (box) {
    const pad = 14;
    Object.assign($("#frame").style, {
      left: `${((box.x - pad) / W) * 100}%`, top: `${((box.y - pad) / H) * 100}%`,
      width: `${((box.w + pad * 2) / W) * 100}%`, height: `${((box.h + pad * 2) / H) * 100}%`,
    });
  }
}
let queued = 0;
const repaint = () => {
  if (!queued) queued = requestAnimationFrame(() => { queued = 0; paint(); });
};
new ResizeObserver(repaint).observe(card);

// كل تبديل يتعدّى من هنا: رجوع، رسم، تسجيل
const past = [];
let lastChange = { kind: "", at: 0 };
function change(kind, edit) {
  const now = Date.now();
  if (kind !== lastChange.kind || now - lastChange.at > 900) {
    past.push(structuredClone(design));
    if (past.length > 60) past.shift();
  }
  lastChange = { kind, at: now };
  edit(design);
  after();
}
function after() {
  $("#undo").disabled = !past.length;
  $("#add-error").textContent = "";
  sync();
  repaint();
  prepare(design).then(repaint);
  scheduleSave();
}
$("#undo").addEventListener("click", () => {
  if (!past.length) return;
  design = past.pop();
  lastChange.kind = "";
  after();
});

/* ---------- التسجيل في التليفون ---------- */

let saveTimer = 0;
let saving = Promise.resolve();
const nameOf = (d) => resolve(d).text.title.replace(/\s+/g, " ").trim() || "بلا اسم";
// العنوان يحفظ التصميم المحلول، باش تحديث الصفحة يرجّعو
const address = (open) => history.replaceState(null, "", open ? `#id=${open}` : location.pathname + location.search);
function begin() {
  id ||= Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  address(id);
}
function scheduleSave() {
  begin();
  clearTimeout(saveTimer);
  $("#saved").textContent = "";
  saveTimer = setTimeout(saveNow, 700);
}
function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = 0;
  begin();
  const record = { id, name: nameOf(design), d: structuredClone(design) };
  // التصميم يتسجّل في الحين (الصفحة تنجّم تتسكّر)، والتصويرة الصغيرة تلحقو
  const list = loadDesigns();
  const at = list.findIndex((x) => x.id === id);
  if (at < 0) list.unshift({ ...record, thumb: "" });
  else list[at] = { ...record, thumb: list[at].thumb };
  let ok = saveDesigns(list);
  // الرابط في السلّة يتبع الـ QR
  const cart = loadCart();
  const link = normalizeLink(design.text.link);
  if (link && cart[lineOf(id)]) {
    cart[lineOf(id)].link = link;
    saveCart(cart);
  }
  saving = saving.then(async () => {
    const thumb = await picture(record.d, { width: 360, sides: ["front"], background: "#ffffff", pad: 0 });
    const now = loadDesigns();
    const mine = now.find((x) => x.id === record.id);
    if (mine) {
      mine.thumb = thumb.toDataURL("image/jpeg", 0.85);
      ok = saveDesigns(now) && ok;
    }
    $("#saved").textContent = ok ? "تسجّل في تليفونك" : "ما تسجّلش: البلاصة وفات، فسّخ تصميم قديم";
    drawMine();
    return ok;
  });
  return saving;
}
addEventListener("pagehide", () => { if (saveTimer) saveNow(); });

/* ---------- الأدوات تتبع التصميم ---------- */

const showing = (key) => !resolve(design).pos[key].off;
const press = (button, on) => button.setAttribute("aria-pressed", String(on));

function sync() {
  const { t, colors, font, text } = resolve(design);
  $$("#models button").forEach((b) => press(b, b.dataset.model === design.t));
  $$("#fonts button").forEach((b) => press(b, b.dataset.font === font));
  $$("[data-text]").forEach((input) => {
    const key = input.dataset.text;
    const value = design.text[key] ?? "";
    if (input.value !== value) input.value = value;
    input.placeholder = { title: t.title, sub: t.sub, tap: text.tap, info: "+216 20 123 456" }[key];
  });
  if (document.activeElement !== $("#t-link")) $("#t-link").value = design.text.link || "";
  $$("[data-color]").forEach((input) => (input.value = colors[input.dataset.color]));
  $$("#palettes button").forEach((b, i) => press(b, PALETTES[i].join() === [colors.bg, colors.a, colors.b, colors.fg].join()));
  $("#warn").hidden = Boolean(design.photo) || contrast(colors.fg, colors.bg) >= 3;
  $$("[data-show]").forEach((input) => (input.checked = showing(input.dataset.show)));
  $("#qr-on").checked = showing("qr");
  $("#x-logo").hidden = $("#round-line").hidden = !design.logo;
  $("#round").checked = Boolean(design.round);
  $("#x-photo").hidden = $("#dim-line").hidden = !design.photo;
  $("#dim").value = design.dim || 0;
  $$("[data-side]").forEach((b) => press(b, b.dataset.side === side));

  const usable = selected && !three && sideOf(selected) === side && showing(selected);
  $("#selected").hidden = !usable;
  $("#tip").hidden = Boolean(usable);
  $("#tip").textContent = three ? "دوّر البطاقة بصبعك ولا بالسوريس." : "اجبد أي حاجة وين تحب.";
  if (usable) {
    const [min, max] = sizeRange(selected);
    $("#size-label").textContent = NAMES[selected];
    Object.assign($("#size"), { min, max, value: resolve(design).pos[selected].s });
  }
  const cart = loadCart();
  $("#count").textContent = Object.values(cart).reduce((n, line) => n + line.qty, 0);
  $("#add").textContent = id && cart[lineOf(id)] ? "شوف السلّة" : "زيدها للسلّة";
}

function turn(next) {
  if (side !== next) selected = null;
  side = next;
  viewer?.face(side);
  sync();
  repaint();
}
function select(key) {
  selected = key;
  if (key && sideOf(key) !== side) {
    side = sideOf(key);
    viewer?.face(side);
  }
  sync();
  repaint();
}
$$("[data-side]").forEach((b) => b.addEventListener("click", () => turn(b.dataset.side)));

/* ---------- الجبدان ---------- */

const place = (e) => {
  const r = card.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
};
// الأصغر هو الأول: كي تكون حاجة فوق حاجة، نشدّو الصغيرة
const hit = ({ x, y }) => {
  const pad = 26;
  return Object.entries(boxes)
    .filter(([, b]) => x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad)
    .sort(([, a], [, b]) => a.w * a.h - b.w * b.h)[0]?.[0];
};
const EDGE = 50;
function move(key, x, y, snap = false) {
  const box = boxes[key];
  const p = resolve(design).pos[key];
  if (!box) return {};
  let dx = x - p.x;
  let dy = y - p.y;
  const guides = {};
  if (snap) {
    if (Math.abs(box.x + dx + box.w / 2 - W / 2) < 16) { dx = W / 2 - box.w / 2 - box.x; guides.x = true; }
    if (Math.abs(box.y + dy + box.h / 2 - H / 2) < 16) { dy = H / 2 - box.h / 2 - box.y; guides.y = true; }
  }
  // تقعد لداخل البطاقة، باش ما تتقصّش في الطباعة
  if (box.w <= W - EDGE * 2) dx = Math.min(W - EDGE - box.w - box.x, Math.max(EDGE - box.x, dx));
  if (box.h <= H - EDGE * 2) dy = Math.min(H - EDGE - box.h - box.y, Math.max(EDGE - box.y, dy));
  change(`move-${key}`, (d) => { d.pos[key] = { ...d.pos[key], x: Math.round(p.x + dx), y: Math.round(p.y + dy) }; });
  paint();
  return guides;
}
let drag = null;
const guide = ({ x, y } = {}) => {
  $(".gx").hidden = !x;
  $(".gy").hidden = !y;
};
// في التليفون: نوقّفو السكرول كان كي الصبع فوق عنصر
card.addEventListener("touchstart", (e) => {
  if (e.touches.length === 1 && hit(place(e.touches[0]))) e.preventDefault();
}, { passive: false });
card.addEventListener("pointerdown", (e) => {
  const at = place(e);
  const key = hit(at);
  select(key || null);
  if (!key) return;
  const p = resolve(design).pos[key];
  drag = { id: e.pointerId, key, dx: p.x - at.x, dy: p.y - at.y, moved: false, at };
  card.setPointerCapture(e.pointerId);
});
card.addEventListener("pointermove", (e) => {
  const at = place(e);
  if (drag?.id !== e.pointerId) {
    if (!drag) card.classList.toggle("grab", Boolean(hit(at)));
    return;
  }
  if (!drag.moved && Math.hypot(at.x - drag.at.x, at.y - drag.at.y) < 8) return;
  drag.moved = true;
  card.classList.add("grabbing");
  guide(move(drag.key, at.x + drag.dx, at.y + drag.dy, true));
});
const drop = () => {
  drag = null;
  card.classList.remove("grabbing");
  guide();
};
card.addEventListener("pointerup", drop);
card.addEventListener("pointercancel", drop);
card.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!step) return;
  e.preventDefault();
  if (!selected || !boxes[selected]) return select(ELEMENTS[side].find((key) => boxes[key]) || null);
  const p = resolve(design).pos[selected];
  const by = e.shiftKey ? 40 : 10;
  move(selected, p.x + step[0] * by, p.y + step[1] * by);
});

const setPos = (key, value, kind = key) => change(kind, (d) => { d.pos[key] = { ...d.pos[key], ...value }; });
$("#size").addEventListener("input", (e) => {
  setPos(selected, { s: Number(e.target.value) }, `size-${selected}`);
  paint();
  const p = resolve(design).pos[selected];
  move(selected, p.x, p.y); // كي تكبر برشة، ترجع لداخل
});
$("#center").addEventListener("click", () => {
  const box = boxes[selected];
  const p = resolve(design).pos[selected];
  move(selected, p.x + W / 2 - box.w / 2 - box.x, p.y);
});
$("#hide").addEventListener("click", () => {
  const key = selected;
  selected = null;
  setPos(key, { off: true }, `hide-${key}`);
});

/* ---------- التبويبات ---------- */

const tabs = $$("[role=tab]");
function openTab(tab, focus = false) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.getAttribute("aria-controls")}`).hidden = !on;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openTab(tab));
  tab.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (by) openTab(tabs[(i + by + tabs.length) % tabs.length], true);
  });
});

/* ---------- النماذج ---------- */

$("#models").append(...Object.entries(TEMPLATES).map(([key, t]) => {
  const thumb = el("canvas", { width: 520, height: Math.round((520 * H) / W) });
  const button = el("button", { type: "button" }, thumb, el("strong", { textContent: t.label }), el("span", { textContent: t.use }));
  button.dataset.model = key;
  button.addEventListener("click", () => {
    selected = null;
    side = "front";
    viewer?.face(side);
    // الكتيبة واللوغو يقعدو، الألوان والبلايص يجيو من النموذج الجديد
    change(`model-${key}`, (d) => {
      const hidden = Object.fromEntries(["qr"].filter((k) => d.pos[k]?.off).map((k) => [k, { off: true }]));
      Object.assign(d, { t: key, colors: {}, pos: hidden, font: undefined });
    });
  });
  const sample = clean({ t: key });
  prepare(sample).then(() => drawSide(thumb.getContext("2d"), sample, "front", { scale: 520 / W, sampleQR: SAMPLE_LINK }));
  return el("li", {}, button);
}));

/* ---------- الكتيبة ---------- */

$("#fonts").append(el("div", {}, ...Object.entries(FONTS).map(([key, f]) => {
  const b = el("button", { type: "button", textContent: f.label, onclick: () => change("font", (d) => { d.font = key; }) });
  b.dataset.font = key;
  b.style.fontFamily = `"${f.family}"`;
  b.style.fontWeight = f.weight;
  loadFont(key);
  return b;
})));
const TARGET = { title: "title", sub: "sub", tap: "tap", info: "info" };
$$("[data-text]").forEach((input) => {
  const key = input.dataset.text;
  input.addEventListener("focus", () => { if (showing(TARGET[key])) select(TARGET[key]); });
  input.addEventListener("input", () => change(`text-${key}`, (d) => {
    if (input.value.trim()) d.text[key] = input.value;
    else delete d.text[key];
    if (d.pos[TARGET[key]]?.off) d.pos[TARGET[key]] = { ...d.pos[TARGET[key]], off: false };
  }));
});
$("#toggles").append(el("div", {}, ...["title", "sub", "stars", "tap", "name", "info"].map((key) => {
  const input = el("input", { type: "checkbox", onchange: (e) => setPos(key, { off: !e.target.checked }, `show-${key}`) });
  input.dataset.show = key;
  return el("label", { className: "check" }, input, NAMES[key]);
})));

/* ---------- الألوان ---------- */

$("#palettes").append(el("div", {}, ...PALETTES.map((colors, i) => {
  const [bg, a, b, fg] = colors;
  const button = el("button", { type: "button", ariaLabel: `ألوان ${i + 1}`, onclick: () => change("palette", (d) => { d.colors = { bg, a, b, fg }; }) });
  button.append(...[bg, a, b].map((color) => {
    const bar = el("i");
    bar.style.background = color;
    return bar;
  }));
  return button;
})));
$$("[data-color]").forEach((input) => input.addEventListener("input", () =>
  change(`color-${input.dataset.color}`, (d) => { d.colors[input.dataset.color] = input.value; })
));
$("#fix").addEventListener("click", () => change("fix", (d) => { d.colors.fg = readable(resolve(d).colors.bg); }));

/* ---------- اللوغو والتصويرة ---------- */

// نصغّرو التصويرة في التليفون، ما تمشي لحتى سيرفر
async function shrink(file, max, type) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const w = image.naturalWidth || max;
    const h = image.naturalHeight || max;
    const k = Math.min(1, max / Math.max(w, h));
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) });
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL(type, 0.84);
  } finally {
    URL.revokeObjectURL(url);
  }
}
function upload(key, max, type) {
  $(`#f-${key}`).addEventListener("change", async (e) => {
    const [file] = e.target.files;
    e.target.value = "";
    if (!file) return;
    $("#image-error").textContent = "";
    try {
      const data = await shrink(file, max, type);
      change(key, (d) => {
        d[key] = data;
        if (key === "logo") d.pos.logo = { ...d.pos.logo, off: false };
        if (key === "photo" && !d.dim) d.dim = 35;
      });
      await prepare(design);
      if (key === "logo") select("logo");
      else turn("front");
      paint();
    } catch {
      $("#image-error").textContent = "ما نجّمناش نحلّو التصويرة هاذي. جرّب PNG ولا JPG.";
    }
  });
  $(`#x-${key}`).addEventListener("click", () => change(`x-${key}`, (d) => { delete d[key]; }));
}
upload("logo", 700, "image/png");
upload("photo", 1712, "image/jpeg");
$("#round").addEventListener("change", (e) => change("round", (d) => { d.round = e.target.checked; }));
$("#dim").addEventListener("input", (e) => change("dim", (d) => { d.dim = Number(e.target.value); }));

/* ---------- الرابط والـ QR ---------- */

const link = $("#t-link");
const linkError = () => (link.value.trim() && !normalizeLink(link.value) ? "الرابط هذا موش صحيح. انسخو كيما هو من المتصفّح." : "");
link.addEventListener("focus", () => { if (showing("qr")) select("qr"); });
link.addEventListener("input", () => {
  if (!linkError()) $("#link-error").textContent = "";
  change("link", (d) => { d.text.link = link.value.trim(); });
});
link.addEventListener("blur", () => { $("#link-error").textContent = linkError(); });
$("#qr-on").addEventListener("change", (e) => {
  setPos("qr", { off: !e.target.checked }, "show-qr");
  turn("back");
});

/* ---------- 3D ---------- */

$("#see").addEventListener("click", async () => {
  three = !three;
  press($("#see"), three);
  if (three && !viewer) {
    try {
      const { startViewer } = await import("./scene.js?v=3");
      viewer = startViewer({ canvas: $("#three"), front: faces[0], back: faces[1], calm });
      viewer.face(side);
    } catch {
      three = false;
      $("#see").hidden = true;
      $("#tip").textContent = "تليفونك ما يدعمش الـ 3D، أما التصميم يخدم عادي.";
      return;
    }
  }
  $("#flat").hidden = three;
  $("#three").hidden = !three;
  $("#see").textContent = three ? "ارجع للتصميم" : "شوفها 3D";
  sync();
  paint();
  viewer?.toggle(three);
});

/* ---------- السلّة والتهبيط ---------- */

// ما نخلّيوش الكتيبة متاع المثال تمشي للطباعة
function unfinished() {
  const { t, text } = resolve(design);
  const missing = [];
  // نموذج التقييم كتيبتو صالحة كيما هي
  if (!t.ready && (showing("title") || showing("name")) && !design.text.title) missing.push(["الاسم", "text", "#t-title"]);
  if (!t.ready && showing("sub") && !design.text.sub) missing.push(["الجملة", "text", "#t-sub"]);
  if (showing("info") && !design.text.info) missing.push(["معلوماتك في الوجه التالي", "text", "#t-info"]);
  if (showing("qr") && !normalizeLink(text.link)) missing.push(["رابط الـ QR", "link", "#t-link"]);
  return missing;
}
function complain() {
  const missing = unfinished();
  if (!missing.length) return false;
  const [, tab, field] = missing[0];
  openTab($(`#tab-${tab}`));
  $(field).focus();
  $("#add-error").textContent = `باقي ناقص: ${missing.map(([name]) => name).join("، ")}. عمّرهم، ولا نحّيهم من «شنوّة يظهر».`;
  return true;
}
$("#price").textContent = money(config.custom.price);
$("#add").addEventListener("click", async () => {
  const cart = loadCart();
  if (id && cart[lineOf(id)]) {
    if (complain()) return;
    if (saveTimer) await saveNow();
    location.href = "./#cart";
    return;
  }
  if (complain()) return;
  const kept = await saveNow();
  cart[lineOf(id)] = { qty: 1, link: normalizeLink(design.text.link) };
  if (!kept || !saveCart(cart)) {
    $("#add-error").textContent = "ما نجّمناش نسجّلو التصميم في تليفونك. فسّخ تصميم قديم، ولا هبّط التصويرة وابعثهالنا على WhatsApp.";
    return;
  }
  sync();
  const toast = $("#toast");
  toast.replaceChildren(el("span", { textContent: "بطاقتك تزادت للسلّة" }), el("button", { type: "button", textContent: "كمّل الكوموند", onclick: () => { location.href = "./#cart"; } }));
  toast.classList.add("on");
  setTimeout(() => toast.classList.remove("on"), 6000);
});
$("#save-picture").addEventListener("click", () => downloadPicture(design, nameOf(design)));
$("#save-print").addEventListener("click", async () => {
  if (complain()) return;
  const name = fileName(nameOf(design));
  await download(await printSide(design, "front"), `${name}-front.png`);
  await new Promise((done) => setTimeout(done, 600));
  await download(await printSide(design, "back"), `${name}-back.png`);
});

/* ---------- تصاميمي ---------- */

function open(record, keepAddress = false) {
  design = clean(record.d);
  id = record.id;
  if (!keepAddress) address(id);
  past.length = 0;
  selected = null;
  side = "front";
  viewer?.face(side);
  $("#notice").hidden = true;
  $("#undo").disabled = true;
  $("#saved").textContent = "";
  sync();
  prepare(design).then(paint);
  drawMine();
}
const flush = async () => { if (saveTimer) await saveNow(); };

function drawMine() {
  const list = loadDesigns();
  $("#mine-note").textContent = list.length
    ? "متسجّلين في التليفون هذا برك. إذا تفسّخ بيانات المتصفّح، يتفسّخو."
    : "ما عندك حتى تصميم توّا. بدّل أي حاجة في بطاقتك، وتتسجّل هنا وحدها.";
  $("#designs").replaceChildren(...list.map((record) => {
    const remove = el("button", { type: "button", className: "link", textContent: "فسّخ" });
    remove.addEventListener("click", () => {
      if (remove.textContent === "فسّخ") {
        remove.textContent = "متأكّد؟ فسّخ";
        setTimeout(() => (remove.textContent = "فسّخ"), 4000);
        return;
      }
      if (record.id === id) {
        clearTimeout(saveTimer);
        saveTimer = 0;
        id = null;
        address(null);
      }
      saveDesigns(loadDesigns().filter((x) => x.id !== record.id));
      saveCart(loadCart());
      drawMine();
      sync();
    });
    return el("li", {},
      el("img", { src: record.thumb, alt: "", width: 360, height: 227 }),
      el("strong", { textContent: record.name }),
      el("p", {},
        el("button", { type: "button", className: "link", textContent: record.id === id ? "تخدم فيه توّا" : "كمّل فيه", disabled: record.id === id, onclick: async () => { await flush(); open(record); scrollTo({ top: 0 }); } }),
        el("button", { type: "button", className: "link", textContent: "انسخو", onclick: async () => {
          await flush();
          open({ id: null, d: (loadDesigns().find((x) => x.id === record.id) || record).d });
          await saveNow();
          scrollTo({ top: 0 });
        } }),
        remove
      )
    );
  }));
}
$("#fresh").addEventListener("click", async () => {
  await flush();
  open({ id: null, d: { t: "star" } });
  openTab($("#tab-model"));
  scrollTo({ top: 0 });
});

/* ---------- البداية ---------- */

function start() {
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.has("d")) {
    try {
      const { design: shared, missing } = decode(hash.get("d"));
      open({ id: null, d: shared }, true);
      const notice = $("#notice");
      notice.hidden = false;
      notice.textContent = missing
        ? "هذا تصميم جاك في رابط. فيه لوغو ولا تصويرة ما يتعدّاوش في الرابط: اطلبهم من مولاه، وزيدهم من «التصاور»."
        : "هذا تصميم جاك في رابط. كي تبدّل فيه، تتسجّل نسخة عندك.";
      return;
    } catch {
      $("#notice").hidden = false;
      $("#notice").textContent = "الرابط ناقص، ما نجّمناش نحلّو التصميم. انسخو كامل من الميساج.";
    }
  }
  const saved = hash.has("id") && loadDesigns().find((x) => x.id === hash.get("id"));
  if (saved) return open(saved);
  sync();
  prepare(design).then(paint);
  drawMine();
}
addEventListener("hashchange", () => { if (/^#(d|id)=/.test(location.hash)) start(); });
addEventListener("pageshow", (e) => { if (e.persisted) { sync(); drawMine(); } });
start();
