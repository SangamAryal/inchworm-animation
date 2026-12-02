import React from 'react';
import {rng} from '../engine/noise';

// Short 10 subjects. Each is drawn in its own local frame: centred on (0,0), 1 unit = the item's size L
// (see Short10.tsx). `px` is how many screen pixels one unit covers right now, `view` is the screen
// circle in local units, used to skip detail that is off screen or too small to see.
export type View = {cx: number; cy: number; r: number};
export type DrawProps = {t: number; px: number; view: View};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

// ---------------------------------------------------------------- shared gradients
const Sph: React.FC<{id: string; hi: string; mid: string; lo: string; fx?: number; fy?: number}> = ({id, hi, mid, lo, fx = 0.36, fy = 0.32}) => (
  <radialGradient id={id} cx="0.5" cy="0.5" r="0.5" fx={fx} fy={fy}>
    <stop offset="0" stopColor={hi} /><stop offset="0.55" stopColor={mid} /><stop offset="1" stopColor={lo} />
  </radialGradient>
);
export const MicroDefs: React.FC = () => (
  <defs>
    {/* fingertip */}
    <radialGradient id="mFinger" cx="0.5" cy="0.45" r="0.55" fx="0.42" fy="0.36">
      <stop offset="0" stopColor="#F2C4AA" /><stop offset="0.6" stopColor="#E0A487" /><stop offset="0.9" stopColor="#B97A62" /><stop offset="1" stopColor="#8E5646" />
    </radialGradient>
    <linearGradient id="mFingerBase" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8E5646" /><stop offset="0.3" stopColor="#D79C80" /><stop offset="0.5" stopColor="#E6AE92" /><stop offset="0.75" stopColor="#C9876C" /><stop offset="1" stopColor="#7E4A3C" />
    </linearGradient>
    <radialGradient id="mNail" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#F4D6CB" /><stop offset="1" stopColor="#D9A897" /></radialGradient>
    {/* ant */}
    <Sph id="mAntGaster" hi="#7A5A44" mid="#2A1C14" lo="#0C0806" fx={0.38} fy={0.3} />
    <Sph id="mAntBody" hi="#6A4C38" mid="#251912" lo="#0B0705" />
    {/* dust mite, SEM false colour */}
    <radialGradient id="mMite" cx="0.5" cy="0.5" r="0.5" fx="0.42" fy="0.35">
      <stop offset="0" stopColor="#F1E4CB" /><stop offset="0.55" stopColor="#D2BB98" /><stop offset="0.88" stopColor="#A88E6C" /><stop offset="1" stopColor="#EADCC2" />
    </radialGradient>
    <Sph id="mMiteLeg" hi="#EEDFC4" mid="#C8AF8C" lo="#9A805F" />
    {/* hair */}
    <linearGradient id="mHair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2A1A10" /><stop offset="0.18" stopColor="#6E4B33" /><stop offset="0.38" stopColor="#A77D58" /><stop offset="0.5" stopColor="#B58B65" /><stop offset="0.78" stopColor="#5E3F2A" /><stop offset="1" stopColor="#24160D" />
    </linearGradient>
    {/* red blood cell */}
    <radialGradient id="mRbc" cx="0.5" cy="0.5" r="0.5" fx="0.46" fy="0.44">
      <stop offset="0" stopColor="#7E141C" /><stop offset="0.42" stopColor="#9A1D26" /><stop offset="0.7" stopColor="#CF3A3C" /><stop offset="0.86" stopColor="#E8605A" /><stop offset="1" stopColor="#8E1820" />
    </radialGradient>
    {/* E. coli, SEM false colour */}
    <linearGradient id="mEcoli" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#BFEBC9" /><stop offset="0.12" stopColor="#7CC994" /><stop offset="0.38" stopColor="#5DB27A" /><stop offset="0.75" stopColor="#2F7A4A" /><stop offset="1" stopColor="#163D25" />
    </linearGradient>
    {/* phage protein */}
    <linearGradient id="mSheath" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#4A5880" /><stop offset="0.35" stopColor="#A9B8DA" /><stop offset="0.6" stopColor="#7F90BC" /><stop offset="1" stopColor="#3A4568" />
    </linearGradient>
    {/* atoms */}
    <Sph id="mC" hi="#D9DDE4" mid="#7F8794" lo="#2D323B" />
    <Sph id="mP" hi="#FFD59A" mid="#E8913A" lo="#7A3E0E" />
    <Sph id="mO" hi="#FFB3A8" mid="#E0433A" lo="#6E1410" />
    <Sph id="mN" hi="#BFD0FF" mid="#4A6FE0" lo="#1A2B6E" />
    <radialGradient id="mCloud" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#E6EEFF" stopOpacity="0.75" /><stop offset="0.3" stopColor="#A9C0FF" stopOpacity="0.45" /><stop offset="0.65" stopColor="#5D7BE0" stopOpacity="0.18" /><stop offset="1" stopColor="#3550B0" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="mGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" /><stop offset="0.25" stopColor="#FFE3B8" stopOpacity="0.8" /><stop offset="1" stopColor="#FF9A5A" stopOpacity="0" />
    </radialGradient>
    {/* nucleons */}
    <Sph id="mProtonS" hi="#FFB89C" mid="#D9583B" lo="#5E1A0E" />
    <Sph id="mNeutronS" hi="#D3DEF5" mid="#7C93C2" lo="#25325A" />
    <radialGradient id="mProtonField" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFC7A0" stopOpacity="0.95" /><stop offset="0.45" stopColor="#E8673F" stopOpacity="0.7" /><stop offset="0.8" stopColor="#8E2A1C" stopOpacity="0.35" /><stop offset="1" stopColor="#5A1410" stopOpacity="0" />
    </radialGradient>
    {['#FF5A4F', '#4FE08A', '#5AA0FF'].map((c, i) => (
      <radialGradient key={i} id={`mQ${i}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.18" stopColor="#FFFFFF" stopOpacity="0.95" /><stop offset="0.4" stopColor={c} stopOpacity="0.8" /><stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
    ))}
    <radialGradient id="mShadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
  </defs>
);

// ---------------------------------------------------------------- 0. fingertip (L = pad width)
export const Fingertip: React.FC<DrawProps> = ({px}) => {
  // whorl fingerprint: ridges about 0.45 mm apart on a 16 mm pad
  const ridges: React.ReactNode[] = [];
  const R = rng(5);
  const step = 0.028;
  if (px > 40) {
    for (let k = 1; k * step < 0.75; k++) {
      const rr = k * step;
      let d = '';
      const n = 90;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const w = 1 + 0.03 * Math.sin(a * 3 + k * 0.7) + 0.015 * Math.sin(a * 7 + k);
        const x = 0.04 + rr * 0.86 * w * Math.cos(a), y = 0.02 + rr * 1.05 * w * Math.sin(a) - 0.12 * rr * rr;
        d += `${i ? 'L' : 'M'}${x.toFixed(4)},${y.toFixed(4)}`;
      }
      // break some ridges, the way real prints have endings and forks
      const gap = R() * Math.PI * 2;
      ridges.push(<path key={k} d={d} fill="none" stroke="#9A5E4A" strokeOpacity={0.55} strokeWidth={0.009} strokeDasharray={`${(1.2 + R() * 2).toFixed(2)} ${(0.02 + R() * 0.03).toFixed(3)}`} strokeDashoffset={gap} />);
      ridges.push(<path key={`h${k}`} d={d} fill="none" stroke="#FBD8C4" strokeOpacity={0.25} strokeWidth={0.004} transform="translate(-0.004,-0.004)" />);
    }
  }
  return (
    <g>
      <path d="M-0.5,0.1 C-0.52,0.9 -0.5,1.6 -0.55,3 L0.55,3 C0.5,1.6 0.52,0.9 0.5,0.1 Z" fill="url(#mFingerBase)" />
      <ellipse cx={0} cy={0} rx={0.5} ry={0.64} fill="url(#mFinger)" />
      <clipPath id="mPadClip"><ellipse cx={0} cy={0} rx={0.49} ry={0.63} /></clipPath>
      <g clipPath="url(#mPadClip)">{ridges}</g>
      {/* soft key light highlight */}
      <ellipse cx={-0.16} cy={-0.24} rx={0.18} ry={0.22} fill="#FFF3EA" opacity={0.16} />
    </g>
  );
};

// ---------------------------------------------------------------- 1. ant, top view, head up (L = body length)
const seg = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(4)},${p[1].toFixed(4)}`).join(' ');
export const ANT_LEGS: [number, number][][] = [
  [[0.06, -0.21], [0.17, -0.3], [0.27, -0.42], [0.31, -0.52]],
  [[0.07, -0.13], [0.23, -0.15], [0.37, -0.05], [0.44, 0.03]],
  [[0.06, -0.05], [0.2, 0.06], [0.32, 0.26], [0.37, 0.4]],
];
export const Ant: React.FC<DrawProps> = ({t}) => {
  const legs: React.ReactNode[] = [];
  [-1, 1].forEach((side) => ANT_LEGS.forEach((L, i) => {
    const ph = Math.sin(t * 7 + i * 2.1 + (side > 0 ? Math.PI : 0)) * 0.012;
    const P = L.map(([x, y], j) => [side * (x + (j > 0 ? ph * j * 0.4 : 0)), y + (j > 0 ? ph * j : 0)] as [number, number]);
    legs.push(
      <g key={`${side}${i}`}>
        <path d={seg(P.slice(0, 3))} stroke="#1A120D" strokeWidth={0.026} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={seg(P.slice(2))} stroke="#1A120D" strokeWidth={0.014} strokeLinecap="round" fill="none" />
        <path d={seg(P.slice(0, 3))} stroke="#7A5C47" strokeOpacity={0.5} strokeWidth={0.006} strokeLinecap="round" fill="none" transform="translate(-0.004,-0.005)" />
      </g>,
    );
  }));
  const ant = (side: number) => {
    const P: [number, number][] = [[0.04, -0.43], [0.17, -0.53], [0.25, -0.64], [0.3, -0.72]];
    return <g key={side}>
      <path d={seg(P.slice(0, 2).map(([x, y]) => [x * side, y]))} stroke="#1A120D" strokeWidth={0.016} strokeLinecap="round" fill="none" />
      <path d={seg(P.slice(1).map(([x, y]) => [x * side, y]))} stroke="#1A120D" strokeWidth={0.011} strokeLinecap="round" fill="none" />
    </g>;
  };
  const hairs = rng(9);
  return (
    <g>
      {/* contact shadow on the skin */}
      <ellipse cx={0.03} cy={0.06} rx={0.36} ry={0.6} fill="url(#mShadow)" opacity={0.7} />
      {legs}
      {ant(-1)}{ant(1)}
      <ellipse cx={0} cy={0.27} rx={0.165} ry={0.225} fill="url(#mAntGaster)" />
      {[0.15, 0.25, 0.35].map((y, i) => <path key={i} d={`M${-0.15 + i * 0.012},${y} Q0,${y + 0.05} ${0.15 - i * 0.012},${y}`} stroke="#000" strokeOpacity={0.35} strokeWidth={0.006} fill="none" />)}
      {Array.from({length: 26}, (_, i) => {
        const a = hairs() * Math.PI * 2, r = Math.sqrt(hairs()) * 0.9;
        const x = Math.cos(a) * 0.15 * r, y = 0.27 + Math.sin(a) * 0.21 * r;
        return <line key={i} x1={x} y1={y} x2={x + 0.012} y2={y + 0.03} stroke="#B89A80" strokeOpacity={0.5} strokeWidth={0.003} />;
      })}
      <ellipse cx={0} cy={0.025} rx={0.042} ry={0.038} fill="url(#mAntBody)" />
      <ellipse cx={0} cy={-0.135} rx={0.072} ry={0.135} fill="url(#mAntBody)" />
      <ellipse cx={0} cy={-0.23} rx={0.06} ry={0.05} fill="url(#mAntBody)" />
      <ellipse cx={0} cy={-0.37} rx={0.1} ry={0.098} fill="url(#mAntBody)" />
      {/* eyes and mandibles */}
      <ellipse cx={-0.085} cy={-0.38} rx={0.018} ry={0.026} fill="#3A2C22" />
      <ellipse cx={0.085} cy={-0.38} rx={0.018} ry={0.026} fill="#3A2C22" />
      <path d="M-0.05,-0.455 Q-0.03,-0.51 0.005,-0.5 L-0.02,-0.47 Z M0.05,-0.455 Q0.03,-0.51 -0.005,-0.5 L0.02,-0.47 Z" fill="#2A1C14" />
      {/* glossy speculars */}
      <ellipse cx={-0.05} cy={0.19} rx={0.05} ry={0.03} fill="#FFFFFF" opacity={0.22} />
      <ellipse cx={-0.03} cy={-0.4} rx={0.03} ry={0.018} fill="#FFFFFF" opacity={0.2} />
      <ellipse cx={-0.025} cy={-0.17} rx={0.02} ry={0.04} fill="#FFFFFF" opacity={0.15} />
    </g>
  );
};

// ---------------------------------------------------------------- 2. house dust mite, top view (L = length)
export const Mite: React.FC<DrawProps> = ({t, px}) => {
  const legs: React.ReactNode[] = [];
  const LEG: [number, number, number][] = [[-0.24, -0.95, 0.27], [-0.12, -0.55, 0.26], [0.16, 0.5, 0.25], [0.27, 0.85, 0.26]]; // y, angle, length
  [-1, 1].forEach((side) => LEG.forEach(([y, ang, len], i) => {
    const wig = 0.06 * Math.sin(t * 3 + i + side);
    const a = ang + wig;
    const pts: [number, number][] = [[side * 0.24, y]];
    for (let j = 1; j <= 5; j++) {
      const bend = a + 0.15 * j * (i < 2 ? -1 : 1);
      pts.push([pts[j - 1][0] + side * Math.cos(bend) * len / 5, pts[j - 1][1] + Math.sin(bend) * len / 5]);
    }
    legs.push(<g key={`${side}${i}`}>
      {pts.slice(1).map((p, j) => (
        <line key={j} x1={pts[j][0]} y1={pts[j][1]} x2={p[0]} y2={p[1]} stroke={j % 2 ? '#B59A78' : '#CDB592'} strokeWidth={0.05 - j * 0.006} strokeLinecap="round" />
      ))}
      <line x1={pts[5][0]} y1={pts[5][1]} x2={pts[5][0] + side * 0.05} y2={pts[5][1] + 0.05 * Math.sin(a)} stroke="#E8D7BA" strokeWidth={0.006} />
    </g>);
  }));
  // fine cuticle striations, the fingerprint-like grooves dust mites have
  const lines: React.ReactNode[] = [];
  if (px > 120) {
    for (let k = 1; k < 13; k++) {
      const s = k / 13;
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const w = 1 + 0.02 * Math.sin(a * 9 + k * 1.3);
        d += `${i ? 'L' : 'M'}${(0.29 * s * w * Math.cos(a)).toFixed(4)},${(0.05 + 0.37 * s * w * Math.sin(a)).toFixed(4)}`;
      }
      lines.push(<path key={k} d={d} fill="none" stroke="#8C7254" strokeOpacity={0.28} strokeWidth={0.004} />);
    }
  }
  const S = rng(14);
  return (
    <g>
      <ellipse cx={0.03} cy={0.09} rx={0.4} ry={0.5} fill="url(#mShadow)" opacity={0.6} />
      {legs}
      {/* long rear setae */}
      {[-0.12, -0.06, 0.06, 0.12].map((x, i) => (
        <path key={i} d={`M${x},0.38 q${x * 0.8},0.25 ${x * 1.6 + 0.02 * Math.sin(t + i)},0.55`} stroke="#E6D4B6" strokeWidth={0.008} fill="none" />
      ))}
      {Array.from({length: 18}, (_, i) => {
        const a = S() * Math.PI * 2;
        const x = Math.cos(a) * 0.29, y = 0.05 + Math.sin(a) * 0.37;
        return <line key={i} x1={x} y1={y} x2={x * 1.35} y2={y + (y - 0.05) * 0.3} stroke="#E6D4B6" strokeOpacity={0.8} strokeWidth={0.005} />;
      })}
      <ellipse cx={0} cy={-0.36} rx={0.075} ry={0.07} fill="url(#mMiteLeg)" />
      <ellipse cx={0} cy={0.05} rx={0.3} ry={0.385} fill="url(#mMite)" stroke="#F6EDDB" strokeOpacity={0.6} strokeWidth={0.008} />
      {lines}
      <ellipse cx={-0.09} cy={-0.1} rx={0.09} ry={0.12} fill="#FFFFFF" opacity={0.12} />
    </g>
  );
};

// ---------------------------------------------------------------- 3. human hair (L = width), runs along x
export const HAIR_LEN = 150;
export const Hair: React.FC<DrawProps> = ({px, view}) => {
  const x0 = Math.max(-HAIR_LEN, view.cx - view.r - 1), x1 = Math.min(HAIR_LEN, view.cx + view.r + 1);
  if (x1 <= x0) return null;
  const scales: React.ReactNode[] = [];
  if (px > 40) {
    const step = 0.13;
    for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) {
      const k = Math.round(x / step);
      const j = ((k * 9301 + 49297) % 233280) / 233280;
      const d = `M${(x + 0.02 * j).toFixed(3)},-0.5 C${(x + 0.06).toFixed(3)},-0.2 ${(x - 0.03 + 0.04 * j).toFixed(3)},0.15 ${(x + 0.03).toFixed(3)},0.5`;
      scales.push(<path key={k} d={d} stroke="#2A1A10" strokeOpacity={0.55} strokeWidth={0.012} fill="none" />);
      scales.push(<path key={`h${k}`} d={d} stroke="#E9C9A6" strokeOpacity={0.35} strokeWidth={0.006} fill="none" transform="translate(0.012,0)" />);
    }
  }
  return (
    <g>
      <rect x={x0} y={-0.38} width={x1 - x0} height={1.1} fill="url(#mShadow)" opacity={0.5} />
      <rect x={x0} y={-0.5} width={x1 - x0} height={1} fill="url(#mHair)" />
      {scales}
      <rect x={x0} y={-0.36} width={x1 - x0} height={0.06} fill="#FFF1DE" opacity={0.18} />
    </g>
  );
};

// ---------------------------------------------------------------- 4. red blood cell (L = diameter), tilted disc
const Rbc1: React.FC<{x: number; y: number; s: number; tilt: number; rot: number}> = ({x, y, s, tilt, rot}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0.06} cy={0.08} rx={0.52} ry={0.5 * tilt + 0.04} fill="url(#mShadow)" />
    <ellipse cx={0} cy={0.05 * (1 - tilt)} rx={0.5} ry={0.5 * tilt} fill="#7A121A" />
    <ellipse cx={0} cy={0} rx={0.5} ry={0.5 * tilt} fill="url(#mRbc)" />
    <ellipse cx={0} cy={0.02} rx={0.22} ry={0.22 * tilt} fill="#6E0F17" opacity={0.35} />
    <path d={`M-0.42,${-0.18 * tilt} A0.5,${0.5 * tilt} 0 0 1 0.1,${-0.49 * tilt}`} stroke="#FFC2B5" strokeOpacity={0.5} strokeWidth={0.025} fill="none" strokeLinecap="round" />
  </g>
);
export const Rbc: React.FC<DrawProps> = () => (
  <g>
    <Rbc1 x={-1.05} y={0.45} s={0.95} tilt={0.55} rot={-12} />
    <Rbc1 x={0.95} y={-0.6} s={1.02} tilt={0.7} rot={18} />
    <Rbc1 x={0} y={0} s={1} tilt={0.8} rot={0} />
  </g>
);

// ---------------------------------------------------------------- 5. E. coli (L = length), rod along x
export const Ecoli: React.FC<DrawProps> = ({t, px}) => {
  const fl = (x: number, y: number, ang: number, len: number, ph: number, k: number) => {
    let d = `M${x},${y}`;
    for (let i = 1; i <= 40; i++) {
      const u = (i / 40) * len;
      const w = 0.03 * Math.sin(u * 26 - t * 6 + ph);
      d += ` L${(x + Math.cos(ang) * u - Math.sin(ang) * w).toFixed(4)},${(y + Math.sin(ang) * u + Math.cos(ang) * w).toFixed(4)}`;
    }
    return <path key={k} d={d} stroke="#9FD9B1" strokeOpacity={0.75} strokeWidth={0.009} fill="none" />;
  };
  const P = rng(21);
  const pili = px > 150 ? Array.from({length: 60}, (_, i) => {
    const u = P() * 2 - 1;
    const top = P() > 0.5;
    const x = u * 0.44, y = top ? -0.125 : 0.125;
    const a = (top ? -1 : 1) * (Math.PI / 2) + (P() - 0.5) * 0.9;
    const l = 0.03 + P() * 0.05;
    return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * l} y2={y + Math.sin(a) * l} stroke="#BEEBCB" strokeOpacity={0.55} strokeWidth={0.004} />;
  }) : null;
  return (
    <g>
      <rect x={-0.48} y={-0.08} width={1.02} height={0.27} rx={0.13} fill="url(#mShadow)" opacity={0.8} />
      {fl(0.49, 0.02, 0.2, 1.1, 0, 1)}{fl(0.47, 0.08, 0.7, 0.9, 2, 2)}{fl(-0.49, 0.03, Math.PI - 0.3, 1.0, 1, 3)}{fl(-0.2, 0.12, 2.0, 0.8, 4, 4)}
      {pili}
      <rect x={-0.5} y={-0.125} width={1} height={0.25} rx={0.125} fill="url(#mEcoli)" stroke="#DDF7E3" strokeOpacity={0.55} strokeWidth={0.006} />
      <rect x={-0.4} y={-0.095} width={0.7} height={0.035} rx={0.017} fill="#F3FFF5" opacity={0.25} />
    </g>
  );
};

// ---------------------------------------------------------------- 6. T4 bacteriophage (L = height), upright
export const T4: React.FC<DrawProps> = ({px}) => {
  const rings = Array.from({length: 22}, (_, i) => -0.02 + i * 0.0145);
  const head = 'M0,-0.5 L0.19,-0.43 L0.19,-0.14 L0,-0.07 L-0.19,-0.14 L-0.19,-0.43 Z';
  const dots: React.ReactNode[] = [];
  if (px > 300) {
    for (let y = -0.46; y < -0.1; y += 0.03) for (let x = -0.17; x < 0.18; x += 0.034) {
      dots.push(<circle key={`${x}${y}`} cx={x + (Math.round(y / 0.03) % 2 ? 0.017 : 0)} cy={y} r={0.008} fill="#FFFFFF" opacity={0.12} />);
    }
  }
  const fibre = (side: number, back: boolean, k: number) => (
    <path key={k} d={`M${side * 0.06},0.335 L${side * (back ? 0.2 : 0.27)},${back ? 0.22 : 0.25} L${side * (back ? 0.3 : 0.4)},0.5`} stroke={back ? '#56658E' : '#8E9FC8'} strokeWidth={0.014} strokeLinejoin="round" strokeLinecap="round" fill="none" />
  );
  return (
    <g>
      {fibre(-1, true, 1)}{fibre(1, true, 2)}
      {/* tail tube needle */}
      <rect x={-0.015} y={0.3} width={0.03} height={0.13} fill="#56658E" />
      {rings.map((y, i) => <rect key={i} x={-0.055} y={y} width={0.11} height={0.0135} rx={0.005} fill="url(#mSheath)" />)}
      <path d="M-0.11,0.3 L0.11,0.3 L0.08,0.345 L-0.08,0.345 Z" fill="#6A7AA4" />
      {fibre(-1, false, 3)}{fibre(1, false, 4)}
      {/* collar and whiskers */}
      <rect x={-0.07} y={-0.075} width={0.14} height={0.05} rx={0.01} fill="#6A7AA4" />
      <path d="M-0.07,-0.05 L-0.2,0.02 M0.07,-0.05 L0.2,0.02" stroke="#8E9FC8" strokeWidth={0.008} />
      {/* faceted head */}
      <path d={head} fill="#7D8DB5" />
      <path d="M0,-0.5 L-0.19,-0.43 L-0.19,-0.14 L0,-0.07 Z" fill="#A6B5D8" />
      <path d="M0,-0.5 L-0.19,-0.43 L0,-0.37 L0.19,-0.43 Z" fill="#C2CEEA" />
      <path d="M0,-0.07 L-0.19,-0.14 L0,-0.2 L0.19,-0.14 Z" fill="#5F6E98" />
      <path d="M0,-0.37 L0,-0.2" stroke="#56658E" strokeWidth={0.005} />
      {dots}
      <path d={head} fill="none" stroke="#D8E1F5" strokeOpacity={0.5} strokeWidth={0.006} />
    </g>
  );
};

// ---------------------------------------------------------------- 7. DNA (L = helix width), runs along y
// B-DNA: 10.5 base pairs a turn, 0.34 nm rise (0.17 units). Atoms are space-filling spheres; the sugar carbon
// of strand A at base pair 0 sits exactly at (0,0) facing the camera, and the zoom dives into it.
type Ball = {x: number; y: number; z: number; r: number; g: string};
const BASES = ['mN', 'mC'];
const dnaBalls = (i0: number, i1: number) => {
  const balls: Ball[] = [];
  const th0 = 0.25;
  const off = {x: 0, y: -0.02};
  for (let i = i0; i <= i1; i++) {
    const th = th0 + (2 * Math.PI * i) / 10.5;
    const y = i * 0.17;
    [0, 2.4].forEach((d, s) => {
      const a = th + d;
      const P = (rad: number, ang: number, dy: number, r: number, g: string) =>
        balls.push({x: rad * Math.sin(ang) + off.x, y: y + dy + off.y, z: Math.cos(ang), r, g});
      P(0.45, a, 0.06, 0.1, 'mP');
      P(0.52, a + 0.18, 0.1, 0.075, 'mO');
      P(0.5, a - 0.2, 0.02, 0.075, 'mO');
      P(0.34, a - 0.25, 0.02, 0.085, 'mC');
      P(0.22, a - 0.32, -0.01, 0.085, BASES[(i + s) % 2]);
      P(0.1, a - 0.3, -0.02, 0.08, BASES[(i + s + 1) % 2]);
    });
  }
  return balls;
};
export const DNA_SPAN = 50;
export const Dna: React.FC<DrawProps> = ({px, view}) => {
  const ylo = Math.max(-DNA_SPAN, view.cy - view.r - 1), yhi = Math.min(DNA_SPAN, view.cy + view.r + 1);
  if (yhi <= ylo) return null;
  if (px < 60) {
    // far away: a twisted pair of strands
    const strand = (d: number) => {
      let p = '';
      for (let y = ylo, i = 0; y <= yhi; y += 0.1, i++) p += `${i ? 'L' : 'M'}${(0.42 * Math.sin(0.25 + (2 * Math.PI * y) / 1.785 + d)).toFixed(3)},${y.toFixed(3)}`;
      return p;
    };
    return <g>
      <path d={strand(0)} stroke="#E8913A" strokeWidth={0.22} fill="none" />
      <path d={strand(2.4)} stroke="#C66F2A" strokeWidth={0.22} fill="none" />
    </g>;
  }
  const balls = dnaBalls(Math.floor(ylo / 0.17) - 1, Math.ceil(yhi / 0.17) + 1).sort((a, b) => a.z - b.z);
  // once a sphere is big on screen it softens into an electron cloud, the way atoms really look up close
  return (
    <g>
      {balls.map((b, i) => {
        const rpx = b.r * px;
        const cloud = ramp(rpx, 60, 200);
        const shade = 0.55 + 0.45 * (b.z + 1) / 2;
        return <g key={i}>
          {cloud < 1 && <circle cx={b.x} cy={b.y} r={b.r} fill={`url(#${b.g})`} opacity={(1 - cloud) * 1} style={{filter: `brightness(${shade})`}} />}
          {cloud > 0 && <circle cx={b.x} cy={b.y} r={b.r * 1.5} fill="url(#mCloud)" opacity={cloud * (0.35 + 0.4 * (b.z + 1) / 2)} />}
        </g>;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 8. carbon atom (L = diameter): electron cloud
export const Atom: React.FC<DrawProps> = ({t, px}) => {
  const f = Math.floor(t * 30);
  const R = rng(1000 + f);
  const dots: React.ReactNode[] = [];
  if (px > 150) {
    for (let i = 0; i < 260; i++) {
      // sample the 2p-like probability cloud: gaussian radius with lobes
      const a = R() * Math.PI * 2;
      const lobe = 0.6 + 0.4 * Math.abs(Math.cos(a - t * 0.3));
      const r = Math.sqrt(-2 * Math.log(R() + 1e-6)) * 0.17 * lobe;
      dots.push(<circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={0.0035} fill="#EAF0FF" opacity={0.5} />);
    }
  }
  return (
    <g opacity={ramp(px, 120, 320)}>
      <circle r={0.75} fill="url(#mCloud)" />
      <ellipse rx={0.42} ry={0.17} fill="url(#mCloud)" opacity={0.5} transform={`rotate(${20 + t * 8})`} />
      <ellipse rx={0.42} ry={0.17} fill="url(#mCloud)" opacity={0.4} transform={`rotate(${110 + t * 8})`} />
      {dots}
    </g>
  );
};

// ---------------------------------------------------------------- 9. carbon-12 nucleus (L = diameter)
// 6 protons + 6 neutrons on an icosahedron; the front (camera-facing) one is a proton at (0,0).
const ICO = (() => {
  const v: [number, number, number][] = [[0, 0, 1], [0, 0, -1]];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    v.push([Math.cos(a) * 0.894, Math.sin(a) * 0.894, 0.447]);
    v.push([Math.cos(a + Math.PI / 5) * 0.894, Math.sin(a + Math.PI / 5) * 0.894, -0.447]);
  }
  return v;
})();
const glowPoint = (px: number, color = 'url(#mGlow)', size = 9) => <circle r={size / px} fill={color} />;
export const Nucleus: React.FC<DrawProps> = ({t, px}) => {
  const point = 1 - ramp(px, 8, 40);
  const rot = t * 0.15;
  const balls = ICO.map(([x, y, z], i) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    // slow wobble about the front axis keeps the front proton fixed
    return {x: (x * c - y * s) * 0.32, y: (x * s + y * c) * 0.32, z, p: i === 0 || (i >= 2 && i % 2 === 0 && i < 8) || i === 9 || i === 11 ? true : false};
  }).sort((a, b) => a.z - b.z);
  return (
    <g>
      {point > 0 && <g opacity={point}>{glowPoint(px)}</g>}
      {point < 1 && <g opacity={1 - point}>
        <circle r={0.95} fill="url(#mGlow)" opacity={0.25} />
        {balls.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={0.17} fill={b.p ? 'url(#mProtonS)' : 'url(#mNeutronS)'} style={{filter: `brightness(${0.55 + 0.45 * (b.z + 1) / 2})`}} />)}
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- 10. proton (L = diameter): 3 quarks in a gluon field
export const QUARKS: [number, number][] = [[0, -0.2], [-0.18, 0.11], [0.18, 0.11]];
export const Proton: React.FC<DrawProps> = ({t, px}) => {
  const f = Math.floor(t * 10);
  const R = rng(700 + f);
  const op = ramp(px, 120, 320);
  if (op <= 0) return null;
  const tube = (a: [number, number], b: [number, number], k: number) => {
    let d = `M${a[0]},${a[1]}`;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (let i = 1; i <= 40; i++) {
      const u = i / 40, w = 0.018 * Math.sin(u * 40 + t * 9 + k) * Math.sin(Math.PI * u);
      d += ` L${(a[0] + dx * u + nx * w).toFixed(4)},${(a[1] + dy * u + ny * w).toFixed(4)}`;
    }
    return <path key={k} d={d} stroke="#FFD27A" strokeOpacity={0.6} strokeWidth={0.012} fill="none" />;
  };
  return (
    <g opacity={op}>
      <circle r={0.62} fill="url(#mProtonField)" />
      {Array.from({length: 26}, (_, i) => {
        const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 0.42;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={0.006 + R() * 0.008} fill={['#FF9A8A', '#9AF0B8', '#9AC4FF'][i % 3]} opacity={0.55} />;
      })}
      {tube(QUARKS[0], QUARKS[1], 0)}{tube(QUARKS[1], QUARKS[2], 2)}{tube(QUARKS[2], QUARKS[0], 4)}
      {QUARKS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.07} fill={`url(#mQ${i})`} />)}
    </g>
  );
};

// ---------------------------------------------------------------- 11. quark: a point with no edge
export const Quark: React.FC<DrawProps> = ({t, px}) => {
  const op = ramp(px, 30, 120);
  if (op <= 0) return null;
  const pulse = 1 + 0.06 * Math.sin(t * 5);
  return (
    <g opacity={op}>
      <circle r={0.9 * pulse} fill="url(#mQ0)" opacity={0.5} />
      <circle r={0.45 * pulse} fill="url(#mQ0)" />
      {[0, 45, 90, 135].map((a, i) => (
        <ellipse key={i} rx={1.2} ry={0.012} fill="#FFE1D6" opacity={i % 2 ? 0.18 : 0.32} transform={`rotate(${a + t * 6})`} />
      ))}
      <circle r={Math.max(0.03, 2 / px)} fill="#FFFFFF" />
    </g>
  );
};
