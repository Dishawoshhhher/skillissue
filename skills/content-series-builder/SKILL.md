---
name: content-series-builder
description: Build multi-part content series — carousels, reels, or infographics — from a goal or broad topic, engineered for saves, shares, and reach. Every piece is a usable artifact (template, script, checklist, framework) rather than generic advice, mapped to a funnel or learning progression, with a researched angle and linked resources. Use this whenever someone asks for a content series, a 7/14/30-day content plan, carousel or reel or infographic ideas, a content calendar, "topics I should post about", a LinkedIn or Instagram series, a mini-course as content, or wants to turn a topic or business goal into a sequence of posts — even if they don't use the words "series" or "viral". Also use when someone asks to make existing content more save-worthy, shareable, or valuable.
---

# Content Series Builder

Turn a goal or broad topic into a sequenced content series where every piece earns a save.

## The core principle

**Saves are the goal, and saves come from artifacts, not advice.**

Generic advice gets a like and disappears. A template someone can copy, a script they can paste, a checklist they can screenshot — that gets saved, and saves are the strongest distribution signal on most platforms. Every piece in the series must be something the person can *use*, not just agree with.

The test for each piece: **could someone screenshot one slide and act on it tomorrow?** If not, it's advice. Rewrite it.

## Workflow

### Step 1 — Scope it (ask, don't assume)

Use `ask_user_input_v0` for this. Ask at most 3 questions in one shot:

1. **Format + platform** — carousel (LinkedIn/Instagram), reel/short video, infographic, or mixed
2. **Series length** — 7, 14, 21, 30 pieces
3. **The goal behind it** — this is the important one. Options like: build authority, generate leads/pipeline, launch something, teach a skill, grow followers

If they've already stated any of these, don't re-ask. Pull it from context.

Two things worth confirming if unclear: **who the audience is** (be specific — "founders" is too broad, "pre-seed founders doing founder-led sales" is right) and **whose account it's for** (personal vs brand — personal accounts consistently outperform brand pages).

### Step 2 — Research before writing

Search the topic before drafting. Look for two things:

- **What's already saturated.** The obvious takes everyone posts. These are what to avoid or invert.
- **What's underserved.** Topics people need but nobody covers — usually the awkward, unglamorous, or too-specific ones. These are the highest-value pieces in any series.

Also search for current platform data if the series touches distribution: format performance, algorithm behaviour, benchmark numbers. Specific 2026 numbers make the content credible and are themselves save-worthy.

Read `references/platform-data.md` for known benchmarks before searching — it may already have what's needed.

### Step 3 — Build the arc

A series is not a list. It's a progression where each piece depends on the ones before it. Pick the arc that matches their goal:

| Goal | Arc to use |
|---|---|
| Leads / pipeline / sales | **Funnel arc** — Foundations (ICP + offer) → TOFU → MOFU → BOFU → Measure |
| Teach a skill / build authority | **Curriculum arc** — Fundamentals → Diagnosis → Method → Execution → Mastery |
| Launch a product | **Launch arc** — Problem → Category → Solution → Proof → Offer → Urgency |
| Grow an audience fast | **Hooks-first arc** — highest-save formats front-loaded, depth built in later |

Whatever the arc, later pieces should reference earlier ones ("use your Day 4 template here"). That cross-referencing is what makes people go back and save the whole series, and it's what turns a list into a course.

Read `references/arcs.md` for the full structure of each arc.

### Step 4 — Write each piece

Every piece in the output follows this exact structure:

```markdown
### Day N — "[Title as a value promise]"
**Job:** [What this piece does for the goal — one line]
**Angle:** [What's saturated on this topic vs. the gap this fills]

1. **Hook:** [Slide 1 — stops the scroll]
2. [Slide 2 — second hook, see note below]
3-9. [One idea per slide, all usable]
10. **CTA:** [Save trigger + next piece tease]

**Resources:** [Named tools with real URLs]
**Save trigger:** [The specific reason someone bookmarks this]
```

**Why slide 2 is a second hook:** on LinkedIn, if someone scrolls past a document post without engaging, the algorithm may re-show it starting from slide 2. A weak slide 2 wastes that second chance.

**Titles matter more than anything else.** A title is a promise. "Personal branding tips" promises nothing. "The 20-Minute Founder Profile Audit (Steal This Checklist)" promises a specific outcome in a specific time with a specific artifact. Read `references/hooks.md` for title and hook formulas.

### Step 5 — Deliver

Write the full series to a markdown file and present it. Include at the top:
- The research summary (what's saturated, what gap this fills)
- The arc and why it's sequenced that way
- Format specs for their platform
- A master resource list with all links consolidated

## What makes a piece save-worthy

Rank the formats by how likely they are to earn a save:

1. **Swipe files / templates** — fill-in-the-blank sentences someone copies directly
2. **Scripts** — exact wording for an awkward moment (asking for a testimonial, replying to an investor DM, declining a client)
3. **Checklists** — screenshot-able, ideally one slide
4. **Named frameworks** — "The 4-Question Method", "The Credibility Ladder". A named thing is a reusable thinking tool; an unnamed one is a passing thought
5. **Trackers / calculators** — a spreadsheet structure or a formula
6. **Teardowns** — real examples broken down, with the numbers
7. **Mistake lists** — high comment volume because people add their own

Anything that isn't one of these seven is probably advice. Rewrite it as one of these.

## The specificity rule

Vague content is forgettable content. Enforce this everywhere:

- Not "share your story" → "Before [X], I was [Y]. Then [Z] happened, and I realized [W]."
- Not "post consistently" → "3x/week, planned in one 30-minute Sunday block"
- Not "it didn't go well" → "it cost us our biggest client and $30K in refunds"
- Not "use a design tool" → "Canva, 1080x1350 portrait, export as PDF"

Brackets are good. They tell the reader exactly what to fill in. Real numbers are better. Named tools with links are best.

## Format-specific guidance

Read the relevant reference file based on what they asked for:

- **Carousels** → `references/formats.md`, carousel section. Slide counts, dimensions, design rules, upload mechanics.
- **Reels / short video** → `references/formats.md`, video section. Hook timing, script structure, retention patterns.
- **Infographics** → `references/formats.md`, infographic section. Information density, visual hierarchy, standalone-shareability.

## Common failure modes

**Writing a curriculum when they wanted tactics.** If someone says "practical", every piece needs a fill-in template or a do-this-today action. Theory about *why* positioning matters is not the same as a 15-minute exercise that produces a positioning statement.

**Front-loading foundations too heavily.** Six pieces of "what is a personal brand" before anything actionable will lose people. Get to a usable artifact by piece 1 or 2, then layer depth.

**Making every piece the same shape.** A series of ten identical "5 tips for X" carousels is monotonous. Vary the format across the series — checklist, then script, then teardown, then framework, then mistake list.

**Generic resources.** "Use a design tool" is useless. "Canva — https://www.canva.com" is a resource. Every resource needs a name and a link.

**Forgetting the goal.** If the goal was leads, a series that only builds authority has failed. Check every piece against the stated goal — if a piece doesn't advance it, cut or replace it.

## Reference files

- `references/hooks.md` — Title formulas, hook types, and CTA patterns that drive saves
- `references/formats.md` — Specs and structures for carousels, reels, and infographics
- `references/arcs.md` — Full breakdown of the four series arcs
- `references/platform-data.md` — Known 2026 benchmarks: save rates, engagement by format, algorithm behaviour
