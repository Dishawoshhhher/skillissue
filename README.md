<p align="center"><img src="assets/banner.png" alt="skillissue banner" width="100%"></p>

# skillissue

A collection of Agent Skills (`SKILL.md` folders) for Claude, Claude Code and other agents that support the skills format.

## Layout

```
skills/        Original skills
third-party/   Skill packs by other authors, kept with their original LICENSE files
```

### Original skills (`skills/`)

| Skill | What it does |
|---|---|
| `topic-decoder` | Turns a topic plus source material (book, article, transcript) into problem-first educational content, with a real beginner-to-expert sequence for courses. |
| `content-series-builder` | Builds multi-part carousel / reel / infographic series where every piece is a usable artifact (template, script, checklist, framework). |
| `design-animate` | Animates a static SVG or raster design and exports a looping GIF under a size budget, with a live preview. |
| `figma-console` | Working guide for the figma-console MCP server (Desktop Bridge / Local Mode). |
| `linkedin-topic-check` | Scores a LinkedIn post topic for heat and brand fit, finds an angle, suggests alternatives, writes hooks and checks readability. |
| `content-pillar-check` | Checks a post, script or idea against a brand's pillars, audience and voice bar, then returns SHIP / FIX / KILL with a fix path. |

### Third-party packs (`third-party/`)

Each folder keeps its author's LICENSE and README. All credit goes to the original authors:

| Folder | Author | License |
|---|---|---|
| `pm-skills` | Pawel Huryn | MIT |
| `marketingskills` | Corey Haines | MIT |
| `startup-founder-skills` | Shawn Pang | MIT |
| `claude-skills-founder` | Emotix | MIT |
| `linkedin-agent-skill` | Jake Schincariol | MIT |
| `humanizer` | Siqi Chen | MIT |
| `cinetic` | Leonxlnx | MIT |
| `maxfusion/*` | Maxfusion AI (marketing-agi: its contributors) | MIT / AGPL-3.0, see each folder |

Example media (videos, GIFs, images) was left out to keep the repo light. See the original repos for those.

## Using a skill

Copy a skill folder into your agent's skills directory (for Claude Code: `~/.claude/skills/<name>/`), or upload the folder as a skill in Claude.
