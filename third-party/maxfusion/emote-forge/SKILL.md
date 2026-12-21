---
name: emote-forge
description: >-
  Build a complete streaming chat icon set (emotes) as one contact sheet of 54 to 55 icons in the user's
  own face or a character, styled for the platform they stream on (Twitch, Kick, YouTube; Discord
  as a secondary target). Opens by asking transparent background (for cutting into individual
  emotes) or solid background (a finished sheet). Reference-driven or description-driven,
  theme-aware (soccer, American football, boxing, no theme, or any custom subject), with 18 base
  moods in every set. Generates on the MaxFusion AI MCP with GPT Image 2 by default (fallback Nano
  Banana Pro on the solid path), or through the user's own OpenAI / Gemini key from a local .env, or
  hands over the finished prompt for free ChatGPT / Gemini. Transparent sheets use GPT Image 2's
  native alpha output and are cut into per-platform emote files by scripts/cut_sheet.py. Use whenever
  the user wants chat icons, emotes, emojis, stickers, or reaction icons for their chat, stream,
  Twitch, Kick, YouTube, Discord, or community; says "create chat icons", "make emotes", "emote set",
  "icons for my chat", "emotes for my Discord", "streaming emotes", "sub emotes", or anything of
  that nature.
---

# Emote Forge

One run produces one landscape image: a 9-column by 6-row contact sheet of 54 to 55 chat icons (the prompt plans 54; the model sometimes adds one), built for the user's platform, in their face or their character, in a style that comes from their reference or their description. Nothing generates until the user has seen the full prompt and approved the exact model, ratio, and resolution.

Read the four reference files before writing any prompt: `references/moods.md`, `references/themes.md`, `references/platforms.md`, `references/sheet-spec.md`. The example sheets in `examples/` show the grid layout and three possible styles; they are never copied.

---

## Hard rules

1. **Ask, never assume.** Background, platform, subject (face / character / other), theme, style, and every personal detail (name, number, initials, custom callouts) come from the user. The only override is the user explicitly saying "be creative" or "I don't care, surprise me." Then, and only then, invent within the theme.
2. **Approval before every generation.** Show the complete prompt, state the engine, model, ratio, and resolution, and ask. Generate only on a clear yes. This applies on every path, including MaxFusion.
3. **Never regenerate on your own.** Report defects by cell number and wait for the user's go.
4. **The 18 base moods are in every set** (rows 1 and 2) unless the user removes or replaces them.
5. **Platform match is total.** Colors, vocabulary, and wordmarks follow `references/platforms.md` for the chosen platform. A sheet built for one platform is never reused for another.
6. **Style diversity.** The look comes from the user's reference or description. Never default to the example sheets' styles. Two users without references must not get the same-looking set.
7. **Keys stay out of chat.** On the own-key path the key lives in the local `.env`. Never ask the user to paste a key into the conversation, never print it, never write it anywhere else.
8. **One sheet, one generation.** 54 planned cells, 54 or 55 delivered, 3:2 landscape. Do not split into multiple images unless the user asks.
9. **Natural size only.** Cut emotes are exported at the size they have on the sheet. Never enlarge an image. Padding with transparent margin is allowed; scaling up is not.
10. **Deliver in chat.** The sheet comes back as an inline image. On the own-key path, show the saved file. Cut emote folders are shown as file lists with their paths.

---

## Step 0 — Background gate (always first)

Ask, as a choice card where supported:

> "Do you need this on a transparent background, because you will cut it into individual emotes and upload them, or on a solid background, as a finished sheet to keep or hand to a designer?"

- **Transparent** → the transparent branch. The sheet is generated with a real alpha channel on GPT Image 2 (native transparent output). There is no glow on this branch, since there is no background for it to sit on; the sticker outline stays. After delivery the sheet is cut into per-emote files by `scripts/cut_sheet.py`.
- **Solid** → the solid branch. Platform background color, sticker outline, outer glow, one finished sheet.

Remember the answer. It changes the prompt (Step 6), the engine rules (Step 5), and delivery (Step 9).

## Step 1 — Opening questions

Ask these together, as choice cards where the environment supports them (AskUserQuestion), otherwise as one short message:

1. **Idea and reference.** "Do you have an idea of the kind of chat icons you want, and do you have a reference image? Upload it if you do. If not, tell me what you want."
2. **Platform.** "Where do you stream: Twitch, Kick, or YouTube?" (If they say Discord or another community tool, follow the Discord note in `references/platforms.md`.)

Wait for both answers.

## Step 2 — Reference path or description path

### 2a — They uploaded a reference

Analyze the reference and write down, for yourself, what it establishes:

- Art style: line weight, outline and glow treatment, shading, palette, level of detail, proportions (realistic, cartoon, chibi, pixel, 3D, and so on).
- Subject treatment: bust or full body, headwear, headset, outfit, facial hair, accessories.
- Cell composition: how much of the cell the icon fills, sticker outline, background color.
- Content: which moods, callouts, objects, and actions it shows, and any theme it implies.

Tell the user in two or three plain sentences what you read from it (style, subject, apparent theme) and confirm the theme: "This reads as a soccer set in a chunky cartoon style. Is that the direction, or do you want a different theme?" Then move to Step 3.

### 2b — No reference, they know what they want

Take their description. Establish, asking only for what they did not already give:

- **Theme:** soccer, American football, boxing, none (moods only), or another subject they name. Use the matching bank in `references/themes.md`; for a custom subject, derive the three banks and confirm them.
- **Style direction:** if they gave none, offer the numbered style list from `references/sheet-spec.md` and ask them to pick, or pick at random only if they said "be creative."

Then move to Step 3.

## Step 3 — Face, character, or something else

Ask: "Should the icons be you (upload one clear front-facing photo), a character, or something else?"

- **Face:** they upload the photo. It becomes the identity reference for every cell where the subject appears. Do not proceed to the prompt without the photo in hand.
- **Character or creature:** ask for a description. "What kind of character? Species or creature, body shape, colors, clothing, signature accessory." Never decide this yourself. If they say "be creative," invent one and describe it back to them before writing the prompt.
- **Something else** (a mascot, a logo, a pet): ask for the reference image or a description in the same way.

## Step 4 — Context questions (only when the theme opens the door)

From `references/themes.md`. Ask only the ones that apply, together, never one at a time:

- Jersey with their name? Which name?
- Favorite number for the jersey? (numbered sports)
- Initials or a letter on gear (boots, gloves, cans, a heart)? Which letters?
- Callouts unique to their chat? List them verbatim.
- A team whose colors should show? (only if they raise it or the reference shows it)

If the theme is "none," ask only about custom callouts. Anything they skip falls back to the generic bank. Nothing personal is ever invented.

## Step 5 — Engine check

Do this silently first, then say only what the user needs to hear.

**5.1 MaxFusion AI MCP connected?** If `maxfusion_*` tools are available, this is the engine. Run `maxfusion_list_image_models` live and confirm `gpt-image-2` is present and supports `3_2`. Default model: **GPT Image 2** (`gpt-image-2`), quality high. If the user names another available model, use that.

- Solid branch: if GPT Image 2 is missing, blocked, or the generation fails, fall back to **Nano Banana Pro** (`nanobanana-pro`) and say so in the approval message.
- Transparent branch: GPT Image 2 only, with transparent background output enabled. There is no fallback model, because the alpha channel comes from GPT Image 2. If it is unavailable, say so and offer the ChatGPT prompt (5.3) or the solid branch.

Go to Step 6.

**5.2 Not connected.** Say: "This skill works best with the MaxFusion AI MCP. Do you have it, or want to connect it?" Give the connect command:

```
claude mcp add --transport http maxfusion https://mcp.maxfusion.ai/mcp
```

If they connect it, return to 5.1.

**5.3 Still no MaxFusion.** Ask: "Do you have a paid ChatGPT (OpenAI API) or Gemini account?"

- **Yes, OpenAI:** set up the own-key path. Tell them, in plain language and one step at a time:
  1. Copy `.env.example` to `.env` inside this skill's folder.
  2. Put their OpenAI key in `OPENAI_API_KEY`.
  3. Say "done" when the file is saved.
  Confirm the file exists and the variable is non-empty without printing it. `scripts/generate.py` needs Python 3 and nothing else. Both branches work: the transparent branch passes `--transparent`, which uses GPT Image 2's native alpha output.
- **Yes, Gemini:** same setup with `GEMINI_API_KEY`. Solid branch only. Gemini has no native transparent output, so on the transparent branch say that transparency needs GPT Image 2 and offer the ChatGPT prompt or the solid sheet.
- **Also check** whether any other connected MCP or tool in the session can generate images. If one exists, list the options and ask: "Do you want me to generate with A, B, or C?" Use only what they pick. On the transparent branch, only offer tools that produce a real alpha channel.
- **No paid account, no other engine:** the delivery is the prompt itself. On the solid branch it can go into free ChatGPT or Gemini with the face photo attached. On the transparent branch it goes into ChatGPT, whose image tool supports transparent backgrounds; the prompt asks for it and the user is told to download the PNG rather than screenshot it. Go to Step 6 with "prompt only" as the engine.

## Step 6 — Assemble the prompt

Follow `references/sheet-spec.md` exactly, using the **solid template** or the **transparent template** per Step 0. Fill all 54 cells:

- Rows 1 and 2: the 18 base moods from `references/moods.md`, in order, described for this subject.
- Rows 3 to 6: from the theme banks in `references/themes.md`, the platform vocabulary in `references/platforms.md`, the user's custom callouts and personal items, and the platform-branded closers (laptop, scarf, can, heart) carrying the platform wordmark or mark.
- Platform colors for outline and text exactly as listed. Solid branch adds the platform background and glow. Transparent branch has no background, no glow, no shadows, and every icon is an isolated island with clear space around it.
- Style block from the reference analysis or the chosen style.
- Identity line when a face photo is attached.

Callout words appear in capitals inside their cell descriptions so the model spells them. No cell is left generic ("an icon"). No cell is described twice.

Show the user the complete prompt in one block. Never a summary, never "and 40 more like these."

## Step 7 — Approval

One message, with the run's actual values, for example:

> This is the full prompt above. Generate it now on MaxFusion with GPT Image 2, 3:2 landscape, high quality, transparent background, with your face photo as the reference? Yes to run.

Own key: "…with your OpenAI key via `scripts/generate.py`, 1536 by 1024, quality high, transparent…" or "…with your Gemini key, 3:2, 2K…". Prompt only: there is no generation; hand over the prompt with the paste instructions and stop.

If the user edits the prompt, show the edited version in full and ask again. Generate only after a clear yes.

## Step 8 — Generate

**MaxFusion.** Create a fresh project named `emote-forge-<platform>-<YYYY-MM-DD>` with `maxfusion_create_project`. Upload the face or character reference with `maxfusion_upload_asset` (and the style reference if the user wants it honored visually). Call `maxfusion_generate_image` with model `gpt-image-2`, aspect ratio `3_2`, quality `high`, the reference file ids, and the approved prompt verbatim. On the transparent branch, enable transparent background output on the call. The generation call renders the result in chat. On the solid branch, if the model itself fails, tell the user and offer the fallback to `nanobanana-pro`; do not switch silently.

**Own key.** Save the approved prompt to `output/prompt.txt` and the reference images to `uploads/` inside the skill folder. Run from the skill folder, stating the directory first:

```
python scripts/generate.py --provider openai --prompt-file output/prompt.txt --ref uploads/face.png --out output/sheet.png
```

Add `--transparent` on the transparent branch. Use `--provider gemini` on the solid branch only. Then show `output/sheet.png` to the user. If the provider rejects the model id, check the provider's current model list and set `OPENAI_IMAGE_MODEL` or `GEMINI_IMAGE_MODEL` in `.env` accordingly; do not guess repeatedly.

**Other MCP.** Use the tool the user picked, with the same prompt, ratio, and references, following that tool's own contract.

## Step 9 — QA and delivery

Look at the result and check:

- 54 or 55 cells, 9 per row planned; one row carrying 10 is expected and is not a defect. Evenly spaced, no grid lines or captions.
- The subject is the same person or character in every cell where it appears.
- Every callout spelled exactly as in the prompt.
- Branded items carry the right platform mark in the right color.
- Nothing extra (watermarks, stray text, duplicated cells).
- Transparent branch: the file has a real alpha channel (check the image mode), no visible background, no glow, no shadows.

Report what you see. If there are defects, name the cell numbers and what is wrong, and ask whether to regenerate, adjust the prompt, or accept. Never rerun without the answer.

**Solid branch:** the sheet is the deliverable. Done.

**Transparent branch:** save the sheet locally (download it from the result if it was generated on MaxFusion), then cut it:

```
python scripts/cut_sheet.py --sheet output/sheet.png --out output/emotes --platform kick
```

Use `--platform twitch`, `--platform youtube`, or `--platform all`. The script finds every icon on the sheet, crops it at natural size, pads it square with transparent margin, never enlarges, and writes one PNG per emote into a folder per platform, plus a `names.csv` the user fills in with the emote names. It only downsizes an icon when a platform's maximum is smaller than the icon.

Then deliver, in this order: the transparent sheet, the emote folder listing, and the upload runbook for the chosen platform from `references/platforms.md` (where the upload form is, file limits, naming rules, how many slots they have). Point out how many emotes their slot count allows if it is fewer than the sheet, so they pick their favorites.

The run is complete when the user has the files. If they later ask for variations, a different platform, or swapped cells, that is a new prompt and a new approval.

---

## Choice cards

Where the environment supports structured questions, every question in Steps 0, 1, 3, 4, 5, and 7 goes out as a choice card with the options listed above and a free-text fallback. Never ask questions one at a time when they belong to the same step.

## Language

Talk to the user like a designer taking a brief: short, direct, no pipeline jargon. Do not narrate the engine check, the reference file reads, or the routing. The user hears the questions, the reading of their reference, the prompt, the approval line, and the result.
