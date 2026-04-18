---
name: build-client
description: 'Build complete Angular client applications with dashboard widgets, typed domain models, and IIH Essentials API integration. Use for buildClient, Angular scaffolding, dashboard generation, and full client build validation.'
argument-hint: 'Optional: existing client directory (default my-app)'
---

# Build Client Skill

## Purpose
This skill creates or upgrades a complex Angular client implementation for EdgeDashboard using embedded domain and API context.

## Required Inputs
- [Angular App Spec](./templates/angular-app-spec.md)
- [Dashboard Spec](./templates/dashboard-spec.json)
- [IIH API Context](./templates/iih-api-context.md)

## Workflow
1. Detect existing Angular client directory (prefer `my-app/` if present).
2. Scaffold or align project with Angular strict mode and standalone architecture.
3. Implement typed domain models and adapters from dashboard spec.
4. Implement feature modules/standalone routes for dashboard rendering.
5. Implement reusable widget components:
   - line chart widget
   - bar chart widget
   - gauge widget
6. Create API integration layer:
   - HTTP service wrappers
   - repository abstraction
   - DTO-to-view-model mapping
   - error and timeout handling
7. Ensure responsive layout and accessible widget semantics.
8. Add or update tests for critical services/components.
9. Validate by running install, lint, test (if configured), and build.
10. Summarize outputs and blockers.

## Build Validation Commands
Use in client root:
- `npm install`
- `npm run lint`
- `npm run test -- --watch=false`
- `npm run build`

If some scripts are missing, run available validation commands and report gaps.

## Expected Deliverables
- Working Angular client codebase with complex dashboard functionality.
- Typed model contracts for dashboard and API data.
- Buildable project with clear feature structure and reusable components.
