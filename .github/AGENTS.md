# EdgeDashboard Client Agent Guidelines

## Scope
These instructions are for building and evolving the Angular client in this repository.
All implementation context is encoded in `.github/` files so a single request `buildClient` is enough to execute the workflow.

## BuildClient Shortcut
If the user message is exactly `buildClient` (or starts with `buildClient`), the agent must:
1. Load and follow `.github/skills/build-client/SKILL.md`.
2. Generate or update a complete Angular client project from the provided templates and constraints.
3. Ensure the client includes dashboard rendering, typed models, API integration service layer, routing, state management, reusable widgets, and responsive UX.
4. Run install, lint, test, and build commands.
5. Return a concise implementation summary with changed files and validation results.

## Product Context
The target product is a complex industrial monitoring Angular client for:
- Dashboard: `tank-overview-concorde`.
- Title: `Concorde Tank Dashboard`.
- Widgets: pressure trend, temperature trend, level gauge, phase comparison.
- Domain and API source constraints are defined in `.github/skills/build-client/templates/`.

## Technical Standards
- Angular 20+ with standalone components and strict TypeScript.
- Organized by feature folders (`core`, `shared`, `features/dashboard`, `features/api`).
- Strongly typed interfaces for dashboard payloads and widget contracts.
- API integration based on IIH Essentials OpenAPI context in templates.
- Unit tests for services and at least one chart/gauge component.
- Mobile and desktop responsive layout.

## Output Quality
- Favor maintainable architecture over quick scaffolding.
- Keep naming explicit and domain-driven.
- Do not add placeholder TODO logic when real implementation can be produced.
- Avoid changing files outside the client scope unless required by build tooling.
