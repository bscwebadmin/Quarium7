# Quarium7

Jekyll source for quarium7.com (hosted on CloudCannon).

- `_pages/index.html` – the one-page site
- `_layouts/`, `_includes/` – page shell, head, nav, footer
- `assets/` – stylesheet, script, fonts, images and video (all served as separate, cacheable files)
- `404.html` – standalone lightweight error page; keep it free of the site layout and media
- `favicon.ico`, `apple-touch-icon*.png`, `touch-icon.png` – site icons, served from the root

Build locally with `bundle install` then `bundle exec jekyll serve`.

Do not embed media in HTML as base64; put files in `assets/` and link to them.
