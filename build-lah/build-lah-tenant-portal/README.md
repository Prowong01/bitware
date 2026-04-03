# BuildLah Tenant Portal

A comprehensive business management system tailored for interior design companies. This Angular-based web application enables efficient management of leads, quotations, projects, payments, inventory, and vendors, streamlining business operations and enhancing client interactions.

## Table of Contents

- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Key Features](#key-features)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Development Guidelines](#development-guidelines)
- [Architecture Overview](#architecture-overview)
- [API Integration](#api-integration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contact](#contact)

## Technology Stack

### Frontend Framework
- **Angular 21.0.5** - Latest Angular framework with standalone components architecture
- **TypeScript 5.9.3** - Strongly typed JavaScript for reliability
- **RxJS 7.8.0** - Reactive programming for asynchronous operations

### UI & Styling
- **Bootstrap 5.3.6** - Responsive CSS framework
- **Tailwind CSS 3.4.17** - Utility-first CSS with custom theming
- **Angular Material 20.2.1** - Material Design components
- **ng-bootstrap 19.0.1** - Bootstrap components for Angular
- **Lucide Angular 0.546.0** - SVG icon library

### Key Integrations
- **FullCalendar 6.1.19** - Calendar and scheduling
- **Chart.js 4.3.0** with ng2-charts 8.0.0 - Data visualization
- **html2pdf.js 0.12.1** - PDF generation
- **pdfjs-dist 5.4.394** - PDF viewing
- **Transloco 7.6.1** - Internationalization (i18n)

### Utilities
- **date-fns 4.1.0** - Date manipulation
- **google-libphonenumber 3.2.42** - Phone number validation
- **country-state-city 3.2.1** - Geographic data
- **ngx-cookie-service 20.0.1** - Cookie management
- **node-forge 1.3.1** - Cryptography (RSA encryption)
- **mammoth 1.11.0** - DOCX to HTML conversion

### Backend
- **Angular SSR 21.0.3** - Server-side rendering support
- **Express 5.1.0** - Node.js web server

## Project Structure

```
build-lah-tenant-portal/
├── src/
│   ├── app/
│   │   ├── core/                      # Core services, models, guards, and utilities
│   │   │   ├── constants/             # Application constants and validation patterns
│   │   │   ├── guards/                # Route guards (auth, role, save-warning)
│   │   │   ├── models/                # TypeScript interfaces and enums
│   │   │   ├── pipes/                 # Custom Angular pipes
│   │   │   ├── services/              # Business logic and API services
│   │   │   ├── utils/                 # Utility functions
│   │   │   └── validators/            # Custom form validators
│   │   ├── shared/                    # Shared components and services
│   │   │   ├── components/            # Reusable UI components
│   │   │   │   ├── charts/            # Chart components
│   │   │   │   ├── data-display/      # Tables, stats, conversation logs
│   │   │   │   ├── file-management/   # File upload and folder management
│   │   │   │   ├── forms/             # Form inputs and controls
│   │   │   │   └── ui-elements/       # Basic UI components
│   │   │   ├── http-interceptors/     # HTTP request/response interceptors
│   │   │   └── services/              # Shared services
│   │   ├── pages/                     # Feature-specific page components
│   │   │   ├── auth/                  # Login, sign-up, password reset
│   │   │   ├── dashboard/             # Main dashboard
│   │   │   ├── calendar/              # Event calendar
│   │   │   ├── leads-and-quotations/  # Lead and quotation management
│   │   │   ├── projects/              # Project management
│   │   │   ├── payment/               # Payment and invoicing
│   │   │   ├── vendor/                # Vendor management
│   │   │   ├── inventory/             # Inventory management
│   │   │   └── admin/                 # Admin settings
│   │   ├── layouts/                   # Layout wrapper components
│   │   ├── app.config.ts              # Application configuration
│   │   ├── app.routes.ts              # Routing configuration
│   │   └── app.ts                     # Root component
│   ├── assets/                        # Static assets (images, translations)
│   ├── environments/                  # Environment configurations
│   ├── styles/                        # Global SCSS styles
│   ├── index.html                     # Main HTML entry point
│   ├── main.ts                        # Application bootstrap
│   ├── main.server.ts                 # SSR entry point
│   └── server.ts                      # Express server configuration
├── angular.json                       # Angular CLI configuration
├── package.json                       # Dependencies and scripts
├── tsconfig.json                      # TypeScript configuration
├── tailwind.config.js                 # Tailwind CSS configuration
├── transloco.config.ts                # i18n configuration
├── .editorconfig                      # Editor configuration
├── .prettierrc                        # Code formatting rules
└── README.md                          # This file
```

## Key Features

### Authentication & Authorization
- Multi-step user registration (5-step sign-up flow)
- Secure login with token-based authentication (access/refresh tokens)
- Password reset and recovery
- Role-based access control (RBAC)
- Device tracking and management
- Route guards for protected pages

### Lead & Quotation Management
- Lead creation, editing, and tracking
- Lead activity logging and comments
- Multi-step quotation form with accordion interface
- Quotation generation with detailed line items
- Convert quotations to projects
- Lead status tracking and filtering

### Project Management
- Project listing and detailed views
- Project lifecycle tracking
- Associated leads and quotations
- Payment tracking per project
- Project-level financial summaries

### Payment Processing & Financial Management
- Client invoice creation and management
- Vendor invoice handling
- Payment recording (client and vendor)
- Variance order management
- Profit margin calculations
- Payment reconciliation
- Invoice states (active, voided)
- Financial summaries and reports
- Multi-currency support

### Inventory Management
- Item cataloging with categories
- Item tracking and management
- Category CRUD operations
- Inventory status monitoring

### Vendor Management
- Vendor profile creation and maintenance
- Vendor catalogue management
- Catalogue browsing and exploration
- Bulk catalogue operations

### Admin Features
- Company profile configuration
- Company bank account management (supports 18 Malaysian banks)
- Payment terms configuration
- Tenant-wide settings

### Calendar & Scheduling
- FullCalendar integration
- Event management
- Multiple calendar views (day, week, month, list)
- Event creation and editing

### File Management
- Photo uploads with preview
- Document attachments (PDF, DOCX, etc.)
- Folder organization
- File moving and reorganization
- Bulk file operations

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)
- Angular CLI (v21.0.3)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd build-lah-tenant-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Angular CLI globally** (if not already installed)
   ```bash
   npm install -g @angular/cli@21.0.3
   ```

### Running the Application

**Development Server**
```bash
npm start
# or
ng serve --configuration=development
```
Navigate to [http://localhost:4200](http://localhost:4200). The application will automatically reload if you change any source files.

**Build for Development**
```bash
npm run build
# or
ng build
```

**Build for Staging**
```bash
npm run build-staging:ssr
```
This builds the application for staging with server-side rendering enabled.

**Build for Production**
```bash
ng build --configuration=production
```

**Watch Mode**
```bash
npm run watch
```
Builds the application and watches for file changes.

## Environment Configuration

The application supports three environments: development, staging, and production.

### Environment Files

Located in `src/environments/`:

**`environment.ts`** (Development)
- Base URL: `http://localhost:4200`
- API Server: `https://localhost:44336/api/v1/tenant`
- Production: false, Staging: false

**`environment.stag.ts`** (Staging)
- Base URL: Azure-hosted staging environment
- API Server: Azure-hosted API endpoint
- Staging: true

**`environment.prod.ts`** (Production)
- Base URL: Production URL
- API Server: Production API endpoint
- Production: true

All environments include an RSA public key for data encryption.

### Configuring Environments

To switch between environments, use the `--configuration` flag:

```bash
ng serve --configuration=development
ng build --configuration=staging
ng build --configuration=production
```

## Development Guidelines

### Code Style

The project uses **Prettier** and **EditorConfig** for consistent code formatting:

- **Print width**: 100 characters
- **Indentation**: 2 spaces (4 spaces for TypeScript files)
- **Quotes**: Single quotes
- **Semicolons**: Required
- **Trailing commas**: ES5 standard

Run Prettier manually:
```bash
npx prettier --write "src/**/*.{ts,html,scss,css,json}"
```

### TypeScript Configuration

The project uses strict TypeScript compiler options:
- `noImplicitOverride: true`
- `noPropertyAccessFromIndexSignature: true`
- `noImplicitReturns: true`
- `noFallthroughCasesInSwitch: true`
- Experimental decorators enabled

### Component Architecture

This project uses **Angular 21 standalone components** (no NgModules):
- All components are standalone
- Direct imports of dependencies in component metadata
- Lazy loading via route configuration

### Routing

Main routes are defined in [app.routes.ts](src/app/app.routes.ts):

**Protected Routes** (require authentication):
- `/dashboard` - Main dashboard
- `/calendar` - Calendar view
- `/leads-quotations` - Lead management
- `/projects` - Project management
- `/payments` - Payment management
- `/vendors` - Vendor management
- `/inventory` - Inventory management
- `/admin/*` - Admin features (requires admin role)

**Public Routes**:
- `/login` - User login
- `/sign-up` - User registration
- `/forgot-password` - Password recovery

### Guards

Located in [src/app/core/guards/](src/app/core/guards/):

- **auth-guard.ts** - Protects authenticated routes
- **login-guard.ts** - Prevents authenticated users from accessing login
- **role-guard.ts** - Enforces admin role requirements
- **save-warning-guard.ts** - Warns users about unsaved changes

## Architecture Overview

### Service Layer

All API interactions are handled through injectable services located in [src/app/core/services/api/](src/app/core/services/api/):

- **auth.service.ts** - Authentication and authorization
- **account.service.ts** - User profile and account operations
- **lead.service.ts** - Lead CRUD and management
- **payment.service.ts** - Invoice, payment, variance orders
- **project.service.ts** - Project management
- **inventory.service.ts** - Item and category management
- **vendor.service.ts** - Vendor and catalogue management
- **product.service.ts** - Product catalog
- **attachment.service.ts** - File upload/management
- **admin-setting.service.ts** - Admin configuration
- **subscription.service.ts** - Subscription management

### HTTP Interceptors

Located in [src/app/shared/http-interceptors/](src/app/shared/http-interceptors/):

1. **access-token-interceptor.ts**
   - Attaches access tokens to API requests
   - Handles token refresh automatically
   - Sets X-Tenant-Id header

2. **encode-http-params-interceptor.ts**
   - Encodes URL parameters
   - Handles special character encoding

3. **http-response-interceptor.ts**
   - Processes API responses
   - Handles error responses
   - Transforms response structure

### State Management

**StorageService** ([storage.service.ts](src/app/core/services/storage.service.ts)):
- User ID (cookies)
- Device ID (localStorage)
- Access/Refresh tokens (cookies, 1-day expiry)
- User email (cookies)
- Menu structure (localStorage)
- Account status (localStorage)

**CommunicationService** ([communication.service.ts](src/app/core/services/communication.service.ts)):
- RxJS Subject-based event communication
- Current menu item broadcasting
- Login state updates

### Data Models

TypeScript interfaces and enums are located in [src/app/core/models/](src/app/core/models/):

- **auth/** - Authentication models
- **account/** - Account-related models
- **lead/** - Lead management models
- **payment/** - Payment processing models
- **project/** - Project management models
- **inventory/** - Inventory models
- **vendor-supplier/** - Vendor models
- **ui/** - UI-specific models (tables, forms, tags)

### Custom Pipes

Located in [src/app/core/pipes/](src/app/core/pipes/):

- **custom-date-pipe.ts** - Date formatting
- **custom-time-pipe.ts** - Time formatting
- **file-size-pipe.ts** - File size display (KB, MB, GB)
- **percentage-pipe.ts** - Percentage formatting

## API Integration

### Base Configuration

API endpoints are configured in environment files:
- Development: `https://localhost:44336/api/v1/tenant`
- Staging: Azure-hosted endpoint
- Production: Production endpoint

### Authentication Flow

1. User logs in via [login.ts](src/app/pages/auth/login/login.ts)
2. [auth.service.ts](src/app/core/services/api/auth.service.ts) sends credentials to `/auth/login`
3. Server returns access token and refresh token
4. Tokens are stored in cookies via [StorageService](src/app/core/services/storage.service.ts)
5. [access-token-interceptor.ts](src/app/shared/http-interceptors/access-token-interceptor.ts) attaches tokens to subsequent requests
6. Token refresh happens automatically when access token expires

### API Response Structure

All API responses follow the **StandardResponseModel**:

```typescript
interface StandardResponseModel<T> {
  data: T;
  message: string;
  isSuccess: boolean;
  errors: string[];
}
```

Paginated responses use **ListingResponseModel**:

```typescript
interface ListingResponseModel<T> {
  data: ListingModel<T>;
  message: string;
  isSuccess: boolean;
  errors: string[];
}

interface ListingModel<T> {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: T[];
}
```

### Error Handling

Errors are handled by [http-response-interceptor.ts](src/app/shared/http-interceptors/http-response-interceptor.ts) and [error.service.ts](src/app/core/services/error.service.ts):
- API errors are logged
- User-friendly error messages are displayed
- 401 errors trigger automatic logout
- Network errors are caught and handled gracefully

## Testing

### Running Tests

**Unit Tests**
```bash
npm test
# or
ng test
```

This executes the unit tests via [Karma](https://karma-runner.github.io).

**End-to-End Tests**
```bash
npm run e2e
# or
ng e2e
```

### Testing Framework

- **Jasmine 5.7.0** - Testing framework
- **Karma 6.4.0** - Test runner
- **karma-coverage** - Code coverage reporting

### Writing Tests

Test files should be placed alongside the component/service they test with `.spec.ts` extension:

```
component-name.ts
component-name.spec.ts
```

## Deployment

### Build Artifacts

Build artifacts are stored in the `dist/` directory:

```bash
ng build --configuration=production
```

### Server-Side Rendering (SSR)

The application supports SSR for improved performance and SEO:

```bash
npm run build-staging:ssr
```

This creates both client and server bundles.

### Deployment Checklist

1. Ensure environment variables are correctly set
2. Build the application for the target environment
3. Test the build locally
4. Deploy to hosting platform (Azure, AWS, etc.)
5. Verify API endpoints are accessible
6. Test authentication flow
7. Monitor error logs

### Production Optimization

The production build includes:
- Ahead-of-Time (AOT) compilation
- Tree-shaking to remove unused code
- Minification and uglification
- Bundle size budgets (5MB initial, 10MB max)
- CSS optimization with PostCSS and Autoprefixer

## Key Security Features

- **RSA Encryption** - Sensitive data encrypted using RSA public key
- **Token-Based Authentication** - Access and refresh tokens stored securely
- **HTTP-Only Cookies** - Tokens stored in HTTP-only cookies to prevent XSS
- **CSRF Protection** - Built-in Angular CSRF protection
- **Route Guards** - Prevent unauthorized access to protected routes
- **Input Validation** - Custom validators for forms
- **Sanitization** - HTML sanitization to prevent XSS attacks

## Internationalization (i18n)

The application uses **Transloco** for internationalization:

- Translation files: [src/assets/i18n/](src/assets/i18n/)
- Default language: English (en)
- Runtime language switching supported

Adding translations:
1. Add translation keys to `src/assets/i18n/en.json`
2. Use in templates: `{{ 'key.name' | transloco }}`
3. Use in components: `this.translocoService.translate('key.name')`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimization

- Lazy loading of feature modules
- OnPush change detection strategy
- Standalone components for smaller bundles
- Image optimization
- Server-side rendering (SSR)
- Bundle size budgets enforced

## Troubleshooting

### Common Issues

**Issue: Application won't start**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue: API calls failing**
- Check environment configuration
- Verify API server is running
- Check network tab in browser DevTools
- Verify tokens are being sent in headers

**Issue: Build errors**
```bash
# Clear Angular cache
ng cache clean
# Rebuild
ng build
```

## Additional Resources

- [Angular Documentation](https://angular.dev)
- [Angular Material](https://material.angular.io)
- [Tailwind CSS](https://tailwindcss.com)
- [Bootstrap](https://getbootstrap.com)
- [FullCalendar](https://fullcalendar.io)
- [Transloco](https://ngneat.github.io/transloco)

## Contact

For questions or support, please contact:
- **Developer**: cheehong.poong@bitware.tech
- **Organization**: BuildLah & Bitware

## License

This project is proprietary and intended solely for BuildLah and Bitware. Redistribution or use without explicit permission is prohibited.

---

**Last Updated**: December 2024
**Angular Version**: 21.0.5
**Node Version**: 18+
