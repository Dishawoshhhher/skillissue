# Sheet spec — the contact sheet (54 to 55 icons)

One image, one generation. The sheet is a 9-column by 6-row grid of 54 icons on a single landscape 3:2 canvas. The prompt always plans exactly 54; the model sometimes delivers 55, with one row carrying 10. Both counts are a finished sheet.

## Grid anatomy

| Row | Cells | Content |
|---|---|---|
| 1 | 1–9 | Base moods 1–9 (busts of the subject) |
| 2 | 10–18 | Base moods 10–18 (busts of the subject) |
| 3 | 19–27 | Text callouts, plus small hand-held theme props (e.g. cards, flag) |
| 4 | 28–36 | Theme objects, no subject |
| 5 | 37–45 | Mixed personal items: jersey, crown, tactics board, more callouts, branded heart, one extra face cell |
| 6 | 46–54 | Full-body action poses of the subject, ending with the platform-branded items (laptop, scarf) |

For a "none" theme, rows 3 to 6 become: callouts / streaming objects / mixed callouts and objects / full-body reactions.

Every cell holds exactly one icon. Cells are evenly spaced with clear gutters. No grid lines, no cell borders, no numbers, no labels, no captions. The only text on the sheet is the text that belongs inside callout icons and on branded items.

## Cell rules

- Each icon is a self-contained sticker with a thick, uniform outline (color per platform). Solid sheets add a soft outer glow. Transparent sheets have no glow, no shadows, and nothing bleeding past the outline, so each icon is an isolated island that cuts cleanly.
- Busts fill about 80% of their cell; objects about 70%; full-body poses about 90% of the cell height.
- Callout text is bold, chunky, slightly italic display lettering, spelled exactly as listed, in the platform accent color or white with the accent outline.
- The subject is identical in every cell where it appears: same face, hair, hat, headset, outfit, colors. When a face reference is supplied it is the identity authority; the art style is applied on top of it without changing the likeness.
- Solid sheets: background is one flat color across the whole sheet (per platform), never a gradient, never a scene. Transparent sheets: no background at all; the file carries a real alpha channel.

## Style law

The art style comes from the user's reference image or their description. The example sheets in `examples/` show three styles among many (comic-book ink, graffiti, illuminated manuscript); none of them is the default. Two users with no reference must not end up with the same-looking set.

When the user has no reference and gives no style direction, ask which of these they like, or pick one at random if they said "be creative":

1. Chunky sticker cartoon with thick outline and neon glow
2. Flat vector, clean shapes, no outline glow
3. Chibi anime, big heads, glossy eyes
4. Pixel art, 32-px feel, hard edges
5. 3D clay render, soft matte shading
6. Comic halftone with ink lines
7. Kawaii rounded pastel
8. Graffiti street style, spray texture, drips
9. Retro 90s cartoon, rubber-hose limbs
10. Minimal single-weight line art with one spot color
11. Painterly gouache with visible brush texture
12. Low-poly faceted 3D

## Prompt templates

Two templates. The background gate (Step 0 in SKILL.md) decides which one. Fill every slot. Deliver the whole prompt in one block. Nothing is abbreviated.

### Solid template

```
Sticker contact sheet of 54 streaming chat emotes for {PLATFORM}, arranged in a precise 9-column by 6-row grid on a single flat {BACKGROUND_COLOR} background, landscape 3:2. Even spacing, clear gutters, no grid lines, no borders, no numbers, no captions. Every icon is a standalone sticker with a thick {OUTLINE_COLOR} outline and a soft {GLOW_COLOR} outer glow.

ART STYLE: {STYLE_DESCRIPTION}. Consistent line weight, shading, and palette across all 54 icons.

SUBJECT: {SUBJECT_DESCRIPTION}. {IDENTITY_LINE} The subject looks identical in every cell: same face, {HAIR_OR_HAT}, {HEADSET_OR_ACCESSORY}, {OUTFIT}, same colors.

ROW 1, left to right: {MOOD_1}; {MOOD_2}; {MOOD_3}; {MOOD_4}; {MOOD_5}; {MOOD_6}; {MOOD_7}; {MOOD_8}; {MOOD_9}.
ROW 2, left to right: {MOOD_10}; {MOOD_11}; {MOOD_12}; {MOOD_13}; {MOOD_14}; {MOOD_15}; {MOOD_16}; {MOOD_17}; {MOOD_18}.
ROW 3, left to right: {CELL_19}; {CELL_20}; {CELL_21}; {CELL_22}; {CELL_23}; {CELL_24}; {CELL_25}; {CELL_26}; {CELL_27}.
ROW 4, left to right: {CELL_28}; {CELL_29}; {CELL_30}; {CELL_31}; {CELL_32}; {CELL_33}; {CELL_34}; {CELL_35}; {CELL_36}.
ROW 5, left to right: {CELL_37}; {CELL_38}; {CELL_39}; {CELL_40}; {CELL_41}; {CELL_42}; {CELL_43}; {CELL_44}; {CELL_45}.
ROW 6, left to right: {CELL_46}; {CELL_47}; {CELL_48}; {CELL_49}; {CELL_50}; {CELL_51}; {CELL_52}; {CELL_53}; {CELL_54}.

TEXT: all callout words are spelled exactly as written above, bold chunky display lettering in {TEXT_COLOR} with {OUTLINE_COLOR} outline. No other text anywhere on the sheet.

PLATFORM BRANDING: {BRANDING_LINE}.

Crisp edges, high detail, print-quality, no watermark, no signature.
```

### Transparent template

Same body as the solid template with these three changes. First line:

```
Sticker contact sheet of 54 streaming chat emotes for {PLATFORM}, arranged in a precise 9-column by 6-row grid on a fully transparent background, landscape 3:2. No background of any kind, no backdrop, no scene, no color fill. Even spacing, wide clear gutters, no grid lines, no borders, no numbers, no captions. Every icon is a standalone die-cut sticker with a thick {OUTLINE_COLOR} outline, no outer glow, no drop shadow, no ground shadow, nothing extending past the outline, fully separated from every other icon by empty transparent space.
```

The TEXT line stays. The closing line becomes:

```
Crisp clean edges, high detail, print-quality, transparent PNG with alpha channel, no watermark, no signature.
```

No cell description on the transparent template may mention a background, a glow, a shadow, or effects that trail off into space; floating props (hearts, Zzz, sweat drops, sparkles) stay close to the subject so they cut as one piece.

Slot notes:

- `{IDENTITY_LINE}` when a face photo is attached: "The face in the attached reference image is the identity authority: reproduce this exact person's facial features, skin tone, facial hair, and eye shape in the chosen art style in every cell where the subject appears." When no photo: omit.
- `{BRANDING_LINE}` examples: "the KICK wordmark in Kick Green #53FC18 appears on the laptop lid in cell 53 and the scarf in cell 54" / "the Twitch Glitch in #9146FF appears on the laptop lid in cell 53 and the banner in cell 54" / "the red YouTube play button appears on the laptop lid in cell 53 and the LIVE badge in cell 54".
- Each `{CELL_n}` is a short, concrete description: "GOAL! callout with a football bursting through the letters", "gold trophy with green laurel", "full-body knee-slide celebration, arms out".
- Callout cells name the word in capitals inside the description so the model spells it.

## Aspect ratio and resolution

- Ratio: 3:2 landscape.
- MaxFusion / GPT Image 2: request the largest landscape size the model offers, high quality. Transparent branch: enable transparent background output on the call.
- OpenAI own key: `1536x1024`, quality `high`. Transparent branch: `--transparent` (native alpha, `background: transparent`, PNG output).
- Gemini own key: `aspectRatio: "3:2"`, `imageSize: "2K"` or higher when supported. Solid branch only; Gemini has no native alpha.

## QA after generation

Count the cells: 54 or 55 is a finished sheet (one row may carry 10). Fewer than 54 is a defect. Transparent branch: confirm the file has an alpha channel and no visible background, glow, or shadow. Check the subject is the same person or character in every cell. Read every callout letter by letter. Check the branded items carry the right platform mark and color. Report any defect with the cell number; never regenerate without the user's go.
