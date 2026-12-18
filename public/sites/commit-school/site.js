/* Commit School interactive commit timeline, syllabus phase filter, 15-minute checklist and application form. */
export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, t, f) => el?.addEventListener(t, f, { signal });

  /* Home: interactive git-commit milestone picker */
  const raw = root.querySelector("[data-commits]");
  if (raw) {
    const commits = JSON.parse(raw.textContent);
    const tabs = all("[data-commit]");
    const cstack = $("[data-cstack]");
    const cbody = $("[data-cbody]");
    const cship = $("[data-cship]");
    tabs.forEach((btn) =>
      on(btn, "click", () => {
        const item = commits.find((c) => c.id === btn.dataset.commit);
        if (!item) return;
        tabs.forEach((b) => b.setAttribute("aria-selected", b === btn));
        cstack.textContent = item.stack;
        cbody.textContent = item.body;
        cship.textContent = item.ship;
      }),
    );
  }

  /* Syllabus: phase filter */
  const syl = $("[data-syl]");
  if (syl) {
    const tabs = all("[data-phase]");
    const items = all("[data-pitem]");
    tabs.forEach((btn) =>
      on(btn, "click", () => {
        const p = btn.dataset.phase;
        tabs.forEach((b) => b.setAttribute("aria-selected", b === btn));
        items.forEach((el) => {
          el.hidden = p !== "all" && el.dataset.pitem !== p;
        });
      }),
    );
  }

  /* Campus: 15-minute debugging checklist */
  const dbg = $("[data-debug]");
  if (dbg) {
    const boxes = all("[data-debug] input[type='checkbox']");
    const msg = $("[data-debugmsg]");
    const update = () => {
      const done = boxes.filter((b) => b.checked).length;
      msg.textContent =
        done === boxes.length
          ? "Ready to message a mentor — they will reply within the hour."
          : `${done} of ${boxes.length} checked — finish these before pinging.`;
    };
    boxes.forEach((b) => on(b, "change", update));
  }

  /* Apply: concept form confirmation */
  const form = $("[data-apply]");
  if (form) {
    const msg = $("[data-applymsg]");
    on(form, "submit", (e) => {
      e.preventDefault();
      const name = (form.name.value || "friend").trim().split(" ")[0];
      const exp = form.querySelector("[name='exp']:checked")?.value || "A little";
      const mode = form.querySelector("[name='mode']:checked")?.value || "Both";
      msg.hidden = false;
      msg.textContent = `Thanks, ${name}. Noted (${exp.toLowerCase()} coding, joining ${mode.toLowerCase()}). This is a concept website, so nothing was submitted.`;
    });
  }

  void page;
}
