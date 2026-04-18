# IIH Essentials API Context for Angular Client

## API Identity
- OpenAPI version: `3.0.1`
- API title: `IIH Essentials API`
- API version: `2.3.0`
- Max request size (without file): `16 MB`
- Connection timeout expectation: `10 seconds`

## Server Endpoints
- Local: `http://localhost:4203`
- Docker service: `http://edgeappdataservice:4203`
- Edge route: `https://{ip_or_address_of_ied}/iih-essentials`

## Domain Notes
- In all APIs, `variableId` is equivalent to the anchor of an attribute.
- Deprecated APIs exist (`Assets`, `Aspects`, `Variables`) and should be replaced by Anchor APIs where relevant.
- `DataService/Adapters` endpoint is available for adapter listing and creation.

## Angular Integration Requirements
1. Create an environment-driven API base URL strategy for local, docker, and edge modes.
2. Use typed DTOs and mappers for all API responses.
3. Implement a shared HTTP error handler (status-aware).
4. Implement timeout-aware requests to honor the 10-second connection expectation.
5. Prefer Anchor APIs for new flows.
6. Keep API contracts decoupled from widget view models.

## Suggested Service Layout
- `src/app/features/api/config/api-config.token.ts`
- `src/app/features/api/http/api-http.service.ts`
- `src/app/features/api/adapters/adapters-api.service.ts`
- `src/app/features/api/repositories/dashboard-data.repository.ts`
- `src/app/features/api/mappers/*.mapper.ts`

## Key Endpoint Example
### GET `/DataService/Adapters`
Returns all available adapters.

### POST `/DataService/Adapters`
Creates a new adapter. Requirements include:
- Unique, non-empty `name`
- `locked` must be `false`

Use this endpoint shape as implementation reference for typed request/response patterns.
