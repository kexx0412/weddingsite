# KONVERT: сайт весільних онлайн-запрошень

Статичний сайт без збірки: HTML + CSS + JS.

## Запуск

```bash
python3 -m http.server 8517
```

Відкрити http://127.0.0.1:8517

## Файли
- `index.html`: головна (герой, можливості, 30 дизайнів, замовлення)
- `invite.html?t=<id>`: живе запрошення з конвертом (`&lang=en` для англійської)
- `js/config.js`: бренд, нік Telegram/Instagram
- `js/i18n.js`: усі тексти UA/EN
- `js/themes.js`: 30 дизайнів (кольори, шрифти, орнаменти) і яке відкриття в кожного (`EXTRA`)
- `js/intros.js` + `css/intros.css`: 15 відкриттів (печатка, завіса, книга, подарунок…)
- `js/fx.js`: пелюстки, сніг, листя, золото, світлячки
- `img/`: фото конверта, сургучної печатки й паперу
- `css/base.css`: обкладинка й телефон; `css/site.css`, `css/invite.css`: сторінки

## Хостинг
GitHub Pages з гілки `main`, домен `weddingsite.website` (файл `CNAME`).
Оновити сайт: `git add -A && git commit -m "..." && git push`.
Папки `_concepts/` і `brand/` у репозиторій не потрапляють (`.gitignore`).
