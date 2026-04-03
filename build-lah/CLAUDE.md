# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

Two projects in one repo — an Angular SPA frontend and a .NET 9 API backend:

```
build-lah/
├── build-lah-tenant-portal/   # Angular 21 frontend (see its own CLAUDE.md for frontend details)
└── build-lah-api/             # .NET 9 ASP.NET Core API
```

## Commands

### Frontend (`build-lah-tenant-portal/`)

| Task | Command |
|------|---------|
| Install deps | `npm install` |
| Dev server (localhost:4200) | `npm start` |
| Dev server (staging API) | `npm run start:staging` |
| Production build | `npm run build` |
| Staging SSR build | `npm run build-staging:ssr` |
| Unit tests (Karma) | `npm test` |
| Lint | `npm run lint` |
| E2E tests | `npm run e2e` |
| Format | `npx prettier --write "src/**/*.{ts,html,scss,css,json}"` |

### Backend (`build-lah-api/`)

| Task | Command |
|------|---------|
| Restore packages | `dotnet restore` |
| Build solution | `dotnet build build-lah-api/build-lah-api.sln` |
| Run API | `dotnet run --project build-lah-api/Presentations/BuildLah.API` |
| Build release | `dotnet publish build-lah-api/build-lah-api.sln -c Release` |
| EF migrations | `dotnet ef migrations add <Name> --project build-lah-api/Databases/BuildLah.EfCore` |
| Apply migrations | `dotnet ef database update --project build-lah-api/Databases/BuildLah.EfCore` |

Swagger UI is available at the API root URL in non-production environments.

## Architecture Overview

### Multi-Tenancy (Key Cross-Project Pattern)

The system uses a **dual-database multi-tenant architecture**:
- **Master DB** (`MasterDbContext`) — authentication, user accounts, products, subscriptions
- **Tenant DB** (`TenantDbContext`) — per-tenant business data (leads, projects, payments, inventory)

Frontend sends an `X-Tenant-Id` header on every request (set by `access-token-interceptor`). Backend `TenantMiddleware` resolves the tenant and routes to the correct database.

### Authentication Flow (End-to-End)

1. Frontend `AuthService` sends credentials to `/auth/login`
2. Backend issues JWT access token (2hr) + refresh token (1 day)
3. Frontend stores both in cookies via `StorageService` (1-day expiry)
4. `access-token-interceptor` attaches Bearer token + `X-Tenant-Id` to API calls
5. `http-response-interceptor` handles 401 by automatically refreshing tokens (queues concurrent requests during refresh)
6. 403 responses clear the session entirely

Sensitive fields are RSA-encrypted client-side (`EncryptService` using `cryptoPubKey` from environment) before transmission.

### Backend Solution Layout (`build-lah-api/`)

```
Presentations/BuildLah.API/     # Controllers, middlewares, Program.cs entry point
BaseModules/                    # Cross-cutting: JWT, Email (SendGrid), Storage (Azure Blob),
                                #   Cache (Redis), AzureTableStorage, Library, MessageService,
                                #   BaseUser, BaseDevice, TemplateRendering
Modules/
  ├── Admin/                    # MasterLog, Product, Subscription, Users
  ├── Tenant/                   # Inventory, Payment, Project, Quotation (Lead), Tenant,
  │                             #   TenantLog, ThirdParty
  ├── BuildLah.Authentication   # Auth module
  ├── BuildLah.Attachment       # File management
  └── BuildLah.Document         # Document handling
Databases/
  ├── BuildLah.EfCore           # DbContexts, migrations, Unit of Work
  ├── BuildLah.EfCore.Helper
  └── BuildLah.Data.Core
Commons/BuildLah.Commons        # Shared enums, error messages, constants
```

Each feature module follows: `Domains/` (entities) → `Dtos/` → `Services/` → `AutoMappers/`

### Backend Middleware Pipeline (Order Matters)

`ForwardedHeaders` → `RequestLoggingMiddleware` → `TenantMiddleware` → `ExceptionHandler` → `HttpsRedirection` → `Routing` → `CustomIpRateLimitMiddleware` → `CORS` → `Authentication` → `Authorization` → `Controllers`

### Backend Key Patterns

- **DI registration** via extension methods in `StartupExtensions/` (e.g., `AddSqlServer()`, `AddCustomAuthentication()`, `AddServices()`)
- **FluentValidation** for input validation
- **AutoMapper** for entity ↔ DTO mapping (discovered via `AppDomainTypeFinder`)
- **Hangfire** for background jobs (SQL Server backing store)
- **NLog** with Azure Table Storage sink for structured logging
- **Rate limiting** via `AspNetCoreRateLimit` (login/registration: 60 req/hour)
- **Newtonsoft.Json** for serialization (camelCase, UTC dates, null values ignored)

### API Endpoints

Two base paths:
- `/api/v1/tenant/*` — tenant operations (leads, projects, payments, inventory, vendors)
- `/api/v1/admin/*` — admin operations (users, products, subscriptions, master logs)

Health check: `/health`

### Frontend Architecture (Summary)

See `build-lah-tenant-portal/CLAUDE.md` for full details. Key points:

- **Angular 21** standalone components, no NgModules, zoneless change detection
- **Lazy-loaded** feature routes in `app.routes.ts`
- **Three CSS systems**: Tailwind + DaisyUI, Bootstrap grid, custom SCSS variables
- **State**: `StorageService` (cookies/localStorage) + `CommunicationService` (RxJS Subjects) — no NgRx
- **API services** in `core/services/api/` — all return `Observable<T>` after mapping `response.result`
- **Standard response types**: `StandardResponseModel<T>`, `ListingResponseModel<T>` with pagination

### Environments

| Env | Frontend | API |
|-----|----------|-----|
| Dev | localhost:4200 | localhost:44336 |
| Staging | Azure-hosted | buildlahstagingapi.azurewebsites.net |
| Production | Azure-hosted | Production endpoint |

Infrastructure: Azure SQL, Azure Blob Storage, Azure Redis Cache, Azure Table Storage (logs), SendGrid (email).

## Code Style

### Frontend
- Prettier: 100 char width, tabs, single quotes, semicolons, ES5 trailing commas
- Component files use `.ts` extension (not `.component.ts`)
- Strict TypeScript: `noImplicitReturns`, `noImplicitOverride`, `strictTemplates`

### Backend
- C# / .NET 9 conventions
- CamelCase JSON serialization
- DTOs for API contracts, Domain models for business logic
- Unit of Work pattern for database transactions
