# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

See `../CLAUDE.md` for full-stack architecture (multi-tenancy, auth flow, backend API, infrastructure).

## Project Overview

BuildLah Tenant Portal — an Angular 21 business management SPA for interior design companies. Manages leads, quotations, projects, payments, inventory, and vendors. Uses standalone components (no NgModules) with zoneless change detection.

## Commands

| Task | Command |
|------|---------|
| Dev server | `npm start` |
| Dev server (staging API) | `npm run start:staging` |
| Production build | `npm run build` |
| Staging SSR build | `npm run build-staging:ssr` |
| Watch mode | `npm run watch` |
| Unit tests | `npm test` |
| Lint | `npm run lint` |
| E2E tests | `npm run e2e` |
| Format code | `npx prettier --write "src/**/*.{ts,html,scss,css,json}"` |

## Architecture

### Standalone Components + Lazy Loading

Every component is standalone. All feature pages are lazy-loaded in `src/app/app.routes.ts` via `loadComponent: () => import(...)`. No NgModules exist in this project.

### Two Layout Shells

- `Layout` (`src/app/layouts/layout/`) — authenticated app shell with sidenav, protected by `authGuard`
- `AuthLayout` (`src/app/layouts/auth-layout/`) — public auth pages (login, sign-up, forgot-password), protected by `loginGuard` to redirect already-authenticated users

### Application Bootstrap (`src/app/app.config.ts`)

Key providers configured at app level:
- `provideZonelessChangeDetection()` — no Zone.js
- `provideHttpClient(withFetch(), withInterceptors([...]))` — three interceptors in order
- `provideTransloco(...)` — i18n with English only currently
- `provideClientHydration(withEventReplay())` — SSR hydration
- `provideCharts(withDefaultRegisterables())` — Chart.js

### Service Layer (`src/app/core/services/api/`)

All API services follow the same pattern:
- Injectable with `providedIn: 'root'`
- Base route: `environment.apiServer + '/<resource>'`
- Use `HttpClient` directly
- Return `Observable<T>` after `.pipe(map(response => response.result))`
- Query params built via `convertModelToHttpParams()` from `src/app/core/utils/params-util.ts`

Services: `auth`, `account`, `lead`, `project`, `payment`, `vendor`, `inventory`, `product`, `attachment`, `admin-setting`, `subscription`, `tenant`

### API Response Types (`src/app/core/models/`)

```typescript
// Single-item response
StandardResponseModel<T> { result: T; message: string; isSuccess: boolean; errors: string[]; }

// Paginated response
ListingResponseModel<T> { result: ListingModel<T>; ... }
ListingModel<T> { pageNumber; pageSize; totalPages; totalRecords; data: T[]; }
```

### HTTP Interceptors (`src/app/shared/http-interceptors/`)

Applied in this order:
1. **access-token-interceptor** — attaches `Bearer` token, skips for requests with `noToken` param, only targets `environment.apiServer` URLs
2. **encode-http-params-interceptor** — URL-encodes special characters in query params
3. **http-response-interceptor** — handles 401 with automatic token refresh (queues concurrent requests), clears session on 403, shows error messages via `ErrorService`

### State Management

No state management library. Uses:
- **StorageService** (`src/app/core/services/storage.service.ts`) — cookies for tokens/userId/email (1-day expiry), localStorage for deviceId/menu/accountStatus
- **CommunicationService** (`src/app/core/services/communication.service.ts`) — RxJS BehaviorSubjects broadcasting current language, user profile, menu item, loading state
- **MenuService** — sidenav menu state from localStorage

### Route Guards (`src/app/core/guards/`)

- `authGuard` — requires valid access token, redirects to `/login`
- `loginGuard` — prevents authenticated users from accessing auth pages
- `roleGuard` — checks admin status via `AuthService.isAdmin()` API call
- `saveWarningGuard` — prompts on unsaved form changes (used on quotation/edit routes)

### Models Organization (`src/app/core/models/`)

Domain-specific subdirectories: `auth/`, `account/`, `lead/`, `payment/`, `project/`, `inventory/`, `vendor-supplier/`, `ui/`, `attachment/`, `document/`, `product/`, `tenant/`, `user/`, `subscription/`

### Shared Components (`src/app/shared/components/`)

Organized by category:
- `charts/` — 7 chart types (doughnut, bar, progress, timeline, etc.)
- `data-display/` — table, editable-table, avatar, stats-box, timeline
- `file-management/` — file explorer, upload, folder CRUD, bulk operations
- `forms/` — dropdown-menu, input controls
- `layout/` — header, menu-item, expandable-menu-item
- `ui-elements/` — full-screen-loading, upgrade-now-box, breadcrumb, popup
- `comments/` — comment thread component

## Styling

Three CSS systems layered together:
1. **Tailwind CSS 3.4** + **DaisyUI** — primary utility classes
2. **Bootstrap 5.3** — grid and responsive utilities
3. **Custom SCSS** — `src/styles/` has `_variables.scss` (CSS custom properties for colors/fonts/shadows), `_mixins.scss`, `_utilities.scss`, `_animation.scss`

Primary color: `#112139`, Secondary: `#E4FB96`. Icons via **lucide-angular**.

## Code Style

- Prettier: 100 char width, tabs, single quotes, semicolons, ES5 trailing commas
- TypeScript: strict mode, `noImplicitReturns`, `noImplicitOverride`, `strictTemplates`
- Component files use `.ts` extension (not `.component.ts`) — e.g., `dashboard.ts`, `login.ts`
- Test files: `*.spec.ts` alongside source

## Environments (`src/environments/`)

| Env | API Base | Flag |
|-----|----------|------|
| Development | `https://localhost:44336/api/v1/tenant` | `production: false, staging: false` |
| Staging | `https://buildlahstagingapi.azurewebsites.net/api/v1/tenant` | `staging: true` |
| Production | configured per deployment | `production: true` |

Each environment also includes an RSA public key (`cryptoPubKey`) used by `EncryptService` for encrypting sensitive fields before sending to the API.

## i18n

Uses **Transloco**. Translation files in `src/assets/i18n/`. Currently English only. Template usage: `{{ 'key.name' | transloco }}`. Service usage: `this.translocoService.translate('key.name')`.
