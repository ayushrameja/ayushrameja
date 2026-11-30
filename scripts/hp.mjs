// Low-HP health bar: HP drains for every day without a contribution, refills on commit.
// Writes assets/hp-dark.svg and assets/hp-light.svg. Needs GITHUB_TOKEN (Actions provides it).
import { writeFileSync } from "node:fs";

const USER = process.env.HP_USER ?? "ayushrameja";
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error("GITHUB_TOKEN is required");

const DRAIN_PER_DAY = 14;
const SEGMENTS = 20;

const query = `query($login: String!) { user(login: $login) { contributionsCollection {
  contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "low-hp-bar" },
  body: JSON.stringify({ query, variables: { login: USER } }),
});
const json = await res.json();
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));

const days = json.data.user.contributionsCollection.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .sort((a, b) => a.date.localeCompare(b.date));

const today = days.at(-1).date;
const last = [...days].reverse().find((d) => d.contributionCount > 0);
const daysSince = last ? Math.round((Date.parse(today) - Date.parse(last.date)) / 864e5) : 99;
const hp = Math.max(0, 100 - DRAIN_PER_DAY * daysSince);
const week = days.slice(-7).reduce((s, d) => s + d.contributionCount, 0);
let streak = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) streak++;
  else if (i === days.length - 1) continue; // today not over yet
  else break;
}

const state =
  hp === 100 ? { color: "#c8f53c", label: "FULL HP", line: "Shipping. Do not disturb." } :
  hp >= 70   ? { color: "#c8f53c", label: "HEALTHY", line: "Probably mid-refactor." } :
  hp >= 40   ? { color: "#ffb02e", label: "TOOK A HIT", line: "Touching grass, allegedly." } :
  hp > 0     ? { color: "#ff5a3c", label: "LOW HP", line: "One commit away from healing." } :
               { color: "#ff5a3c", label: "K.O.", line: "Respawning soon. Send coffee." };

const lastText = daysSince === 0 ? "today" : daysSince === 1 ? "yesterday" : daysSince > 60 ? "a long time ago" : `${daysSince} days ago`;
const filled = Math.round((hp / 100) * SEGMENTS);
const low = hp < 40;

const themes = {
  dark:  { panel: "#0a0a0c", ink: "#f4f1ea", soft: "#a9a6b3", line: "#2c2c34", empty: "#1b1b21" },
  light: { panel: "#fffdf9", ink: "#1c1c22", soft: "#5c5b66", line: "#e4dfd5", empty: "#ece7dd" },
};
const FONT = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const W = 1280, H = 168, X0 = 72, BAR_W = 900, GAP = 6;
const segW = (BAR_W - GAP * (SEGMENTS - 1)) / SEGMENTS;

const svg = (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">HP ${hp}/100 (${state.label}). Last contribution ${lastText}. ${week} contributions in the last 7 days.</title>
<style>
  .seg { transform-box: fill-box; transform-origin: left; animation: fill .5s cubic-bezier(.22,1,.36,1) both; }
  @keyframes fill { from { transform: scaleX(0); } }
  .pulse { animation: pulse 1s ease-in-out infinite alternate; }
  @keyframes pulse { to { opacity: .35; } }
  @media (prefers-reduced-motion: reduce) { .seg, .pulse { animation: none; } }
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="32" fill="${t.panel}" stroke="${t.line}"/>
<g font-family="${FONT}">
  <text x="${X0}" y="58" font-size="22" font-weight="700" fill="${t.ink}" letter-spacing="2">HP</text>
  <text x="${X0 + 52}" y="58" font-size="22" fill="${t.soft}">${hp}<tspan fill="${t.soft}" opacity=".6"> / 100</tspan></text>
  <text x="${X0 + BAR_W}" y="58" font-size="20" font-weight="700" fill="${state.color}" text-anchor="end" letter-spacing="2"${low ? ' class="pulse"' : ""}>${state.label}</text>
  ${Array.from({ length: SEGMENTS }, (_, i) => {
    const on = i < filled;
    return `<rect${on ? ` class="seg" style="animation-delay:${(i * 0.04).toFixed(2)}s"` : ""} x="${(X0 + i * (segW + GAP)).toFixed(1)}" y="76" width="${segW.toFixed(1)}" height="26" rx="5" fill="${on ? state.color : t.empty}"/>`;
  }).join("\n  ")}
  <text x="${X0}" y="136" font-size="17" fill="${t.soft}">${state.line}  ·  last commit ${lastText}  ·  ${week} this week  ·  streak ${streak}d</text>
  <text x="${W - 72}" y="94" font-size="15" fill="${t.soft}" text-anchor="end" opacity=".8">−${DRAIN_PER_DAY}/day idle</text>
  <text x="${W - 72}" y="116" font-size="15" fill="${t.soft}" text-anchor="end" opacity=".8">commit to heal</text>
</g>
</svg>
`;

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/hp-${name}.svg`, import.meta.url), svg(t));
}
console.log(JSON.stringify({ hp, daysSince, week, streak, state: state.label }));
