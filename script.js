const detailBase = "project/?id=";
const projects = [
  ["VIVID", "vivid", "Revisiting community memories with AI.", "human–AI interaction · participatory design", "2026", "Human–AI co-creation", ["Design", "Research"]],
  ["COSMIC 1001", "cosmic-1001", "A generative AI installation about space exploration futures, exhibited at ACM Multimedia 2026 in Rio de Janeiro.", "Interactive art · generative AI · space exploration", "2026", "Speculative futures · space exploration", ["Art", "Design"]],
  ["How Community Feedback Affects Vibe Coding Creative Processes", "community-feedback-vibe-coding", "A bounded workflow for turning community feedback into AI-mediated app revisions.", "HCI · vibe coding · community feedback", "2027", "Human–AI co-creation · collaborative iteration", ["Research"]],
  ["Sketches as Previews: How Humans Sketch Visual Representations for Videos", "sketches-as-previews", "How people turn videos into storyboard-style visual previews.", "HCI · visual representation · video previews", "2027", "Visual communication · collaborative evaluation", ["Research"]],
  ["PoopSlaves", "poopslaves", "Speculative VR system.", "VR · interaction · research", "2025", "Speculative systems", ["Design", "Research"]],
  ["Value Machine", "value-machine", "Participatory art-market critique.", "installation · authorship · participation", "2025", "Authorship · cultural value", ["Art", "Design"]],
  ["Drown in Algae", "drown-in-algae", "Ecological witnessing.", "bio-art · coastal ecology · installation", "2025", "Ecology · environmental value", ["Art", "Design"]],
  ["Plantiever’s Illusion", "plantievers-illusion", "Moving-image installation.", "film · installation · cultural symbols", "2024", "Cultural symbols · memory", ["Art"]],
  ["Fetorium", "fetorium", "Perceiving smell without physical odor.", "interactive installation · experimental media art", "2024", "Olfaction · perception", ["Art", "Design"]],
  ["Plated Fantasies", "plated-fantasies", "Reframing food perception.", "sensory interaction · perception", "2024", "Food · sensory experience", ["Art", "Design"]],
  ["Closet X", "closet-x", "AI wardrobe interface.", "UX · AI recognition · virtual try-on", "2024", "AI · wardrobe", ["Design", "Research"]],
  ["Navigating the Past", "navigating-the-past", "Urban memory in augmented reality.", "AR · heritage · urban experience", "2024", "Urban memory · heritage", ["Design", "Research"]],
  ["Feeding Fear / PEEEP", "feeding-fear", "Experimental moving image.", "video art · social psychology", "2023", "Fear · social psychology", ["Art"]],
  ["The Forbidden Hue", "forbidden-hue", "Heritage through virtual play.", "VR game · heritage · narrative", "2023", "Heritage · narrative", ["Art", "Design"]]
];
window.portfolioProjects = projects;


const grid = document.querySelector(".work-grid");
if (grid) {
  const cards = [];
  projects.forEach(([title, slug, copy, medium, year], index) => {
    const card = document.createElement("a");
    card.className = `project project-${index + 1}${slug === "sketches-as-previews" ? " project--contained" : ""}${slug === "cosmic-1001" ? " project--cosmic-cover" : ""}`;
    card.href = detailBase + slug;
    const extension = slug === "closet-x" || slug === "drown-in-algae" ? "jpg" : "webp";
    const imageName = slug === "vivid" ? "vivid-cover-20261105.png" : slug === "community-feedback-vibe-coding" ? "community-feedback-vibe-coding-20261022.webp" : `${slug}.${extension}`;
    const cover = slug === "cosmic-1001"
      ? `<img src="assets/projects/cosmic-1001/cover-orbit-station.webp?v=single-cover-20261210" alt="${title}" loading="eager">`
      : `<img src="assets/projects/${imageName}?v=white-covers-20261027" alt="${title}" loading="${index < 3 ? "eager" : "lazy"}">`;
    card.innerHTML = `${cover}<span class="meta"><strong>${title}</strong><span class="description">${copy}</span><span class="category">${medium}</span><span class="year">${year}</span></span>`;
    cards.push(card);
  });

  const columnCount = () => matchMedia("(max-width: 700px)").matches ? 2 : 3;
  let layoutSignature = "";
  const arrangeCards = () => {
    const count = columnCount();
    if (!grid.clientWidth) return;
    const style = getComputedStyle(grid);
    const gap = parseFloat(style.columnGap) || 0;
    const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const width = (grid.clientWidth - padding - gap * (count - 1)) / count;
    const heights = cards.map((_, index) => {
      switch (index % 6) {
        case 1: return width * 4 / 5;
        case 2: case 4: return width;
        case 3: return width * 4 / 3;
        default: return width * 5 / 4;
      }
    });
    const columns = Array.from({length:count}, () => []);
    const total = column => column.reduce((sum, index) => sum + heights[index], 0) + gap * Math.max(0, column.length - 1);
    const score = groups => {
      const totals = groups.map(total);
      const mean = totals.reduce((sum, value) => sum + value, 0) / count;
      return [Math.max(...totals) - Math.min(...totals), totals.reduce((sum, value) => sum + (value - mean) ** 2, 0)];
    };
    const compare = (a, b) => a[0] - b[0] || a[1] - b[1];
    [...cards.keys()].sort((a, b) => heights[b] - heights[a] || a - b).forEach(index => {
      const target = columns.reduce((best, column, i) => total(column) < total(columns[best]) ? i : best, 0);
      columns[target].push(index);
    });
    columns.forEach(column => column.sort((a, b) => a - b));
    let improved = true;
    while (improved) {
      improved = false;
      let bestScore = score(columns);
      let bestMove = null;
      for (let a = 0; a < count; a++) for (const index of columns[a]) {
        if (columns[a].length <= 1) continue;
        for (let b = 0; b < count; b++) if (a !== b) {
          const candidate = columns.map(column => column.slice());
          candidate[a] = candidate[a].filter(item => item !== index);
          candidate[b].push(index);
          const candidateScore = score(candidate);
          if (compare(candidateScore, bestScore) < 0) { bestScore = candidateScore; bestMove = ["move", a, b, index]; }
        }
      }
      for (let a = 0; a < count; a++) for (let b = a + 1; b < count; b++) {
        for (const first of columns[a]) for (const second of columns[b]) {
          const candidate = columns.map(column => column.slice());
          candidate[a] = candidate[a].map(item => item === first ? second : item);
          candidate[b] = candidate[b].map(item => item === second ? first : item);
          const candidateScore = score(candidate);
          if (compare(candidateScore, bestScore) < 0) { bestScore = candidateScore; bestMove = ["swap", a, b, first, second]; }
        }
      }
      if (bestMove) {
        const [kind, a, b, first, second] = bestMove;
        if (kind === "move") { columns[a] = columns[a].filter(item => item !== first); columns[b].push(first); }
        else {
          columns[a] = columns[a].map(item => item === first ? second : item);
          columns[b] = columns[b].map(item => item === second ? first : item);
        }
        columns.forEach(column => column.sort((x, y) => x - y));
        improved = true;
      }
    }
    const signature = columns.map(column => column.join(",")).join("|");
    if (signature === layoutSignature) return;
    grid.replaceChildren(...columns.map(indices => {
      const column = document.createElement("div");
      column.className = "project-column";
      indices.forEach(index => column.append(cards[index]));
      return column;
    }));
    layoutSignature = signature;
  };
  arrangeCards();
  addEventListener("resize", arrangeCards);

  let activeProject = null;
  let pointerAction = false;
  document.addEventListener("pointerdown", () => { pointerAction = true; });
  document.addEventListener("keydown", () => { pointerAction = false; });
  const positionMeta = (card, x, y) => {
    const meta = card.querySelector(".meta");
    const rect = meta.getBoundingClientRect();
    let left = x + 16;
    let top = y + 16;
    if (left + rect.width > innerWidth - 12) left = x - rect.width - 16;
    if (top + rect.height > innerHeight - 12) top = y - rect.height - 16;
    meta.style.left = `${Math.max(12, left)}px`;
    meta.style.top = `${Math.max(12, top)}px`;
  };
  grid.addEventListener("pointerover", (event) => {
    const card = event.target.closest(".project");
    if (!card) return;
    activeProject?.classList.remove("is-active");
    activeProject = card;
    card.classList.add("is-active");
    positionMeta(card, event.clientX, event.clientY);
  });
  grid.addEventListener("pointermove", (event) => {
    if (activeProject) positionMeta(activeProject, event.clientX, event.clientY);
  });
  grid.addEventListener("pointerout", (event) => {
    const card = event.target.closest(".project");
    if (card && !card.contains(event.relatedTarget)) {
      card.classList.remove("is-active");
      if (activeProject === card) activeProject = null;
    }
  });
  grid.addEventListener("focusin", (event) => {
    const card = event.target.closest(".project");
    if (!card || pointerAction || !event.target.matches(":focus-visible")) return;
    card.classList.add("is-active");
    const rect = card.getBoundingClientRect();
    positionMeta(card, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
  grid.addEventListener("focusout", (event) => {
    const card = event.target.closest(".project");
    if (card && !card.contains(event.relatedTarget)) card.classList.remove("is-active");
  });
}

const cursor = document.querySelector(".cursor");
if (cursor && matchMedia("(pointer:fine)").matches) {
  addEventListener("pointermove", event => {
    cursor.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    cursor.classList.add("show");
    cursor.classList.toggle("is-action", Boolean(event.target.closest("a,button,summary")));
  });
  document.documentElement.addEventListener("mouseleave", () => cursor.classList.remove("show"));
} else if (cursor) {
  const interactive = "a,button,summary,[role='button'],input,select,textarea,label[for]";
  let touchActive = false;
  let hideTimer = 0;

  addEventListener("touchstart", event => {
    const touch = event.touches[0];
    if (!touch || !event.target.closest(interactive) || event.target.closest(".work-table")) return;
    clearTimeout(hideTimer);
    touchActive = true;
    cursor.style.transform = `translate3d(${touch.clientX}px,${touch.clientY}px,0)`;
    cursor.classList.add("show", "is-action", "is-touch");
  }, {passive:true});

  addEventListener("touchmove", event => {
    const touch = event.touches[0];
    if (!touchActive || !touch) return;
    cursor.style.transform = `translate3d(${touch.clientX}px,${touch.clientY}px,0)`;
  }, {passive:true});

  const releaseTouch = () => {
    if (!touchActive) return;
    touchActive = false;
    hideTimer = setTimeout(() => cursor.classList.remove("show", "is-action", "is-touch"), 90);
  };
  addEventListener("touchend", releaseTouch, {passive:true});
  addEventListener("touchcancel", releaseTouch, {passive:true});
}

// Mouse users preview certificates on hover; native tap and keyboard toggles remain available.
for (const details of document.querySelectorAll('.award-certificate')) {
  let hoverTimer;
  const schedule = (open, delay) => {
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => { details.open = open; }, delay);
  };
  details.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') schedule(true, 90);
  });
  details.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') schedule(false, 120);
  });
  details.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) details.open = true;
  });
  details.addEventListener('focusout', event => {
    if (!details.contains(event.relatedTarget)) details.open = false;
  });
  details.querySelector('summary').addEventListener('click', event => {
    if (event.pointerType === 'mouse') event.preventDefault();
  });
}
