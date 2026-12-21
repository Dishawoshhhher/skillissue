# Style 1: Dark Gradient

Person centered, giant text layered behind them, dark gradient background, high contrast, maximum impact.

## Visual signature
- Background: dark gradient (user's tone choice, or model decides)
- Type: ultra-bold, white or gradient, layered behind the person
- Foreground: a few tiny flat icons or 3D trinkets as accents
- Overall: high saturation, "organized chaos" energy

## Fixed
- Person: match image 1 facial features, half-body only
- Text partially occluded by the person/props for depth
- Safe zones per `formats.md` for the chosen format

## Variables
- Expression and pose
- Main visual element and its narrative action
- Title text
- Scattered foreground accents
- Exact background tones
- Font style and color

## Format adaptations
- **16:9** — person on one third, main prop on the other; text behind spans the full width; face 30–40% of height
- **9:16** — person lower half, text upper third layered behind the head; accents fall vertically
- **1:1** — person centered, text arcs behind head and shoulders
- **5:2** — person on one side (~30% width); text sits BESIDE the head filling the open side, still partially occluded by the shoulder for depth
- **3:4** — classic: person lower two-thirds, giant stacked text behind the upper body

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body only.

[Specific expression], [body position in frame], [what the left/right hand is doing],
[the main visual element's narrative action — what is happening between the person and the element],
[detailed description of the main element: shape / what's on it / size / static or moving],
(if image 2/3 exist: [image N] shown as [specific placement and presentation])

Giant text "[TITLE]" layered behind the person, [font style], [color treatment],
partially occluded by the person and the main element for visual depth

Background: [dark gradient tones], soft transition

All key elements respect the [format]'s safe zones per the format spec

A few tiny [theme-related accents] scattered in the foreground, very few, partially overlapping the text edges

Floating elements cast soft shadows, high saturation, an organized-chaos aesthetic
```
