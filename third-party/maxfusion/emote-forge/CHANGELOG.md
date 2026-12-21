# Changelog

## v1.1 — transparent sheets and per-emote cutting

The skill now starts by asking whether you want the sheet on a transparent background or on a solid one.

**Transparent** is for cutting the sheet into individual emotes. The sheet is generated with a real transparent background using GPT Image 2's native alpha output, each icon keeps its sticker outline, and there is no glow. The new `scripts/cut_sheet.py` slices the sheet into one PNG per emote at natural size and sorts them into a folder per platform, together with the upload rules and slot counts for Kick, Twitch, and YouTube.

**Solid background** gives you the finished sheet as before: platform background color, outline, and glow, ready to keep or hand to a designer.

## v1.0

Initial release. One 9 by 6 contact sheet of streaming chat icons in your face or your character, styled for Twitch, Kick, or YouTube, generated on the MaxFusion AI MCP, your own OpenAI or Gemini key, or as a prompt to paste anywhere.
