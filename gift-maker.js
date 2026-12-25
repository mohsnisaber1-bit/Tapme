// فضاء صنع الهدية: تعمّر، تشوف البريفيو، وتاخو رابط. الكل في المتصفّح، حتى شيء ما يتبعث لسيرفر.
import { pack, unpack, clean, squeezePhoto, giftLink } from "./gift-codec.js?v=2";
import qrcode from "./assets/vendor/qr.js";

const $ = (s) => document.querySelector(s);
const DRAFT = "tapme-gift-draft";
const MAX_PHOTOS = 8;
const LINK_SOFT_LIMIT = 60000; // باش الرابط يمشي في ميساج واتساب واحد

const DESIGNS = [
  { id: "heart", ico: "💓", nm: "قلب 3D" },
  { id: "rose", ico: "💐", nm: "باقة الورد" },
  { id: "cat", ico: "🐱", nm: "مكتوب القطّوس", q: true },
  { id: "space", ico: "🌌", nm: "أكبر من الكون" },
  { id: "desk", ico: "📸", nm: "طاولة الذكريات", ttl: true },
  { id: "museum", ico: "🏛️", nm: "متحفنا (3D)", ttl: true },
];

let gift = { t: "cat", to: "", from: "", msg: "", q: "", ttl: "", ph: [] };

// مسودة محفوظة؟
try {
  const saved = JSON.parse(localStorage.getItem(DRAFT));
  if (saved && typeof saved === "object") gift = clean(saved);
} catch { /* ما ثماش مسودة */ }
const fromUrl = new URLSearchParams(location.search).get("d");
if (DESIGNS.some((d) => d.id === fromUrl)) gift.t = fromUrl;

/* ---------- الفورم ---------- */

const choicesBox = $("#choices");
DESIGNS.forEach((d) => {
  const label = document.createElement("label");
  label.className = "choice";
  label.innerHTML = `<input type="radio" name="design" value="${d.id}">
    <div class="ico">${d.ico}</div><div class="nm">${d.nm}</div>`;
  choicesBox.append(label);
});

const syncForm = () => {
  choicesBox.querySelectorAll("input").forEach((r) => { r.checked = r.value === gift.t; });
  $("#to").value = gift.to;
  $("#from").value = gift.from;
  $("#q").value = gift.q;
  $("#ttl").value = gift.ttl;
  $("#msg").value = gift.msg;
  const d = DESIGNS.find((x) => x.id === gift.t);
  $("#f-q").hidden = !d.q;
  $("#f-ttl").hidden = !d.ttl;
  renderPhotos();
};

const renderPhotos = () => {
  const box = $("#photos");
  box.replaceChildren();
  gift.ph.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "photo-row";
    const img = Object.assign(document.createElement("img"), { src: p.d, alt: "" });
    const cap = Object.assign(document.createElement("input"), {
      placeholder: "كلمة تحت التصويرة (اختياري)", value: p.c || "", maxLength: 160,
    });
    cap.oninput = () => { p.c = cap.value; changed(false); };
    const x = Object.assign(document.createElement("button"), { className: "x", textContent: "🗑", type: "button", ariaLabel: "نحي التصويرة" });
    x.onclick = () => { gift.ph.splice(i, 1); renderPhotos(); changed(); };
    row.append(img, cap, x);
    box.append(row);
  });
  $("#add-photos").hidden = gift.ph.length >= MAX_PHOTOS;
  $("#ph-note").textContent = gift.ph.length
    ? `${gift.ph.length} من ${MAX_PHOTOS} تصاور. تنجم تكتب كلمة تحت كل وحدة.`
    : "حتى 8 تصاور. نصغّروهم وحدنا باش الرابط يبقى خفيف، وتنجم تكتب كلمة تحت كل تصويرة.";
};

choicesBox.addEventListener("change", (e) => { gift.t = e.target.value; syncForm(); changed(); });
for (const id of ["to", "from", "q", "ttl", "msg"]) {
  $(`#${id}`).addEventListener("input", (e) => { gift[id] = e.target.value; changed(id !== "msg"); });
}
$("#msg").addEventListener("change", () => changed());

$("#add-photos").onclick = () => $("#file").click();
$("#file").addEventListener("change", async (e) => {
  const files = [...e.target.files].slice(0, MAX_PHOTOS - gift.ph.length);
  e.target.value = "";
  const btn = $("#add-photos");
  btn.disabled = true;
  btn.textContent = "⏳ نصغّرو في التصاور…";
  for (const f of files) {
    try { gift.ph.push({ d: await squeezePhoto(f), c: "" }); } catch { /* تصويرة ما قبلتش */ }
  }
  btn.disabled = false;
  btn.textContent = "📷 زيد تصاور";
  renderPhotos();
  changed();
});

/* ---------- البريفيو الحي ---------- */

const frame = $("#frame");
let frameReady = false;
let pending = 0;
addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.type === "gift-ready") { frameReady = true; pushPreview(); }
});
const pushPreview = () => {
  if (!frameReady) return;
  frame.contentWindow.postMessage({ type: "gift-preview", gift }, location.origin);
};
function changed(light) {
  clearTimeout(pending);
  pending = setTimeout(() => {
    try { localStorage.setItem(DRAFT, JSON.stringify(gift)); } catch { /* البلاصة توفات */ }
    pushPreview();
  }, light ? 600 : 150);
  $("#result").classList.remove("show");
}

// البريفيو في التليفون: زر يحلو ويسكرو
const box = $("#preview-box");
const fab = $("#preview-fab");
const mobile = matchMedia("(max-width: 979px)");
const syncPreviewUI = () => { if (mobile.matches) box.hidden = true; else box.hidden = false; };
mobile.addEventListener("change", syncPreviewUI);
syncPreviewUI();
fab.onclick = () => { box.hidden = false; pushPreview(); };
$("#preview-close").onclick = () => { box.hidden = true; };

/* ---------- صنع الرابط ---------- */

$("#make").onclick = async () => {
  const btn = $("#make");
  btn.disabled = true;
  btn.textContent = "⏳ نلمّو في الهدية…";
  try {
    const link = giftLink(await pack(clean(gift)));
    $("#out").value = link;
    $("#try").href = link;
    const meter = $("#meter");
    const n = link.length;
    if (n > LINK_SOFT_LIMIT) {
      meter.className = "meter warn";
      meter.textContent = `⚠️ الرابط طويل برشة (${n.toLocaleString("en")} حرف): ينجم ما يمشيش في ميساج واتساب واحد. نقّص تصويرة ولا زوز.`;
    } else {
      meter.className = "meter";
      meter.textContent = `طول الرابط: ${n.toLocaleString("en")} حرف — يمشي في واتساب عادي ✅`;
    }
    const qrBox = $("#qr");
    qrBox.hidden = true;
    if (n <= 2200) {
      try {
        const code = qrcode(0, "L");
        code.addData(link);
        code.make();
        qrBox.innerHTML = code.createSvgTag({ scalable: true, margin: 2 });
        qrBox.hidden = false;
      } catch { /* طويل على QR */ }
    }
    $("#result").classList.add("show");
    $("#result").scrollIntoView({ behavior: "smooth", block: "center" });
  } finally {
    btn.disabled = false;
    btn.textContent = "اصنع الرابط 🎁";
  }
};

$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#out").value);
    $("#copy").textContent = "✅ تنسخ!";
  } catch {
    $("#out").select();
    document.execCommand("copy");
    $("#copy").textContent = "✅ تنسخ!";
  }
  setTimeout(() => { $("#copy").textContent = "انسخ الرابط"; }, 1800);
};

$("#share").onclick = async () => {
  const link = $("#out").value;
  const text = gift.to ? `هدية ليك يا ${gift.to} 🎁` : "هدية ليك 🎁";
  if (navigator.share) {
    try { await navigator.share({ title: text, url: link }); } catch { /* سكّر البارتاج */ }
  } else {
    $("#copy").click();
  }
};

/* ---------- تحميل هدية قديمة ---------- */

$("#load-old").onclick = async () => {
  const raw = $("#old-link").value.trim();
  const hash = raw.includes("#") ? raw.slice(raw.indexOf("#") + 1) : raw;
  try {
    gift = clean(await unpack(hash));
    syncForm();
    changed();
    $("#old-link").value = "";
  } catch {
    alert("الرابط هذا مش رابط هدية صحيح… ثبّت إلي نسختو الكامل.");
  }
};

syncForm();
