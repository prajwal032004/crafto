// Plays the film, then swaps it for the walk-through. The tour is about 30 MB, so it loads only when asked for.
export function controls({ root, signal }) {
  const stage = root.querySelector("[data-stage]");
  const film = root.querySelector("video");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const play = () => (still.matches || document.hidden || stage.dataset.open ? film.pause() : film.play().catch(() => {}));
  play();
  still.addEventListener("change", play, { signal });
  document.addEventListener("visibilitychange", play, { signal });

  for (const door of root.querySelectorAll("[data-door]"))
    door.addEventListener("click", () => {
      const tour = document.createElement("iframe");
      tour.title = "Tevanza Residence, interactive 3D tour";
      tour.allow = "fullscreen; autoplay";
      tour.src = `/sites/tevanza-residence/tour/index.html#${encodeURIComponent(door.dataset.door)}`;
      // Walking and driving use the keyboard, so the tour takes focus as soon as it is there.
      tour.addEventListener("load", () => tour.contentWindow.focus());
      stage.dataset.open = "true";
      stage.querySelector(".tr-in").inert = true;
      stage.append(tour);
      scrollTo({ top: 0, behavior: "instant" });
      // The page is locked to the tour's height, so a short phone screen cannot scroll away from it.
      stage.style.height = "calc(100svh - 3.375rem)";
      stage.style.minHeight = "0";
      play();
    }, { signal });
}
