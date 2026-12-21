# Style 2: Flat Color

Cutout-look person on a solid flat background, clean and crisp, main prop pushed toward the camera with big-to-small perspective.

## Visual signature
- Background: one flat solid color (user's choice or model decides), no gradients
- Type: partially occluded by the main prop for depth
- Foreground: a few flat icons with soft shadows
- Overall: high-saturation subject, low-saturation background, clear contrast

## Fixed
- Person: match image 1 facial features, half-body only
- Background strictly flat — no gradient
- Safe zones per `formats.md` for the chosen format

## Variables
- Expression and pose
- Main prop
- Title text
- Background solid tone
- Font style and color

## Format adaptations
- **16:9** — person one side, prop thrusting from the other toward camera; text along the top
- **9:16** — prop thrusts downward-forward from the upper half, person below; text at top
- **1:1** — person centered, prop diagonal across the frame toward a corner
- **5:2** — person one side, prop flying horizontally across the open side under the title
- **3:4** — prop pushed up toward camera over the person's shoulder, text at top

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body only.

[Specific expression], [body pose], [hand action: pushing forward / holding up / presenting],
[the main prop] fills a large share of the frame with visible motion blur and strong
big-to-small perspective toward the camera,
[detailed description of the prop: appearance / what's on it / material],
(if image 2 exists: [the prop/screen] displays the content of image 2, minimal and clean)

Background: [solid tone], simple flat color, no gradient anywhere

Oversized text "[TITLE]" at the [top/center] of the frame, [font style], [color treatment],
partially occluded by the main prop for visual depth

A few tiny flat [theme-related icons] scattered in the foreground with soft shadows,
partially overlapping the text edges

High-saturation subject against a low-saturation background, crisp contrast

All key elements respect the [format]'s safe zones per the format spec
```
