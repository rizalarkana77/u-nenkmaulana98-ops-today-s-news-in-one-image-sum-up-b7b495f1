// The Sunday Ledger - 6 December 2026 front page renderer.
// Pure Node 22 standard library only. No network. Deterministic output:
// the same bytes are written on every run. Writes one PNG (1024x1024,
// under 1 MiB) to $MAKEFUN_OUTPUT_DIR/entry.png.

import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

type RGB = [number, number, number];

const CREAM: RGB = [247, 242, 230];
const PAPER: RGB = [255, 253, 247];
const INK: RGB = [20, 20, 20];
const RED: RGB = [185, 28, 28];
const BLUE: RGB = [29, 78, 216];
const TEAL: RGB = [13, 118, 110];
const AMBER: RGB = [180, 83, 9];
const PURPLE: RGB = [109, 40, 217];
const GREEN: RGB = [21, 128, 61];
const GREY: RGB = [82, 82, 82];
const LIGHT: RGB = [231, 224, 206];
const SKY: RGB = [186, 220, 245];
const SAND: RGB = [245, 222, 179];
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

// 5x7 bitmap font, uppercase only. Each glyph is 7 rows of 5 pixels.
const FONT: Record<string, string[]> = {
  "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  "C": [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  "D": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  "E": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  "F": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  "G": [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  "H": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  "I": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  "J": ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  "K": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  "M": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  "N": ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  "O": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "P": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  "R": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  "S": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "U": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "V": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  "X": ["#...#", ".#.#.", "..#..", "..#..", "..#..", ".#.#.", "#...#"],
  "Y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  "Z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", "#####"],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "'": [".##..", ".##..", "..#..", ".....", ".....", ".....", "....."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", ".#.##", "#..##"],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
  "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
};

const pixels = new Uint8Array(W * H * 4);

function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  pixels[i] = c[0];
  pixels[i + 1] = c[1];
  pixels[i + 2] = c[2];
  pixels[i + 3] = 255;
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPx(xx, yy, c);
  }
}

function strokeRect(x: number, y: number, w: number, h: number, t: number, c: RGB): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = cy - r; yy <= cy + r; yy++) {
    for (let xx = cx - r; xx <= cx + r; xx++) {
      const dx = xx - cx;
      const dy = yy - cy;
      if (dx * dx + dy * dy <= r * r) setPx(xx, yy, c);
    }
  }
}

function fillTriangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB): void {
  const minX = Math.min(x1, x2, x3);
  const maxX = Math.max(x1, x2, x3);
  const minY = Math.min(y1, y2, y3);
  const maxY = Math.max(y1, y2, y3);
  const d = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
  if (d === 0) return;
  for (let yy = minY; yy <= maxY; yy++) {
    for (let xx = minX; xx <= maxX; xx++) {
      const a = ((y2 - y3) * (xx - x3) + (x3 - x2) * (yy - y3)) / d;
      const b = ((y3 - y1) * (xx - x3) + (x1 - x3) * (yy - y3)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) setPx(xx, yy, c);
    }
  }
}

function drawLine(x1: number, y1: number, x2: number, y2: number, t: number, c: RGB): void {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let s = 0; s <= steps; s++) {
    const xx = Math.round(x1 + ((x2 - x1) * s) / steps);
    const yy = Math.round(y1 + ((y2 - y1) * s) / steps);
    fillRect(xx, yy, t, t, c);
  }
}

function charAdvance(scale: number): number {
  return 6 * scale;
}

function textWidth(text: string, scale: number): number {
  if (text.length === 0) return 0;
  return text.length * charAdvance(scale) - scale;
}

function drawText(x: number, y: number, text: string, scale: number, c: RGB): void {
  const up = text.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const glyph = FONT[ch] ?? FONT["?"];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col] === "#") {
          fillRect(cx + col * scale, y + row * scale, scale, scale, c);
        }
      }
    }
    cx += charAdvance(scale);
  }
}

function drawCentered(cx: number, y: number, text: string, scale: number, c: RGB): void {
  drawText(Math.round(cx - textWidth(text, scale) / 2), y, text, scale, c);
}

function wrapText(text: string, maxWidth: number, scale: number): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const trial = line === "" ? word : line + " " + word;
    if (textWidth(trial, scale) <= maxWidth || line === "") {
      line = trial;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== "") lines.push(line);
  return lines;
}

function drawWrapped(x: number, y: number, text: string, maxWidth: number, scale: number, c: RGB, lineGap: number): number {
  const lines = wrapText(text, maxWidth, scale);
  let cy = y;
  for (const line of lines) {
    drawText(x, cy, line, scale, c);
    cy += 7 * scale + lineGap;
  }
  return cy;
}

// --- Illustrations (simple deterministic scenes) ---

function iconRainTents(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  // cloud (centred)
  const cx = x + Math.floor(w / 2);
  fillCircle(cx - 34, y + 26, 18, GREY);
  fillCircle(cx, y + 20, 24, GREY);
  fillCircle(cx + 34, y + 26, 17, GREY);
  fillRect(cx - 48, y + 26, 96, 16, GREY);
  // rain
  for (let i = 0; i < 7; i++) {
    drawLine(cx - 42 + i * 14, y + 52, cx - 48 + i * 14, y + 74, 3, BLUE);
  }
  // tents
  fillTriangle(x + 40, y + h - 26, x + 90, y + h - 74, x + 140, y + h - 26, SAND);
  fillTriangle(x + 150, y + h - 26, x + 195, y + h - 66, x + 240, y + h - 26, WHITE);
  fillTriangle(x + 78, y + h - 26, x + 90, y + h - 48, x + 102, y + h - 26, INK);
  fillTriangle(x + 185, y + h - 26, x + 195, y + h - 44, x + 205, y + h - 26, INK);
  // flood water
  fillRect(x, y + h - 24, w, 24, BLUE);
  for (let i = 0; i < 8; i++) {
    fillRect(x + 12 + i * 36, y + h - 15, 20, 3, WHITE);
  }
  strokeRect(x, y, w, h, 2, INK);
}

function iconF1(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [254, 243, 199]);
  // track
  fillRect(x, y + h - 12, w, 12, INK);
  for (let i = 0; i < 4; i++) fillRect(x + 6 + i * 22, y + h - 7, 12, 3, WHITE);
  // car body
  fillRect(x + 14, y + 20, 48, 10, RED);
  fillRect(x + 28, y + 12, 20, 10, RED);
  fillRect(x + 32, y + 15, 12, 5, SKY);
  fillRect(x + 58, y + 10, 5, 16, INK);
  fillRect(x + 52, y + 8, 16, 5, INK);
  // wheels
  fillCircle(x + 26, y + 31, 6, BLACK);
  fillCircle(x + 52, y + 31, 6, BLACK);
  fillCircle(x + 26, y + 31, 2, WHITE);
  fillCircle(x + 52, y + 31, 2, WHITE);
  // chequered flag
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      fillRect(x + 4 + c * 5, y + 4 + r * 5, 5, 5, (r + c) % 2 === 0 ? BLACK : WHITE);
    }
  }
  strokeRect(x, y, w, h, 2, INK);
}

function iconShield(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [219, 234, 254]);
  // shield
  fillRect(x + 20, y + 6, 32, 22, BLUE);
  fillTriangle(x + 20, y + 28, x + 52, y + 28, x + 36, y + 42, BLUE);
  fillRect(x + 24, y + 10, 24, 16, [147, 197, 253]);
  // star
  fillCircle(x + 36, y + 19, 6, AMBER);
  drawLine(x + 36, y + 11, x + 36, y + 27, 3, AMBER);
  drawLine(x + 28, y + 19, x + 44, y + 19, 3, AMBER);
  strokeRect(x, y, w, h, 2, INK);
}

function iconHenna(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [252, 231, 243]);
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h / 2);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    fillCircle(Math.round(cx + Math.cos(a) * 13), Math.round(cy + Math.sin(a) * 13), 6, PURPLE);
  }
  fillCircle(cx, cy, 8, AMBER);
  fillCircle(cx, cy, 4, RED);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.39;
    fillCircle(Math.round(cx + Math.cos(a) * 20), Math.round(cy + Math.sin(a) * 20), 2, INK);
  }
  strokeRect(x, y, w, h, 2, INK);
}

function iconMic(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [254, 226, 226]);
  // podium
  fillRect(x + 18, y + 30, 36, 12, [120, 53, 15]);
  fillRect(x + 14, y + 26, 44, 6, [120, 53, 15]);
  // mic
  drawLine(x + 36, y + 26, x + 36, y + 15, 3, INK);
  fillCircle(x + 36, y + 11, 7, INK);
  fillCircle(x + 36, y + 11, 3, GREY);
  // sound arcs as dots
  fillCircle(x + 21, y + 10, 2, RED);
  fillCircle(x + 51, y + 10, 2, RED);
  fillCircle(x + 16, y + 17, 2, RED);
  fillCircle(x + 56, y + 17, 2, RED);
  strokeRect(x, y, w, h, 2, INK);
}

function iconChess(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [243, 244, 246]);
  // board strip at bottom
  const s = 8;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 8; c++) {
      fillRect(x + 6 + c * s, y + 28 + r * s, s, s, (r + c) % 2 === 0 ? WHITE : INK);
    }
  }
  // knight block
  fillRect(x + 28, y + 4, 18, 7, INK);
  fillRect(x + 28, y + 11, 9, 12, INK);
  fillRect(x + 37, y + 16, 9, 7, INK);
  fillRect(x + 24, y + 23, 26, 5, INK);
  fillCircle(x + 32, y + 7, 2, WHITE);
  strokeRect(x, y, w, h, 2, INK);
}

function iconBali(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [209, 250, 229]);
  // sun
  fillCircle(x + 58, y + 13, 9, AMBER);
  // palm trunk + fronds
  drawLine(x + 20, y + 40, x + 26, y + 18, 4, [120, 53, 15]);
  drawLine(x + 26, y + 18, x + 11, y + 11, 3, GREEN);
  drawLine(x + 26, y + 18, x + 26, y + 7, 3, GREEN);
  drawLine(x + 26, y + 18, x + 41, y + 11, 3, GREEN);
  // rising bars
  fillRect(x + 44, y + 30, 7, 10, BLUE);
  fillRect(x + 53, y + 23, 7, 17, BLUE);
  fillRect(x + 62, y + 16, 7, 24, BLUE);
  fillRect(x, y + h - 6, w, 6, SAND);
  strokeRect(x, y, w, h, 2, INK);
}

interface Story {
  kicker: string;
  color: RGB;
  headline: string;
  body: string;
  source: string;
  icon: (x: number, y: number, w: number, h: number) => void;
}

const STORIES: Story[] = [
  {
    kicker: "SPORT - FORMULA 1 FINALE",
    color: RED,
    headline: "F1 FINALE: ABU DHABI GRAND PRIX TODAY",
    body: "2026 F1 season ends today at Yas Marina Circuit, Abu Dhabi. Race 8 a.m. ET, final race of the calendar.",
    source: "ESSENTIALLYSPORTS - 6 DECEMBER 2026",
    icon: iconF1,
  },
  {
    kicker: "INDIA - POLICE CONFERENCE",
    color: BLUE,
    headline: "MODI AT POLICE CHIEFS MEET, TIRUPATI",
    body: "PM Narendra Modi attends the 61st All India DGP-IGP conference at IISER Tirupati, Andhra Pradesh.",
    source: "THE DAILY JAGRAN - 6 DECEMBER 2026",
    icon: iconShield,
  },
  {
    kicker: "CULTURE - UNESCO LISTING",
    color: PURPLE,
    headline: "HENNA WINS UNESCO HERITAGE LISTING",
    body: "Henna recognised by UNESCO as Intangible Cultural Heritage. India's total listings rise to 17.",
    source: "THE DAILY JAGRAN - 6 DECEMBER 2026",
    icon: iconHenna,
  },
  {
    kicker: "UNITED STATES - WHITE HOUSE",
    color: AMBER,
    headline: "WALTZ NAMED PRESS SECRETARY",
    body: "Trump picks UN Ambassador Mike Waltz as White House press secretary, starting 1 January 2027.",
    source: "THE DAILY JAGRAN - 6 DECEMBER 2026",
    icon: iconMic,
  },
  {
    kicker: "CHESS - WORLD TITLE MATCH",
    color: INK,
    headline: "GUKESH DRAWS GAME 8 V SINDAROV",
    body: "D Gukesh draws game eight against Javokhir Sindarov at the World Chess Championship.",
    source: "THE DAILY JAGRAN - 6 DECEMBER 2026",
    icon: iconChess,
  },
  {
    kicker: "INDONESIA - BALI FORUM",
    color: GREEN,
    headline: "$194BN PIPELINE SHOWN IN BALI",
    body: "Indonesia showed a $194-billion pipeline at the inaugural New Asia Forum in Bali.",
    source: "THE DAILY JAGRAN - 6 DECEMBER 2026",
    icon: iconBali,
  },
];

function drawCard(x: number, y: number, w: number, h: number, s: Story): void {
  fillRect(x, y, w, h, PAPER);
  strokeRect(x, y, w, h, 2, INK);
  fillRect(x, y, w, 8, s.color);
  const pad = 14;
  const iconW = 76;
  const iconH = 48;
  const iconX = x + w - pad - iconW;
  const iconY = y + 14;
  s.icon(iconX, iconY, iconW, iconH);
  drawText(x + pad, y + 14, s.kicker, 2, s.color);
  const headW = w - pad * 2;
  let cy = drawWrapped(x + pad, y + 66, s.headline, headW, 3, INK, 4);
  cy = drawWrapped(x + pad, cy + 2, s.body, headW, 2, INK, 3);
  drawText(x + pad, y + h - 24, s.source, 2, GREY);
}

function renderPage(): void {
  fillRect(0, 0, W, H, CREAM);
  strokeRect(10, 10, W - 20, H - 20, 3, INK);
  strokeRect(18, 18, W - 36, H - 36, 1, INK);

  // Masthead
  drawCentered(W / 2, 30, "THE SUNDAY LEDGER", 6, INK);
  drawCentered(W / 2, 80, "SUNDAY 6 DECEMBER 2026 - RUNNING EDITION AS OF 06:00 UTC", 2, INK);
  fillRect(28, 104, W - 56, 4, RED);
  fillRect(28, 111, W - 56, 1, INK);

  // Lead story
  const lx = 28;
  const ly = 122;
  const lw = W - 56;
  const lh = 212;
  fillRect(lx, ly, lw, lh, PAPER);
  strokeRect(lx, ly, lw, lh, 2, INK);
  fillRect(lx, ly, lw, 8, RED);
  const leadPad = 16;
  const leadIconW = 300;
  const leadIconH = 140;
  const leadIconX = lx + lw - leadPad - leadIconW;
  const leadIconY = ly + 40;
  iconRainTents(leadIconX, leadIconY, leadIconW, leadIconH);
  drawText(leadIconX, leadIconY + leadIconH + 8, "RAIN OVER TENT CAMPS", 2, GREY);
  drawText(lx + leadPad, ly + 16, "LEAD STORY - GAZA", 2, RED);
  const leadTextW = lw - leadPad * 2 - leadIconW - 16;
  let cy = drawWrapped(lx + leadPad, ly + 40, "HEAVY RAIN FLOODS GAZA TENT CAMPS", leadTextW, 4, INK, 5);
  cy = drawWrapped(
    lx + leadPad,
    cy + 4,
    "Rain this week flooded crowded camps housing about 1.4 million displaced Palestinians. Aid groups warn of cold and disease as winter dangers grow, with limits on shelter materials still in place.",
    leadTextW,
    2,
    INK,
    4,
  );
  drawWrapped(lx + leadPad, cy + 4, "SOURCE: VOCEMUNDI - 6 DECEMBER 2026", leadTextW, 2, GREY, 3);

  // Grid of six stories
  const gx = 28;
  const gy = ly + lh + 12;
  const cardW = Math.floor((W - 56 - 16) / 2);
  const cardH = 194;
  for (let i = 0; i < STORIES.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = gx + col * (cardW + 16);
    const cyy = gy + row * (cardH + 12);
    drawCard(cx, cyy, cardW, cardH, STORIES[i]);
  }

  // Footer
  const fy = gy + 3 * cardH + 2 * 12 + 12;
  fillRect(28, fy, W - 56, 2, INK);
  drawCentered(W / 2, fy + 8, "EVERY STORY NAMES ITS SOURCE AND THE DATE 6 DECEMBER 2026", 2, INK);
  drawCentered(W / 2, fy + 28, "COVERAGE: NEWS REPORTED BY 06:00 UTC ON SUNDAY 6 DECEMBER 2026", 2, GREY);
}

// --- PNG encoding (deterministic: fixed filter, fixed zlib level) ---

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    const rowStart = y * (1 + W * 4);
    raw[rowStart] = 0;
    raw.set(pixels.subarray(y * W * 4, (y + 1) * W * 4), rowStart + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function main(): Promise<void> {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  renderPage();
  const png = encodePng();
  if (png.length > 1024 * 1024) {
    throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB limit`);
  }
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "entry.png"), png);
  const hash = createHash("sha256").update(png).digest("hex");
  console.log(`entry.png written: ${png.length} bytes, ${W}x${H}, sha256 ${hash}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
