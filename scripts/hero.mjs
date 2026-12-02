// Generates assets/banner.svg: a README-sized take on the ayush.im hero.
// Centred layout: the monogram on its own over the hero glow, name, tagline.
// The hero is always dark on the site, so one file serves both GitHub themes.
import { writeFileSync } from "node:fs";

const W = 1280, H = 600, R = 56, CX = W / 2;
const FONT = `'Inter Tight', Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif`;
const C = { violet: "#7c5cff", lime: "#c8f53c", coral: "#ff5a3c", sky: "#5cc8ff" };
const INK = "#f4f1ea", MUTED = "#a9a6b3", LINE = "#34343c", PANEL = "#0a0a0c";

// Hex mix, standing in for the site's color-mix(in oklab, ...).
const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

// Monogram paths and tones straight from the portfolio (src/brand).
const heroTiles = ["M24.466 1V24L1.0194 24C1.27024 17.9788 3.82103 12.2706 8.16493 8.00942C12.5088 3.74826 18.3279 1.24607 24.466 1ZM22.4272 10.25V20L10.9587 20C11.8172 17.5232 13.3317 15.3149 15.347 13.6016C17.3623 11.8882 19.8059 10.7315 22.4272 10.25Z", "M26.5049 1C32.643 1.24607 38.4621 3.74826 42.806 8.00942C47.1499 12.2706 49.7006 17.9788 49.9515 24H26.5049V1ZM30.5826 10.25V20H42.051C41.1925 17.5232 39.678 15.3149 37.6627 13.6016C35.6474 11.8882 33.2038 10.7315 30.5826 10.25Z", "M1.01941 26H24.466V49C18.3279 48.7539 12.5088 46.2517 8.16494 41.9906C3.82103 37.7294 1.27025 32.0212 1.01941 26ZM10.449 28H20.3883V39.25C17.8634 38.4079 15.6123 36.9222 13.8657 34.9453C12.1191 32.9684 10.9399 30.5713 10.449 28Z", "M26.5048 26H49.9514V49H26.5048V26Z", "M78.4951 1C72.357 1.24607 66.538 3.74826 62.194 8.00942C57.8501 12.2706 55.2994 17.9788 55.0485 24H78.4951V1Z", "M80.5339 1C86.672 1.24607 92.4911 3.74826 96.835 8.00942C101.179 12.2706 103.73 17.9788 103.981 24H80.5339V1ZM84.6116 10.25V20H96.0801C95.2216 17.5232 93.7071 15.3149 91.6918 13.6016C89.6765 11.8882 87.2329 10.7315 84.6116 10.25Z", "M55.0486 26H78.4952V49C72.3571 48.7539 66.538 46.2517 62.1941 41.9906C57.8502 37.7294 55.2994 32.0212 55.0486 26Z", "M80.5339 26H103.981V49C97.8425 48.7539 92.0234 46.2517 87.6795 41.9906C83.3356 37.7294 80.7848 32.0212 80.5339 26ZM89.9635 28H99.9029V39.25C97.378 38.4079 95.1268 36.9222 93.3802 34.9453C91.6336 32.9684 90.4544 30.5713 89.9635 28Z"];
const markTones = [["violet", "coral"], ["lime", "sky"], ["coral", "lime"], ["sky", "violet"]];

// The logo sits in a 216px-tall band where the site's mosaic sits.
const P = 216, PY = 124, MY = PY;

const S = 3.2; // monogram scale (viewBox is 105 x 50)
const marquee = "Built from curiosity. Built from curiosity. ";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">Ayush Rameja</title>
<desc id="d">Full-stack engineer building useful digital products. Built with care. Driven by curiosity.</desc>
<defs>
  <clipPath id="panel"><rect width="${W}" height="${H}" rx="${R}"/></clipPath>
  <radialGradient id="glow-a" cx="0" cy=".62" r=".5" gradientTransform="translate(0 .62) scale(.6 1.28) translate(0 -.62)"><stop offset="0" stop-color="${C.violet}" stop-opacity=".55"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow-b" cx=".3" cy="1" r=".5" gradientTransform="translate(.3 1) scale(1.08 .72) translate(-.3 -1)"><stop offset="0" stop-color="${C.coral}" stop-opacity=".45"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow-c" cx="1" cy=".38" r=".5" gradientTransform="translate(1 .38) scale(.6 1.28) translate(-1 -.38)"><stop offset="0" stop-color="${C.sky}" stop-opacity=".45"/><stop offset="1" stop-color="${C.sky}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow-d" cx=".7" cy="0" r=".5" gradientTransform="translate(.7 0) scale(1.08 .72) translate(-.7 0)"><stop offset="0" stop-color="${C.lime}" stop-opacity=".32"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
  <linearGradient id="marquee" x1="0" x2="${W}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.violet}"/><stop offset=".33" stop-color="${C.sky}"/><stop offset=".66" stop-color="${C.lime}"/><stop offset="1" stop-color="${C.coral}"/></linearGradient>
  ${markTones.map(([tone, blend], i) => `<linearGradient id="mark-${i}" x2="1" y2="1"><stop offset="0" stop-color="${mix(C[tone], "#ffffff", 0.3)}"/><stop offset=".45" stop-color="${C[tone]}"/><stop offset="1" stop-color="${mix(C[tone], C[blend], 0.6)}"/></linearGradient>`).join("\n  ")}
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.62"/>
  </filter>
</defs>
<style>
  .marquee { transform-box: fill-box; animation: drift 60s linear infinite; }
  @keyframes drift { to { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .marquee { animation: none; } }
</style>

<g clip-path="url(#panel)">
  <rect width="${W}" height="${H}" fill="${PANEL}"/>
  <rect width="${W}" height="${H}" fill="url(#glow-a)"/>
  <rect width="${W}" height="${H}" fill="url(#glow-b)"/>
  <rect width="${W}" height="${H}" fill="url(#glow-c)"/>
  <rect width="${W}" height="${H}" fill="url(#glow-d)"/>
  <g class="marquee" opacity=".17" font-family="${FONT}" font-size="168" letter-spacing="-5" fill="url(#marquee)">
    <text x="-90" y="${MY + P / 2 + 58}">${marquee}${marquee}</text>
  </g>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity=".45"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${R}" fill="none" stroke="${LINE}"/>

<g font-family="${FONT}" font-size="22" fill="${MUTED}">
  <text x="56" y="62">India · IST</text>
  <text x="${W - 56}" y="62" text-anchor="end">Bengaluru, India</text>
</g>

<g transform="translate(${CX - 52.5 * S - 0.5 * S} ${PY + (P - 48 * S) / 2 - 1 * S}) scale(${S})">
  ${heroTiles.map((d, i) => `<path d="${d}" fill="url(#mark-${i % 4})" fill-rule="evenodd"/>`).join("\n  ")}
</g>

<g font-family="${FONT}" text-anchor="middle">
  <text x="${CX}" y="${MY + P + 82}" font-size="56" font-weight="600" letter-spacing="-2" fill="${INK}">Ayush Rameja</text>
  <text x="${CX}" y="${MY + P + 124}" font-size="22" fill="${INK}">Full-stack engineer building useful digital products.</text>
  <text x="${CX}" y="${MY + P + 154}" font-size="22" fill="${MUTED}">Built with care. Driven by curiosity.</text>
</g>
<g font-family="${FONT}" font-size="20" fill="${MUTED}">
  <text x="56" y="${H - 40}">Thoughtful interfaces. Working software.</text>
  <text x="${W - 56}" y="${H - 40}" text-anchor="end">Autodesk · Low HP Studio</text>
</g>
</svg>
`;

writeFileSync(new URL("../assets/banner.svg", import.meta.url), svg);
console.log(`banner.svg written (${(svg.length / 1024).toFixed(0)} KB)`);
