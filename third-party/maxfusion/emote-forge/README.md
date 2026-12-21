```
   _____                   _____            .__
  /     \ _____  ___  ____/ ____\_ __  _____|__| ____   ____
 /  \ /  \\__  \ \  \/  /\   __\  |  \/  ___/  |/  _ \ /    \
/    Y    \/ __ \_>    <  |  | |  |  /\___ \|  (  <_> )   |  \
\____|__  (____  /__/\_ \ |__| |____//____  >__|\____/|___|  /
        \/     \/      \/                 \/               \/
```

# Emote Forge

A [Claude](https://claude.com) skill that builds a full set of streaming chat icons (emotes) as one contact sheet of 54 to 55 icons, in your face or your character, styled for the platform you stream on. Say *"make emotes for my chat"* and the skill asks what you want, writes the whole sheet prompt, shows it to you, and generates it on your approval through the [MaxFusion](https://maxfusion.ai) MCP with GPT Image 2. No MaxFusion? It works with your own OpenAI or Gemini key, or hands you the finished prompt to paste into free ChatGPT or Gemini.

## What you get

One landscape image, a 9 by 6 grid of 54 stickers (the model sometimes adds a 55th):

- **18 base moods** every chat needs (thumbs up, hype, shocked, laughing, sleeping, love, facepalm, rage, crying, and more), as busts of you or your character.
- **Callouts** in your platform's vocabulary and your own chat's phrases (GG, LET'S GO, CLUTCH, GOAL!, TOUCHDOWN!, KO!, or whatever your chat shouts).
- **Theme objects** for your sport or hobby: soccer, American football, boxing, or none at all for a pure mood set. Any other subject works the same way.
- **Full-body action poses** and platform-branded items (laptop, scarf, can, heart).

## Examples

Three sets, one per platform, all generated with this skill from the same face photo. Click any sheet to open it at full size.

### Twitch streaming example emote sheet

American football theme, comic-book ink style.

[![Twitch streaming example emote sheet](examples/twitch-american-football.png)](examples/twitch-american-football.png)

### Kick streaming example emote sheet

NBA basketball theme, graffiti street-art style.

[![Kick streaming example emote sheet](examples/kick-nba-basketball.png)](examples/kick-nba-basketball.png)

### YouTube streaming example emote sheet

Medieval theme, illuminated-manuscript storybook style.

[![YouTube streaming example emote sheet](examples/youtube-medieval.png)](examples/youtube-medieval.png)

Every set is built from the user's own reference or description, so no two sets look the same.

## How a run goes

0. **Background.** Transparent, because you will cut the sheet into individual emotes and upload them, or solid, for a finished sheet to keep or hand to a designer. Transparent sheets use GPT Image 2's native alpha output and have no glow.
1. **Idea and reference.** Do you have a reference image? Upload it and the skill works from it. No reference? Describe what you want.
2. **Platform.** Twitch, Kick, or YouTube. Colors, glow, vocabulary, and wordmarks all follow the platform. A Kick sheet is never reused for Twitch.
3. **Face or character.** Your own face (upload a photo) or a character you describe. The skill never invents a character unless you say "be creative."
4. **Context.** Jersey name, favorite number, initials on gear, chat-specific callouts, only when your theme calls for them, and only if you provide them.
5. **Engine.** MaxFusion MCP if connected (GPT Image 2, fallback Nano Banana Pro). Otherwise your own OpenAI or Gemini key from a local `.env`, or the prompt alone.
6. **Prompt and approval.** You see the complete sheet prompt and the exact model, ratio, and resolution. Nothing generates until you say yes.
7. **Delivery.** The sheet comes back in chat. Defects are reported by cell number and nothing regenerates without your go.
8. **Cutting (transparent only).** `scripts/cut_sheet.py` slices the sheet into one PNG per emote at natural size, never enlarged, into a folder per platform with the upload rules and slot counts for Kick, Twitch, and YouTube.

## Platforms

| Platform | Accent | Background (solid sheets) | Vocabulary |
|---|---|---|---|
| Twitch | Purple `#9146FF` | Black | POG, KEKW, HYPE TRAIN, RAID, BITS, SUB |
| Kick | Green `#53FC18` | Black | LET'S GO, GG, CLUTCH, KICKS, GIFTED |
| YouTube | Red `#FF0000` | Almost Black `#282828` | SUPER CHAT, MEMBER, LIKE, SUBSCRIBE, LIVE |

Full brand notes, vocabulary banks, and upload specs per platform are in [`references/platforms.md`](references/platforms.md).

## Requirements

- **[Claude Code](https://claude.com/claude-code)** (or any agent that can follow the skill file and read the references).
- **One of:**
  - [MaxFusion](https://maxfusion.ai) MCP (recommended; generation happens in chat).
  - A paid OpenAI or Google Gemini API key in a local `.env` (Python 3, no packages to install). Transparent sheets need OpenAI, since the alpha channel comes from GPT Image 2.
- **For cutting emotes:** Python 3 with Pillow (`pip install pillow`).
  - Nothing: take the prompt and run it in free ChatGPT or Gemini yourself.

## Install

Full clone required; the mood map, theme banks, platform notes, and sheet spec live in `references/`.

```
git clone https://github.com/holy-templar/emote-forge.git ~/.claude/skills/emote-forge
```

For the MaxFusion path, connect the MCP:

```
claude mcp add --transport http maxfusion https://mcp.maxfusion.ai/mcp
```

For the own-key path, copy `.env.example` to `.env` inside the skill folder and fill in the one key you use. The `.env` is gitignored and the key never goes into chat.

Then say something like: *"create chat icons for my Twitch"* or *"make me an emote set for my Kick, soccer style"*.

## Files

| Path | What it is |
|---|---|
| `SKILL.md` | The skill: conversation flow, engine routing, prompt assembly, approval, delivery |
| `references/moods.md` | The 18 base moods and the extra mood bank |
| `references/themes.md` | Soccer, American football, boxing, none, custom: objects, callouts, actions, context questions |
| `references/platforms.md` | Twitch, Kick, YouTube brand colors, vocabulary, wordmark use, upload specs |
| `references/sheet-spec.md` | The 9 by 6 grid anatomy (54 to 55 icons), style law, prompt template, QA |
| `scripts/generate.py` | Own-key generator for OpenAI and Gemini, standard library only; `--transparent` for native alpha on GPT Image 2 |
| `scripts/cut_sheet.py` | Cuts a transparent sheet into per-platform emote PNGs at natural size (needs Pillow) |
| `CHANGELOG.md` | What changed in each version |
| `.env.example` | Key template for the own-key path |
| `examples/` | The three example sheets above |

## License

[GNU AGPL v3.0](LICENSE) — Copyright (C) 2026 Maxfusion AI s.r.o.

Free to use, study, modify and share. If you modify it and let others use it —
including over a network — the modified version must be released under the
same license.
