// Generates assets/header-dark.svg and assets/header-light.svg.
// Palette mirrors ayush.im tokens (violet, lime, coral, sky on near-black / paper).
import { writeFileSync } from "node:fs";

const W = 1280, H = 360, R = 48;
const FONT = `'Inter Tight', Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

const themes = {
  dark: { panel: "#0a0a0c", ink: "#f4f1ea", soft: "#a9a6b3", line: "#2c2c34", glow: 0.55, grain: "light", chip: "#16161a" },
  light: { panel: "#fffdf9", ink: "#1c1c22", soft: "#5c5b66", line: "#e4dfd5", glow: 0.38, grain: "dark", chip: "#f4f1ea" },
};

const svg = (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">Ayush Rameja</title>
<desc id="d">Turning ideas into meaningful work. Engineer at Autodesk, building games and tools at Low HP Studio.</desc>
<defs>
  <clipPath id="panel"><rect width="${W}" height="${H}" rx="${R}"/></clipPath>
  <radialGradient id="g-sky"><stop offset="0" stop-color="#5cc8ff" stop-opacity="${t.glow}"/><stop offset="1" stop-color="#5cc8ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-coral"><stop offset="0" stop-color="#ff5a3c" stop-opacity="${t.glow}"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-violet"><stop offset="0" stop-color="#7c5cff" stop-opacity="${t.glow}"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-lime"><stop offset="0" stop-color="#c8f53c" stop-opacity="${t.glow * 0.8}"/><stop offset="1" stop-color="#c8f53c" stop-opacity="0"/></radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
    ${t.grain === "light"
      ? `<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.62"/>`
      : `<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 -.62"/>`}
  </filter>
</defs>
<style>
  .drift-a { animation: a 18s ease-in-out infinite alternate; }
  .drift-b { animation: b 22s ease-in-out infinite alternate; }
  .drift-c { animation: c 26s ease-in-out infinite alternate; }
  @keyframes a { to { transform: translate(-90px, 40px); } }
  @keyframes b { to { transform: translate(110px, -30px); } }
  @keyframes c { to { transform: translate(-60px, -50px); } }
  .blink { animation: blink 1.1s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .drift-a, .drift-b, .drift-c, .blink { animation: none; }
  }
</style>
<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${t.panel}"/>
  <ellipse class="drift-a" cx="1060" cy="40" rx="420" ry="300" fill="url(#g-sky)"/>
  <ellipse class="drift-b" cx="1180" cy="340" rx="380" ry="260" fill="url(#g-coral)"/>
  <ellipse class="drift-c" cx="760" cy="380" rx="360" ry="220" fill="url(#g-violet)"/>
  <ellipse class="drift-a" cx="880" cy="140" rx="200" ry="160" fill="url(#g-lime)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${R}" fill="none" stroke="${t.line}"/>

<g font-family="${FONT}" fill="${t.ink}">
  <text x="72" y="104" font-family="${MONO}" font-size="20" letter-spacing="2" fill="${t.soft}">HI, I’M</text>
  <text x="68" y="196" font-size="92" font-weight="700" letter-spacing="-3">Ayush Rameja<tspan fill="#ff5a3c">.</tspan></text>
  <text x="72" y="250" font-size="30" font-family="Georgia, 'Times New Roman', serif" font-style="italic" fill="${t.soft}">Turning ideas into meaningful work.</text>
  <g font-family="${MONO}" font-size="18" fill="${t.soft}">
    <text x="72" y="306">engineer @ autodesk  ·  building games &amp; tools @ low hp studio<tspan class="blink" fill="#c8f53c"> ▌</tspan></text>
  </g>
</g>
</svg>
`;

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/header-${name}.svg`, import.meta.url), svg(t));
}
console.log("header svgs written");
