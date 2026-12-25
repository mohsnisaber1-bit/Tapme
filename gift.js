// صفحة الهدية: تقرا الهدية من الرابط وترسمها. حتى شيء ما يخرج من التليفون.
import { unpack, clean } from "./gift-codec.js?v=2";

const stage = document.getElementById("stage");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- حاجات مشتركة ---------- */

function watchFades(root) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((x) => x.isIntersecting && x.target.classList.add("in"));
  }, { threshold: 0.25 });
  root.querySelectorAll(".fade").forEach((x) => io.observe(x));
}

function polaroids(g) {
  if (!g.ph.length) return "";
  const wrap = el("div", { className: "pols" });
  g.ph.forEach((p, i) => {
    const fig = el("figure", { className: "pol-card fade" });
    fig.style.setProperty("--tilt", `${(i % 2 ? 1 : -1) * rnd(1.5, 4)}deg`);
    fig.append(el("img", { src: p.d, alt: p.c || "تصويرة" }), el("figcaption", { textContent: p.c || "" }));
    wrap.append(fig);
  });
  return wrap;
}

function letterCard(g) {
  const card = el("div", { className: "letter" });
  if (g.to) card.append(el("p", { className: "to", textContent: `إلى ${g.to} 🤍` }));
  card.append(el("p", { className: "body", textContent: g.msg || "…" }));
  if (g.from) card.append(el("p", { className: "from", textContent: `— ${g.from}` }));
  return card;
}

function rainHearts(host, emojis = ["❤️", "💗", "💘", "✨"]) {
  if (calm) return;
  const box = el("div", { className: "hearts" });
  for (let i = 0; i < 26; i++) {
    const s = el("span", { textContent: emojis[i % emojis.length] });
    s.style.cssText = `left:${rnd(0, 96)}%;font-size:${rnd(0.9, 2)}rem;animation-duration:${rnd(2.4, 4.5)}s;animation-delay:${rnd(0, 1.6)}s`;
    box.append(s);
  }
  host.append(box);
  setTimeout(() => box.remove(), 7000);
}

/* ---------- 🐱 مكتوب القطّوس ---------- */

const CAT_SVG = `<svg class="cat-svg" viewBox="0 0 200 180" aria-hidden="true">
<ellipse cx="100" cy="162" rx="52" ry="10" fill="rgb(90 42 64/.12)"/>
<path d="M148 140 q 34 6 30 -24" stroke="#8a7f98" stroke-width="10" fill="none" stroke-linecap="round"/>
<g class="ears"><path d="M55 54 L40 12 L84 32 Z" fill="#9c92ab"/><path d="M145 54 L160 12 L116 32 Z" fill="#9c92ab"/>
<path d="M58 44 L50 22 L76 34 Z" fill="#f4a9c0"/><path d="M142 44 L150 22 L124 34 Z" fill="#f4a9c0"/></g>
<ellipse cx="100" cy="146" rx="46" ry="26" fill="#9c92ab"/>
<circle cx="100" cy="86" r="58" fill="#aba1ba"/>
<g class="happy-eyes" stroke="#2f2440" stroke-width="5.5" fill="none" stroke-linecap="round">
<path d="M64 84 q 13 -13 26 0"/><path d="M110 84 q 13 -13 26 0"/></g>
<g class="sad-eyes" stroke="#2f2440" stroke-width="5.5" fill="none" stroke-linecap="round">
<path d="M64 80 q 13 11 26 3"/><path d="M136 80 q -13 11 -26 3"/>
<path d="M60 66 q 14 2 24 8" stroke-width="4"/><path d="M140 66 q -14 2 -24 8" stroke-width="4"/></g>
<g class="tear" fill="#7fc3ff"><path d="M72 96 q -7 12 0 16 q 8 -4 0 -16"/><path d="M128 96 q -7 12 0 16 q 8 -4 0 -16"/></g>
<circle cx="64" cy="102" r="7" fill="#f4a9c0" opacity=".55"/><circle cx="136" cy="102" r="7" fill="#f4a9c0" opacity=".55"/>
<path d="M95 97 h10 l-5 7 z" fill="#f46d9b"/>
<path d="M100 104 v5 M100 109 q -5 7 -12 3 M100 109 q 5 7 12 3" stroke="#2f2440" stroke-width="4" fill="none" stroke-linecap="round"/>
<g stroke="#6f6480" stroke-width="2.5" stroke-linecap="round"><path d="M36 92 h18 M36 102 l18 4 M164 92 h-18 M164 106 l-18 -4"/></g>
<ellipse cx="78" cy="164" rx="12" ry="8" fill="#aba1ba"/><ellipse cx="122" cy="164" rx="12" ry="8" fill="#aba1ba"/>
</svg>`;

function renderCat(root, g) {
  const scene = el("div", { className: "cat" });
  const float = el("div", { className: "cat-float", ariaHidden: "true" });
  if (!calm) for (let i = 0; i < 12; i++) {
    const s = el("span", { textContent: ["💗", "🤍", "💞", "🐾"][i % 4] });
    s.style.cssText = `left:${rnd(2, 95)}%;animation-duration:${rnd(9, 18)}s;animation-delay:${rnd(0, 9)}s`;
    float.append(s);
  }
  const cat = el("div", { className: "cat-stage cat-bounce" });
  cat.innerHTML = CAT_SVG;
  const svg = cat.firstElementChild;
  const zone = el("div", { className: "cat-zone" });
  scene.append(float, cat, zone);
  root.replaceChildren(scene);

  const intro = () => {
    const env = el("button", { className: "env-btn", textContent: "💌", ariaLabel: "احلّ المكتوب" });
    env.onclick = letter;
    zone.replaceChildren(
      el("h1", { textContent: g.to ? `يا ${g.to}… القطّوس جابلك مكتوب` : "القطّوس جابلك مكتوب" }),
      env,
      el("p", { className: "hint", textContent: "اضغط على المكتوب باش تحلّو" }),
    );
  };

  const letter = () => {
    const card = letterCard(g);
    const next = el("button", { className: "next", textContent: g.q ? "كمّل 🐾" : "🤍" });
    next.onclick = g.q ? question : finale;
    zone.replaceChildren(card, next);
    requestAnimationFrame(() => card.classList.add("in"));
    if (!g.q) next.onclick = finale;
  };

  let noCount = 0;
  const PLEAS = ["🥺 متأكد؟", "القطّوس بدا يحزن… 😿", "ما تقساش عليه 💔", "راهو يبكي… 🥹", "آخر فرصة… 🙏"];
  const question = () => {
    const yes = el("button", { className: "yes-btn", textContent: "نعم 🤍" });
    const no = el("button", { className: "no-btn", textContent: "لا" });
    const answers = el("div", { className: "cat-answers" }, yes, no);
    const plea = el("p", { className: "plea", textContent: "" });
    zone.replaceChildren(el("h2", { className: "cat-q", textContent: g.q }), answers, plea);
    yes.onclick = () => { svg.classList.remove("sad", "cry"); finale(true); };
    no.onclick = () => {
      noCount++;
      svg.classList.add(noCount >= 2 ? "cry" : "sad");
      plea.textContent = PLEAS[Math.min(noCount - 1, PLEAS.length - 1)];
      yes.style.transform = `scale(${1 + noCount * 0.14})`;
      no.style.transform = `scale(${Math.max(0.45, 1 - noCount * 0.15)})`;
      no.style.position = "absolute";
      no.style.left = `${rnd(8, 70)}%`;
      no.style.top = `${rnd(-20, 80)}%`;
    };
  };

  const finale = (saidYes) => {
    svg.classList.remove("sad", "cry");
    rainHearts(scene);
    zone.replaceChildren(
      el("h2", { className: "cat-q", textContent: saidYes ? "🎉 قالت نعم! القطّوس يشطح 🐱💃" : "🤍" }),
      polaroids(g) || el("p", { className: "hint", textContent: "" }),
      el("p", { className: "plea", textContent: g.from ? `كل هذا من قلب ${g.from} ❤️` : "" }),
    );
    watchFades(zone);
  };

  intro();
}

/* ---------- 🌌 أكبر من الكون ---------- */

function renderSpace(root, g) {
  const sp = el("div", { className: "sp" });
  const canvas = el("canvas", { className: "sp-stars", ariaHidden: "true" });
  sp.append(canvas);

  const sec = (cls, ...kids) => {
    const s = el("section", { className: cls });
    s.append(...kids.filter(Boolean));
    sp.append(s);
    return s;
  };
  const orb = (cls) => el("div", { className: `orb ${cls} fade`, ariaHidden: "true" });

  const first = sec("",
    el("h1", { className: "fade", textContent: g.to ? `يا ${g.to}…` : "عندي حاجة نحب نقولهالك…" }),
    el("p", { className: "dim fade", textContent: "عندي حاجة نحب نوريهالك. اسكرولي معايا 🚀" }),
  );
  first.append(el("p", { className: "scroll-hint", textContent: "⌄ اسكرولي للتحت" }));

  sec("", orb("orb-earth"),
    el("h2", { className: "fade", textContent: "هذي الأرض." }),
    el("p", { className: "dim fade", textContent: "فيها 8 مليار واحد… أما عينيّ ما يشوفو كان واحد." }),
    el("p", { className: "num fade", textContent: "8,000,000,000 واحد" }));

  sec("", orb("orb-moon"),
    el("h2", { className: "fade", textContent: "هذا القمر." }),
    el("p", { className: "dim fade", textContent: "يقولو عليه بعيد… 384 ألف كيلومتر." }),
    el("p", { className: "num fade", textContent: "384,400 كم" }));

  sec("", orb("orb-sun"),
    el("h2", { className: "fade", textContent: "وهذي الشمس." }),
    el("p", { className: "dim fade", textContent: "150 مليون كيلومتر من هنا، وضوّها يوصلنا في 8 دقايق." }),
    el("p", { className: "num fade", textContent: "150,000,000 كم" }));

  sec("", el("div", { className: "galaxy fade", ariaHidden: "true" }),
    el("h2", { className: "fade", textContent: "درب التبّانة، مجرّتنا." }),
    el("p", { className: "dim fade", textContent: "من طرف لطرف: 100 ألف سنة ضوئية." }),
    el("p", { className: "num fade", textContent: "100,000 سنة ضوئية" }));

  sec("", el("h2", { className: "fade", textContent: "والكون الكل اللي نجّمو نشوفوه…" }),
    el("p", { className: "dim fade", textContent: "93 مليار سنة ضوئية. أكبر حاجة يعرفها العلم." }),
    el("p", { className: "num fade", textContent: "93,000,000,000 سنة ضوئية" }));

  const end = sec("sp-end",
    el("h2", { className: "fade", textContent: "أما فمّة حاجة أكبر من هذا الكل…" }),
    el("p", { className: "big fade", textContent: g.to ? `حبّي ليك يا ${g.to}` : "حبّي ليك" }),
    el("div", { className: "heart-beat fade", textContent: "❤️" }),
    g.msg ? letterCard(g) : null,
    polaroids(g) || null,
  );
  end.querySelectorAll(".letter").forEach((x) => x.classList.add("in"));

  root.replaceChildren(sp);
  watchFades(sp);
  starfield(canvas);
}

function starfield(canvas) {
  const ctx = canvas.getContext("2d");
  const stars = Array.from({ length: 220 }, () => ({
    x: Math.random(), y: Math.random(), r: rnd(0.4, 1.6), p: rnd(0.05, 0.4), tw: rnd(0, Math.PI * 2),
  }));
  let w, h;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
  };
  size();
  addEventListener("resize", size);
  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    const scroll = scrollY;
    for (const s of stars) {
      const y = ((s.y * h - scroll * s.p) % h + h) % h;
      ctx.globalAlpha = calm ? 0.7 : 0.35 + 0.55 * Math.abs(Math.sin(t / 900 + s.tw));
      ctx.beginPath();
      ctx.arc(s.x * w, y, s.r * (w / innerWidth), 0, 7);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ---------- 💐 باقة الورد المضيئة ---------- */

function bouquetSVG() {
  // (x, y) مركز الوردة، مع تأخيرة البرعم — ورد أحمر على طبقتين
  const flowers = [
    [160, 64, 1.0, 1.5], [96, 104, 0.9, 1.75], [224, 104, 0.9, 1.9],
    [58, 168, 0.82, 2.1], [262, 168, 0.82, 2.2], [122, 148, 0.86, 1.95], [198, 148, 0.86, 2.05],
  ];
  const ring = (cx, cy, s, n, scale, fill, offset) => Array.from({ length: n }, (_, i) =>
    `<ellipse cx="${cx}" cy="${cy - 13 * s * scale}" rx="${6.6 * s * scale}" ry="${14 * s * scale}" fill="${fill}" stroke="#ff9fb3" stroke-width="1"
      transform="rotate(${offset + i * (360 / n)} ${cx} ${cy})"/>`).join("");
  const parts = flowers.map(([x, y, s, d], i) => {
    const midX = 160 + (x - 160) * 0.25;
    const stem = `<path class="stem" style="animation-delay:${0.15 * i}s" d="M160 324 Q ${midX} ${(y + 324) / 2} ${x} ${y + 12 * s}"/>`;
    const leafY = (y + 324) / 2 + 20;
    const leafX = 160 + (x - 160) * 0.45;
    const leaf = i % 2 === 0 ? `<path class="leaf" style="animation-delay:${0.9 + 0.12 * i}s"
      d="M${leafX} ${leafY} q ${x < 160 ? -20 : 20} -6 ${x < 160 ? -24 : 24} -22 q 10 16 24 22 z" opacity="0"/>` : "";
    const flower = `<g class="sway" style="animation-delay:${-i * 0.45}s"><g class="flower" style="animation-delay:${d}s">
      ${ring(x, y, s, 6, 1, "#e62e4d", 0)}${ring(x, y, s, 5, 0.62, "#ff6b85", 36)}
      <circle cx="${x}" cy="${y}" r="${5.6 * s}" fill="#ffd9a8"/></g></g>`;
    return stem + leaf + flower;
  }).join("");
  const tie = `<g class="tie"><path d="M160 318 l -26 -14 q -8 16 8 24 z" fill="#ffd84f"/>
    <path d="M160 318 l 26 -14 q 8 16 -8 24 z" fill="#ffd84f"/>
    <circle cx="160" cy="320" r="7" fill="#ffe9a8"/></g>`;
  return `<svg class="bouquet" viewBox="0 0 320 345" aria-hidden="true">${parts}${tie}</svg>`;
}

/* موسيقى هادئة مولّدة بالـ WebAudio: حتى ملف ما يتصبّ، وما تثقّلش الرابط */
let musicBox = null;
function calmMusic() {
  if (musicBox) return musicBox;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.13;
  master.connect(ctx.destination);

  // صدى ناعم باش الصوت يولي رحب
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.46;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.4;
  const damp = ctx.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 1500;
  delay.connect(damp);
  damp.connect(feedback);
  feedback.connect(delay);
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  delay.connect(wet);
  wet.connect(master);
  const bus = ctx.createGain();
  bus.connect(master);
  bus.connect(delay);

  // بساط خلفي هادئ (دو + صول)
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.value = 420;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.045;
  padFilter.connect(padGain);
  padGain.connect(master);
  for (const f of [130.81, 196.0]) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(padFilter);
    o.start();
  }

  // نغمات بيانو خفاف على سلم خماسي
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  let step = 3;
  let alive = true;
  const note = () => {
    if (!alive) return;
    if (ctx.state === "running") {
      step = Math.max(0, Math.min(SCALE.length - 1, step + Math.round(rnd(-2.2, 2.2))));
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = SCALE[step];
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0, t);
      gn.gain.linearRampToValueAtTime(rnd(0.05, 0.1), t + 0.08);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + rnd(2.2, 3.2));
      o.connect(gn);
      gn.connect(bus);
      o.start(t);
      o.stop(t + 3.4);
    }
    setTimeout(note, rnd(750, 1900));
  };
  note();

  musicBox = {
    ctx,
    get on() { return ctx.state === "running"; },
    async toggle() { return ctx.state === "running" ? ctx.suspend() : ctx.resume(); },
    kill() { alive = false; ctx.close().catch(() => {}); musicBox = null; },
  };
  return musicBox;
}

function mountMusic(scene) {
  const music = calmMusic();
  if (!music) return;
  const btn = el("button", { className: "music-btn", type: "button", ariaLabel: "الموسيقى" });
  const paint = () => { btn.textContent = music.on ? "🔊" : "🔇"; };
  btn.onclick = async () => { await music.toggle(); paint(); };
  // نحاولو نشغلوها طول (الضغطة على «احلّ هديتك» تسمحلنا)
  music.ctx.resume().finally(paint);
  paint();
  scene.append(btn);
  // كان تبدلت الصفحة (بريفيو)، نوقفو الصوت
  const watch = setInterval(() => {
    if (!scene.isConnected) { clearInterval(watch); music.kill(); }
  }, 800);
}

function renderRose(root, g) {
  const scene = el("div", { className: "rose" });
  const sky = el("div", { className: "rose-sky", ariaHidden: "true" });
  if (!calm) {
    for (let i = 0; i < 26; i++) {
      const s = el("span", { className: "tw", textContent: "✦" });
      s.style.cssText = `left:${rnd(1, 97)}%;top:${rnd(2, 92)}%;font-size:${rnd(0.4, 1)}rem;animation-duration:${rnd(1.8, 4.5)}s;animation-delay:${rnd(0, 3)}s`;
      sky.append(s);
    }
    for (let i = 0; i < 10; i++) {
      const f = el("span", { className: "fall" });
      f.style.cssText = `left:${rnd(4, 94)}%;animation-duration:${rnd(6, 13)}s;animation-delay:${rnd(0, 8)}s`;
      sky.append(f);
    }
  }
  const stage = el("div", { className: "rose-stage" });
  stage.innerHTML = bouquetSVG();
  // الباقة تذبل وتتلاشى… وترجع تنبت وتتشكل من جديد، على طول
  if (!calm) {
    const CYCLE = 15000;
    const reform = () => {
      if (!stage.isConnected) return;
      stage.classList.add("out");
      setTimeout(() => {
        if (!stage.isConnected) return;
        stage.innerHTML = bouquetSVG();
        stage.classList.remove("out");
        setTimeout(reform, CYCLE);
      }, 1400);
    };
    setTimeout(reform, CYCLE);
  }
  const name = el("h1", { className: "rose-name", textContent: g.to || "ليك 🤍" });
  name.style.animationDelay = "2.4s";
  const msg = el("p", { className: "rose-msg", lang: "en" });
  const caret = el("span", { className: "caret", ariaHidden: "true" });
  const from = el("p", { className: "rose-from", textContent: g.from ? `— ${g.from}` : "" });
  scene.append(sky, stage, name, msg);
  if (g.from) scene.append(from);
  const pols = polaroids(g);
  if (pols) scene.append(pols);
  root.replaceChildren(scene);
  if (pols) watchFades(scene);
  mountMusic(scene);

  // الرسالة تتكتب حرف حرف
  const text = g.msg || "";
  msg.append(caret);
  let i = 0;
  const type = () => {
    if (!msg.isConnected) return; // البريفيو بدّل الصفحة
    if (i < text.length) {
      caret.before(text[i++]);
      setTimeout(type, text[i - 1] === "\n" ? 420 : rnd(28, 62));
    } else {
      setTimeout(() => caret.remove(), 2500);
      from.classList.add("in");
    }
  };
  setTimeout(type, calm ? 400 : 3400);
}

/* ---------- 💓 قلب ثلاثي الأبعاد ---------- */

function heartParticles(canvas, onFormed) {
  const ctx = canvas.getContext("2d");
  const N = 1300;
  const pts = [];
  for (let i = 0; i < N; i++) {
    // منحنى القلب الكلاسيكي + سماكة في العمق
    const t = Math.random() * Math.PI * 2;
    const r = Math.pow(Math.random(), 0.45);
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const x = (r * hx) / 17;
    const y = (r * hy) / 17 + 0.3;
    const z = (1.05 - r) * (Math.random() * 2 - 1) * 0.55;
    // البداية: مبعثرين في كرة كبيرة
    const a = Math.random() * Math.PI * 2;
    const b = Math.acos(Math.random() * 2 - 1);
    const R = 1.8 + Math.random() * 0.8;
    pts.push({
      x, y, z,
      sx: R * Math.sin(b) * Math.cos(a), sy: R * Math.sin(b) * Math.sin(a), sz: R * Math.cos(b),
      delay: Math.random() * 1400, dur: 1500 + Math.random() * 1500,
      col: Math.random() < 0.16 ? 2 : Math.random() < 0.5 ? 1 : 0,
      size: 1.4 + Math.random() * 2.5, tw: Math.random() * 7,
    });
  }
  // سبرايتات متوهجة (أسرع من الظل)
  const sprites = ["#ff2d55", "#ff7a93", "#ffd9e0"].map((cl) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g2 = c.getContext("2d");
    const grad = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(0.25, cl);
    grad.addColorStop(1, "rgb(255 45 85 / 0)");
    g2.fillStyle = grad;
    g2.fillRect(0, 0, 64, 64);
    return c;
  });

  let w, h, dpr;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.max(1, canvas.clientWidth * dpr);
    h = canvas.height = Math.max(1, canvas.clientHeight * dpr);
  };
  size();
  addEventListener("resize", size);

  const t0 = performance.now();
  let formed = false;
  const ease = (p) => 1 - Math.pow(1 - p, 3);
  const frame = (now) => {
    if (!canvas.isConnected) return;
    const t = calm ? 9000 : now - t0;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const th = calm ? 0.5 : t * 0.00055;
    const cosT = Math.cos(th), sinT = Math.sin(th);
    // نبضة مزدوجة كيف القلب الحقيقي
    const ph = (t % 1300) / 1300;
    const thump = Math.max(0, Math.sin(ph * Math.PI * 2)) ** 10 + 0.5 * Math.max(0, Math.sin((ph - 0.18) * Math.PI * 2)) ** 10;
    // بعد ما يكمل يتشكل: يصغر شوية ويطلع للفوق باش يخلي بلاصة للكلام
    const settle = ease(Math.min(1, Math.max(0, (t - 3600) / 1400)));
    const S = Math.min(w, h) * 0.3 * (1 - 0.3 * settle) * (formed && !calm ? 1 + 0.09 * thump : 1);
    const cx = w / 2, cy = h * (0.38 - 0.145 * settle);
    for (const p of pts) {
      const k = ease(Math.min(1, Math.max(0, (t - p.delay) / p.dur)));
      const x = p.sx + (p.x - p.sx) * k;
      const y = p.sy + (p.y - p.sy) * k;
      const z = p.sz + (p.z - p.sz) * k;
      const X = x * cosT + z * sinT;
      const Z = -x * sinT + z * cosT;
      const per = 3.2 / (3.2 + Z);
      const px = cx + X * S * per;
      const py = cy - y * S * per;
      const s = p.size * dpr * per * (0.8 + 0.3 * Math.sin(t * 0.003 + p.tw));
      ctx.globalAlpha = Math.min(1, 0.3 + k * 0.7);
      ctx.drawImage(sprites[p.col], px - s * 2, py - s * 2, s * 4, s * 4);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (!formed && t > 3300) {
      formed = true;
      onFormed();
    }
    if (calm && formed) return; // حركة مخففة: يوقف على صورة ثابتة
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function renderHeart(root, g) {
  const scene = el("div", { className: "hrt" });
  const sky = el("div", { className: "rose-sky", ariaHidden: "true" });
  if (!calm) {
    for (let i = 0; i < 20; i++) {
      const s = el("span", { className: "tw", textContent: "✦" });
      s.style.cssText = `left:${rnd(1, 97)}%;top:${rnd(2, 92)}%;font-size:${rnd(0.35, 0.9)}rem;animation-duration:${rnd(1.8, 4.5)}s;animation-delay:${rnd(0, 3)}s`;
      sky.append(s);
    }
    for (let i = 0; i < 8; i++) {
      const f = el("span", { className: "fall" });
      f.style.cssText = `left:${rnd(4, 94)}%;animation-duration:${rnd(7, 14)}s;animation-delay:${rnd(0, 9)}s`;
      sky.append(f);
    }
  }
  const canvas = el("canvas", { className: "hrt-canvas", ariaHidden: "true" });
  const name = el("h1", { className: "hrt-name", textContent: g.to || "My Girl ❤️" });
  const msg = el("p", { className: "rose-msg", lang: "en" });
  const from = el("p", { className: "rose-from", textContent: g.from ? `— ${g.from}` : "" });
  const zone = el("div", { className: "hrt-zone" }, name, msg);
  if (g.from) zone.append(from);
  scene.append(canvas, sky, zone);
  const pols = polaroids(g);
  if (pols) scene.append(pols);
  root.replaceChildren(scene);
  if (pols) watchFades(scene);
  mountMusic(scene);

  // كي يكمل القلب يتشكل: الاسم يشعل، وبعد الرسالة تتكتب حرف حرف
  heartParticles(canvas, () => {
    name.classList.add("in");
    const text = g.msg || "";
    const caret = el("span", { className: "caret", ariaHidden: "true" });
    msg.append(caret);
    let i = 0;
    const type = () => {
      if (!msg.isConnected) return;
      if (i < text.length) {
        caret.before(text[i++]);
        setTimeout(type, text[i - 1] === "\n" ? 380 : rnd(26, 58));
      } else {
        setTimeout(() => caret.remove(), 2500);
        from.classList.add("in");
      }
    };
    setTimeout(type, 900);
  });
}

/* ---------- 📸 طاولة الذكريات ---------- */

function renderDesk(root, g) {
  const desk = el("div", { className: "desk" });
  const head = el("div", { className: "desk-head" },
    el("h1", { textContent: g.ttl || (g.to ? `ذكرياتنا يا ${g.to} 📸` : "ذكرياتنا 📸") }),
    el("p", { textContent: g.ph.length ? "اسحب التصاور كيف ما تحب، واضغط على تصويرة باش تقلبها" : "" }),
  );
  const board = el("div", { className: "desk-board" });
  desk.append(head, board);

  const cells = [[6, 18], [52, 16], [28, 34], [8, 52], [54, 50], [30, 66], [10, 76], [56, 72]]
    .sort(() => Math.random() - 0.5);
  let top = 10;
  g.ph.forEach((p, i) => {
    const pol = el("div", { className: "pol" });
    pol.style.setProperty("--tilt", `${rnd(-7, 7)}deg`);
    const [cx, cy] = cells[i % cells.length];
    pol.style.left = `${cx + rnd(-3, 3)}%`;
    pol.style.top = `${Math.min(74, cy + rnd(-3, 3))}%`;
    const inner = el("div", { className: "pol-in" });
    const front = el("div", { className: "pol-face" },
      el("img", { src: p.d, alt: p.c || "تصويرة", draggable: false }),
      el("div", { className: "lbl", textContent: p.c ? "اضغط باش تقرا ⤵" : "" }));
    const back = el("div", { className: "pol-face pol-back", textContent: p.c || "🤍" });
    inner.append(front, back);
    pol.append(inner);
    board.append(pol);

    // سحب + قلب
    let sx, sy, ox, oy, moved;
    pol.addEventListener("pointerdown", (e) => {
      moved = 0; sx = e.clientX; sy = e.clientY;
      const r = pol.getBoundingClientRect();
      const b = board.getBoundingClientRect();
      ox = r.left - b.left; oy = r.top - b.top;
      pol.style.zIndex = ++top;
      pol.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        moved = Math.max(moved, Math.hypot(dx, dy));
        pol.style.left = `${ox + dx}px`;
        pol.style.top = `${oy + dy}px`;
      };
      const up = () => {
        pol.removeEventListener("pointermove", move);
        pol.removeEventListener("pointerup", up);
        pol.removeEventListener("pointercancel", up);
        if (moved < 8) pol.classList.toggle("flip");
      };
      pol.addEventListener("pointermove", move);
      pol.addEventListener("pointerup", up);
      pol.addEventListener("pointercancel", up);
    });
  });

  if (g.msg) {
    const env = el("button", { className: "desk-env", textContent: "💌 أقرا المكتوب" });
    env.onclick = () => {
      const pop = el("div", { className: "desk-pop" });
      const close = el("button", { className: "desk-close", textContent: "✕", ariaLabel: "سكّر" });
      pop.append(close, letterCard(g));
      close.onclick = () => pop.remove();
      pop.addEventListener("click", (e) => e.target === pop && pop.remove());
      desk.append(pop);
      rainHearts(pop);
    };
    desk.append(env);
  }
  root.replaceChildren(desk);
}

/* ---------- التشغيل ---------- */

const RENDER = {
  cat: renderCat,
  space: renderSpace,
  desk: renderDesk,
  rose: renderRose,
  heart: renderHeart,
  museum: async (root, g) => (await import("./gift-museum.js?v=1")).render(root, g),
};

const render = (g) => (RENDER[g.t] || renderCat)(stage, g);

async function boot() {
  const hash = location.hash.slice(1);

  if (hash === "preview") {
    // بريفيو حي داخل فضاء صنع الهدية
    addEventListener("message", async (e) => {
      if (e.origin === location.origin && e.data?.type === "gift-preview") render(clean(e.data.gift));
    });
    parent.postMessage({ type: "gift-ready" }, location.origin);
    return;
  }

  if (!hash) {
    document.getElementById("boot-text").textContent = "الرابط ناقص… أطلب من صاحبك يبعثلك الرابط الكامل 🤍";
    document.getElementById("boot-text").className = "err";
    return;
  }

  try {
    const g = clean(await unpack(hash));
    const boot = document.getElementById("boot");
    const open = el("button", { className: "open-btn", textContent: "احلّ هديتك 🎁" });
    open.onclick = () => render(g);
    boot.replaceChildren(
      el("div", { className: "boot-gift", ariaHidden: "true", textContent: "🎁" }),
      el("p", { textContent: g.from ? `هدية ليك من ${g.from}` : "هدية ليك" }),
      open,
    );
  } catch {
    document.getElementById("boot-text").textContent = "الرابط مش كامل ولا تقصّ في الثنية… أطلب من صاحبك يبعثهولك مرّة أخرى 🤍";
    document.getElementById("boot-text").className = "err";
  }
}

boot();
