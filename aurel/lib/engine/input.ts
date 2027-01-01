/** Keyboard, mouse and touch, reduced to a few numbers the simulator reads each frame. Listens only while the simulator is open, so it can never fight the page's scrolling. */
export class Input {
  keys = new Set<string>(); dx = 0; dy = 0; wheel = 0; stick = { x: 0, y: 0 }; locked = false; private off: (() => void)[] = []; onKey: (code: string) => void = () => {}; onLock: (on: boolean) => void = () => {}; private drag: { id: number; x: number; y: number } | null = null;
  constructor(private el: HTMLElement) {}
  attach() {
    const on = <K extends keyof DocumentEventMap>(t: EventTarget, k: K | string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(k, f as EventListener, o); this.off.push(() => t.removeEventListener(k, f as EventListener, o)); };
    const typing = (e: Event) => e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    on(window, 'keydown', (e: KeyboardEvent) => { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (!e.repeat) { this.keys.add(e.code); this.onKey(e.code); } });
    on(window, 'keyup', (e: KeyboardEvent) => this.keys.delete(e.code)); on(window, 'blur', () => this.keys.clear());
    on(document, 'pointerlockchange', () => { this.locked = document.pointerLockElement === this.el; if (!this.locked) this.keys.clear(); this.onLock(this.locked); });
    on(document, 'mousemove', (e: MouseEvent) => { if (this.locked) { this.dx += Math.max(-120, Math.min(120, e.movementX)); this.dy += Math.max(-120, Math.min(120, e.movementY)); } });
    // dragging also looks around: for touch, and wherever pointer lock is refused
    on(this.el, 'pointerdown', (e: PointerEvent) => { if (this.locked || this.drag) return; this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { this.el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
    on(this.el, 'pointermove', (e: PointerEvent) => { const d = this.drag; if (!d || d.id !== e.pointerId || this.locked) return; const k = e.pointerType === 'touch' ? 2.1 : 1.6; this.dx += (e.clientX - d.x) * k; this.dy += (e.clientY - d.y) * k; d.x = e.clientX; d.y = e.clientY; });
    const up = (e: PointerEvent) => { if (this.drag?.id === e.pointerId) this.drag = null; }; on(this.el, 'pointerup', up); on(this.el, 'pointercancel', up);
    on(this.el, 'wheel', (e: WheelEvent) => { e.preventDefault(); this.wheel += Math.sign(e.deltaY); }, { passive: false });
  }
  async lock() { if (!this.el.requestPointerLock) return; try { await this.el.requestPointerLock(); } catch { /* dragging still works */ } }
  detach() { if (document.pointerLockElement) document.exitPointerLock(); this.off.forEach((f) => f()); this.off = []; this.keys.clear(); this.stick.x = this.stick.y = 0; this.drag = null; this.locked = false; }
  axis(neg: string[], pos: string[]) { const h = (l: string[]) => (l.some((k) => this.keys.has(k)) ? 1 : 0); return h(pos) - h(neg); }
  take() { const r = { dx: this.dx, dy: this.dy, wheel: this.wheel }; this.dx = this.dy = this.wheel = 0; return r; }
}
