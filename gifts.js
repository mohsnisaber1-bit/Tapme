// صفحة التصاميم: نحضّرو أمثلة حيّة (شوف مثال) — هدايا تجريبية متكوّدة في روابط.
import { pack, giftLink } from "./gift-codec.js?v=2";

// "تصاور" المثال: مرسومين بالكانفا باش يبقاو خفاف
const samplePhoto = (emoji, c1, c2) => {
  const c = document.createElement("canvas");
  c.width = c.height = 380;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 380, 380);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 380, 380);
  ctx.font = "150px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, 190, 205);
  return c.toDataURL("image/jpeg", 0.72);
};

const buildSamples = () => {
  const ph = [
    { d: samplePhoto("🌅", "#ffd3a5", "#fd6585"), c: "أول مرة خرجنا" },
    { d: samplePhoto("🍕", "#a8e063", "#56ab2f"), c: "ليلة البيتزا المحروقة 😂" },
    { d: samplePhoto("🌊", "#89f7fe", "#66a6ff"), c: "البحر متاعنا" },
    { d: samplePhoto("🎂", "#fbc2eb", "#a6c1ee"), c: "عيد ميلادك" },
  ];
  return {
    heart: { t: "heart", to: "My Girl Rouma ❤️", from: "Forever yours ❤️", msg: "A thousand little lights crossed the dark just to become one heart.\nThat's us — every laugh, every moment, finding its way to you.", ph: [] },
    rose: { t: "rose", to: "مرام حبّوبي", from: "Yours, forever", msg: "Maram, my love…\nThey say flowers fade. Mine won't — this bouquet blooms from my heart, not from the ground.\nEvery petal is a reason I love you, and I'd still need a thousand more.", ph: [] },
    cat: { t: "cat", to: "أميرة", from: "محسن", q: "تقبلي تكوني معايا للآخر؟ 🥺", msg: "من أول نهار شفتك فيه، عرفت اللي الضحكة هذي باش تبدّلي حياتي.\nكل يوم معاك أحلى من اللي قبلو. 🤍", ph: ph.slice(0, 2) },
    space: { t: "space", to: "أميرة", from: "محسن", msg: "قيس الكون الكل… وحبّي ليك أكبر. هذي مش مبالغة، هذي فيزياء. 🤍", ph: ph.slice(0, 3) },
    desk: { t: "desk", to: "أميرة", from: "محسن", ttl: "طاولة ذكرياتنا", msg: "كل تصويرة من هاذم عندها حكاية، وأحلى حاجة فيهم الكل: اللي إنت فيهم.", ph },
    museum: { t: "museum", to: "أميرة", from: "محسن", ttl: "متحف قصّتنا", msg: "الناس تعمل متاحف للتاريخ. أنا عملتلك متحف لقصّتنا، خاطرها أهم تاريخ في حياتي.", ph },
  };
};

// نكوّدو الأمثلة ونحطّوهم في أزرار «شوف مثال»
(async () => {
  const samples = buildSamples();
  for (const a of document.querySelectorAll("[data-demo]")) {
    const g = samples[a.dataset.demo];
    if (!g) continue;
    try {
      a.href = giftLink(await pack(g));
      a.target = "_blank";
      a.rel = "noopener";
    } catch { /* يبقى الرابط يهبط لفضاء الصنع */ }
  }
})();
