/**
 * Pixel-art winter decoration for the Holiday theme (copied from the AMS SWE
 * ticketing app so the two match). Sprites are drawn from character grids as
 * crisp SVG rects, no image files.
 *   - SnowFloaters: background layer of drifting snowflakes and the odd falling present
 *     (movement is a CSS animation, see .snow-floaters in index.css)
 *   - PixelSnowman, PixelTree, PixelGift: small sprites for the login card
 */

// w = the flake itself
const FLAKE_TONES = {
  white: { w: "#ffffff" },
  ice: { w: "#bfe6ff" },
  blue: { w: "#4a8fc4" },
};

const FLAKE_GRID = [
  "w...w...w",
  ".w..w..w.",
  "..w.w.w..",
  "...www...",
  "wwwwwwwww",
  "...www...",
  "..w.w.w..",
  ".w..w..w.",
  "w...w...w",
];

const FLAKE_SMALL_GRID = [
  ".w.",
  "www",
  ".w.",
];

const DOT_GRID = ["ww", "ww"];

// One shared palette for the colored sprites.
const SPRITE_COLORS = {
  r: "#d9503f", R: "#a83426", g: "#1f8f6e", G: "#166b52", y: "#e8b52a", w: "#ffffff",
  s: "#cfdbe6", b: "#7a4a21", c: "#1b2431", o: "#f08a2a", n: "#3a55a8",
};

// c = hat, r = hat band / scarf, w/s = snow and its shaded edge, o = carrot, g = scarf, b = stick arm
const SNOWMAN_GRID = [
  "...ccccc...",
  "...ccccc...",
  "...crrrc...",
  ".ccccccccc.",
  "..sssssss..",
  ".swwwwwwws.",
  ".swcwwwcws.",
  ".swwwoowws.",
  ".swwcwcwws.",
  "..swwwwws..",
  ".srgrgrgrs.",
  "b.swwwwws.b",
  ".bswwcwwsb.",
  "..swwwwws..",
  ".swwwcwwwws",
  ".swwwwwwws.",
  ".swwwcwwws.",
  "..swwwwws..",
  "...sssss...",
];

// A present: b = box, R = ribbon (swapped for the real colors below).
const GIFT_ROWS = ["..R.R..", "...R...", "bbbRbbb", "bbbRbbb", "RRRRRRR", "bbbRbbb", "bbbRbbb"];
const GIFT_TONES = [
  { box: "#d9503f", ribbon: "#e8b52a" },
  { box: "#1f8f6e", ribbon: "#ffffff" },
  { box: "#3a55a8", ribbon: "#d9503f" },
  { box: "#e8b52a", ribbon: "#d9503f" },
];

// Gold star on top, tiers of boughs, lights scattered over the boughs, and a trunk.
function buildTree(tiers = 5) {
  const maxHalf = tiers + 2;
  const width = maxHalf * 2 + 1;
  const empty = () => Array(width).fill(".");
  const rows = [empty(), empty()];
  rows[0][maxHalf] = "y";
  [-1, 0, 1].forEach((dx) => (rows[1][maxHalf + dx] = "y"));
  for (let t = 0; t < tiers; t++) {
    for (let r = 0; r < 4; r++) {
      const half = Math.max(1, t + r);
      const row = empty();
      for (let dx = -half; dx <= half; dx++) row[maxHalf + dx] = dx > 0 ? "G" : "g";
      rows.push(row);
    }
  }
  const lights = "rywnrywn";
  rows.slice(2).forEach((row, i) => {
    row.forEach((ch, x) => {
      if ((ch === "g" || ch === "G") && (x * 3 + (i + 2) * 5) % 7 === 0) row[x] = lights[(x + i + 2) % lights.length];
    });
  });
  const trunk = empty();
  [-1, 0, 1].forEach((dx) => (trunk[maxHalf + dx] = "b"));
  rows.push(trunk.slice(), trunk.slice());
  return rows.map((r) => r.join(""));
}

const TREE_GRID = buildTree();

// Renders a character grid as crisp SVG rects, merging runs along each row.
function PixelSprite({ grid, colors, size, className }) {
  const rects = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x;
      while (end + 1 < row.length && row[end + 1] === ch) end++;
      if (ch !== ".") {
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x + 1} height={1} fill={colors[ch]} />);
      }
      x = end + 1;
    }
  });
  const width = grid[0].length;
  const height = grid.length;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}

function PixelSnowflake({ tone = "white", size = 32 }) {
  return <PixelSprite grid={FLAKE_GRID} colors={FLAKE_TONES[tone]} size={size} />;
}

export function PixelSnowman({ size = 40 }) {
  return <PixelSprite grid={SNOWMAN_GRID} colors={SPRITE_COLORS} size={size} />;
}

export function PixelTree({ size = 40 }) {
  return <PixelSprite grid={TREE_GRID} colors={SPRITE_COLORS} size={size} />;
}

export function PixelGift({ tone = 0, size = 28 }) {
  const { box, ribbon } = GIFT_TONES[tone % GIFT_TONES.length];
  return <PixelSprite grid={GIFT_ROWS} colors={{ b: box, R: ribbon }} size={size} />;
}

// What the background layer cycles through: mostly small flakes, a few big ones and the odd present.
const KINDS = ["flake", "dot", "dot", "small", "dot", "flake", "gift", "dot", "small", "dot", "flake", "dot", "dot", "small", "dot"];
const FLAKE_COLOR_NAMES = ["white", "ice", "white"];

const ITEMS = Array.from({ length: 42 }, (_, i) => ({
  kind: KINDS[i % KINDS.length],
  tone: FLAKE_COLOR_NAMES[i % FLAKE_COLOR_NAMES.length],
  giftTone: i % GIFT_TONES.length,
  left: (i * 23.7 + 3) % 97,
  size: 16 + ((i * 7) % 18),
  duration: 16 + ((i * 3) % 14),
  delay: -((i * 3.1) % 28),
  reverse: i % 2 === 1,
}));

function Sprite({ item }) {
  switch (item.kind) {
    case "dot":
      return <PixelSprite grid={DOT_GRID} colors={FLAKE_TONES.white} size={item.size * 0.28} />;
    case "gift":
      return <PixelGift tone={item.giftTone} size={item.size * 0.7} />;
    case "small":
      return <PixelSprite grid={FLAKE_SMALL_GRID} colors={FLAKE_TONES[item.tone]} size={item.size * 0.5} />;
    default:
      return <PixelSnowflake tone={item.tone} size={item.size} />;
  }
}

export function SnowFloaters() {
  return (
    <div className="snow-floaters" aria-hidden="true">
      {ITEMS.map((item, i) => (
        <span
          key={i}
          className={`${item.kind}${item.reverse ? " reverse" : ""}`}
          style={{
            left: `${item.left}%`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          <Sprite item={item} />
        </span>
      ))}
    </div>
  );
}
