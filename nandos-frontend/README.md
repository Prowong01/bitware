# Nando's Malaysia Frontend

A modern, multilingual web application for Nando's Malaysia built with SvelteKit, featuring server-side rendering, internationalization, and a comprehensive UI component library.

## Design

UI/UX design files are available on Figma:
[Nando's Corporate Website UI Design](https://www.figma.com/design/ByMNINvpVHLX0VzZ9kAVIp/Nando-s-Corporate-Website-UI-Design?node-id=783-1202&p=f&t=sPGoc6kEtFi0aaoa-0)

## Tech Stack

- **Framework**: [SvelteKit](https://kit.svelte.dev/) with Svelte 5
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4
- **Language**: TypeScript
- **Internationalization**: [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)
- **UI Components**: [shadcn-svelte](https://www.shadcn-svelte.com/)
- **Forms**: [Formsnap](https://formsnap.dev/) + [Sveltekit Superforms](https://superforms.rocks/)
- **Email**: [SendGrid](https://sendgrid.com/)
- **Cookie Consent**: [vanilla-cookieconsent](https://cookieconsent.orestbida.com/)
- **Testing**: [Vitest](https://vitest.dev/) + [Playwright](https://playwright.dev/)
- **Storybook**: Component documentation and testing
- **Content**: Markdown support with [MDSvex](https://mdsvex.pngwn.io/)

## Features

- Server-side rendering (SSR) with SvelteKit
- Multi-language support (English/Malay)
- Cookie consent management with Google Analytics integration
- Responsive design with Tailwind CSS
- Component-driven development with Storybook
- Type-safe forms with validation
- Phone number validation with Google's libphonenumber
- Location services with country-state-city data
- E2E and unit testing

## Project Structure

```
nandos-frontend/
├── src/
│   ├── lib/
│   │   ├── assets/          # Images, icons, and static assets
│   │   ├── components/      # Reusable Svelte components
│   │   │   ├── ui/          # shadcn-svelte UI components
│   │   │   ├── Header.svelte
│   │   │   ├── Footer.svelte
│   │   │   └── Banner.svelte
│   │   ├── hooks/           # Custom Svelte hooks
│   │   ├── server/          # Server-side utilities
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils.ts         # Utility functions
│   ├── routes/              # SvelteKit file-based routing
│   │   ├── +layout.svelte   # Root layout
│   │   ├── +layout.server.ts # Root layout server load
│   │   ├── +page.svelte     # Home page
│   │   ├── +page.server.ts  # Home page server load
│   │   ├── menu/
│   │   ├── restaurants/
│   │   ├── rewards/
│   │   ├── contact-us/
│   │   ├── extra-hot-news/
│   │   │   └── [id]/
│   │   ├── recipes/
│   │   ├── faq/
│   │   ├── e-invoice/
│   │   ├── rate-our-griller/
│   │   └── [policy pages]/  # Each with +page.svelte & +page.server.ts
│   ├── hooks.ts             # SvelteKit client hooks
│   └── hooks.server.ts      # SvelteKit server hooks
├── messages/                # i18n translation files
├── static/                  # Static assets
│   └── cookie-consent/      # Cookie consent translations
├── e2e/                     # End-to-end tests
└── .storybook/              # Storybook configuration
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Bitware-Tech/nandos-frontend.git
cd nandos-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit [.env](.env) and configure:

- `STRAPI_URL` - Your Strapi CMS backend URL
- `STRAPI_API_TOKEN` - API token for Strapi authentication

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Building

Build the production application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Available Scripts

| Command                   | Description                 |
| ------------------------- | --------------------------- |
| `npm run dev`             | Start development server    |
| `npm run build`           | Build for production        |
| `npm run preview`         | Preview production build    |
| `npm run check`           | Run type checking           |
| `npm run check:watch`     | Type checking in watch mode |
| `npm run lint`            | Lint code with ESLint       |
| `npm run format`          | Format code with Prettier   |
| `npm run test:unit`       | Run unit tests              |
| `npm run test:e2e`        | Run E2E tests               |
| `npm run test`            | Run all tests               |
| `npm run storybook`       | Start Storybook dev server  |
| `npm run build-storybook` | Build Storybook             |

## Pages

The application includes the following pages:

- **Home** ([/](src/routes/+page.svelte)) - Main landing page
- **Menu** ([/menu](src/routes/menu/+page.svelte)) - Product menu
- **Restaurants** ([/restaurants](src/routes/restaurants/+page.svelte)) - Location finder
- **Rewards** ([/rewards](src/routes/rewards/+page.svelte)) - Loyalty program
- **Contact Us** ([/contact-us](src/routes/contact-us/+page.svelte)) - Contact form
- **Extra Hot News** ([/extra-hot-news](src/routes/extra-hot-news/+page.svelte)) - Blog/news
- **Recipes** ([/recipes](src/routes/recipes/+page.svelte)) - Recipe collection
- **Our Brand Story** ([/our-brand-story](src/routes/our-brand-story/+page.svelte)) - Brand information
- **PERi-PERi** ([/peri-peri](src/routes/peri-peri/+page.svelte)) - Signature sauce info
- **Gold Standard Chicken** ([/gold-standard-chicken](src/routes/gold-standard-chicken/+page.svelte))
- **FAQ** ([/faq](src/routes/faq/+page.svelte)) - Frequently asked questions
- **Rate Our Griller** ([/rate-our-griller](src/routes/rate-our-griller/+page.svelte)) - Feedback form
- **E-Invoice** ([/e-invoice](src/routes/e-invoice/+page.svelte)) - Invoice management

### Policy Pages

- **Terms & Conditions** ([/terms-and-conditions](src/routes/terms-and-conditions/+page.svelte))
- **Personal Data Protection Policy** ([/personal-data-protection-policy](src/routes/personal-data-protection-policy/+page.svelte))
- **Halal Policy** ([/halal-policy](src/routes/halal-policy/+page.svelte))
- **Anti-Corruption Policy** ([/anti-corruption-policy](src/routes/anti-corruption-policy/+page.svelte))
- **Whistleblowing Policy** ([/whistleblowing-policy](src/routes/whistleblowing-policy/+page.svelte))
- **Our Purpose** ([/our-purpose](src/routes/our-purpose/+page.svelte))

## Internationalization

The application supports multiple languages using Paraglide JS:

- English (default)
- Malay (ms)

Language selection is managed through cookies (`i18n-lang`). Translation files are located in the `project.inlang` directory.

## Cookie Consent

The application implements GDPR-compliant cookie consent using [vanilla-cookieconsent](https://cookieconsent.orestbida.com/) with the following categories:

- **Necessary** - Always enabled, required for basic functionality
- **Analytics** - Google Analytics tracking (opt-in)
- **Marketing** - Marketing cookies (opt-in)

### Features

- Multi-language support (English/Malay) with dynamic translations
- Configurable consent modal and preferences modal
- Auto-clear cookies when consent is revoked
- Integration with Google Analytics (GA4)
- Persistent consent preferences

### Configuration

Cookie consent is configured in [src/routes/+layout.svelte](src/routes/+layout.svelte) with:

- Custom translation files located in `static/cookie-consent/`
- Modal positioning and layout options
- Category-specific cookie management
- Automatic Google Analytics initialization on consent

For more information, see the [vanilla-cookieconsent documentation](https://cookieconsent.orestbida.com/essential/getting-started.html).

## Testing

### Unit Tests

Run unit tests with Vitest:

```bash
npm run test:unit
```

Unit tests are located alongside components with `.spec.ts` or `.test.ts` extensions.

### E2E Tests

Run end-to-end tests with Playwright:

```bash
npm run test:e2e
```

E2E tests are located in the [e2e](e2e) directory.

## Component Development

### Storybook

Start Storybook for component development and documentation:

```bash
npm run storybook
```

Storybook will be available at `http://localhost:6006`

### UI Components

The project uses a custom UI component library built on top of bits-ui, located in [src/lib/components/ui](src/lib/components/ui). Components include:

- Button
- Dropdown Menu
- Form Components
- And more...

## Deployment

The application uses the Node.js adapter for deployment. Build the application and run it on any Node.js server:

```bash
npm run build
node build
```

The adapter can be changed in [svelte.config.js](svelte.config.js) if deploying to other platforms (Vercel, Netlify, etc.).

## Content Management

The application integrates with Strapi CMS for content management. Configure the Strapi URL and API token in your environment variables.

## Code Quality

- **Linting**: ESLint with TypeScript and Svelte plugins
- **Formatting**: Prettier with Svelte and Tailwind CSS plugins
- **Type Checking**: TypeScript strict mode enabled
- **Testing**: Vitest for unit tests, Playwright for E2E

## Browser Support

Modern browsers with ES2020+ support. The build targets browsers with native ESM support.

## Contributing

1. Follow the existing code style
2. Run linting and formatting before committing
3. Write tests for new features
4. Update documentation as needed

## License

Copyright Nando's Malaysia. All rights reserved.

## Support

For questions or issues, please contact the development team or open an issue in the repository.
