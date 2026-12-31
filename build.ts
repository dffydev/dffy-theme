// Draws the images and the color tables from palette.json. Run it after changing a color:
//
//   bun build.ts
//
// It writes images/, PALETTE.md, and the part of the README between the palette comments.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Theme {
  flavor: string;
  appearance: "dark" | "light";
  colors: Record<string, string>;
  ansi: string[];
}

const at = (path: string) => join(import.meta.dir, path);
const palette: Record<string, Theme> = JSON.parse(readFileSync(at("palette.json"), "utf8"));

/** The roles the strips and the README show. PALETTE.md has all of them. */
const MAIN = [
  "background", "surface", "selection", "comment", "foreground",
  "keyword", "function", "type", "string", "number", "hint",
  "red", "green", "blue", "purple",
];
const STRIP = [
  "background", "surface", "selection", "comment", "muted", "foreground",
  "keyword", "function", "type", "string", "hint", "blue", "purple",
];

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

function hsl(hex: string): string {
  const [r = 0, g = 0, b = 0] = channels(hex).map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const lightness = max - range / 2;
  const saturation = range === 0 ? 0 : range / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (range > 0) {
    if (max === r) hue = ((g - b) / range + 6) % 6;
    else if (max === g) hue = (b - r) / range + 2;
    else hue = (r - g) / range + 4;
  }
  return `${Math.round(hue * 60) % 360}° ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`;
}

const swatchPath = (hex: string) => `images/swatches/${hex.slice(1)}.svg`;
const swatch = (hex: string) => `<img src="${swatchPath(hex)}" alt="" width="72" height="28">`;

// The outline keeps a swatch visible on a page of its own color.
const renderSwatch = (hex: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="28"><rect x=".5" y=".5" width="71" height="27" rx="4" fill="${hex}" stroke="#808080" stroke-opacity=".4"/></svg>\n`;

function renderStrip(name: string, { colors }: Theme): string {
  const width = 1200 / STRIP.length;
  const bands = STRIP.map((role, i) => `    <rect x="${(i * width).toFixed(2)}" width="${(width + 0.5).toFixed(2)}" height="260" fill="${colors[role]}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="260" viewBox="0 0 1200 260">
  <title>${name}: ${STRIP.join(", ")}</title>
  <clipPath id="edge"><rect width="1200" height="260" rx="12"/></clipPath>
  <g clip-path="url(#edge)">
${bands.join("\n")}
  </g>
  <rect x="1" y="1" width="1198" height="258" rx="11" fill="none" stroke="#808080" stroke-opacity=".4" stroke-width="2"/>
</svg>
`;
}

type Span = [role: string, text: string];

const SAMPLE: Span[][] = [
  [["comment", "// Greet says hi to everyone on the list."]],
  [["keyword", "func"], ["function", " Greet"], ["muted", "("], ["foreground", "names "], ["muted", "[]"], ["type", "string"], ["muted", ") "], ["type", "int"], ["muted", " {"]],
  [["keyword", "    for"], ["foreground", " _"], ["muted", ","], ["foreground", " name "], ["muted", ":="], ["keyword", " range"], ["foreground", " names "], ["muted", "{"]],
  [["foreground", "        fmt"], ["muted", "."], ["function", "Printf"], ["muted", "("], ["string", "\"hi %s"], ["keyword", "\\n"], ["string", "\""], ["muted", ", "], ["foreground", "name"], ["muted", ")"]],
  [["muted", "    }"]],
  [["keyword", "    return"], ["foreground", " len"], ["muted", "("], ["foreground", "names"], ["muted", ") * "], ["number", "42"]],
  [["muted", "}"]],
];

function renderPreview(name: string, { colors, ansi }: Theme): string {
  const lines = SAMPLE.map((spans, i) => {
    const y = 74 + i * 24;
    const code = spans.map(([role, text]) => `<tspan fill="${colors[role]}">${text}</tspan>`).join("");
    return `  <text x="36" y="${y}" text-anchor="end" fill="${colors.gutter}">${i + 1}</text>\n  <text x="56" y="${y}" xml:space="preserve">${code}</text>`;
  });
  const dots = ansi.slice(1, 7).map((color, i) => `  <circle cx="${64 + i * 28}" cy="252" r="8" fill="${color}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="560" viewBox="0 0 560 280" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="15">
  <rect width="560" height="280" rx="10" fill="${colors.background}"/>
  <path d="M0 40V10A10 10 0 0 1 10 0H550A10 10 0 0 1 560 10V40Z" fill="${colors.sunken}"/>
  <text x="280" y="25" text-anchor="middle" font-size="13" fill="${colors.muted}">${name}</text>
${lines.join("\n")}
${dots.join("\n")}
  <rect x=".5" y=".5" width="559" height="279" rx="9.5" fill="none" stroke="#808080" stroke-opacity=".4"/>
</svg>
`;
}

const roleTable = ({ colors }: Theme, roles: string[]) =>
  [
    "| Color | Hex | RGB | HSL | Swatch |",
    "|-------|-----|-----|-----|--------|",
    ...roles.map((role) => {
      const hex = colors[role] ?? "";
      return `| \`${role}\` | \`${hex}\` | \`${channels(hex).join(" ")}\` | \`${hsl(hex)}\` | ${swatch(hex)} |`;
    }),
  ].join("\n");

const terminalTable = ({ ansi }: Theme) =>
  [
    "| Terminal | Normal | | Bright | |",
    "|----------|--------|-|--------|-|",
    ...ansi.slice(0, 8).map((hex, i) => {
      const bright = ansi[i + 8] ?? "";
      return `| ${i} and ${i + 8} | \`${hex}\` | ${swatch(hex)} | \`${bright}\` | ${swatch(bright)} |`;
    }),
  ].join("\n");

const strip = (name: string) => `![The colors of ${name}](images/${name}-palette.svg)`;

rmSync(at("images"), { recursive: true, force: true });
mkdirSync(at("images/swatches"), { recursive: true });
for (const [name, theme] of Object.entries(palette)) {
  writeFileSync(at(`images/${name}.svg`), renderPreview(name, theme));
  writeFileSync(at(`images/${name}-palette.svg`), renderStrip(name, theme));
  for (const hex of [...Object.values(theme.colors), ...theme.ansi]) writeFileSync(at(swatchPath(hex)), renderSwatch(hex));
}

const sections = Object.entries(palette).map(
  ([name, theme]) => `## ${name}\n\n${strip(name)}\n\n${roleTable(theme, Object.keys(theme.colors))}\n\n${terminalTable(theme)}`,
);
writeFileSync(
  at("PALETTE.md"),
  `<!-- Written by build.ts from palette.json. -->

# Palette

Every color of every flavor. [SPEC.md](SPEC.md) says what each one is for, and
[palette.json](palette.json) has the same values for programs.

${Object.keys(palette).map((name) => `- [${name}](#${name})`).join("\n")}

${sections.join("\n\n")}
`,
);

const main = Object.entries(palette)
  .filter(([, theme]) => theme.flavor === "ember")
  .map(([name, theme]) => `### ${name}\n\n${strip(name)}\n\n${roleTable(theme, MAIN)}`)
  .join("\n\n");
const [start, end] = ["<!-- palette:start, written by build.ts -->", "<!-- palette:end -->"];
const readme = readFileSync(at("README.md"), "utf8");
if (!readme.includes(start) || !readme.includes(end)) throw new Error("README.md has lost its palette comments");
writeFileSync(at("README.md"), `${readme.slice(0, readme.indexOf(start) + start.length)}\n\n${main}\n\n${readme.slice(readme.indexOf(end))}`);
