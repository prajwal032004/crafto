/* Bytehook interactive terminal, SDK tabs, HMAC verifier, log replay and pricing slider. */
export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, t, f) => el?.addEventListener(t, f, { signal });

  /* Home: live terminal dispatch simulator */
  const sim = $("[data-sim]");
  if (sim) {
    const out = $("[data-out]");
    const fire = $("[data-fire]");
    let count = 71;
    on(fire, "click", () => {
      count += 1;
      const id = `evt_${count}c9`;
      const lines = [
        `<p><span class="m">$</span> bytehook send order.paid --id ${id}</p>`,
        `<p><span class="g">queued</span>  ${id}  3 endpoints signed</p>`,
        `<p><span class="g">200</span>     36 ms    shop.example/hooks</p>`,
        `<p><span class="g">200</span>     51 ms    ledger.example/events</p>`,
        `<p><span class="a">retry</span>   502 → attempt 2 in 2s (mailer.example)</p>`,
        `<p><span class="g">200</span>     74 ms    mailer.example/hooks (3 / 3 delivered)</p>`,
      ];
      out.innerHTML = lines.slice(0, 2).join("");
      fire.disabled = true;
      lines.slice(2).forEach((line, i) => {
        setTimeout(() => {
          if (signal.aborted) return;
          out.insertAdjacentHTML("beforeend", line);
          if (i === lines.length - 3) fire.disabled = false;
        }, (i + 1) * 320);
      });
    });

    const raw = root.querySelector("[data-snippets]");
    if (raw) {
      const snippets = JSON.parse(raw.textContent);
      const tabs = all("[data-lang]");
      const code = $("[data-code]");
      const inst = $("[data-install]");
      const copy = $("[data-copy]");
      tabs.forEach((btn) =>
        on(btn, "click", () => {
          const item = snippets[btn.dataset.lang];
          if (!item) return;
          tabs.forEach((b) => b.setAttribute("aria-selected", b === btn));
          code.textContent = item.code;
          inst.textContent = item.lang;
        }),
      );
      on(copy, "click", async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = "Copied";
          setTimeout(() => {
            if (!signal.aborted) copy.textContent = "Copy";
          }, 1400);
        } catch {
          copy.textContent = "Ready";
        }
      });
    }
  }

  /* Quickstart: live Web Crypto HMAC-SHA256 verifier */
  const verify = $("[data-verify]");
  if (verify) {
    const out = $("[data-sigout]");
    const copySig = $("[data-copy-sig]");
    const compute = async () => {
      const ts = Math.floor(Date.now() / 1000);
      const msg = `${ts}.${verify.body.value}`;
      let hex = "demo_signature";
      try {
        const enc = new TextEncoder();
        const key = await crypto.subtle.importKey(
          "raw",
          enc.encode(verify.secret.value || "secret"),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["sign"],
        );
        const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
        hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch {
        /* fallback when subtle crypto unavailable */
      }
      if (!signal.aborted) {
        out.textContent = `X-Bytehook-Timestamp: ${ts}\nX-Bytehook-Signature: v1=${hex.slice(0, 48)}`;
      }
    };
    on(verify, "input", compute);
    compute();
    on(copySig, "click", async () => {
      try {
        await navigator.clipboard.writeText(out.textContent);
        copySig.textContent = "Copied";
        setTimeout(() => {
          if (!signal.aborted) copySig.textContent = "Copy header";
        }, 1400);
      } catch {
        /* ignore */
      }
    });
  }

  /* Logs: filter & replay simulator */
  const logs = $("[data-logs]");
  if (logs) {
    const events = JSON.parse(root.querySelector("[data-events]").textContent);
    const buttons = all("[data-ev]");
    const did = $("[data-did]");
    const dtopic = $("[data-dtopic]");
    const dend = $("[data-dend]");
    const dstat = $("[data-dstat]");
    const dpay = $("[data-dpay]");
    const dmsg = $("[data-dmsg]");
    const replay = $("[data-replay]");
    let current = events[0];

    const show = (ev) => {
      current = ev;
      buttons.forEach((b) => b.setAttribute("aria-current", b.dataset.ev === ev.id));
      did.textContent = ev.id;
      dtopic.textContent = ev.topic;
      dend.textContent = `${ev.endpoint} · ${ev.latency}`;
      dstat.textContent = `Status ${ev.status} — ${ev.attempts}`;
      dpay.textContent = ev.payload;
      dmsg.textContent = "";
    };

    buttons.forEach((b) =>
      on(b, "click", () => {
        const ev = events.find((x) => x.id === b.dataset.ev);
        if (ev) show(ev);
      }),
    );

    all("[data-filter]").forEach((f) =>
      on(f, "click", () => {
        const mode = f.dataset.filter;
        all("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", x === f));
        buttons.forEach((b) => {
          const ev = events.find((x) => x.id === b.dataset.ev);
          const ok =
            mode === "all" ||
            (mode === "200" && ev.status === 200) ||
            (mode === "retry" && ev.status !== 200);
          b.parentElement.hidden = !ok;
        });
      }),
    );

    on(replay, "click", () => {
      replay.disabled = true;
      dmsg.textContent = "Replaying payload with fresh signature...";
      setTimeout(() => {
        if (signal.aborted) return;
        current.status = 200;
        current.latency = "41 ms";
        current.attempts = "replayed · 200 OK";
        const btn = buttons.find((b) => b.dataset.ev === current.id);
        if (btn) {
          const pill = btn.querySelector("[data-st]");
          pill.textContent = "200";
          pill.className = "bh-code-pill ok";
          btn.querySelector("[data-att]").textContent = current.attempts;
        }
        show(current);
        dmsg.textContent = "Delivered 200 OK in 41 ms (simulated).";
        replay.disabled = false;
      }, 450);
    });
  }

  /* Pricing slider */
  const vol = $("[data-vol]");
  if (vol) {
    const out = $("[data-vol-out]");
    const name = $("[data-plan-name]");
    const cost = $("[data-plan-cost]");
    const note = $("[data-plan-note]");
    const update = () => {
      const n = Number(vol.value);
      out.textContent = n.toLocaleString("en-IN");
      if (n <= 5000) {
        name.textContent = "Free Plan";
        cost.textContent = "₹0";
        note.textContent = "per month · up to 5,000 events";
      } else if (n <= 500000) {
        name.textContent = "Pro Plan";
        cost.textContent = "₹1,900";
        note.textContent = "per month · up to 500,000 events";
      } else {
        const extra = Math.ceil((n - 500000) / 100000) * 350;
        name.textContent = "Scale Plan";
        cost.textContent = `₹${(1900 + extra).toLocaleString("en-IN")}`;
        note.textContent = `per month · ${n.toLocaleString("en-IN")} events`;
      }
    };
    on(vol, "input", update);
    update();
  }

  /* Start: sandbox API key generator */
  const form = $("[data-keygen]");
  if (form) {
    const out = $("[data-keyout]");
    const kval = $("[data-kval]");
    const sval = $("[data-sval]");
    on(form, "submit", (e) => {
      e.preventDefault();
      const slug = (form.project.value || "app")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 10) || "app";
      const rand = Math.random().toString(36).slice(2, 10);
      kval.textContent = `bh_test_${slug}_${rand}`;
      sval.textContent = `whsec_${rand}${Math.random().toString(36).slice(2, 10)}`;
      out.hidden = false;
    });
  }

  void page;
}
