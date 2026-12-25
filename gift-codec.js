// كوداج الهدايا: الهدية الكل (كلام + تصاور) تتضغط وتتسجّل في الرابط نفسه.
// حتى سيرفر ما يشوفها: الـ hash (#...) ما يتبعثش للسيرفر أصلا.

const b64encode = (bytes) => {
  let s = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) s += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};

const b64decode = (text) => {
  const s = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
};

const pump = async (stream) => new Uint8Array(await new Response(stream).arrayBuffer());

// JSON -> "1.<base64>" (مضغوط) ولا "0.<base64>" (متصفح قديم)
export async function pack(gift) {
  const bytes = new TextEncoder().encode(JSON.stringify(gift));
  if (typeof CompressionStream === "function") {
    try {
      const squeezed = await pump(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw")));
      return "1." + b64encode(squeezed);
    } catch { /* نكمّلو من غير ضغط */ }
  }
  return "0." + b64encode(bytes);
}

export async function unpack(text) {
  text = String(text).replace(/\s+/g, ""); // مسافات وأسطر تتزاد وقت النسخ؟ ننحيوهم
  const dot = text.indexOf(".");
  if (dot < 0) throw new Error("bad gift");
  const mode = text.slice(0, dot);
  let bytes = b64decode(text.slice(dot + 1));
  if (mode === "1") bytes = await pump(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")));
  const gift = JSON.parse(new TextDecoder().decode(bytes));
  if (!gift || typeof gift !== "object" || typeof gift.t !== "string") throw new Error("bad gift");
  return gift;
}

// تنظيف هدية جاية من رابط: نخليو كان الحقول المعروفة
export function clean(gift) {
  const str = (x, n) => String(x ?? "").slice(0, n);
  const photos = Array.isArray(gift.ph) ? gift.ph.slice(0, 8) : [];
  return {
    t: /^[a-z]+$/.test(gift.t) ? gift.t : "cat",
    to: str(gift.to, 40),
    from: str(gift.from, 40),
    msg: str(gift.msg, 2000),
    q: str(gift.q, 120),
    ttl: str(gift.ttl, 60),
    ph: photos
      .filter((p) => p && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.d || ""))
      .map((p) => ({ d: p.d, c: str(p.c, 160) })),
  };
}

// ضغط تصويرة: نصغّروها ونجرّبو جودات حتى توفى تحت budget (بالحروف)
const readBitmap = async (file) => {
  try {
    return await createImageBitmap(file);
  } catch {
    // متصفّح قديم: نقراوها بـ <img>
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = url; });
      return Object.assign(img, { close() { /* ما ثماش شنوة يتسكّر */ } });
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }
};

export async function squeezePhoto(file, budget = 26000) {
  const bitmap = await readBitmap(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let best = "";
  for (const [side, quality] of [[720, 0.62], [620, 0.56], [540, 0.5], [460, 0.45], [400, 0.4], [340, 0.36], [300, 0.32]]) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    best = canvas.toDataURL("image/jpeg", quality);
    if (best.length <= budget) break;
  }
  bitmap.close();
  return best;
}

export const giftLink = (packed) => new URL(`gift.html#${packed}`, location.href).href;
