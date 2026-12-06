# Adrien Schaff — Portfolio

Static portfolio site (HTML/CSS/JS, no build step), hosted with GitHub Pages.

- `index.html` — home (FR/EN toggle, gallery, videos)
- `fx.html`, `rig.html`, `lookdev.html`, `modeling.html` — category pages
- `assets/` — styles, script, images

To add a project image: put it in `assets/img/` and add a `<button><img …></button>` line to the gallery in `index.html`.
To add a YouTube video: add `<div class="video" data-id="VIDEO_ID"><button type="button" aria-label="Play video"></button></div>` inside a `.videos` block.
