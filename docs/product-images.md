# Product images

The 40 product photos in `src/assets/static/images/products/` are AI-generated. They were made with Google Gemini (Nano Banana 3) on 11 Dec 2026 as five contact sheets. Each sheet was cut into one 800×600 WebP per product by `slice_sheets.py`, a one-off script that is not in the repo. Packaging is deliberately unbranded and carries no text.

A few details about how the files were made:

- **Spare tiles.** Each sheet has one spare tile (a rosemary sprig, a towel, turmeric roots, lavender), and those tiles were discarded.
- **Padding.** Tiles taller than 4:3 were widened by stretching their own plain backdrop instead of being cropped, so no product is cut off.
- **Watermark.** Gemini's visible sparkle mark fell on one product tile, P-1008, and was softened there. The images still carry Gemini's invisible SynthID watermark.
- **Provenance.** Each image has a `.webp.json` file beside it holding its prompt and tile position (`impeccable embed-prompt --read <file>` shows them).

| Sheet | Products | Grid |
| --- | --- | --- |
| Skincare | P-1001 – P-1008 | 4 × 2 |
| Haircare | P-1009 – P-1015 | 4 × 2 (tile 8 spare) |
| Bath & Body | P-1016 – P-1022 | 4 × 2 (tile 8 spare) |
| Wellness | P-1023 – P-1029 | 4 × 2 (tile 8 spare) |
| Makeup + Home Fragrance | P-1030 – P-1040 | 4 × 3 (tile 12 spare) |

## Prompts

These are the exact prompts, in order, sent in one Gemini chat.

**Skincare**

> Generate an image: a photorealistic e-commerce product contact sheet laid out as a strict grid of exactly 4 columns and 2 rows of equal tiles, separated by thin even white gutters, 8 tiles in total. Each tile shows exactly one skincare product standing upright and centred, filling about 60% of the tile, on the same soft warm-grey seamless studio backdrop, soft diffused light from the upper left, a gentle contact shadow, straight-on eye-level packshot. Packaging is minimal and completely unbranded: frosted glass, amber glass, matte pastel tubes and jars in muted sage, blush and cream, with no text, no labels with writing and no logos. Top row left to right: 1) small amber glass dropper bottle of vitamin C serum, 2) clear frosted glass dropper bottle of niacinamide serum, 3) wide white matte moisturiser jar with lid, 4) tiny dark amber glass bottle of saffron face oil with a golden dropper. Bottom row left to right: 5) soft-touch sunscreen squeeze tube standing on its cap, 6) pump bottle of foaming face cleanser, 7) tall translucent bottle of milky rice water toner, 8) small deep blue glass night cream jar. Consistent lighting, colour and scale across all tiles. Aspect ratio 16:9.

**Haircare**

> Generate an image: another contact sheet in exactly the same style, backdrop, lighting, gutters and grid (4 columns, 2 rows, 8 equal tiles, thin white gutters), now for haircare. Completely unbranded packaging with no text and no logos, muted natural colours. Top row left to right: 1) dark amber glass bottle of herbal hair oil with a flip cap, 2) small frosted glass dropper bottle of rosemary scalp serum, 3) tall matte cream shampoo bottle with a pump, 4) matte dusty-rose conditioner squeeze tube standing on its cap. Bottom row left to right: 5) slim spray bottle of clear scalp tonic, 6) wide matte sage-green hair mask jar, 7) a plain wooden neem comb lying flat, 8) a small sprig of fresh rosemary on its own. Aspect ratio 16:9.

**Bath & Body**

> Generate an image: another contact sheet in exactly the same style, backdrop, lighting, gutters and grid (4 columns, 2 rows, 8 equal tiles, thin white gutters), now for bath and body care. Completely unbranded packaging with no text and no logos, warm natural colours. Top row left to right: 1) wide amber glass jar of golden turmeric ubtan body scrub with the lid beside it, 2) tall matte sandalwood-beige body lotion bottle with a pump, 3) a neat stack of three plain black charcoal soap bars, 4) tall matte coconut-white body wash bottle with a flip cap. Bottom row left to right: 5) small matte terracotta foot cream tube standing on its cap, 6) clear glass jar of pink rose bath salts with dried rose petals, 7) a small round tin of lip balm with the lid off, 8) a folded plain cotton hand towel. Aspect ratio 16:9.

**Wellness**

> Generate an image: another contact sheet in exactly the same style, backdrop, lighting, gutters and grid (4 columns, 2 rows, 8 equal tiles, thin white gutters), now for wellness supplements. Completely unbranded packaging with no text and no logos, muted earthy colours. Top row left to right: 1) matte olive-green supplement jar with a few soft gummies in front of it, 2) large matte chocolate-brown protein powder tub with a scoop beside it, 3) matte blush-pink gummy jar with a few pink gummies in front of it, 4) small amber glass tablet bottle with a few tablets beside it. Bottom row left to right: 5) three small glass shot bottles of golden turmeric ginger drink, 6) a matte lavender tea caddy with a cup of herbal tea, 7) matte cream collagen powder pouch standing upright, 8) a small bowl of whole turmeric roots. Aspect ratio 16:9.

**Makeup + Home Fragrance**

> Generate an image: another contact sheet in exactly the same style, backdrop, lighting and thin white gutters, but this time a strict grid of 4 columns and 3 rows, 12 equal tiles. Completely unbranded packaging with no text and no logos. Top row left to right: 1) a matte terracotta liquid lipstick tube with its wand beside it, 2) a black kajal eye pencil lying diagonally with its cap off, 3) a small round blush-pink lip and cheek balm tin open, 4) a soft beige BB cream squeeze tube standing on its cap. Middle row left to right: 5) a slim clear brow gel tube with its spoolie wand beside it, 6) a frosted glass setting mist spray bottle, 7) a white soy wax candle in an amber glass tumbler with a lit flame and a few white jasmine-like mogra flowers beside it, 8) a ribbed glass reed diffuser bottle with natural rattan reeds. Bottom row left to right: 9) a matte copper room spray bottle with two cinnamon sticks and star anise beside it, 10) a small ceramic dish with three incense cones, one gently smoking, 11) a tiny amber glass essential oil dropper bottle with a stalk of lemongrass beside it, 12) a sprig of dried lavender on its own. Aspect ratio 16:9.
