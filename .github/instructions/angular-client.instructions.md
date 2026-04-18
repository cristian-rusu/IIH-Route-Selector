---
description: "Angular client engineering standards for EdgeDashboard buildClient workflow"
applyTo: "**/*.{ts,html,scss,css,json,md}"
---

# Angular Client Standards

## Architecture
- Use standalone Angular APIs and route-level lazy loading.
- Organize code by domain:
  - `src/app/core`: app config, interceptors, global services.
  - `src/app/shared`: reusable UI, pipes, directives, utility types.
  - `src/app/features/dashboard`: dashboard shell, widgets, layout engine.
  - `src/app/features/api`: API clients, DTO adapters, repository services.
- Keep models and mapping logic separate from presentation components.

## Data Modeling
- Define strict types for:
  - dashboard metadata (`dashboardId`, `title`, `timeRange`, `layout`)
  - widget base contracts (layout, options, data)
  - discriminated widget types (`line`, `bar`, `gauge`)
- Use mapper functions to normalize payloads before rendering.

## UI and UX
- Dashboard layout must support variable widget sizes and responsive breakpoints.
- Line/bar charts must expose axis labels, min/max constraints, legends, and units.
- Gauge widgets must support thresholds and target values.
- Prioritize accessibility labels and semantic structure.

## API Layer
- Build typed API service wrappers from IIH Essentials API conventions.
- Encapsulate REST calls in repository-style services.
- Include resilient error handling and timeout-aware request handling.
- Keep DTOs isolated from view models.

## Validation
- For any `buildClient` execution, run:
  - `npm install`
  - `npm run lint` (if available)
  - `npm run test -- --watch=false` (if available)
  - `npm run build`
- Resolve build and type errors before completion.
