# Format Spec

Read this file before writing any prompt. Every format defines four things: the **format line** (the mandatory verbatim first line of the prompt), **composition logic**, **safe zones**, and **text sizing**. When multiple formats are selected, each format gets its own prompt built from the same style and content, re-composed per this spec.

---

## 16:9 — YouTube thumbnail / blog hero

- **Format line:** `16:9 widescreen composition.`
- **Composition:** the face is the click magnet — large, roughly 30–40% of frame height, positioned on one side (rule of thirds), never dead center unless the style demands it (Direct Gaze). Main prop or product occupies the opposite side. High contrast between subject and background.
- **Safe zones:** keep the **bottom-right corner clear** — YouTube overlays the duration badge there. Keep all critical elements at least 5% from every edge.
- **Text:** 3–6 words maximum. Must remain legible when the image is 320 px wide (feed preview size). Oversized type, no thin weights.

## 9:16 — Reels / Shorts / TikTok cover / Stories

- **Format line:** `9:16 vertical composition.`
- **Composition:** subject in the center or lower half; title in the upper third. Vertical stacking is natural here — text block above, subject below.
- **Safe zones:** keep the **top ~12%** and **bottom ~20%** free of critical text and faces — platform UI (username, captions, action buttons) overlays those bands. Critical content lives in the central 70%.
- **Text:** 3–6 words, huge. Vertical formats are viewed on phones only — everything one size louder.

## 1:1 — Instagram feed / podcast art / square social

- **Format line:** `1:1 square composition.`
- **Composition:** centered and balanced — the square rewards symmetry. Subject center or slightly off-center, text above or below the face, never crowding the corners.
- **Safe zones:** all key elements at least 10% from every edge. Compose so the image still reads if the platform center-crops it slightly (feed previews).
- **Text:** up to ~8 words. Comfortable, not edge-to-edge.

## 5:2 — X (Twitter) Article cover header

- **Format line:** `5:2 ultra-wide banner composition.`
- **Composition:** this is a banner, not a portrait stage. Subject on one side at 25–35% of frame **width**, half-body, angled toward the open space. The title owns the remaining ~60% — it is the primary element, because at banner size faces render small. Favor bold type and simple props over facial detail.
- **Safe zones:** at least 8% margin on all edges; keep the vertical center band (the middle 60% of height) holding all critical text — the format is short, so vertical stacking space is minimal.
- **Text:** the title is the hero. One line preferred, two maximum. No small captions.
- **Generation note:** most image models don't offer an exact 5:2 output (verified against the live MaxFusion catalog). Generate at the nearest wider ratio (21:9) with all critical content held inside the vertical center band, then center-crop the height to 5:2 in post — the crop trims ~7% off top and bottom.
- **Style adaptation notes:** styles built on vertical stacking (Comparison Cards, Direct Gaze) re-compose horizontally here — cards side by side, text beside rather than above/below the face. Each style file's Format adaptations section has the specifics.

## 3:4 — Portrait cover (Pinterest, RedNote/WeChat-style vertical)

- **Format line:** `3:4 portrait composition.`
- **Composition:** the heritage format of the upstream skills — a vertical stage. Subject half-body filling the lower two thirds, giant text above or layered behind the subject.
- **Safe zones:** all key elements at least 10% from every edge.
- **Text:** up to ~8 words; large stacked arrangements (two lines, mixed sizes) work well.

---

## Style × format quick guide

| Style | Strongest in | Watch out in |
|---|---|---|
| Dark Gradient | 16:9, 9:16, 3:4 | 5:2 — text-behind-head shrinks; push text beside the head |
| Flat Color | all | — |
| Product Hero | 16:9, 5:2, 3:4 | 9:16 — stack product above person |
| Comparison Cards | 16:9, 3:4, 1:1 | 5:2 cards go side by side; 9:16 cards stack vertically |
| Minimal Whitespace | all | 9:16 — keep text inside the central 70% |
| Poster Collage | 3:4, 1:1, 16:9 | 5:2 — reduce to 2 layers or it turns to noise |
| Side Subject | 5:2 (its natural home), 16:9 | 1:1 — subject still off-side, but tighter |
| Back View | 9:16, 3:4, 1:1 | 5:2 — figure small, landscape does the talking |
| Partial Presence | all | — |
| Direct Gaze | 1:1, 3:4, 9:16 | 5:2 — face moves to one side, text beside it, never split above/below |
