// Plays the film while the walk-through loads behind it, then fades one into the other. The tour is about 40 MB, so it loads only when asked for.
const TOUR = "/sites/tevanza-residence/tour/index.html";

export function controls({ root, signal }) {
  const stage = root.querySelector("[data-stage]");
  const film = root.querySelector("video");
  const panel = root.querySelector("[data-loading]");
  const [title, note, bar] = ["title", "note", "bar"].map((n) => panel.querySelector(`[data-load-${n}]`));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let tour, place, from;
  const play = () => (still.matches || document.hidden || stage.dataset.open === "ready" ? film.pause() : film.play().catch(() => {}));
  play();
  still.addEventListener("change", play, { signal });
  document.addEventListener("visibilitychange", play, { signal });

  const show = (k, text) => {
    bar.style.transform = `scaleX(${k})`;
    bar.parentElement.setAttribute("aria-valuenow", Math.round(k * 100));
    note.textContent = text;
  };
  const close = () => {
    tour?.remove();
    tour = null;
    delete stage.dataset.open;
    stage.removeAttribute("style");
    stage.querySelector(".tr-in").inert = false;
    panel.hidden = true;
    play();
    from?.focus({ preventScroll: true });
  };
  const open = () => {
    tour?.remove();
    tour = document.createElement("iframe");
    tour.title = "Tevanza Residence, interactive 3D tour";
    tour.allow = "fullscreen; autoplay";
    tour.src = `${TOUR}#${encodeURIComponent(place)}`;
    stage.dataset.open = "loading";
    stage.querySelector(".tr-in").inert = true;
    panel.hidden = false;
    delete panel.dataset.failed;
    title.textContent = "Opening the tour";
    show(0, "Connecting");
    stage.append(tour);
    scrollTo({ top: 0, behavior: "instant" });
    // The page is locked to the tour's height, so a short phone screen cannot scroll away from it.
    stage.style.height = "calc(100svh - 3.375rem)";
    stage.style.minHeight = "0";
    panel.querySelector("[data-cancel]").focus({ preventScroll: true });
  };

  addEventListener("message", ({ source, origin, data }) => {
    if (!tour || source !== tour.contentWindow || origin !== location.origin || data?.tour !== "tevanza") return;
    if (data.error) {
      panel.dataset.failed = "";
      title.textContent = "The tour could not start";
      note.textContent = "Check your connection and try again. It also needs a browser with 3D graphics turned on.";
    } else if (data.ready) {
      stage.dataset.open = "ready";
      panel.hidden = true;
      play();
      // Walking and driving use the keyboard, so the tour takes focus as soon as it is there.
      tour.contentWindow.focus();
    } else show(data.progress, data.text);
  }, { signal });
  panel.querySelector("[data-cancel]").addEventListener("click", close, { signal });
  panel.querySelector("[data-retry]").addEventListener("click", open, { signal });

  for (const door of root.querySelectorAll("[data-door]")) {
    // Reaching for a door fetches the tour's page and program early. The large files still wait for the click.
    const warm = () => {
      if (navigator.connection?.saveData || document.querySelector(`link[href="${TOUR}"]`)) return;
      document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href: TOUR }));
    };
    door.addEventListener("pointerenter", warm, { signal });
    door.addEventListener("focus", warm, { signal });
    door.addEventListener("click", () => { place = door.dataset.door; from = door; open(); }, { signal });
  }
}
