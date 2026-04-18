# Angular App Spec for buildClient

## Product Goal
Build a complex industrial dashboard Angular client for tank monitoring, including chart widgets, gauge widgets, API integration, responsive UX, and strict typing.

## Required Stack
- Angular 20+ (standalone APIs)
- TypeScript strict mode
- SCSS styling
- RxJS for async streams
- Angular HttpClient for API integration
- Preferred charting: `ngx-echarts` or `ng2-charts` (choose one and keep adapters isolated)

## Required Features
1. Dashboard shell page with dynamic widget grid rendering.
2. Widget registry supporting `line`, `bar`, and `gauge` types.
3. Shared card/chrome component for widget framing and subtitle/meta display.
4. Dashboard data source abstraction:
   - static loader for local spec payload
   - API-backed loader for IIH sources
5. Time range model and display in dashboard header.
6. Threshold visualization for gauge widgets.
7. Validation of widget config before rendering (fail-safe behavior for malformed widgets).
8. Routing with at least:
   - `/dashboard`
   - `/settings` (environment/API settings)
9. Global app shell with top navigation and status area.
10. Unit tests for:
   - dashboard mapper service
   - at least one widget component
   - one API service

## Suggested Folder Structure
```text
src/app/
  core/
    config/
    interceptors/
    services/
  shared/
    components/
    pipes/
    directives/
    models/
  features/
    dashboard/
      components/
      widgets/
      services/
      models/
      pages/
    api/
      http/
      repositories/
      mappers/
      models/
    settings/
      pages/
```

## Data Contracts
Implement discriminated unions for widget types:
- `LineWidget`
- `BarWidget`
- `GaugeWidget`

Implement base types:
- `DashboardPayload`
- `DashboardLayout`
- `WidgetLayout`
- `WidgetOptions`

## Build and Validation Rules
Run from client root:
- `npm install`
- `npm run lint` (if exists)
- `npm run test -- --watch=false` (if exists)
- `npm run build`

## Completion Criteria
- Project compiles and builds.
- Dashboard screen renders all required widgets from payload.
- API layer is typed and replaceable across environments.
- Tests exist for key mapping/rendering/API logic.
