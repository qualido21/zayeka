# Designs Folder

UI exports from **Google Stitch** and/or **Claude Design** live here. They are the visual source of truth for implementation Sprints 2–3 and final QA in Sprint 10.

## Expected assets (reference)

| Screen ID | Description | Used in sprint |
|-----------|-------------|----------------|
| S01–S02 | Homepage hero (desktop + mobile) | 2 |
| S03 | Value props | 2 |
| S04 | Occasions gallery | 2 |
| S05 | Hours & location | 2 |
| S06–S16 | Voice widget states | 3, 7, 10 |

See `DESIGN_PROMPTS.md` for the full screen index.

## For Claude Code

- Match layout, spacing, and hierarchy from files in this folder.
- Colors and fonts must still come from `DESIGN.md` tokens (hex may be embedded in exports — verify against DESIGN.md).
- If a screen is missing, implement from `DESIGN.md` §5–6 and note the gap in `ImplementationPlan.md` handover.
