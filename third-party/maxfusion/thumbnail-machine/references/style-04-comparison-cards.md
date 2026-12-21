# Style 4: Comparison Cards

The person holds two contrasting cards — one pushed big and bright toward the camera, one small and dim behind. Built for before/after and good/bad content.

## Visual signature
- Foreground card: big, bright, motion-blurred, dominating
- Background card: small, dim, receding
- Person: centered between them, strong expression
- Background: dark gradient setting off the card contrast

## Fixed
- Person: match image 1
- The two cards read as an unmistakable pair: one bright/big, one dim/small
- Safe zones per `formats.md` for the chosen format

## Variables
- What each card shows and the axis of comparison
- Expression
- Card design
- Title text
- Background tones
- Font style

## Format adaptations
- **16:9** — cards left and right of the person, bright card larger and nearer the camera
- **9:16** — cards STACK vertically: dim card upper, bright card lower thrusting at the camera, person between
- **1:1** — cards diagonal (dim upper-left, bright lower-right), person centered
- **5:2** — cards side by side across the width, person's head between them; title above the bright card
- **3:4** — classic: dim card up-left at distance, bright card pushed at the camera from the right hand

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body only.

[Expression with strong contrast energy: smug / shocked / recommending], person centered,
one hand holding a [small / dim / worn] card at a distance,
the card reading "[CARD B text — the before / bad side]", [card B visual description],
the other hand shoving a [large / bright / glowing] card toward the camera,
the card reading "[CARD A text — the after / good side]", [card A visual description],
the foreground card fills a large share of the frame with visible motion blur and strong
big-to-small perspective, [explicit contrast relationship between the two cards],

Giant text "[TITLE]" layered behind the person, [font style], [color treatment], creating depth

Background: [dark tones that set off the cards]

All key elements respect the [format]'s safe zones per the format spec

Floating elements cast soft shadows; small foreground accents partially overlap the text edges
```
