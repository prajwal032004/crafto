import * as THREE from 'three';
import { landHeight } from './terrain';

export interface Telemetry { x: number; z: number; heading: number; knots: number; rpm: [number, number]; throttle: number; rudder: number; depth: number; windKn: number; windDir: number; engine: boolean; roll: number; pitch: number; temp: number; time: number }

/** Five live displays drawn into one texture: radar, chart, helm, engines, attitude. */
export class Screens {
  canvas = document.createElement('canvas'); tex: THREE.CanvasTexture; private g: CanvasRenderingContext2D;
  material: THREE.MeshBasicMaterial; private chart = document.createElement('canvas'); private last = -1; private cx = 1e9; private cz = 0; private sweep = 0;
  private echoes: { a: number; r: number; s: number }[] = [];
  private W = 480; private H = 278;
  constructor() {
    this.canvas.width = this.W * 5; this.canvas.height = this.H; this.g = this.canvas.getContext('2d')!; this.chart.width = 120; this.chart.height = 70;
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.material = new THREE.MeshBasicMaterial({ map: this.tex, color: new THREE.Color(1.5, 1.5, 1.5) });
  }
  private survey(t: Telemetry) {
    // 20 m per cell, redrawn when the yacht has moved on
    const c = this.chart.getContext('2d')!, im = c.createImageData(120, 70); this.echoes = [];
    for (let j = 0; j < 70; j++) for (let i = 0; i < 120; i++) {
      const h = landHeight(t.x + (i - 60) * 34, t.z + (j - 35) * 34), o = (j * 120 + i) * 4;
      const col = h > 0 ? [196, 178, 120] : h > -4 ? [92, 158, 176] : h > -12 ? [44, 104, 136] : h > -35 ? [20, 62, 94] : [10, 34, 58];
      im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255;
      if (h > 2 && (i * 7 + j * 3) % 2 === 0) this.echoes.push({ a: Math.atan2(i - 60, -(j - 35)), r: Math.hypot(i - 60, j - 35) * 34, s: Math.min(1, h / 50) });
    }
    c.putImageData(im, 0, 0); this.cx = t.x; this.cz = t.z;
  }
  update(t: Telemetry, dt: number) {
    this.sweep += dt * 2.6;
    if (t.time - this.last < 0.12) return; this.last = t.time;
    if (Math.hypot(t.x - this.cx, t.z - this.cz) > 60) this.survey(t);
    const g = this.g, W = this.W, H = this.H; g.textBaseline = 'alphabetic';
    const pane = (i: number, title: string, fn: () => void) => { g.save(); g.translate(i * W, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = '#05090d'; g.fillRect(0, 0, W, H); fn(); g.fillStyle = 'rgba(160,190,205,.75)'; g.font = '500 13px ui-sans-serif,system-ui'; g.textAlign = 'left'; g.fillText(title, 14, 22); g.restore(); };
    const num = (v: string, u: string, x: number, y: number, s = 46) => { g.textAlign = 'left'; g.fillStyle = '#eef4f6'; g.font = `300 ${s}px ui-sans-serif,system-ui`; g.fillText(v, x, y); const w = g.measureText(v).width; g.fillStyle = '#7f98a5'; g.font = '400 14px ui-sans-serif,system-ui'; g.fillText(u, x + w + 7, y); };
    pane(0, 'RADAR  1.0 NM', () => {
      const cx = W / 2, cy = H / 2 + 4, R = 122; g.strokeStyle = 'rgba(86,214,160,.28)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(cx, cy, (R * i) / 3, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
      const sw = this.sweep % 6.283; for (const e of this.echoes) { const r = (e.r / 1852) * R; if (r > R) continue; const a = e.a - t.heading, age = (((sw - a) % 6.283) + 6.283) % 6.283; g.fillStyle = `rgba(${150 + e.s * 90},230,120,${0.9 - age * 0.12})`; g.fillRect(cx + Math.sin(a) * r - 1.5, cy - Math.cos(a) * r - 1.5, 3.4, 3.4); }
      for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(86,230,170,${0.3 * (1 - i / 26)})`; const a = sw - i * 0.018; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); g.stroke(); }
      g.strokeStyle = '#e8f5ef'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - R); g.stroke();
    });
    pane(1, 'CHART', () => {
      g.imageSmoothingEnabled = true; g.drawImage(this.chart, -((t.x - this.cx) / 34) * 4, -((t.z - this.cz) / 34) * 4, W, H); const cx = W / 2, cy = H / 2; g.save(); g.translate(cx, cy); g.rotate(t.heading); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -12); g.lineTo(5, 8); g.lineTo(-5, 8); g.fill(); g.strokeStyle = 'rgba(255,190,110,.9)'; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, -12 - t.knots * 5); g.stroke(); g.restore();
      g.fillStyle = 'rgba(5,9,13,.7)'; g.fillRect(0, H - 34, W, 34); g.fillStyle = '#cfe0e8'; g.font = '400 14px ui-sans-serif,system-ui'; g.fillText(`Depth ${t.depth > 58 ? '60+' : t.depth.toFixed(1)} m`, 14, H - 12); g.textAlign = 'right'; g.fillText(`E ${(t.x / 1852).toFixed(2)}   N ${(-t.z / 1852).toFixed(2)} nm`, W - 14, H - 12);
    });
    pane(2, 'HELM', () => {
      num(Math.abs(t.knots).toFixed(1), 'kn', 24, 92, 62); const hd = ((((t.heading * 180) / Math.PI) % 360) + 360) % 360; num(String(Math.round(hd)).padStart(3, '0') + '°', 'heading', 250, 92, 62);
      g.fillStyle = '#16242e'; g.fillRect(24, 140, W - 48, 10); g.fillStyle = '#ffbe6e'; const c = W / 2, rd = (t.rudder / 0.61) * (c - 24); g.fillRect(Math.min(c, c + rd), 140, Math.abs(rd), 10); g.fillStyle = '#eef4f6'; g.fillRect(c - 1, 134, 2, 22); g.fillStyle = '#7f98a5'; g.font = '400 14px ui-sans-serif,system-ui'; g.fillText('Rudder', 24, 176); num(Math.round(t.windKn).toString(), 'kn wind', 24, 244, 40); num(Math.round(t.throttle * 100) + '%', 'power', 250, 244, 40);
    });
    pane(3, 'ENGINES', () => { t.rpm.forEach((r, i) => { const cx = 128 + i * 224, cy = 150, R = 84, f = Math.abs(r) / 1800; g.lineWidth = 9; g.strokeStyle = '#16242e'; g.beginPath(); g.arc(cx, cy, R, 2.4, 7.02); g.stroke(); g.strokeStyle = f > 0.94 ? '#ff7a4d' : '#7fd3e8'; g.beginPath(); g.arc(cx, cy, R, 2.4, 2.4 + 4.62 * Math.min(1, f)); g.stroke(); g.textAlign = 'center'; g.fillStyle = '#eef4f6'; g.font = '300 36px ui-sans-serif,system-ui'; g.fillText(String(Math.round(Math.abs(r) / 10) * 10), cx, cy + 10); g.fillStyle = '#7f98a5'; g.font = '400 13px ui-sans-serif,system-ui'; g.fillText(i ? 'STBD rpm' : 'PORT rpm', cx, cy + 34); }); g.textAlign = 'center'; g.fillStyle = t.engine ? '#7be0a5' : '#ff8d6b'; g.font = '500 14px ui-sans-serif,system-ui'; g.fillText(t.engine ? `RUNNING   ${t.temp.toFixed(0)}°C` : 'STOPPED', W / 2, 262); });
    pane(4, 'ATTITUDE', () => { const cx = W / 2, cy = H / 2 + 6, R = 104; g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.translate(cx, cy); g.rotate(t.roll); g.translate(0, t.pitch * 900); g.fillStyle = '#26536e'; g.fillRect(-300, -400, 600, 400); g.fillStyle = '#4b3a28'; g.fillRect(-300, 0, 600, 400); g.strokeStyle = '#e8eef0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-300, 0); g.lineTo(300, 0); g.stroke(); g.restore(); g.strokeStyle = '#ffbe6e'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 50, cy); g.lineTo(cx - 16, cy); g.moveTo(cx + 16, cy); g.lineTo(cx + 50, cy); g.stroke(); g.fillStyle = '#cfe0e8'; g.font = '400 14px ui-sans-serif,system-ui'; g.fillText(`Roll ${((Math.abs(t.roll) * 180) / Math.PI).toFixed(1)}°`, 14, H - 14); g.textAlign = 'right'; g.fillText(`Trim ${((t.pitch * 180) / Math.PI).toFixed(1)}°`, W - 14, H - 14); });
    this.tex.needsUpdate = true;
  }
  dispose() { this.tex.dispose(); this.material.dispose(); }
}
