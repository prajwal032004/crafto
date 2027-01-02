/* Line drawings. Sizes and curves are calculated from the figures quoted beside them. */
type P = { label: string; children: React.ReactNode; box: string };
const Draw = ({ label, children, box }: P) => <div className="draw"><svg viewBox={box} role="img" aria-label={label}>{children}</svg></div>;
const arr = (n: number) => Array.from({ length: n }, (_, i) => i);
const f2 = (n: number) => Math.round(n * 100) / 100;

export const Engine = () => (
  <Draw box="0 0 760 420" label="Cross-section of a rocket engine. Fuel and oxidiser enter a combustion chamber, pass through a narrow throat and expand in a bell-shaped nozzle.">
    <path className="ln" d="M150 130h120c44 0 58 46 92 46 60 0 130-54 250-86M150 290h120c44 0 58-46 92-46 60 0 130 54 250 86M150 130v160" /><path className="ln" d="M60 165h90M60 255h90" />
    {arr(7).map((i) => <path key={i} className="ac" d={`M${380 + i * 6} ${210 + (i - 3) * 7} L${600} ${210 + (i - 3) * 34}`} opacity={0.9 - Math.abs(i - 3) * 0.17} />)}
    <text x="60" y="150">Fuel</text><text x="60" y="284">Oxidiser</text><text className="hl" x="170" y="216">Chamber</text><text x="322" y="380">Throat</text><path className="ln" d="M362 356V254" strokeDasharray="3 5" /><text x="500" y="380">Nozzle</text><path className="ln" d="M530 356v-46" strokeDasharray="3 5" />
  </Draw>
);

const hex = (cx: number, cy: number, r: number) => arr(6).map((i) => `${f2(cx + r * Math.cos((i * Math.PI) / 3))},${f2(cy + r * Math.sin((i * Math.PI) / 3))}`).join(' ');
export const Mirrors = () => {
  const m = 48, r = (1.32 * m) / Math.sqrt(3), cells: [number, number][] = []; for (let q = -2; q <= 2; q++) for (let s = -2; s <= 2; s++) if (Math.abs(q + s) <= 2 && (q || s)) cells.push([q, s]);
  return (
    <Draw box="0 0 760 420" label="Mirrors drawn to the same scale. Hubble's is 2.4 metres across, Webb's is 6.5 metres across and made of 18 hexagons.">
      <circle className="ln" cx="150" cy="200" r={1.2 * m} /><circle className="ln" cx="150" cy="200" r="7" />{cells.map(([q, s]) => <polygon key={`${q}${s}`} className="ac" points={hex(500 + 1.5 * r * q, 200 + Math.sqrt(3) * r * (s + q / 2), r * 0.965)} />)}
      <text className="hl" x="150" y="396" textAnchor="middle">Hubble, 2.4 m</text><text className="hl" x="500" y="396" textAnchor="middle">Webb, 6.5 m</text>
    </Draw>
  );
};

/** Sunlight falls with the square of distance: 1 at Earth, 1/1.52² at Mars, 1/5.2² at Jupiter. */
export const Sunlight = () => {
  const X = (au: number) => 60 + ((au - 1) / 4.6) * 640, Y = (v: number) => 340 - v * 270, pts = arr(93).map((i) => 1 + i * 0.05).map((a) => `${f2(X(a))},${f2(Y(1 / (a * a)))}`).join(' ');
  return (
    <Draw box="0 0 760 420" label="Strength of sunlight against distance from the Sun. Earth receives 100 percent, Mars 43 percent and Jupiter just under 4 percent.">
      <path className="ln" d="M60 340h650" opacity=".5" /><polyline className="ac" points={pts} />
      {([['Earth', 1, '100%'], ['Mars', 1.52, '43%'], ['Jupiter', 5.2, '4%']] as const).map(([n, a, t]) => { const x = X(a), y = Y(1 / (a * a)); return <g key={n}><path className="ln" d={`M${x} 340V${y}`} strokeDasharray="3 5" /><circle cx={x} cy={y} r="6" fill="var(--ink)" /><text className="hl" x={x + 14} y={y - 10}>{t}</text><text x={x} y="374" textAnchor={a === 1 ? 'start' : 'middle'}>{n}</text></g>; })}
    </Draw>
  );
};

export const Shield = () => (
  <Draw box="0 0 760 480" label="Webb's five sunshield layers. Sunlight heats the outer layer to about 85 degrees Celsius. Heat escapes sideways between layers and the telescope side stays near minus 233 degrees.">
    {arr(5).map((i) => { const y = 120 + i * 48, sag = 14 + i * 6; return <path key={i} d={`M120 ${y - sag / 2} Q380 ${y + sag} 640 ${y - sag / 2}`} fill="none" stroke={['#8fb4ff', '#aebfe0', '#cdbfae', '#dfb273', '#ee9a4d'][i]} strokeWidth="3" />; })}
    {arr(4).map((i) => <g key={i} className="ln" opacity=".75"><path d={`M655 ${142 + i * 48}h46m-9-6 9 6-9 6M105 ${142 + i * 48}H59m9-6-9 6 9 6`} /></g>)}
    {arr(7).map((i) => <path key={i} className="ln" d={`M${200 + i * 60} 436v-62m-5 9 5-9 5 9`} stroke="#ee9a4d" />)}
    <text className="hl" x="380" y="62" textAnchor="middle">Telescope side, about −233 °C</text><text className="hl" x="380" y="470" textAnchor="middle">Sun side, about 85 °C</text>
  </Draw>
);

export const Ascent = () => {
  const at: [number, number, string, string][] = [[70, 400, 'Lift-off', 'PS1 and strap-ons'], [170, 262, 'Stage two', 'Vikas engine'], [330, 158, 'Fairing opens', 'Satellites exposed'], [520, 96, 'Stage three', 'Solid motor'], [760, 62, 'Stage four', 'Satellites released']];
  return (
    <Draw box="0 0 960 460" label="A PSLV climbs from the pad, drops each spent stage, opens its fairing and releases satellites from the fourth stage.">
      <path className="ln" d="M0 430Q480 380 960 430" opacity=".45" /><path className="ac" d="M70 400C90 300 160 230 330 158S640 72 940 58" data-path />
      {at.map(([x, y, a, b], i) => <g key={a}><circle cx={x} cy={y} r="6" fill="var(--ink)" /><text className="hl" x={x + (i ? 4 : 18)} y={y + (i ? 38 : -24)}>{a}</text><text x={x + (i ? 4 : 18)} y={y + (i ? 60 : -2)}>{b}</text></g>)}
      {arr(6).map((i) => <rect key={i} x={804 + i * 25} y={42 - (i % 2) * 15} width="7" height="7" fill="var(--accent)" />)}
    </Draw>
  );
};

export const Octaweb = () => (
  <Draw box="0 0 420 420" label="Nine Merlin engines seen from below: one in the centre and eight in a ring.">
    <circle className="ln" cx="210" cy="210" r="196" />{[[210, 210], ...arr(8).map((i) => [f2(210 + 138 * Math.cos((i * Math.PI) / 4 + Math.PI / 8)), f2(210 + 138 * Math.sin((i * Math.PI) / 4 + Math.PI / 8))])].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="46" fill="none" stroke={i ? 'var(--soft)' : 'var(--ink)'} strokeWidth={i ? 1.3 : 2.5} /><circle cx={x} cy={y} r="17" fill={i ? 'none' : 'var(--ink)'} stroke="var(--soft)" /></g>)}
  </Draw>
);

export const Return = () => (
  <Draw box="0 0 960 470" label="Falcon 9 flight path. The stages separate, the second stage goes on to orbit, and the first stage turns, re-enters, steers with its grid fins and lands on its engines.">
    <path className="ln" d="M0 430h960" opacity=".45" /><path className="ln" d="M90 430C110 300 180 180 330 120S700 44 950 36" /><path className="ac" d="M330 120C430 84 560 92 640 190S716 360 720 428" strokeDasharray="7 7" />
    {([[90, 430, 'Lift-off', 18, -20], [330, 120, 'Stages separate', -60, -24], [545, 118, 'Flip and coast', -70, 46], [662, 222, 'Re-entry burn', 20, 4], [708, 326, 'Grid fins steer', 20, 4], [720, 428, 'Landing burn', 20, -14], [860, 46, 'Second stage to orbit', -110, 44]] as const).map(([x, y, t, dx, dy]) => <g key={t}><circle cx={x} cy={y} r="6" fill="var(--ink)" /><text className="hl" x={x + dx} y={y + dy}>{t}</text></g>)}
  </Draw>
);

export const Spectrum = () => {
  const X = (um: number) => 40 + (Math.log10(um / 0.3) / Math.log10(40 / 0.3)) * 880;
  return (
    <Draw box="0 0 960 250" label="Wavelengths on a logarithmic scale. People see about 0.38 to 0.75 microns. Webb sees 0.6 to 28.5 microns.">
      <defs><linearGradient id="vis"><stop offset="0" stopColor="#6a7dff" /><stop offset=".4" stopColor="#68d08a" /><stop offset=".7" stopColor="#f0cf5a" /><stop offset="1" stopColor="#e0563c" /></linearGradient><linearGradient id="ir"><stop offset="0" stopColor="#b5472f" /><stop offset="1" stopColor="#3a1713" /></linearGradient></defs>
      <rect x={X(0.38)} y="46" width={X(0.75) - X(0.38)} height="44" fill="url(#vis)" /><rect x={X(0.6)} y="120" width={X(28.5) - X(0.6)} height="44" fill="url(#ir)" /><text className="hl" x={X(0.38)} y="32">What we see</text><text className="hl" x={X(0.6) + 16} y="148">What Webb sees</text>
      <path className="ln" d="M40 196h880" />{[0.5, 1, 5, 10, 28.5].map((v) => <g key={v}><path className="ln" d={`M${X(v)} 190v12`} /><text x={X(v)} y="228" textAnchor="middle">{v} µm</text></g>)}
    </Draw>
  );
};
