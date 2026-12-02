import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/300.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-mono/500.css';
import {fbm1, rng} from '../../engine/noise';
import {Ant, Atom, DNA_SPAN, Dna, DrawProps, Ecoli, Fingertip, Hair, HAIR_LEN, MicroDefs, Mite, Nucleus, Proton, Quark, Rbc, T4} from '../../micro/Micro';

// Short 10: how small can we go? One continuous zoom, each stop sitting on the one before it.
// Sizes in metres; sources in media/sources.md.
type Item = {
  id: string; name: string; kind: string; size: string; dec: string;
  L: number;            // size in metres (what 1 local unit means)
  D: number;            // on-screen size in px while it is the highlighted stop
  at: [number, number]; // where its centre sits in the parent's local frame (parent units)
  rot: number;          // rotation relative to the parent, degrees
  bg: string;           // backdrop colour while it is highlighted
  under?: boolean;      // drawn beneath its parent
  point?: boolean;      // still drawn when smaller than a pixel (it draws its own glow point)
  reach?: number;       // how far its drawing extends, in local units
  Draw: React.FC<DrawProps>;
};
const ITEMS: Item[] = [
  {id: 'finger', name: 'Your fingertip', kind: 'Where we start', size: '16 mm', dec: '0.016 m', L: 0.016, D: 700, at: [0, 0], rot: 0, bg: '#141217', reach: 3.2, Draw: Fingertip},
  {id: 'ant', name: 'Black garden ant', kind: 'Walking on your finger', size: '~5 mm', dec: '0.005 m', L: 0.005, D: 680, at: [0.06, -0.06], rot: 25, bg: '#2A1D1C', Draw: Ant},
  {id: 'mite', name: 'Dust mite', kind: 'Lives in house dust', size: '~0.3 mm', dec: '0.0003 m', L: 3e-4, D: 640, at: [0.56, 0.1], rot: -35, bg: '#D49C80', reach: 0.9, Draw: Mite},
  {id: 'hair', name: 'Human hair', kind: 'Width of one hair', size: '~70 µm', dec: '0.00007 m', L: 7e-5, D: 520, at: [0.75, 0.3], rot: 15, bg: '#D49C80', under: true, reach: HAIR_LEN, Draw: Hair},
  {id: 'rbc', name: 'Red blood cell', kind: 'You have about 25 trillion', size: '~7.5 µm', dec: '0.0000075 m', L: 7.5e-6, D: 500, at: [0, -0.02], rot: -15, bg: '#C08670', reach: 2, Draw: Rbc},
  {id: 'ecoli', name: 'E. coli', kind: 'A bacterium', size: '~2 µm', dec: '0.000002 m', L: 2e-6, D: 720, at: [0.08, -0.1], rot: -20, bg: '#8E1820', reach: 1.5, Draw: Ecoli},
  {id: 't4', name: 'T4 phage', kind: 'A virus that attacks bacteria', size: '~0.2 µm', dec: '0.0000002 m', L: 2e-7, D: 620, at: [0.12, -0.165], rot: 0, bg: '#9A1D26', Draw: T4},
  {id: 'dna', name: 'DNA', kind: 'The virus’s genes', size: '2 nm', dec: '0.000000002 m', L: 2e-9, D: 560, at: [0, 0.62], rot: 0, bg: '#10261F', under: true, reach: DNA_SPAN, Draw: Dna},
  {id: 'atom', name: 'Carbon atom', kind: 'One atom of that DNA', size: '~0.3 nm', dec: '0.0000000003 m', L: 3.4e-10, D: 640, at: [0, 0], rot: 0, bg: '#0B1026', Draw: Atom},
  {id: 'nucleus', name: 'Its nucleus', kind: '6 protons · 6 neutrons', size: '~5 fm', dec: '0.000000000000005 m', L: 5e-15, D: 620, at: [0, 0], rot: 0, bg: '#05060E', point: true, Draw: Nucleus},
  {id: 'proton', name: 'Proton', kind: 'Made of 3 quarks', size: '~1.7 fm', dec: '0.0000000000000017 m', L: 1.7e-15, D: 640, at: [0, 0], rot: 0, bg: '#07050C', Draw: Proton},
  {id: 'quark', name: 'Quark', kind: 'No size ever measured', size: '< 0.001 fm', dec: '< 0.000000000000000001 m', L: 1e-18, D: 360, at: [0, -0.2], rot: 0, bg: '#2A0C14', point: true, Draw: Quark},
];
const N = ITEMS.length;
const NUC = ITEMS.findIndex((i) => i.id === 'nucleus');

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CREAM = '#F6ECDF', MUTE = '#D9C4B4', ACC = '#F6B985';
const shadow = {filter: 'drop-shadow(0 2px 10px rgba(8,10,20,0.85))'};
const ease = Easing.inOut(Easing.cubic);
const CY = 880; // where the highlighted stop is centred
const LABEL_Y = 1540;

// ---------------------------------------------------------------- timing (150 BPM, 48-frame bars)
export const COLD = 54;
const T = {fps: 30, intro: 48, move: 48, hold: 96, outro: 120};
const moveLen = (k: number) => (k === NUC ? 144 : T.move);
const ARR: number[] = [0];
for (let k = 1; k < N; k++) ARR.push((k === 1 ? T.intro : ARR[k - 1] + T.hold) + moveLen(k));
const DUR = ARR[N - 1] + T.hold + T.outro;
const progress = (f: number) => {
  for (let k = 1; k < N; k++) {
    const a = ARR[k], m = a - moveLen(k);
    if (f < m) return k - 1;
    if (f < a) return k - 1 + (f - m) / moveLen(k);
  }
  return N - 1;
};

// ---------------------------------------------------------------- camera along the chain
const ANG: number[] = [];
ITEMS.forEach((it, i) => ANG.push((i ? ANG[i - 1] : 0) + it.rot));
const rotV = (v: [number, number], deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};
// centre of every item in metres, relative to item `ref` (keeps the numbers small at any scale)
const relPos = (ref: number) => {
  const P: [number, number][] = ITEMS.map(() => [0, 0]);
  for (let j = ref + 1; j < N; j++) {
    const o = rotV([ITEMS[j].at[0] * ITEMS[j - 1].L, ITEMS[j].at[1] * ITEMS[j - 1].L], ANG[j - 1]);
    P[j] = [P[j - 1][0] + o[0], P[j - 1][1] + o[1]];
  }
  for (let j = ref - 1; j >= 0; j--) {
    const o = rotV([ITEMS[j + 1].at[0] * ITEMS[j].L, ITEMS[j + 1].at[1] * ITEMS[j].L], ANG[j]);
    P[j] = [P[j + 1][0] - o[0], P[j + 1][1] - o[1]];
  }
  return P;
};
const pxPerM = (i: number) => ITEMS[i].D / ITEMS[i].L;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const bgAt = (p: number) => {
  const k = Math.floor(p), u = p - k;
  if (k >= N - 1) return ITEMS[N - 1].bg;
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = h(ITEMS[k].bg), b = h(ITEMS[k + 1].bg);
  const e = ease(Math.min(1, Math.max(0, (u - 0.2) / 0.6)));
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], e))).join(',')})`;
};

// streaks of faint specks that stream outward while we zoom through empty space
const Dust: React.FC<{s: number; opacity: number; color: string; t: number}> = ({s, opacity, color, t}) => {
  if (opacity <= 0) return null;
  const R = rng(77);
  const ls = Math.log10(s);
  return (
    <g opacity={opacity}>
      {Array.from({length: 70}, (_, i) => {
        const a = R() * Math.PI * 2 + 0.05 * Math.sin(t * 0.3 + i), ph = R();
        const d = (((ls * 0.9 + ph) % 1) + 1) % 1;
        const r = 40 * Math.pow(10, d * 1.5);
        return <circle key={i} cx={540 + Math.cos(a) * r} cy={CY + Math.sin(a) * r} r={0.8 + 3 * d} fill={color} opacity={Math.sin(Math.PI * d) * 0.6} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- the scene at progress p
const Scene: React.FC<{p: number; t: number; sway?: [number, number]}> = ({p, t, sway = [0, 0]}) => {
  const k = Math.min(Math.floor(p), N - 1), u = p - k;
  const nk = Math.min(k + 1, N - 1);
  const e = ease(u);
  const s = pxPerM(k) * Math.pow(pxPerM(nk) / pxPerM(k), e);
  const P = relPos(k);
  const w = ease(Math.min(1, u / 0.6));
  const cam: [number, number] = [lerp(P[k][0], P[nk][0], w), lerp(P[k][1], P[nk][1], w)];
  const camRot = -lerp(ANG[k], ANG[nk], ease(Math.min(1, u / 0.8)));
  const order = ITEMS.map((it, i) => ({i, z: it.under ? i - 1.5 : i})).sort((a, b) => a.z - b.z);
  return (
    <>
      {order.map(({i}) => {
        const it = ITEMS[i];
        const px = it.L * s;
        if (px > 60000) return null;
        if (px < 0.4 && !it.point) return null;
        const off = rotV([(P[i][0] - cam[0]) * s, (P[i][1] - cam[1]) * s], camRot);
        const ox = 540 + off[0] + sway[0], oy = CY + off[1] + sway[1];
        const reach = (it.reach ?? 1) * px;
        if (Math.hypot(ox - 540, oy - 960) - reach > 1200) return null;
        // the screen circle in the item's own units, for culling detail
        const back = rotV([540 - ox, 960 - oy], -(camRot + ANG[i]));
        const view = {cx: back[0] / px, cy: back[1] / px, r: 1110 / px};
        const blur = Math.min(10, Math.max(0, 5 * Math.log10(px / 900)));
        const fade = interpolate(px, [25000, 60000], [1, 0], clamp);
        return (
          <svg key={it.id} width={1080} height={1920} style={{position: 'absolute', overflow: 'hidden', filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined, opacity: fade}}>
            <g transform={`translate(${ox.toFixed(2)},${oy.toFixed(2)}) rotate(${(camRot + ANG[i]).toFixed(3)}) scale(${px})`}>
              <it.Draw t={t + i} px={px} view={view} />
            </g>
          </svg>
        );
      })}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Dust s={s} t={t} opacity={interpolate(p, [7.4, 8.2], [0, 1], clamp)} color={p > 10.3 ? '#FFB49A' : '#AFC4FF'} />
      </svg>
    </>
  );
};
const sAt = (p: number) => {
  const k = Math.min(Math.floor(p), N - 1), nk = Math.min(k + 1, N - 1);
  return pxPerM(k) * Math.pow(pxPerM(nk) / pxPerM(k), ease(p - k));
};

// ---------------------------------------------------------------- overlays
const group = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const fmtZoom = (m: number) => {
  if (m < 10) return m.toFixed(1);
  const d = Math.floor(Math.log10(m)) - 2;
  return group(Math.round(m / 10 ** d) * 10 ** d);
};
const Zoom: React.FC<{s: number; opacity: number}> = ({s, opacity}) => (
  // magnification relative to real life on a phone screen (~6.5 cm across 1080 px)
  <g opacity={opacity} style={shadow}>
    <text x={540} y={120} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={22} letterSpacing={4} fill={MUTE}>ZOOM</text>
    <text x={540} y={170} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={40} fill={CREAM}>×{fmtZoom(s / 16600)}</text>
  </g>
);
const UNITS: [number, string][] = [[1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm'], [1e-18, 'am']];
const ScaleBar: React.FC<{s: number; opacity: number}> = ({s, opacity}) => {
  const base = 10 ** Math.floor(Math.log10(150 / s));
  const m = [1, 2, 5, 10].map((v) => v * base).find((v) => v * s >= 150) ?? base * 10;
  const len = m * s;
  const [uv, un] = UNITS.find(([v]) => m >= v * 0.999) ?? UNITS[UNITS.length - 1];
  const val = Math.round((m / uv) * 1000) / 1000;
  return (
    <g opacity={opacity * 0.85} style={shadow}>
      <text x={540} y={1822} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={24} fill={CREAM}>{val} {un}</text>
      <line x1={540 - len / 2} x2={540 + len / 2} y1={1844} y2={1844} stroke={CREAM} strokeWidth={2} />
      <line x1={540 - len / 2} x2={540 - len / 2} y1={1834} y2={1854} stroke={CREAM} strokeWidth={2} />
      <line x1={540 + len / 2} x2={540 + len / 2} y1={1834} y2={1854} stroke={CREAM} strokeWidth={2} />
    </g>
  );
};
const Label: React.FC<{it: Item; opacity: number}> = ({it, opacity}) => (
  <g opacity={opacity} style={shadow}>
    <text x={540} y={LABEL_Y} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={22} letterSpacing={3.5} fill={MUTE}>{it.kind.toUpperCase()}</text>
    <text x={540} y={LABEL_Y + 64} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={62} fill={CREAM}>{it.name}</text>
    <text x={540} y={LABEL_Y + 132} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={56} fill={ACC}>{it.size}</text>
    <text x={540} y={LABEL_Y + 178} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={26} fill={MUTE}>{it.dec}</text>
  </g>
);
const Top: React.FC<{a: string; b: string; opacity: number; y?: number}> = ({a, b, opacity, y = 330}) => (
  <g opacity={opacity} style={shadow}>
    <text x={540} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={84} fill={CREAM}>{a}</text>
    <text x={540} y={y + 100} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={84} fill={CREAM}>{b}</text>
  </g>
);
const Shade: React.FC = () => (
  <>
    <defs>
      <linearGradient id="s10Top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06070d" stopOpacity="0.6" /><stop offset="1" stopColor="#06070d" stopOpacity="0" /></linearGradient>
      <linearGradient id="s10Bot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06070d" stopOpacity="0" /><stop offset="1" stopColor="#06070d" stopOpacity="0.7" /></linearGradient>
    </defs>
    <rect y={0} width={1080} height={520} fill="url(#s10Top)" />
    <rect y={1380} width={1080} height={540} fill="url(#s10Bot)" />
  </>
);

const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + COLD) / T.fps;
  const p = progress(f), k = Math.floor(p), u = p - k;
  const sway: [number, number] = [3 * fbm1(f / 80, 1), 2 * fbm1(f / 95, 3)];
  const cur = Math.min(N - 1, u < 0.5 ? k : k + 1);
  // long moves keep the label off until the end
  const lab = u === 0 ? 1 : k === NUC - 1 ? interpolate(u, [0, 0.12, 0.88, 1], [1, 0, 0, 1]) : Math.abs(u - 0.5) * 2;
  const s = sAt(p);
  const endFade = interpolate(f, [DUR - 12, DUR - 1], [1, 0], clamp);
  const emptyOp = k === NUC - 1 ? interpolate(u, [0.12, 0.22, 0.8, 0.9], [0, 1, 1, 0], clamp) : 0;
  const outroOp = interpolate(f, [ARR[N - 1] + T.hold - 10, ARR[N - 1] + T.hold + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: bgAt(p), opacity: endFade}}>
      <svg width={1} height={1} style={{position: 'absolute'}}><MicroDefs /></svg>
      <Scene p={p} t={t} sway={sway} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Shade />
        <Label it={ITEMS[cur]} opacity={lab} />
        <Zoom s={s} opacity={1} />
        {k === 0 && <Top a="How small" b="can we go?" opacity={interpolate(f, [0, 8], [0, 1], clamp) * (u === 0 ? 1 : 1 - Math.min(1, u * 3))} />}
        <Top a="An atom is almost" b="all empty space" opacity={emptyOp} />
        <Top a="Anything smaller?" b="Nobody knows yet" opacity={outroOp} />
        <ScaleBar s={s} opacity={interpolate(f, [10, 30], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// Cold open: a slam zoom from a fingertip into one atom, then the hook.
const ATOM = ITEMS.findIndex((i) => i.id === 'atom');
const Cold: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / T.fps;
  const p = interpolate(f, [0, 40], [0, ATOM], {...clamp, easing: Easing.inOut(Easing.quad)});
  const s = sAt(p);
  const pop = interpolate(f, [38, 46], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: bgAt(p)}}>
      <svg width={1} height={1} style={{position: 'absolute'}}><MicroDefs /></svg>
      <Scene p={p} t={t} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Shade />
        <Zoom s={s} opacity={1} />
        <g style={shadow}>
          <text x={540} y={300} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={76} fill={CREAM}>You are</text>
          <text x={540} y={410} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={84} fill={ACC} letterSpacing={-3}>99.9999999999999%</text>
          <text x={540} y={510} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={76} fill={CREAM}>empty space</text>
        </g>
        <g opacity={pop} style={shadow}>
          <circle cx={540} cy={CY} r={26} fill="none" stroke={CREAM} strokeWidth={2} strokeDasharray="6 6" />
          <text x={540} y={CY + 72} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={28} letterSpacing={3} fill={CREAM}>NUCLEUS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Short10: React.FC<{audio?: string; only?: 'cold' | 'main'}> = ({audio, only}) => (
  <AbsoluteFill style={{background: '#0b0b10', filter: 'contrast(1.04)'}}>
    {only !== 'main' && <Sequence durationInFrames={COLD}><Cold /></Sequence>}
    {only !== 'cold' && <Sequence from={only === 'main' ? 0 : COLD}><Main /></Sequence>}
    {audio && <Audio src={staticFile(audio)} />}
  </AbsoluteFill>
);

export const short10Duration = () => COLD + DUR;
// music cue points (seconds into the whole video) for the empty-space zoom
export const short10Cues = () => {
  const m = ARR[NUC] - moveLen(NUC);
  return [(COLD + m) / 30, (COLD + m + 48) / 30, (COLD + ARR[NUC]) / 30];
};
