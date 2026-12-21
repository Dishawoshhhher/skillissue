# Style 10: Direct Gaze

The person looks straight into the camera — eye contact with the viewer, text framing the face. Direct, emotional, high impact.

## Visual signature
- Person: front-facing, centered, eyes locked on the camera — the face is the core
- Text: framing the face without covering the eyes or mouth
- Background: high-saturation solid or dark gradient
- Overall: emotionally loaded and direct

## Fixed
- Person: match image 1, front-facing, looking into the camera
- Text never covers the eyes or mouth
- Safe zones per `formats.md` for the chosen format

## Variables
- Expression (must be strong and unambiguous)
- Text arrangement around the face
- Background (high-saturation solid or dark gradient)
- Font style

## Format adaptations
- **16:9** — face moves to one third (still locked on camera), text fills the opposite two thirds
- **9:16** — face upper-center, text below the chin and above the head inside the safe band
- **1:1** — the style's natural home: face dead center, text above and below framing it
- **5:2** — face at one end, text running beside it across the width — NEVER split above/below (no vertical room)
- **3:4** — classic: face centered, first half of the title above, second half below

## Prompt template

```
[FORMAT LINE from formats.md]

Match the [gender] facial features of image 1, keeping the face consistent, half-body,
front-facing, looking straight into the camera.

[Strong specific expression], [supporting hand/body pose], intense eye contact with the viewer,

"[TITLE PART 1]" positioned [above the face / beside the face per the format], [font style],
[color treatment], very large,
"[TITLE PART 2]" positioned [below the face / continuing beside], [font style], [color treatment],
slightly smaller,
the text framing the face naturally without covering the eyes or mouth, breathing room between
text and skin,
(optional accents: one tiny [theme icon] floating at each side of the face, soft shadow)

Background: [high-saturation solid or dark gradient, high contrast with the person]

The person is the absolute focus — direct, forceful, emotionally charged; all key elements
respect the [format]'s safe zones per the format spec
```
