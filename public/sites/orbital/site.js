// Arrow keys, Page Down and the rocket's controls belong to ORBITAL's own page, so it takes the keyboard once it is there.
export function controls({ root, signal }) {
  const app = root.querySelector("[data-app]");
  const take = () => { if (document.activeElement === document.body) app.contentWindow.focus({ preventScroll: true }); };
  app.addEventListener("load", take, { signal });
  if (app.contentDocument?.readyState === "complete") take();
}
