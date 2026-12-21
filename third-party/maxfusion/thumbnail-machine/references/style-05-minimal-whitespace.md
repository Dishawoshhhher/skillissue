# Style 5: Minimal Whitespace

Large empty space, the title is the sole visual hammer, the person appears lightly. Restraint is the design.

## Visual signature
- Background: light/white, whitespace covering most of the frame
- Person: small (20–25%), tucked to a corner or side
- Type: large and clean, owning the whitespace — the only focal point
- Overall: almost no extra elements; restraint first

## Fixed
- Person: match image 1, small scale, one side or bottom
- Whitespace > 60% of the frame
- Safe zones per `formats.md` for the chosen format

## Variables
- Person's position (left / right / bottom)
- Whitespace tone (white / off-white / light gray)
- Title placement and arrangement
- Font style (light-to-medium weight — never ultra-bold)

## Format adaptations
- **16:9** — person lower corner, title floating in the upper-opposite whitespace field
- **9:16** — person bottom fifth, title in the central band (respect top UI zone), whitespace flowing between
- **1:1** — person bottom-corner, title upper-center, generous even margins
- **5:2** — the format's natural fit: person at one end, one clean title line across the open field
- **3:4** — person lower third, tall whitespace above with the title floating high

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body, small scale.

Person positioned at the [lower-left / lower-right / one side], roughly 20% of the frame,
[simple pose], [light expression — nothing exaggerated], gaze or body angled toward the open space,

A large [white / off-white / light gray] whitespace field fills the [opposite side / upper area],
oversized text "[TITLE]" as the centerpiece of the whitespace, [font style, light-to-medium weight],
[dark tone], generous letter spacing, breathing room,
[if a subtitle exists: one small gray line beneath the title],

Background: overall [light tone], minimal, no decoration

Restrained composition — the whitespace is part of the design; all key elements respect
the [format]'s safe zones per the format spec
```
