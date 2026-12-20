// Chapter controls stay usable while the model loads, including on devices without WebGL.
export function tour(section, labels, signal, stills = []) {
  const chapters = [...section.querySelectorAll("[data-room], [data-ch]")];
  const pin = section.firstElementChild;
  const stage = pin.querySelector("[data-set], [data-stage]");
  const photo = stage.querySelector("[data-still]");
  const nav = document.createElement("nav");
  nav.className = "scene-tour";
  nav.setAttribute("aria-label", "Scene chapters");
  nav.innerHTML = '<button type="button">←</button><span aria-live="polite"></span><button type="button">→</button>';
  pin.append(nav);
  const [prev, next] = nav.querySelectorAll("button");
  const caption = nav.querySelector("span");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = -1;
  const fallback = () => {
    if (stage.dataset.three !== "none" || !stills[current]) return;
    photo.src = stills[current];
    photo.alt = labels[current];
  };
  const observer = new MutationObserver(fallback);
  observer.observe(stage, { attributes: true, attributeFilter: ["data-three"] });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  const update = () => {
    const rect = section.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)));
    const index = Math.round(progress * (labels.length - 1));
    nav.style.setProperty("--position", progress.toFixed(4));
    if (index === current) return;
    current = index;
    fallback();
    chapters.forEach((chapter, i) => {
      chapter.inert = i !== index;
      chapter.classList.toggle("on", i === index);
    });
    caption.textContent = labels[index];
    for (const [button, step] of [[prev, -1], [next, 1]]) {
      const label = labels[index + step];
      button.disabled = !label;
      button.title = label || "";
      button.setAttribute("aria-label", (step < 0 ? "Previous" : "Next") + (label ? ", " + label : " chapter"));
    }
  };
  const seek = step => {
    const rect = section.getBoundingClientRect();
    const top = scrollY + rect.top + (current + step) / (labels.length - 1) * (rect.height - innerHeight);
    scrollTo({ top, behavior: motion.matches ? "instant" : "smooth" });
  };
  prev.addEventListener("click", () => seek(-1), { signal });
  next.addEventListener("click", () => seek(1), { signal });
  window.addEventListener("resize", update, { signal });
  window.addEventListener("scroll", update, { passive: true, signal });
  signal.addEventListener("abort", () => nav.remove(), { once: true });
  section.classList.add("live");
  update();
}
