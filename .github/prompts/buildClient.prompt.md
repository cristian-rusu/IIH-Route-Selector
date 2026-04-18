---
name: "buildClient"
description: "Generate a complete complex Angular client dashboard app from embedded product and API specs, then validate with build commands"
argument-hint: "Optional: branch preference, chart library preference, or existing app path"
agent: "build-client"
---

Execute the full EdgeDashboard Angular client workflow:

1. Build or update a production-ready Angular client project.
2. Implement dashboard features from [dashboard-spec](../skills/build-client/templates/dashboard-spec.json).
3. Implement API integration layer from [iih-api-context](../skills/build-client/templates/iih-api-context.md).
4. Follow architecture and quality constraints in [angular-app-spec](../skills/build-client/templates/angular-app-spec.md).
5. Run install, lint, test, and build commands.
6. Return changed files and validation output summary.

Do not ask for additional product details unless blocked by missing permissions or external credentials.
