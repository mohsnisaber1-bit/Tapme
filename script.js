import { el, money, findProduct as product, loadCart, saveCart, designOf, designUrl, downloadPicture } from "./shared.js?v=3";

const config = window.TAPME;
const $ = (selector) => document.querySelector(selector);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const intl = (n) => {
  const digits = n.replace(/\D/g, "").replace(/^00/, "");
  return digits.length === 8 ? `216${digits}` : digits;
};
const whatsapp = (message) => `https://wa.me/${intl(config.whatsapp)}?text=${encodeURIComponent(message)}`;

/* ---------- المشهد الثلاثي الأبعاد ---------- */

const show = $("#top");
if (!calm) {
  const pin = $(".pin");
  const flood = $(".flood");
  const chapters = [...document.querySelectorAll(".chapter")];
  // [يبدا يظهر، ظاهر، يبدا يختفي، مختفي]
  const ranges = [[-1, -0.5, 0.07, 0.17], [0.24, 0.33, 0.5, 0.57], [0.68, 0.77, 2, 3]];
  import("./scene.js?v=3")
    .then(({ startShow }) =>
      startShow({
        section: show,
        canvas: $("#scene"),
        intro: $(".chapter.first"),
        onFrame({ progress, flood: size, x, y }) {
          show.classList.add("live");
          const reach = Math.hypot(Math.max(x, pin.clientWidth - x), Math.max(y, pin.clientHeight - y));
          flood.style.clipPath = `circle(${size * reach * 1.02}px at ${x}px ${y}px)`;
          chapters.forEach((chapter, i) => {
            const [a, b, c, d] = ranges[i];
            const seen = Math.min(1, Math.max(0, Math.min((progress - a) / (b - a), (d - progress) / (d - c))));
            const away = progress > c ? -1 : 1;
            chapter.style.opacity = seen;
            chapter.style.visibility = seen < 0.02 ? "hidden" : "visible";
            chapter.style.transform = `translateY(${(1 - seen) * 48 * away}px)`;
          });
        },
      })
    )
    .catch(() => show.classList.add("still")); // بلا WebGL: نخلّيو التصويرة
} else {
  show.classList.add("still");
}

const seen = new IntersectionObserver(
  (entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    seen.unobserve(entry.target);
  }),
  { rootMargin: "0px 0px -12% 0px" }
);
const watch = () => document.querySelectorAll(".reveal:not(.in)").forEach((node) => seen.observe(node));

/* ---------- السلّة ---------- */

let cart = loadCart(); // { id: { qty, link } }
const save = () => saveCart(cart);
const total = () => Object.entries(cart).reduce((sum, [id, line]) => sum + product(id).price * line.qty, 0);

const dialog = $("#cart");
const checkout = $("#checkout");

function stepper(label, get, set) {
  const out = el("output", { textContent: get() });
  const step = (by) => el("button", {
    type: "button",
    textContent: by > 0 ? "+" : "−",
    ariaLabel: `${by > 0 ? "زيد" : "نقّص"} ${label}`,
    onclick: () => set(get() + by),
  });
  const group = el("div", { className: "stepper" }, step(-1), out, step(1));
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", `قدّاش من ${label}`);
  return group;
}

function draw() {
  const ids = Object.keys(cart);
  $("#count").textContent = ids.reduce((n, id) => n + cart[id].qty, 0);
  $("#empty").hidden = ids.length > 0;
  checkout.hidden = !ids.length || !$("#sent").hidden;
  $("#cart-total").textContent = money(total());

  $("#lines").replaceChildren(...ids.map((id) => {
    const item = product(id);
    const line = cart[id];
    const input = el("input", {
      id: `link-${id}`, value: line.link, maxLength: 300,
      oninput: (e) => { line.link = e.target.value; save(); },
    });
    const remove = el("button", { type: "button", className: "link", textContent: "نحّيها", ariaLabel: `نحّي ${item.name}`, onclick: () => change(id, 0) });
    const li = el("li", {},
      el("img", { src: item.image, alt: "" }),
      el("div", { className: "line-name" }, el("strong", { textContent: item.name }), el("span", { textContent: money(item.price * line.qty) })),
      ...(item.design ? [el("a", { className: "link edit", href: `design.html#id=${item.design.id}`, textContent: "بدّل التصميم" })] : []),
      el("div", { className: "line-tools" }, stepper(item.name, () => line.qty, (n) => change(id, n)), remove),
      // عندو رابط في التصميم: الـ QR فيه نفس الرابط، يتبدّل من التصميم برك
      ...(item.design?.d.text.link ? [] : [el("div", { className: "input" }, el("label", { htmlFor: input.id, textContent: item.ask }), input)])
    );
    li.dataset.id = id;
    return li;
  }));
}

function change(id, qty) {
  const button = document.activeElement;
  const lineId = button?.closest("[data-id]")?.dataset.id;
  const index = lineId ? [...button.closest("[data-id]").querySelectorAll("button")].indexOf(button) : -1;
  if (qty <= 0) delete cart[id];
  else cart[id] = { link: "", ...cart[id], qty: Math.min(99, qty) };
  save();
  draw();
  // نرجّعو الفوكس لبلاصتو بعد ما تتعاود الرسمة
  if (index >= 0) (document.querySelector(`[data-id="${lineId}"]`)?.querySelectorAll("button")[index] || $(".cart .close")).focus();
}

let toastTimer;
function add(id, qty = 1) {
  $("#sent").hidden = true;
  change(id, (cart[id]?.qty || 0) + qty);
  const toast = $("#toast");
  toast.replaceChildren(
    el("span", { textContent: `${product(id).name} تزادت للسلّة` }),
    el("button", { type: "button", textContent: "كمّل الكوموند", onclick: openCart })
  );
  toast.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("on"), 5000);
  const count = $("#count");
  count.classList.remove("bump");
  void count.offsetWidth;
  count.classList.add("bump");
}

function openCart() {
  $("#toast").classList.remove("on");
  draw();
  if (!dialog.open) dialog.showModal();
}
$("[data-open-cart]").addEventListener("click", openCart);
dialog.addEventListener("click", (e) => {
  if (e.target === dialog || e.target.closest("[data-close-cart]")) dialog.close();
  if (e.target.closest("#empty [data-close-cart]")) $("#shop").scrollIntoView();
});
dialog.addEventListener("close", () => { $("#sent").hidden = true; });

/* ---------- المنتوجات ---------- */

$("#products").append(...config.products.map((item) => {
  const tile = el("div", { className: `tile tile-${item.id}` }, el("img", { src: item.image, alt: item.name, loading: "lazy" }));
  if (!calm) {
    tile.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 38}deg`);
      tile.style.setProperty("--rx", `${((e.clientY - box.top) / box.height - 0.5) * -30}deg`);
    });
    tile.addEventListener("pointerleave", () => tile.removeAttribute("style"));
  }
  return el("li", { className: "reveal" },
    tile,
    el("div", { className: "title" }, el("h3", { textContent: item.name }), el("strong", { textContent: money(item.price) })),
    el("p", { textContent: item.text }),
    el("button", { type: "button", className: "btn", textContent: "زيدها للسلّة", ariaLabel: `زيد ${item.name} للسلّة`, onclick: () => add(item.id) })
  );
}));

$("#custom-price").textContent = money(config.custom.price);

/* ---------- حساب السوم ---------- */

let calcQty = 1;
$("#kinds").append(...config.products.map((item, i) => {
  const input = el("input", { type: "radio", name: "kind", value: item.id, id: `kind-${item.id}`, checked: i === 0 });
  return el("div", {}, input, el("label", { htmlFor: input.id, textContent: item.name }));
}));
const calc = $("#calc");
function drawCalc() {
  const { price } = product(calc.elements.kind.value);
  $("#big-price").textContent = price;
  $("#calc-qty").textContent = calcQty;
  $("#calc-total").textContent = money(price * calcQty);
}
calc.addEventListener("click", (e) => {
  const by = Number(e.target.dataset.step);
  if (by) calcQty = Math.min(99, Math.max(1, calcQty + by));
  drawCalc();
});
calc.addEventListener("change", drawCalc);
calc.addEventListener("submit", (e) => {
  e.preventDefault();
  add(calc.elements.kind.value, calcQty);
});
drawCalc();

/* ---------- الكوموند ---------- */

const GOVS = "تونس أريانة بن_عروس منوبة نابل زغوان بنزرت باجة جندوبة الكاف سليانة سوسة المنستير المهدية صفاقس القيروان القصرين سيدي_بوزيد قابس مدنين تطاوين قفصة توزر قبلي";
$("#f-gov").append(...GOVS.split(" ").map((g) => new Option(g.replace("_", " "))));

const checks = {
  name: (v) => v ? "" : "أكتب اسمك",
  phone: (v) => /^(216)?[2-9]\d{7}$/.test(v.replace(/\D/g, "").replace(/^00/, "")) ? "" : "النومرو يلزمو 8 أرقام، مثلا 20 123 456",
  gov: (v) => v ? "" : "اختار الولاية",
  address: (v) => v ? "" : "أكتب العنوان باش نعرفو وين نبعثو",
};
function check(name) {
  const field = checkout.elements[name];
  const message = checks[name](field.value.trim());
  $(`#f-${name}-e`).textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  field.setAttribute("aria-describedby", `f-${name}-e`);
  return !message;
}
for (const name of Object.keys(checks)) {
  checkout.elements[name].addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") check(name);
  });
}

const hasImage = (saved) => Boolean(saved.d.logo || saved.d.photo);
const designLines = (saved) => saved
  ? [`التصميم: ${designUrl(saved.d)}`, ...(hasImage(saved) ? ["فيه لوغو ولا تصويرة، نبعثهالكم هنا."] : [])]
  : [];
function drawSentDesigns() {
  const list = Object.keys(cart).map(designOf).filter(Boolean);
  $("#sent-designs").hidden = !list.length;
  $("#sent-designs p").textContent = list.some(hasImage)
    ? "تصميمك مكتوب في الميساج كرابط، أما اللوغو والتصاور ما يتعدّاوش فيه. هبّط التصويرة، وابعثها في نفس المحادثة."
    : "تصميمك في الميساج. تحب تخلّي عندك تصويرة منّو؟";
  $("#sent-designs div").replaceChildren(...list.map((saved) =>
    el("button", { type: "button", className: "link", textContent: `هبّط تصويرة «${saved.name}»`, onclick: () => downloadPicture(saved.d, saved.name) })
  ));
}

checkout.addEventListener("submit", (e) => {
  e.preventDefault();
  const wrong = Object.keys(checks).filter((name) => !check(name));
  if (wrong.length) return checkout.elements[wrong[0]].focus();
  const value = (name) => checkout.elements[name].value.trim();
  const lines = Object.entries(cart).flatMap(([id, { qty, link }]) => [
    `${qty} × ${product(id).name}: ${money(product(id).price * qty)}`,
    ...(link.trim() ? [`${product(id).ask}: ${link.trim()}`] : []),
    ...designLines(designOf(id)),
  ]);
  const message = [
    "عسلامة Tapme، نحب نكوموندي:", "", ...lines, "",
    `المجموع: ${money(total())} (من غير التوصيل)`, "",
    `الاسم: ${value("name")}`, `التليفون: ${value("phone")}`, `العنوان: ${value("address")}، ${value("gov")}`,
    ...(value("note") ? [`ملاحظة: ${value("note")}`] : []),
  ].join("\n");
  const url = whatsapp(message);
  $("#again").href = url;
  drawSentDesigns();
  $("#sent").hidden = false;
  draw();
  $("#again").focus();
  window.open(url, "_blank", "noopener");
});
$("#back").addEventListener("click", () => { $("#sent").hidden = true; draw(); });
$("#clear").addEventListener("click", () => {
  cart = {};
  save();
  checkout.reset();
  $("#sent").hidden = true;
  draw();
  dialog.close();
});

/* ---------- الآراء ---------- */

if (config.reviews.length) {
  $("#reviews-note").textContent = "ناس شرات من عندنا، وهذا كلامهم.";
  $("#quotes").hidden = false;
  $("#quotes").append(...config.reviews.map((r) =>
    el("li", {},
      el("p", { className: "score", textContent: `${r.stars} على 5` }),
      el("blockquote", { textContent: r.text }),
      el("p", { className: "by" }, el("strong", { textContent: r.name }), ` ${r.job || ""}`)
    )
  ));
}
$("#rate").addEventListener("submit", (e) => {
  e.preventDefault();
  const { stars, text } = e.target.elements;
  window.open(whatsapp(`عسلامة Tapme، هذا رايي (${stars.value} على 5):\n${text.value.trim()}`), "_blank", "noopener");
});

/* ---------- تجربة التليفون ---------- */

const stage = $("#stage");
const picks = [...document.querySelectorAll("[data-pick]")];
let timers = [];
function tap(announce = true) {
  timers.forEach(clearTimeout);
  const picked = picks.find((b) => b.getAttribute("aria-pressed") === "true");
  const open = () => {
    stage.dataset.screen = picked.dataset.pick;
    stage.classList.add("open");
    if (announce) $("#status").textContent = `تحلّت صفحة ${picked.textContent}`;
  };
  $("#status").textContent = "";
  if (calm) return open();
  stage.classList.remove("open", "near");
  timers = [
    setTimeout(() => stage.classList.add("near"), 280),
    setTimeout(open, 760),
    setTimeout(() => stage.classList.remove("near"), 1500),
  ];
}
picks.forEach((button) => button.addEventListener("click", () => {
  picks.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  tap();
}));
$("#tap").addEventListener("click", () => tap());
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  tap(false);
}, { threshold: 0.5 }).observe(stage);

/* ---------- الاتصال ---------- */

const handle = (s) => encodeURIComponent(s.replace(/^@/, ""));
$("#channels").append(...[
  config.whatsapp && ["WhatsApp", config.whatsapp, whatsapp("عسلامة Tapme، عندي سؤال: ")],
  config.phone && ["تليفون", config.phone, `tel:+${intl(config.phone)}`],
  config.email && ["إيميل", config.email, `mailto:${config.email}`],
  config.instagram && ["Instagram", config.instagram, `https://www.instagram.com/${handle(config.instagram)}/`],
  config.facebook && ["Facebook", config.facebook, `https://www.facebook.com/${handle(config.facebook)}`],
].filter(Boolean).map(([name, value, href]) => {
  const a = el("a", { href }, el("span", { textContent: name }), el("bdi", { dir: "ltr", textContent: value }));
  if (href.startsWith("https:")) Object.assign(a, { target: "_blank", rel: "noopener" });
  return el("li", {}, a);
}));

watch();
draw();
if (location.hash === "#cart") openCart();
// كي يرجع من فضاء الحريف، ولا يبدّل في نافذة أخرى
const refresh = () => { cart = loadCart(); draw(); };
addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
addEventListener("storage", refresh);
