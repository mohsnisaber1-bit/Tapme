# Tapme

متجر بالدارجة التونسية لبطاقات NFC وتقييم Google: https://mohsnisaber1-bit.github.io/Tapme/

صفحة ثابتة على GitHub Pages، ما فيها لا تنصيب ولا build. الكوموندات توصل على WhatsApp.

- `config.js`: النومرو، المنتوجات، الأسوام، وآراء الحرفاء. هوني تبدّل أغلب الحاجات.
- `index.html`: النصوص. السوم مكتوب زادة في زر أول الصفحة وفي الوصف (`25 دينار`).
- `styles.css`: الألوان والشكل.
- `script.js`: السلّة، الكوموند، وباقي التفاعل.
- `scene.js`: البطاقات والتليفون الثلاثي الأبعاد. تصاور المنتوجات في `assets/` خارجة منّو.
- `assets/vendor/three.js`: نسخة مصغّرة من three.js 0.188.0 (tree-shaken بـ esbuild).
- كي تبدّل `styles.css` ولا `script.js`، زيد رقم `?v=` في `index.html` باش الناس ياخذو النسخة الجديدة طول.

باش تشوفو على جهازك: `python3 -m http.server 8000` ومبعد حلّ `http://localhost:8000`.
