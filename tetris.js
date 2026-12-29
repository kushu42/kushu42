// Draws tetris.svg and tetris-dark.svg from a GitHub contribution graph.
// Usage: GITHUB_TOKEN=... node tetris.js <username>
import { writeFileSync } from "node:fs";
import { ArcadeRenderer } from "pacman-contribution-graph";

// The library can also call its author's server, so only GitHub is allowed.
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (new URL(url).origin !== "https://api.github.com") throw new Error(`Blocked request to ${url}`);
  return realFetch(url, options);
};

const username = process.argv[2];
const accessToken = process.env.GITHUB_TOKEN;
if (!username || !accessToken) throw new Error("Usage: GITHUB_TOKEN=... node tetris.js <username>");

for (const [gameTheme, file] of [["github", "tetris.svg"], ["github-dark", "tetris-dark.svg"]]) {
  let svg;
  await new ArcadeRenderer({
    game: "tetris",
    platform: "github",
    username,
    gameTheme,
    githubSettings: { accessToken },
    svgCallback: (result) => (svg = result),
  }).start();
  if (!svg?.includes("</svg>")) throw new Error(`No image generated for ${file}`);
  writeFileSync(file, svg);
}
