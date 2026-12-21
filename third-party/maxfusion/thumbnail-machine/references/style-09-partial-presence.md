# Style 9: Partial Presence

Only a hand, half a face, or a profile edge enters the frame — the product or text is the absolute star; the person is just a witness.

## Visual signature
- Product/screenshot: dominates the frame, sharp, details readable
- Person: partial, 15–25% at a frame edge, never competing
- Background: light/neutral keeping the product crisp
- Type: against the product's top or side, dark or white

## Fixed
- Person: image 1, partial only (hand / half-face / profile)
- Safe zones per `formats.md` for the chosen format

## Variables
- Which part appears (hand / half-face / profile)
- The partial action (tapping / touching / pointing / holding)
- The product's detailed presentation
- Title text
- Background tone
- Font style

## Format adaptations
- **16:9** — hand entering from a lower corner toward the product at center-right; title upper-left
- **9:16** — product center, hand entering from the bottom edge, title top
- **1:1** — product centered, half-face or hand at one edge
- **5:2** — product as a wide panel, fingertips entering from below; title on the open side
- **3:4** — classic: product upper 70%, hand from the bottom edge, title over the product

## Prompt template

```
[FORMAT LINE from formats.md]

The frame is dominated by [detailed description of the product / screenshot / card: layout /
colors / key visible information], roughly [share] of the frame, on a [white / tone] backing,
sharp and crisp,
(if image 2 exists: the main visual is image 2, [presentation]),

At the [lower-right corner / left edge / bottom edge], a partial appearance:
image 1's [hand in close-up / half-face / profile edge],
[the partial action: index finger touching / picking up / pointing at a specific spot],
[partial-presence detail: hand pose / face angle / distance from the main visual],

"[TITLE]", [font style], [color treatment], set against the [top / side / bottom] of the main visual

Background: [light / neutral tone keeping the product the absolute focus]

The product is the star; the person is only a witness; all key elements respect the [format]'s
safe zones per the format spec
```
