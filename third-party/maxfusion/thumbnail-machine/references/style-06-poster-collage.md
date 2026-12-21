# Style 6: Poster Collage

Multiple reference images layered with explicit foreground/midground/background relationships — rich, deep, narrative. For content with plenty of assets.

## Visual signature
- Foreground: the largest asset or person, with depth-of-field and shadow
- Midground: the person or secondary assets, overlapping the foreground
- Background: blurred supporting assets — rich but not competing
- Type: pressed between layers, white or outlined
- Background field: dark, setting off the layers

## Fixed
- Person: match image 1
- At least one extra asset (image 2) recommended
- Safe zones per `formats.md` for the chosen format

## Variables
- Which element sits in which layer
- How layers overlap
- Title text
- Background tones
- Font style

## Format adaptations
- **16:9** — layers spread horizontally: foreground element one side, person mid-frame, background cards fanned behind
- **9:16** — layers stack vertically with the foreground element lowest and nearest
- **1:1** — radial layering around a centered person
- **5:2** — REDUCE to two layers (person + one foreground element) plus background wash; more turns to noise at banner height
- **3:4** — classic: three full layers, background cards scattered tall

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body only.

[Specific expression], [pose and position],

Foreground: [detailed foreground element: size, position, visual detail], roughly [share] of the
frame, soft shadow and a floating feel,
Midground: the person, overlapped by the foreground element ([which body part is occluded]),
Background: [background elements, lightly blurred, brief content note], [count] of them,
loosely scattered as a backdrop layer,
explicit occlusion between layers building depth,

Giant text "[TITLE]", [font style], [color treatment — white or outlined recommended],
pressed between the person and the foreground layer, occluded by multiple layers

Background field: [deep, steady tones setting off the layers]

All key elements respect the [format]'s safe zones per the format spec; floating elements cast
soft shadows; strong layered depth
```
