// Gallery filters (software, tag) and date sorting: home, FX and Rig pages.
// To add a project, add a line to PROJECTS, keyed by the page its card links to.
// date is "YYYY-MM" (or "YYYY"); leave it out if unknown, and the project sorts last.
// ongoing: true marks work still in progress, which counts as the most recent.
(function () {
  const PROJECTS = {
    "project-firework.html":       { date: "2026-11", tags: ["fx"], software: ["houdini", "renderman", "nuke"] },
    "project-soap-bubble.html":    { date: "2026-11", tags: ["fx"], software: ["houdini", "nuke"] },
    "project-demo-reel.html":      { date: "2026", tags: ["demoreel"], software: [] },
    "project-mask.html":           { date: "2026-12", tags: ["rig", "internship"], software: ["maya"] },
    "project-car-rig.html":        { date: "2025-11", tags: ["rig"], software: ["maya"] },
    "project-crab.html":           { date: "2026-02", tags: ["modeling", "lookdev", "rig", "animation"], software: ["maya", "substance", "renderman"] },
    "project-beaver.html":         { date: "2026-11", tags: ["fx", "modeling", "lookdev", "rig"], software: ["maya", "houdini"] },
    "project-character-rig.html":  { date: "2026-12", ongoing: true, tags: ["rig"], software: ["maya", "vscode"] },
    "project-auto-rig.html":       { date: "2026-12", ongoing: true, tags: ["rig", "pipeline"], software: ["maya", "vscode", "python"] },
    "project-facial-rig.html":     { date: "2026-11", tags: ["rig"], software: ["maya", "vscode", "python"] },
    "project-spaceship.html":      { date: "2022", tags: ["modeling", "lookdev", "animation"], software: ["blender"] },
    "project-subway-station.html": { date: "2023-01", tags: ["modeling", "lookdev"], software: ["maya"] },
    "project-coffee-grinder.html": { tags: ["modeling", "lookdev"], software: ["maya", "renderman"] },
    "project-rickshaw.html":       { date: "2024-03", tags: ["modeling"], software: ["maya"] },
    "project-concept-art.html":    { tags: ["illustration"], software: ["photoshop"] },
  };

  // [name, logo file] for software; [French, English] for tags.
  const SOFTWARE = {
    maya: ["Maya", "maya.png"], houdini: ["Houdini", "houdini.png"], blender: ["Blender", "blender.png"],
    substance: ["Substance Painter", "substance.png"], renderman: ["RenderMan", "renderman.png"],
    nuke: ["Nuke", "nuke.png"], photoshop: ["Photoshop", "photoshop.png"], vscode: ["VS Code", "vscode.png"], python: ["Python", "python.webp"],
  };
  const TAGS = {
    fx: ["FX", "FX"], rig: ["Rig", "Rig"], modeling: ["Modélisation", "Modeling"],
    lookdev: ["Lookdev", "Lookdev"],
    animation: ["Animation", "Animation"], pipeline: ["Pipeline", "Pipeline"],
    illustration: ["Illustration", "Illustration"], internship: ["Stage", "Internship"],
    demoreel: ["Demo reel", "Demo reel"],
  };

  const bar = document.querySelector(".filters");
  const grid = bar && bar.parentElement.querySelector(".grid");
  if (!bar || !grid) return;

  const cards = [...grid.querySelectorAll(".card")].map((el) => ({
    el, info: PROJECTS[el.getAttribute("href")] || { tags: [], software: [] },
  }));
  const valuesOf = {
    software: (info) => info.software,
    tag: (info) => info.tags,
  };
  // Several choices can be active in each row.
  const selected = { software: new Set(), tag: new Set() };
  let order = "newest";

  const bilingual = (parent, fr, en) => {
    [["fr", fr], ["en", en]].forEach(([lang, text]) => {
      const span = document.createElement("span");
      span.dataset.lang = lang;
      span.textContent = text;
      parent.append(span);
    });
  };

  const button = (className, fr, en, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = className;
    if (fr) bilingual(b, fr, en);
    b.addEventListener("click", onClick);
    return b;
  };

  // Collapsible panel, closed by default.
  const panel = document.createElement("div");
  panel.className = "filter-panel";
  panel.id = "filter-panel";
  panel.hidden = true;

  const toggle = button("tool filter-toggle", "Filtres et tri", "Filter and sort", () => {
    panel.hidden = !panel.hidden;
    reset.hidden = panel.hidden;
    toggle.setAttribute("aria-expanded", !panel.hidden);
  });
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", panel.id);
  const badge = document.createElement("span");
  badge.className = "filter-badge";
  toggle.append(badge);

  const count = document.createElement("span");
  count.setAttribute("aria-live", "polite");
  const reset = button("tool filter-reset", "R\u00e9initialiser", "Reset filters", () => {
    Object.values(selected).forEach((set) => set.clear());
    order = "newest";
    update();
  });
  const status = document.createElement("div");
  status.className = "filter-status";
  reset.hidden = true;
  status.append(toggle, reset, count);
  bar.append(status, panel);

  const addRow = (fr, en) => {
    const row = document.createElement("div");
    row.className = "filter-row";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", en);
    const label = document.createElement("span");
    label.className = "tools-label";
    bilingual(label, fr, en);
    row.append(label);
    panel.append(row);
    return row;
  };

  const addFilterRow = (group, fr, en, options) => {
    const row = addRow(fr, en);
    options.forEach(({ value, names, logo }) => {
      const b = button("tool filter", null, null, () => {
        const set = selected[group];
        if (!set.delete(value)) set.add(value);
        update();
      });
      b.dataset.group = group;
      b.dataset.value = value;
      if (logo) {
        const img = document.createElement("img");
        img.src = "assets/img/tools/" + logo;
        img.alt = "";
        b.append(img);
      }
      bilingual(b, names[0], names[1]);
      row.append(b);
    });
  };

  // Only offer values that at least one project uses.
  const used = (group) => new Set(cards.flatMap((c) => valuesOf[group](c.info)));

  addFilterRow("software", "Logiciel", "Software", Object.entries(SOFTWARE)
    .filter(([key]) => used("software").has(key))
    .map(([value, [name, logo]]) => ({ value, names: [name, name], logo })));
  addFilterRow("tag", "Tag", "Tag", Object.entries(TAGS)
    .filter(([key]) => used("tag").has(key))
    .map(([value, names]) => ({ value, names })));

  const sortRow = addRow("Date", "Date");
  [["newest", "Plus récents", "Newest"], ["oldest", "Plus anciens", "Oldest"]].forEach(([value, fr, en]) => {
    const b = button("tool filter sort", fr, en, () => { order = value; update(); });
    b.dataset.order = value;
    sortRow.append(b);
  });

  // Undated projects stay at the end in both directions.
  const byDate = (a, b) => {
    // "9999" puts ongoing work ahead of any real date.
    const when = (info) => (info.ongoing ? "9999" : info.date);
    const x = when(a.info), y = when(b.info);
    if (!x || !y) return (x ? -1 : 0) + (y ? 1 : 0);
    return order === "newest" ? y.localeCompare(x) : x.localeCompare(y);
  };

  // Within a row any choice matches; a card must satisfy every row in use.
  const matches = (info, choice) =>
    Object.entries(choice).every(([g, set]) => !set.size || valuesOf[g](info).some((v) => set.has(v)));

  function update() {
    let shown = 0;
    [...cards].sort(byDate).forEach(({ el, info }) => {
      grid.append(el);
      el.hidden = !matches(info, selected);
      if (!el.hidden) shown++;
    });
    panel.querySelectorAll(".filter[data-group]").forEach((b) => {
      const { group, value } = b.dataset;
      const on = selected[group].has(value);
      b.setAttribute("aria-pressed", on);
      // Grey out choices that no project could match with the other row.
      b.disabled = !on && !cards.some((c) => matches(c.info, { ...selected, [group]: new Set([value]) }));
    });
    panel.querySelectorAll(".sort").forEach((b) => b.setAttribute("aria-pressed", b.dataset.order === order));
    const active = selected.software.size + selected.tag.size;
    badge.textContent = active || "";
    badge.hidden = !active;
    count.textContent = active ? shown + " / " + cards.length : "";
    reset.disabled = !active && order === "newest";
  }
  update();
})();
