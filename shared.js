// حاجات مشتركة بين المتجر وفضاء الحريف.
import { clean, encode, picture, toBlob } from "./art.js?v=3";

const config = window.TAPME;
const DESIGNS = "tapme-designs";
const CART = "tapme-cart";

export const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
export const money = (n) => `${n} دينار`;

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // المتصفّح مانع التسجيل، ولا البلاصة توفات
  }
};

/* ---------- تصاميم الحريف: متسجّلين في تليفونو ---------- */

export function loadDesigns() {
  const list = read(DESIGNS);
  if (!Array.isArray(list)) return [];
  return list.filter((x) => /^[a-z0-9]+$/.test(x?.id)).map((x) => ({
    id: x.id,
    name: String(x.name || "").slice(0, 60),
    thumb: /^data:image\//.test(x.thumb) ? x.thumb : "",
    d: clean(x.d),
  }));
}
export const saveDesigns = (list) => write(DESIGNS, list);

const PREFIX = "design:";
export const lineOf = (id) => PREFIX + id;
export const designOf = (lineId) => lineId.startsWith(PREFIX) && loadDesigns().find((x) => lineOf(x.id) === lineId);

// المنتوج متاع سطر في السلّة: من المتجر، ولا تصميم خاص
export function findProduct(lineId) {
  const saved = designOf(lineId);
  if (saved) return { ...config.custom, id: lineId, name: `${config.custom.name} «${saved.name}»`, image: saved.thumb, design: saved };
  return config.products.find((p) => p.id === lineId);
}

export function loadCart() {
  const cart = {};
  for (const [id, line] of Object.entries(read(CART) || {})) {
    const qty = Math.min(99, Math.floor(Number(line?.qty)));
    if (qty > 0 && findProduct(id)) cart[id] = { qty, link: String(line.link || "") };
  }
  return cart;
}
export const saveCart = (cart) => write(CART, cart);

export const designUrl = (d) => new URL(`design.html#d=${encode(d)}`, location.href).href;

/* ---------- التهبيط ---------- */

export async function download(canvas, name) {
  const url = URL.createObjectURL(await toBlob(canvas));
  const a = el("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export const fileName = (name) => `tapme-${name.trim().replace(/[\\/:*?"<>|\s]+/g, "-").slice(0, 40) || "design"}`;
export const downloadPicture = async (d, name) => download(await picture(d), `${fileName(name)}.png`);
