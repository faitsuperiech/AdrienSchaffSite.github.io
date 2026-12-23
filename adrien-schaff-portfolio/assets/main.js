// Language toggle (FR / EN), remembered between pages
(function () {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  const browser = (navigator.language || "fr").slice(0, 2) === "fr" ? "fr" : "en";
  setLang(saved || browser);

  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.set));
  });

  function setLang(lang) {
    root.lang = lang;
    document.querySelectorAll(".lang-toggle button").forEach((b) =>
      b.classList.toggle("active", b.dataset.set === lang)
    );
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }
})();

// Mobile menu
(function () {
  const btn = document.querySelector(".menu-btn");
  const links = document.querySelector(".nav-links");
  if (btn && links) btn.addEventListener("click", () => links.classList.toggle("open"));
})();

// YouTube: load the player only when clicked (faster page, no tracking until play)
document.querySelectorAll(".video[data-id]").forEach((el) => {
  const id = el.dataset.id;
  if (!el.style.backgroundImage) el.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  el.querySelector("button").addEventListener("click", () => {
    el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
      title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  });
});

// Lightbox for project images
(function () {
  const items = [...document.querySelectorAll(".shot")];
  if (!items.length) return;
  const box = document.querySelector(".lightbox");
  const img = box.querySelector("img");
  let i = 0;
  const show = (n) => {
    i = (n + items.length) % items.length;
    const src = items[i].querySelector("img");
    img.src = src.src; img.alt = src.alt;
  };
  items.forEach((b, n) => b.addEventListener("click", () => { show(n); box.classList.add("open"); }));
  box.querySelector(".lb-close").onclick = () => box.classList.remove("open");
  box.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(i - 1); };
  box.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(i + 1); };
  box.addEventListener("click", (e) => { if (e.target === box) box.classList.remove("open"); });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") box.classList.remove("open");
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();

// Project cards: play the YouTube video muted while hovered
(function () {
  const canHover = window.matchMedia("(hover: hover)").matches;
  if (!canHover) return;
  document.querySelectorAll(".card[data-video]").forEach((card) => {
    const id = card.dataset.video;
    let timer, wrap;
    card.addEventListener("mouseenter", () => {
      timer = setTimeout(() => {
        wrap = document.createElement("div");
        wrap.className = "hover-video";
        wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&modestbranding=1&rel=0&playsinline=1"
          allow="autoplay; encrypted-media" tabindex="-1" title=""></iframe>`;
        card.insertBefore(wrap, card.querySelector(".badge"));
        card.classList.add("playing");
        // fade in once the player has had time to start
        setTimeout(() => wrap && wrap.classList.add("ready"), 700);
      }, 150);
    });
    card.addEventListener("mouseleave", () => {
      clearTimeout(timer);
      card.classList.remove("playing");
      if (wrap) { wrap.remove(); wrap = null; }
    });
  });
})();

// Project cards with a local video file: play it muted while hovered
document.querySelectorAll(".card[data-mp4]").forEach((card) => {
  const v = document.createElement("video");
  v.className = "hover-mp4";
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
  v.src = card.dataset.mp4;
  card.insertBefore(v, card.querySelector(".card-info"));
  card.addEventListener("mouseenter", () => {
    v.currentTime = 0;
    const p = v.play();
    if (p) p.then(() => card.classList.add("playing")).catch(() => {});
  });
  card.addEventListener("mouseleave", () => { v.pause(); card.classList.remove("playing"); });
});

// Category tags become links to hidden category pages (not in the top menu)
(function () {
  const pages = {
    "fx": "fx.html", "rig": "rig.html", "lookdev": "lookdev.html",
    "modeling": "modeling.html", "modélisation": "modeling.html",
    "illustration": "illustration.html",
    "generalist": "generalist.html", "généraliste": "generalist.html",
  };
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".card-cat").forEach((cat) => {
    // text is duplicated per language: use the English span when present
    const en = cat.querySelector('[data-lang="en"]');
    const label = (en ? en.textContent : cat.textContent).trim();
    const parts = label.split("·").map((p) => p.trim());
    const frag = document.createDocumentFragment();
    const fr = cat.querySelector('[data-lang="fr"]');
    const frParts = fr ? fr.textContent.split("·").map((p) => p.trim()) : parts;
    let any = false;
    const build = (list, lang) => {
      const wrap = document.createElement("span");
      wrap.dataset.lang = lang;
      list.forEach((p, i) => {
        if (i) wrap.append(" · ");
        const target = pages[p.toLowerCase()];
        if (target && target !== here) {
          const a = document.createElement("a");
          a.className = "tag-link"; a.href = target; a.textContent = p;
          a.addEventListener("click", (e) => e.stopPropagation());
          wrap.append(a); any = true;
        } else wrap.append(p);
      });
      return wrap;
    };
    if (!en) return;
    const f = build(frParts, "fr"), e = build(parts, "en");
    if (any) cat.replaceChildren(f, e);
  });
})();

// Home page: demo reel as a silent looping background + pop-up player with sound
(function () {
  const bg = document.querySelector(".hero-video");
  if (!bg) return;
  const pause = document.querySelector(".hero-pause");
  const dialog = document.querySelector(".reel-dialog");
  const reel = dialog.querySelector("video");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (navigator.connection && navigator.connection.saveData);
  let wanted = !calm;

  const icon = () => { pause.textContent = bg.paused ? "\u25B6" : "\u275A\u275A"; };
  const loops = bg.dataset.src.split(" ");
  let current = 0;
  bg.addEventListener("ended", () => {
    current = (current + 1) % loops.length;
    bg.src = loops[current];
    play();
  });
  const play = () => {
    if (!bg.getAttribute("src")) bg.src = loops[current];
    bg.muted = true;
    const p = bg.play();
    if (p) p.catch(() => {});
  };
  bg.addEventListener("play", icon);
  bg.addEventListener("pause", icon);
  pause.addEventListener("click", () => { wanted = bg.paused; if (wanted) play(); else bg.pause(); });
  if (wanted) play();
  icon();

  document.querySelectorAll("[data-reel]").forEach((btn) => btn.addEventListener("click", () => {
    bg.pause();
    if (reel.getAttribute("src") !== btn.dataset.reel) {
      reel.poster = btn.dataset.poster;
      reel.src = btn.dataset.reel;
    }
    dialog.showModal();
    const p = reel.play();
    if (p) p.catch(() => {});
  }));
  dialog.querySelector(".reel-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { reel.pause(); if (wanted) play(); });
})();