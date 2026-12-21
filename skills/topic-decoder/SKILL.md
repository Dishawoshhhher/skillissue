---
name: topic-decoder
description: Turn a topic plus source content (a book/PDF, article, notes, transcript) into problem-first educational content in the "decode" style — beginner's real question, the concept named with its psychology/mechanism, what's different right now, one concrete thing to do — backed by real researched creator examples (never copied) and verified links. For a course/curriculum, it also builds a genuine dependency-ordered sequence — what each piece needs from earlier ones, not the source's own chapter order, which is rarely a real beginner-to-expert path. Use when the user uploads/pastes a book, article, or document and wants carousels, a content series, a curriculum, or "explain X from zero/scratch," sounding like an expert teaching a true beginner, not a listicle. Also trigger on "decode", "from scratch", "no idea where to start", "is this actually linear", "problem-solving tone", or requests for real social-platform examples/resources.
---

# Topic Decoder

Teaches any topic the way a sharp practitioner explains it to a smart friend who's stuck — not the way a textbook defines it. Given a **topic** and **source content** (the raw material to extract from), this skill produces content where every piece opens on a problem the reader actually has, not a concept name.

## Why this exists

Generic AI-written educational content reads like a listicle: "5 Things About X" with a definition, a bullet list, and a "hope this helps." It's technically accurate and nobody saves it. The fix isn't better facts — it's structure. A beginner doesn't wake up wanting to learn "the Kapferer Brand Identity Prism." They wake up thinking "why does nobody get what I do?" The framework is the *answer*, not the *headline*. This skill exists to consistently produce the second thing, at whatever scale is asked for — one post, a week of content, or a hundred-day curriculum.

## The core unit: a "decode"

Every piece of output — one carousel slide sequence, one newsletter section, one script — is built from the same five-beat unit. Read `references/decode-unit-template.md` for the full template with worked examples; the shape is:

1. **Problem** — the beginner's actual question, in words they'd really use, not the topic's jargon. This is the hook. It names a symptom ("I post a lot and nobody knows what I do") not a concept ("brand identity confusion").
2. **Decode** — the underlying concept from the source material, stated in one line, immediately followed by *why it happens* — the psychology or mechanism underneath it. Naming the mechanism (loss aversion, mere exposure, contrast effect, whatever fits) is what makes it feel like an explanation instead of an assertion.
3. **Examples** — 2-3 real, concrete cases that make the concept visible: ideally one from the reader's own context/market first (local/industry-specific beats generic), then one globally recognizable one, then — where the topic is personal to the reader — one applied to them with a blank to fill in.
4. **Current layer** — what's different about this concept *right now* (this year, this season, this news cycle). This is what stops the content from reading like it was written in 2019. It requires an actual search, not a guess — see "Research, don't assume" below.
5. **Do** — one concrete, immediately doable artifact: a fill-in sentence, a test to run, a prompt to paste, a decision to make today. If a reader can't act on it in the next 20 minutes, it's not a Do, it's still a Decode.

Close with a **save line** (why this is worth keeping, and what problem tomorrow's piece solves) so pieces chain into a series rather than standing alone.

## Workflow

### 1. Ingest the source completely, not just the introduction

If the source is a PDF or long document, don't rely on chapter titles or the first few pages — extract text and pull a representative sample from **every major section**, not just the opening chapter. Source material front-loads definitions and saves its best case studies and frameworks for the middle and end; skipping ahead produces a shallow extraction. For a PDF: get the page/chapter count and table of contents first, then sample text across the full span before drafting anything.

Build a map of what's actually in the source: the concepts, the frameworks (with their component parts — don't summarize a 6-part model as "a framework for identity", list the 6 parts), the worked examples it already contains, and its own vocabulary. The extraction should be traceable back to specific sections — cite the chapter/page when you use something, so the person can go verify or go deeper.

If there's more than one source document, note where they agree, where one is theory and the other is practice, and use that split structurally (e.g., one source teaches the discipline, the other teaches the daily practice — see `references/output-scaling.md` for how a prior run handled two sources).

### 2. Find the gap before writing anything

Before drafting, spend real search effort on what content already exists on this topic. The goal isn't to avoid all overlap — it's to know what's saturated (so it can be actively avoided or inverted) and what's underserved (so the piece can claim it explicitly). A generic "why branding matters" post is saturated; "why India says JCB instead of excavator" is not. Write down 3-5 saturated angles and 3-5 gaps in one line each before starting — this becomes the thesis that makes the whole piece feel like it has a reason to exist, not just information.

### 3. Research real models — the structural kind, not the topical kind

Search for real, currently-active accounts/creators/posts that already do something adjacent to this topic well, on the platforms the person actually uses (ask if unclear, or infer from what they've described). For each one found, extract **what to steal mechanically** — a repeatable format, a hook structure, a recurring series name, a visual consistency trick, an opening phrase — never the opinion or the specific take, which stays theirs. See `references/research-method.md` for the search-and-verify process and how to write these up as a model bank the content can point back to.

Every link that ends up in the final output must be one that was actually found via search or fetch in this session — never invent a handle, a URL, or a "creator who does X" from memory. If a handle can't be verified with confidence, say so plainly in a "verify before publishing" note rather than presenting it as certain. This matters more than it looks like it does: a fabricated link in an educational piece breaks trust faster than a weak hook does.

### 4. Build the tone spec from what the person already has, not from a default

Check the conversation, any uploaded playbook/style guide, and memory for the person's own locked voice rules, content pillars, hook formulas, or stated pet peeves about their own content (things they've explicitly banned, formats they've called a "growth killer," a psychology framework they already use). If these exist, they are constraints the output must satisfy — reconcile new format or structure ideas against them rather than introducing something generic that conflicts. If a rule and a natural instinct disagree (e.g., a default is "use infographics for checklists" but the person has flagged infographics-as-primary-content as something that hurts them), the person's stated rule wins.

If no existing voice material exists, default to: bold, direct, second person, contractions, no throat-clearing openers ("In today's world..."), one idea per beat, plain words over jargon, humor allowed but always paired with a real point (never humor *instead of* a point).

### 5. If the deliverable is a learning path, map its dependency graph before assigning any order

This step is what separates a real curriculum from a content calendar wearing a curriculum's clothes, and it's easy to skip because skipping it still produces individually-polished pieces — the failure only shows up in the sequence, not in any one piece. It applies whenever the ask is a course, a series someone follows start to finish, or anything framed as "from scratch" / "for someone with zero background" — it does not apply to a single post or an unordered batch of independent pieces.

The trap: source material (a book, a course, a set of notes) is almost always organized as a *reference* — grouped by theme, ordered for someone who'll skip around — not as a *sequence* for someone reading start to finish with nothing else. Chunking the source's own chapter order into "piece 1-10, piece 11-20" produces something where each individual chunk reads fine and the overall order still isn't pedagogically real. A concrete tell: if teaching piece N requires something only taught in piece N+3, the order is wrong even though every piece looks well-written in isolation.

Before sequencing: list every distinct concept as its own node, write down what each one genuinely requires to make sense (not "lives in the same chapter as," an actual dependency), and order by that graph rather than the source's structure. Full method, worked example, and the specific failure patterns to catch (frameworks presented in competing parallel instead of one-deep-then-synthesis, execution artifacts taught before the decision they express, motivation buried after a pile of mechanics, recaps on a mechanical schedule instead of at real concept-cluster boundaries) are in `references/curriculum-sequencing.md` — read it in full for any learning-path deliverable before assigning piece numbers.

Produce the dependency table as a checkable artifact before writing full pieces from it, and have each piece that depends on an earlier one say so explicitly in its own content, not just in the planning document.

### 6. Convert source concepts into decode units, then scale to the size asked for

Take each concept/framework/section identified in step 1 and run it through the five-beat unit from "The core unit" above, informed by the gap analysis (step 2), the model bank (step 3), the tone spec (step 4), and — for a learning path — the dependency order from step 5, never the source's own chapter order.

**Scale to what's actually being asked for** — don't default to maximum size:
- *A single post/carousel*: write the full five-beat unit for one concept, in full slide-by-slide or section-by-section detail.
- *A short series* (a week, a handful of pieces): full detail for each piece, plus a one-line thread connecting them (each one names what tomorrow's solves).
- *A long curriculum* (weeks to months, many pieces): write full detail for a representative early stretch so the register is locked, then a compressed map for the rest — title, the beginner problem it answers, the psychology principle, format, and a resource — with cross-references between pieces ("Day 34 = Day 16 made personal") so the whole thing reads as one build, not a pile of independent posts. See `references/output-scaling.md` for exactly how to structure this split and what a "full detail vs. compressed map" breakdown looks like in practice.

### 7. Self-check before delivering

Before presenting the output, check it against these failure modes — they're the ones that make "decode" content collapse back into a generic listicle:

- **Does slide/beat 1 name a symptom, or does it name the concept?** If a title contains the framework's proper name before the reader has felt the problem it solves, move the framework name to the "Decode" beat and open on the symptom instead.
- **Is the psychology/mechanism named, not just implied?** "This works because people trust it" is not a mechanism. "This works because of the mere-exposure effect — repetition builds familiarity before it builds trust" is.
- **Is the current-year layer actually current, or could it have been written two years ago?** If it's generic ("AI is changing everything"), go back and search for the specific, dated thing that changed.
- **Is every example real and checkable?** No invented brands, no invented statistics, no "studies show."
- **Does the format match what the person's own rules call for?** Re-check against step 4 specifically for anything the person has explicitly banned.
- **Would the reader know what to do in the next 20 minutes?** If the "Do" beat is really just more explanation, tighten it to a single action.
- **For a learning path specifically: could someone who has only seen the earlier pieces actually follow this one?** Pick 2-3 pieces at random and check whether everything they use was genuinely taught earlier, not just filed under the same theme. If a piece introduces multiple competing full frameworks for the same idea in one go, or has the reader producing an output (a visual choice, a script, a deliverable) before the decision it should express was taught, that's the failure this step exists to catch — fix the sequence, not just the wording.

## Output

Default to a markdown file via the file-creation tools when the output is a multi-piece series or curriculum (this is a standalone artifact the person will design from, per the file-creation guidance already in use); a single post or short series can go inline in the conversation unless a file is requested. Always end a multi-piece deliverable with a short "what to verify before publishing" note covering any uncertain links or handles from step 3.

## Reference files

- `references/decode-unit-template.md` — the five-beat Problem/Decode/Examples/Current-layer/Do template, a full worked example, hook-writing notes, format-specific shapes (carousel, text post, data spread, script), and anti-patterns.
- `references/research-method.md` — how to find the content gap and real model creators/posts, verification discipline, and the copyright rule (steal the mechanic, never the take).
- `references/curriculum-sequencing.md` — required reading for any course/curriculum/learning-path deliverable: how to build a dependency graph and sequence by it instead of by the source's own chapter order, and the specific failure patterns (competing parallel frameworks, artifacts before the decisions they express, mechanical recap timing) it exists to catch.
- `references/output-scaling.md` — deciding single piece vs. short series vs. long curriculum, full-detail-vs-compressed-map structure, resource tagging, and handling more than one source document.
