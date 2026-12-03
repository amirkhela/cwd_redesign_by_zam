"use client";

import { useId } from "react";

/** Split a long name over two sign lines at the space nearest the middle. */
function lines(name: string): string[] {
  if (name.length <= 21 || !name.includes(" ")) return [name];
  const mid = name.length / 2;
  let best = -1;
  for (let i = 0; i < name.length; i++) if (name[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [name.slice(0, best), name.slice(best + 1)];
}

/**
 * The drawn shop whose sign carries the pharmacy's own name. The sky is transparent: the section
 * behind it supplies day or night. `open` lights the door sign; null leaves it dark and wordless.
 */
export default function Storefront({ name, accent, open, night, className = "" }: {
  name: string; accent: string; open: boolean | null; night: boolean; className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `url(#${id}${n})`;
  const sign = lines(name.trim().slice(0, 48) || "Your Pharmacy");
  const longest = Math.max(...sign.map((l) => l.length));
  const size = Math.min(sign.length === 1 ? 46 : 34, 470 / (longest * 0.6));
  const brick = night ? "#8c7f78" : "#efe4d6";
  const brickLine = night ? "#7d716b" : "#e2d3c1";
  const trim = night ? "#5e5651" : "#fffaf2";
  const glass = night ? u("lit") : u("day");
  const shelf = night ? "#a86a2c" : "#b9cfd6";
  const goods = night
    ? ["#fff3d0", "#f6c66b", "#e98f5a", "#fbe3a4", "#d9774a"]
    : ["#7fb7c4", "#f2b66d", "#e58f7a", "#a9cf9b", "#8fa6d6"];

  return (
    <svg viewBox="0 70 720 400" className={`wh-shop ${night ? "is-night" : "is-day"} ${className}`} role="img" aria-label={`Drawing of a pharmacy with a sign that reads ${name || "Your Pharmacy"}`}>
      <defs>
        <linearGradient id={`${id}lit`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#f7b95c" /></linearGradient>
        <linearGradient id={`${id}day`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9f6fa" /><stop offset=".5" stopColor="#cfe6ee" /><stop offset="1" stopColor="#e4f2f6" /></linearGradient>
        <linearGradient id={`${id}cone`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2c4" stopOpacity=".75" /><stop offset="1" stopColor="#fff2c4" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}pool`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
        <pattern id={`${id}brick`} width="36" height="20" patternUnits="userSpaceOnUse">
          <rect width="36" height="20" fill={brick} />
          <path d="M0 10H36M0 20H36M18 0V10M0 10V20M36 10V20" stroke={brickLine} strokeWidth="1.6" />
        </pattern>
        <pattern id={`${id}awn`} width="48" height="60" patternUnits="userSpaceOnUse" x="104">
          <rect width="24" height="60" fill={accent} /><rect x="24" width="24" height="60" fill="#fffdf8" />
        </pattern>
      </defs>

      {/* neighbours */}
      <rect x="0" y="196" width="92" height="222" fill={night ? "#23304a" : "#d5e0e2"} />
      <rect x="628" y="168" width="92" height="250" fill={night ? "#1e2a43" : "#dbe3dd"} />
      {[[16, 222], [52, 222], [16, 276], [52, 276]].map(([x, y], i) => <rect key={i} x={x} y={y} width="22" height="32" rx="2" fill={night ? (i === 1 ? "#f3c777" : "#31405f") : "#c0d0d5"} />)}
      {[[650, 196], [686, 196], [650, 252], [686, 252]].map(([x, y], i) => <rect key={i} x={x} y={y} width="20" height="32" rx="2" fill={night ? (i === 2 ? "#f3c777" : "#2c3a58") : "#c6d2ca"} />)}

      {/* the shop */}
      <rect x="92" y="96" width="536" height="322" fill={u("brick")} />
      <rect x="80" y="80" width="560" height="20" rx="3" fill={trim} />
      <rect x="88" y="100" width="544" height="7" fill={night ? "#4a4440" : "#e8dac6"} />

      {/* sign */}
      <rect x="108" y="122" width="504" height="90" rx="8" fill="rgba(0,0,0,.18)" />
      <rect x="108" y="118" width="504" height="90" rx="8" fill={accent} />
      <rect x="115" y="125" width="490" height="76" rx="5" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      {sign.map((l, i) => (
        <text key={i} className="wh-sign" x="360" y={sign.length === 1 ? 163 : 146 + i * 36} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="800" fill="#fff" letterSpacing="-.3">{l}</text>
      ))}
      {[190, 360, 530].map((x) => (
        <g key={x}>
          <path d={`M${x} 100 v-14 q0 -10 10 -10 h6`} fill="none" stroke={night ? "#2c2a2a" : "#6d6660"} strokeWidth="4" strokeLinecap="round" transform={`translate(-8 18)`} />
          <path d={`M${x - 12} 112 h24 l-5 -11 h-14 z`} fill={night ? "#2c2a2a" : "#6d6660"} />
          {night && <path d={`M${x - 12} 112 h24 l46 96 h-116 z`} fill={u("cone")} opacity=".5" />}
        </g>
      ))}

      {/* windows */}
      {[[116, 208], [434, 170]].map(([x, w], k) => (
        <g key={k}>
          <rect x={x - 6} y="262" width={w + 12} height="126" rx="3" fill={trim} />
          <rect x={x} y="268" width={w} height="114" fill={glass} />
          {[312, 348, 381].map((y, r) => (
            <g key={y}>
              <rect x={x + 8} y={y} width={w - 16} height="3" fill={shelf} />
              {Array.from({ length: Math.floor((w - 24) / 17) }, (_, i) => {
                const h = 11 + ((i * 7 + r * 5 + k * 3) % 13);
                return <rect key={i} x={x + 13 + i * 17} y={y - h} width="11" height={h} rx="2" fill={goods[(i + r * 2 + k) % goods.length]} opacity={night ? 0.95 : 0.8} />;
              })}
            </g>
          ))}
          <path d={`M${x + 10} 382 L${x + 62} 268 h22 L${x + 32} 382 z`} fill="#fff" opacity={night ? 0.1 : 0.35} />
          <rect x={x + w / 2 - 2} y="268" width="4" height="114" fill={trim} />
        </g>
      ))}

      {/* door */}
      <rect x="336" y="252" width="86" height="166" rx="3" fill={trim} />
      <rect x="343" y="260" width="72" height="158" fill={accent} />
      <rect x="351" y="269" width="56" height="112" rx="2" fill={glass} />
      <path d="M357 381 L386 269 h12 L369 381 z" fill="#fff" opacity={night ? 0.12 : 0.4} />
      <rect x="398" y="330" width="4" height="30" rx="2" fill="#f7e3b0" />
      <g className={open ? "wh-open on" : "wh-open"}>
        <path d="M368 292 L379 281 L390 292" fill="none" stroke={night ? "#6b4a26" : "#7c8e94"} strokeWidth="1.5" />
        <rect x="357" y="291" width="44" height="21" rx="4" fill={open ? "#0d2b1a" : "#3a3a3f"} stroke={open ? "#58f0a0" : "#6f6f76"} strokeWidth="1.6" />
        <text x="379" y="302" textAnchor="middle" dominantBaseline="central" fontSize={open === false ? 8.6 : 11.5} fontWeight="800" letterSpacing=".6" fill={open ? "#7dffbd" : "#d9d9de"}>{open === null ? "" : open ? "OPEN" : "CLOSED"}</text>
      </g>

      {/* awning */}
      <path d="M104 214 H616 L628 246 H92 Z" fill={u("awn")} />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${92 + i * 24.36} 245 h24.36 v5 a12.18 11 0 0 1 -24.36 0 z`} fill={i % 2 ? "#fffdf8" : accent} />)}
      <path d="M104 214 H616 L628 246 H92 Z" fill={night ? "rgba(8,14,32,.28)" : "rgba(255,255,255,.06)"} />

      {/* cross sign */}
      <g className="wh-cross">
        <path d="M628 236 h22" stroke={night ? "#2c2a2a" : "#6d6660"} strokeWidth="4" />
        {night && <circle cx="668" cy="236" r="40" fill="#3ddc84" opacity=".18" />}
        <circle cx="668" cy="236" r="24" fill="#fff" /><circle cx="668" cy="236" r="24" fill="none" stroke="#1f9d57" strokeWidth="3" />
        <path d="M662 222 h12 v8 h8 v12 h-8 v8 h-12 v-8 h-8 v-12 h8 z" fill="#1f9d57" />
      </g>

      {/* pavement */}
      <rect x="-3000" y="416" width="6720" height="54" fill={night ? "#39435a" : "#d9d6cd"} />
      <rect x="-3000" y="416" width="6720" height="5" fill={night ? "#4a556e" : "#eeebe2"} />
      {Array.from({ length: 41 }, (_, i) => -2340 + i * 120).map((x) => <path key={x} d={`M${x} 421 l-16 49`} stroke={night ? "#2f384d" : "#c8c4b9"} strokeWidth="2" />)}
      {night && <><path d="M112 421 h216 l26 49 h-268 z" fill={u("pool")} /><path d="M342 421 h74 l12 49 h-98 z" fill={u("pool")} /><path d="M430 421 h178 l26 49 h-230 z" fill={u("pool")} /></>}
      {[318, 440].map((x) => (
        <g key={x} transform={`translate(${x - 12} 0)`}>
          <circle cx="12" cy="374" r="15" fill={night ? "#2f6a46" : "#5fa46c"} /><circle cx="3" cy="384" r="11" fill={night ? "#285c3d" : "#4f955d"} /><circle cx="21" cy="384" r="11" fill={night ? "#28613f" : "#68ad74"} />
          <path d="M-3 392 h30 l-4 28 h-22 z" fill={night ? "#59504a" : "#b98e67"} />
        </g>
      ))}
    </svg>
  );
}
