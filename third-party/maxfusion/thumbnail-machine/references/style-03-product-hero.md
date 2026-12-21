# Style 3: Product Hero

A UI screenshot or product image dominates the frame; the person is small and guides the eye toward it. First choice when the user has asset images.

## Visual signature
- Product/screenshot: 60–70% of the frame, crisp on a light backing, details readable
- Person: small, beside the product, gesturing or looking toward it
- Background: light or neutral so the product is the absolute star
- Type: dark text on the product's edge, or light text over a dark zone

## Fixed
- Person: match image 1, small scale, guiding pose
- Image 2 (product/screenshot) is required for this style
- Safe zones per `formats.md` for the chosen format

## Variables
- Person's position and gesture
- How the product is presented (floating / unfolding beside the person / filling the backdrop)
- Title placement
- Background tone
- Font style

## Format adaptations
- **16:9** — product owns one two-thirds side, person in the remaining third pointing inward; title along the top of the product
- **9:16** — product upper two-thirds, person below looking/pointing up; title between them
- **1:1** — product centered filling most of the square, person in a lower corner
- **5:2** — product as a wide panel on one side (~55% width), person at its edge, title on the open side
- **3:4** — product upper 65%, person lower third gesturing up, title over the product's top edge

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body, small scale.

Person positioned at the [left/right] side, roughly 25% of the frame,
[specific guiding gesture: hand extended toward / body angled toward], [specific expression],
gaze directed at the main visual,

Image 2 as the main visual, roughly 65% of the frame, [presentation: floating in space /
unfolding beside the person / filling the backdrop],
[what parts of image 2's content are clearly visible, light or dark backing, how it's laid out],
(if image 3 exists: image 3 as [specific position and presentation])

"[TITLE]", [font style], [color treatment], set against the product's [top/side] edge for depth

Background: [light/neutral tone that keeps the product dominant]

All key elements respect the [format]'s safe zones per the format spec, soft shadows, layered depth
```
