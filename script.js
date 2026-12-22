(() => {
  const stage = document.getElementById("stage");
  const status = document.getElementById("status");
  const picks = [...document.querySelectorAll("[data-pick]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timers = [];

  // التليفون يبعد، يقرّب من البطاقة، ومبعد تتحلّ الصفحة
  function tap(announce = true) {
    timers.forEach(clearTimeout);
    timers = [];
    const picked = picks.find((b) => b.getAttribute("aria-pressed") === "true");
    const open = () => {
      stage.dataset.screen = picked.dataset.pick;
      stage.classList.add("open");
      if (announce) status.textContent = `تحلّت صفحة ${picked.textContent}`;
    };
    status.textContent = "";
    if (calm) return open();
    stage.classList.remove("open", "near");
    timers.push(
      setTimeout(() => stage.classList.add("near"), 280),
      setTimeout(open, 760),
      setTimeout(() => stage.classList.remove("near"), 1500)
    );
  }

  picks.forEach((button) =>
    button.addEventListener("click", () => {
      picks.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      tap();
    })
  );
  document.getElementById("tap").addEventListener("click", () => tap());
  tap(false);

  // الاتصال: نورّيو كان اللي معمّر في config.js
  const c = Object.fromEntries(
    Object.entries(window.TAPME || {}).map(([k, v]) => [k, String(v ?? "").trim()])
  );
  const intl = (n) => {
    const digits = n.replace(/\D/g, "").replace(/^00/, "");
    return digits.length === 8 ? `216${digits}` : digits;
  };
  const handle = (s) => encodeURIComponent(s.replace(/^@/, ""));
  const hello = encodeURIComponent("عسلامة، نحب نطلب بطاقة ولا ستيكر NFC.");

  const channels = [
    c.whatsapp && ["WhatsApp", c.whatsapp, `https://wa.me/${intl(c.whatsapp)}?text=${hello}`],
    c.phone && ["تليفون", c.phone, `tel:+${intl(c.phone)}`],
    c.email && ["إيميل", c.email, `mailto:${c.email}`],
    c.instagram && ["Instagram", `@${c.instagram.replace(/^@/, "")}`, `https://www.instagram.com/${handle(c.instagram)}/`],
    c.facebook && ["Facebook", c.facebook, `https://www.facebook.com/${handle(c.facebook)}`],
  ].filter(Boolean);

  if (!channels.length) {
    document.querySelectorAll("[data-needs-contact]").forEach((el) => el.remove());
    return;
  }

  document.getElementById("contact-text").textContent =
    "قلّنا شنوّة مشروعك وشنوّة تحب يتحلّ كي يقرّب الحريف، ونكمّلو الباقي مع بعضنا.";
  const list = document.getElementById("channels");
  for (const [name, value, href] of channels) {
    const a = document.createElement("a");
    a.href = href;
    if (href.startsWith("https:")) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    const label = document.createElement("span");
    label.textContent = name;
    const detail = document.createElement("bdi");
    detail.dir = "ltr";
    detail.textContent = value;
    a.append(label, detail);
    const li = document.createElement("li");
    li.append(a);
    list.append(li);
  }
})();
