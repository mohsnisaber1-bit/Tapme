# Tapme

متجر بالدارجة التونسية لبطاقات NFC وتقييم Google: https://mohsnisaber1-bit.github.io/Tapme/

صفحة ثابتة على GitHub Pages، ما فيها لا تنصيب ولا build. الكوموندات توصل على WhatsApp.

- `config.js`: النومرو، المنتوجات، الأسوام (زادة سوم البطاقة المصمّمة `custom`)، وآراء الحرفاء. هوني تبدّل أغلب الحاجات.
- `index.html`: النصوص. السوم مكتوب زادة في زر أول الصفحة وفي الوصف (`25 دينار`).
- `styles.css`: الألوان والشكل.
- `script.js`: السلّة، الكوموند، وباقي التفاعل.
- `design.html` و `design.js` و `design.css`: فضاء الحريف. التصاميم تتسجّل في تليفون الحريف (localStorage)، والتصميم يوصل في ميساج الكوموند كرابط.
- `art.js`: النماذج ورسم البطاقات. باش تزيد نموذج، زيد `make({...})` في `TEMPLATES`.
- `shared.js`: السلّة والتصاميم، مشتركين بين الصفحتين.
- `assets/tapme-qr.svg` و `assets/tapme-qr.png`: الـ QR متاع الموقع، للطباعة والنشر. إذا يتبدّل رابط الموقع، يلزم QR جديد.
- `scene.js`: البطاقات والتليفون الثلاثي الأبعاد. تصاور المنتوجات في `assets/` خارجة منّو.
- **الهدايا الرقمية (بلاش، كيف giftvera أما مجاني):** `gifts.html` صفحة التصاميم، `gift-maker.html` و `gift-maker.js` فضاء الصنع، `gift.html` و `gift.js` و `gift.css` صفحة الهدية (قطّوس، كون، طاولة ذكريات)، `gift-museum.js` المتحف 3D، و `gift-codec.js` الكوداج. الهدية الكل (كلام + تصاور مضغوطين) تتسجّل **في الرابط نفسه** (`gift.html#...`)، يعني من غير سيرفر ومن غير ما نشوفو هدايا الناس. أغلفة التصاميم في `assets/gift-*.jpg`.
- **البودكاست: «قلبي في تونس»** — `podcast.html` فيه المشغّل والفصول والكلام الكل مكتوب. الصوت في `assets/podcast/ep1.mp3`، والغلاف `assets/podcast-cover.jpg`، والسيناريو في `podcast/script.md` (الحلقة 2: `podcast/script-ep2.md`، الصوت `assets/podcast/ep2.mp3`، الغلاف `assets/podcast-cover-2.jpg`). الحلقات كلها معرّفة في `EPISODES` وسط `podcast.html`. الحلقة 3 (حوار مع ضيفة، كيف البودكاستات الحوارية): `podcast/script-ep3.md`، الصوت `assets/podcast/ep3.mp3`، الغلاف `assets/podcast-cover-3.jpg`. باش تزيد حلقة، حطّ الملف في `assets/podcast/` وحدّث الأوقات في `data-at` (الفصول) و`data-from` / `data-to` (النصوص).
- `assets/vendor/three.js`: نسخة مصغّرة من three.js 0.188.0 (tree-shaken بـ esbuild).
- كي تبدّل ملف CSS ولا JS، زيد رقم `?v=` في الملفات الكل (`grep -rn "v=3"`) باش الناس ياخذو النسخة الجديدة طول.

باش تشوفو على جهازك: `python3 -m http.server 8000` ومبعد حلّ `http://localhost:8000`.
