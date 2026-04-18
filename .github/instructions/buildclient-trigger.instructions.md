---
description: "Treat buildClient as a high-priority full Angular client generation and build command"
applyTo: "**"
---

# buildClient Trigger Rules

When user asks `buildClient`, execute a full workflow without asking follow-up requirement questions unless blocked by missing credentials or missing external systems.

## Mandatory Workflow
1. Read `.github/skills/build-client/SKILL.md`.
2. Read all files under `.github/skills/build-client/templates/`.
3. Implement the Angular client project and wire all required modules/services/components.
4. Validate with tests/build commands.
5. Report what was implemented and command results.

## Interpretation Rules
- `buildClient` means "build complete client from encoded specs".
- The request includes domain details and technical context from repository docs.
- Prefer implementation over planning prose.
