---
name: figma-console
description: "Use whenever working through the figma-console MCP server (mcp__figma-console__*, southleft/figma-console-mcp Desktop Bridge, Local Mode) — reading, creating, or editing a Figma Design/FigJam/Slides file with figma_execute and related tools. This is a different, community-built server from the official Figma Dev Mode MCP (plugin:figma:figma), which has its own figma-use/figma-generate-design/etc. skills — do not use this skill for that server. Triggers: any figma_* tool call in this session, 'connect to figma console', 'use figma console mcp', mysterious node disappearance/reappearance or commands seeming to hit the wrong Figma file, figma.mixed serialization errors, getNodeById dynamic-page errors."
disable-model-invocation: false
version: 0.1.0
---

# figma-console — operating rules for the Desktop Bridge MCP

Source of truth for anything not covered here: https://docs.figma-console-mcp.southleft.com/tools
(full tool reference) and `/troubleshooting`. This skill distills that doc plus gotchas discovered
empirically (not written down anywhere upstream) so sessions stop re-deriving them by trial and error.

## 1. Session start — always, before any other figma-console call

Call `figma_get_status({ probe: true })` first. Check:
- `setup.valid` is `true` — if not, guide the user to run the Desktop Bridge plugin in Figma Desktop.
- `transport.websocket.connectedFile.fileName` matches the file you actually intend to work in.
- `transport.websocket.otherInstances` — if this is non-empty, or `connectedFiles` has more than one
  entry, **treat multi-instance routing as a live risk**, not a curiosity. See §5.

## 2. Prefer the composite tool over manual node-walking

`figma_execute` + hand-rolled tree traversal works, but these named tools exist specifically to
replace that pattern — reach for them first:

| Goal | Use this instead of manual `figma_execute` loops |
|---|---|
| Pull tokens + components + styles | `figma_get_design_system_kit` (one call, replaces `figma_get_variables`+`figma_get_component`+`figma_get_styles`) |
| Design-system health check | `figma_audit_design_system_report` (scored, per-finding fix guidance) |
| High-level structure before diving in | `figma_get_file_data({ verbosity: 'summary', depth: 1 })` |
| Build a variant matrix (states × sizes × …) | `figma_create_component_set` (declarative axes matrix, replaces hand-written `combineAsVariants`) |
| Lay out/label an existing variant set | `figma_arrange_component_set` |
| Create/update many variables | `figma_batch_create_variables` / `figma_batch_update_variables` (10-50x faster than looping single calls) |
| Bootstrap a whole token system | `figma_setup_design_tokens` (atomic: collection + modes + variables, supports `{color.primary}` DTCG alias refs resolved in two passes) |
| Find components across files/libraries | `figma_search_components` → `figma_get_library_components` → `figma_get_library_component_by_key` → `figma_instantiate_component` |

## 3. Icons: use the `iconify` MCP, never hand-drawn shapes

Whenever a diagram/card/screen needs an icon (folder, gear, funnel, user, arrow-cycle, etc.), reach
for the `iconify` skill/MCP (`mcp__iconify__search_icons` / `mcp__iconify__get_icon`) first. Do not
hand-build icons out of primitive-shape composites (`createRectangle`/`createEllipse`/`createVector`
stacked together) — it costs far more generated code per icon and the result is visibly worse
(misaligned strokes, wrong proportions, approximated glyphs). One hand-drawn icon can run 10-20 lines
of primitive calls; one real SVG import is a single `figma.createNodeFromSvg(...)` call regardless of
the icon's complexity.

- **The fetch gotcha**: the Desktop Bridge plugin sandbox has `fetch` defined but network requests
  are blocked by the plugin manifest (confirmed empirically — `fetch()` inside `figma_execute` throws
  an opaque `[object Object]`). Icon SVG bodies must be fetched *outside* the plugin sandbox: either
  via the `iconify` MCP's `get_icon`/`search_icons` tools directly (preferred — no shell needed), or
  in bulk via a `Bash`/`PowerShell` call to `https://api.iconify.design/{prefix}.json?icons=a,b,c` when
  pulling many icons at once. Embed the returned SVG body strings directly in the `figma_execute`
  payload — never try to fetch from inside the sandbox.
- **Import pattern**:
  ```js
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="27" height="27">${body}</svg>`;
  const node = figma.createNodeFromSvg(svg);
  parent.appendChild(node);
  node.x = Math.round(cx - node.width/2); node.y = Math.round(cy - node.height/2);
  ```
- **Recoloring**: icon bodies from Iconify use `fill="currentColor"` — string-replace it with the
  target hex before constructing the SVG string. For **duotone icon sets** (e.g. Phosphor `-duotone`
  suffix), the light/background layer is marked `opacity=".2"` — replace that with a second, lighter
  fill color plus `opacity="1"` to get a proper two-tone icon matching a duotone reference design,
  rather than a flat single-tone import.
- **Flipping/mirroring without a second fetch**: wrap the body in an SVG
  `<g transform="translate(W,0) scale(-1,1)">...</g>` before constructing the string — no need to
  search for a mirrored icon variant.
- **Style consistency**: once a look is chosen (e.g. Phosphor `-bold` for flat single-tone icons, or
  Phosphor `-duotone` to match a two-tone reference), keep using that same suffix/set across the whole
  diagram — don't mix icon families or weights within one design.
- **Still fine to hand-draw**: small bespoke composites that aren't really "icons" (e.g. a stat-bar
  pair, a custom pill/badge shape, a graph-node cluster with specific edges) — iconify is for
  recognizable pictograms, not arbitrary diagram furniture.

## 4. `figma_execute` ground rules

This is "the power tool" — the right choice for anything not covered above, not a workaround. Rules
learned the hard way this session:

- **Always `await` async Plugin API calls** (`figma.loadFontAsync`, `figma.getNodeByIdAsync`, etc).
- **Use `getNodeByIdAsync`, never `getNodeById`.** Dynamic-page documents (the default) reject the
  sync call with `Cannot call with documentAccess: dynamic-page`.
- **`figma.mixed` is a Symbol and crashes serialization.** Returning it — even nested inside an
  object, even from inside a `try/catch` — fails with an opaque `Cannot unwrap symbol` error at the
  `postMessage` marshalling step, *after* your code already ran. Guard every property that might be
  mixed (`fontSize`, `strokeWeight`, `fills` on multi-styled text, etc.) before returning:
  ```js
  function mixedSafe(v) { return v === figma.mixed ? 'MIXED' : v; }
  ```
- **Auto-layout silently eats manual `x`/`y` writes.** If a parent frame has `layoutMode !== 'NONE'`,
  setting a child's `.x`/`.y` directly does nothing — the layout engine repositions it on the next
  tick, and reads back afterward will show your write was ignored (not errored). Fix: set
  `child.layoutPositioning = 'ABSOLUTE'` before positioning it.
- **`fileKey` param** targets one connected file without moving the active-file lock — use it for a
  one-off read/write against a non-active file instead of `figma_navigate`.
- For the same script across several files, use `figma_execute_across_files` (must pass `fileKeys[]`
  or `allFiles: true` explicitly — no implicit fan-out).

## 5. Visual validation loop

Execute → `figma_take_screenshot({ nodeId })` → inspect the image → iterate (cap ~3 rounds) → final
screenshot to confirm. **Node IDs are session-specific and go stale across conversations** — re-fetch
or re-search (`figma_search_components`, `figma_get_file_data`) before acting on a remembered ID from
an earlier session rather than assuming it still resolves.

## 6. Multi-file / multi-instance safety (the fix for "nodes keep disappearing")

Per the official troubleshooting doc: *"The MCP server routes commands to the active file"* — if more
than one Desktop Bridge connection is alive (multiple Figma windows/tabs on the same or different
files, or a stale process from a previous session), reads and writes can silently land on the wrong
one. This is not hypothetical — it's the most likely explanation any time an element you just created
or edited seems to vanish, revert, or reappear a few turns later with no corresponding delete/edit in
the transcript.

Mitigation:
1. `figma_list_open_files` — check `connectedFiles` and each one's `targetLocked` state.
2. Before a write batch, `figma_navigate({ fileKey: <target>, lock: true })` to pin the target file.
   The pin auto-releases when that file's plugin disconnects/navigates elsewhere, or you pass
   `lock: false` / navigate elsewhere yourself.
3. If commands seem to time out or silently no-op, re-run `figma_get_status` and confirm
   `connectedFile.fileName` still matches — don't assume the target held.

## 7. Other surfaces (pointers only)

- **FigJam** (9 tools, `figjam_*`) and **Slides** (15 tools) auto-appear based on the connected file's
  `editorType` — no separate setup, and they error clearly if called against the wrong editor type.
- **Accessibility**: `figma_lint_design` (WCAG 2.2, 14 rules), `figma_audit_component_accessibility`
  (per-component scorecard), `figma_scan_code_accessibility` (axe-core on HTML), `figma_check_design_parity`
  (design-vs-code diff with a 0-100 score).
- **Version history**: `figma_get_file_versions`, `figma_diff_versions`, `figma_get_changes_since_version`,
  `figma_generate_changelog`, `figma_blame_node` (binary-search "who/when introduced this").
- **Token sync**: `figma_export_tokens` / `figma_import_tokens` — bidirectional, DTCG JSON pivot format,
  diff-aware merge, round-trip safe via stamped `variableId`/`collectionId`.

## 8. If something looks broken

Check `figma_get_status` and `figma_diagnose` first — error messages are prefixed `[figma-console-mcp]`
to disambiguate from other MCPs in the same session. Full troubleshooting guide (zombie server ports,
OAuth/SSE quirks, blank screenshots, missing console logs):
https://docs.figma-console-mcp.southleft.com/troubleshooting
