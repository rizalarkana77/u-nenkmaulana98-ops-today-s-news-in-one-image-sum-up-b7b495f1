# Today's News in One Image - Sunday 6 December 2026

[[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/rizalarkana77/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/rizalarkana77/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)

Entry for the [make.fun](https://make.fun) competition
[u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1):
one image that sums up the world news of **Sunday 6 December 2026** (UTC),
like a newspaper front page.

## The image

`main.ts` renders a 1024x1024 front page, **The Sunday Ledger**, as a
running edition as of 06:00 UTC on Sunday 6 December 2026. Every story
names its news source and the date 6 December 2026 on the page:

- **Lead - Gaza:** heavy rain floods tent camps housing about 1.4 million
  displaced Palestinians (Vocemundi, 6 December 2026).
- **Formula 1:** the 2026 season finale, Abu Dhabi Grand Prix at Yas
  Marina Circuit today (EssentiallySports, 6 December 2026).
- **India:** PM Narendra Modi at the 61st All India DGP-IGP conference,
  IISER Tirupati (The Daily Jagran, 6 December 2026).
- **Culture:** henna recognised by UNESCO as Intangible Cultural
  Heritage, India's 17th listing (The Daily Jagran, 6 December 2026).
- **United States:** Mike Waltz named White House press secretary from
  1 January 2027 (The Daily Jagran, 6 December 2026).
- **Chess:** D Gukesh draws game eight against Javokhir Sindarov at the
  World Chess Championship (The Daily Jagran, 6 December 2026).
- **Indonesia:** $194-billion investment pipeline showcased at the
  inaugural New Asia Forum in Bali (The Daily Jagran, 6 December 2026).

Each card carries a short headline, one or two sentences of sourced
fact, and a small scene drawn in code. Type is a hand-built 5x7 bitmap
font at large scales so every headline and caption reads at full size.

## How it runs

Node 22 standard library only, no network, deterministic output. The
program draws the page pixel by pixel and encodes the PNG itself
(fixed filter, fixed zlib level), so repeated runs write identical
bytes.

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Output: `$MAKEFUN_OUTPUT_DIR/entry.png` (1024x1024, under 1 MiB).

## License

MIT - see `LICENSE`. By entering, the entrant grants make.fun the free,
perpetual, worldwide, non-exclusive licence described in the competition
rules to show and publish the image.
