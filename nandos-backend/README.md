# Nando's Backend

A Strapi-based headless CMS backend for managing Nando's content across multiple countries with internationalization support.

## Overview

This backend provides RESTful APIs for managing various content types including news articles, carousel items, banner text, terms and conditions, country configurations, and the Gold Standard Chicken view settings.

## Tech Stack

- **CMS**: Strapi 5.31.0
- **Database**: MySQL 3.9.8
- **Runtime**: Node.js (>=20.0.0 <=24.x.x)
- **Language**: TypeScript 5

## Prerequisites

- Node.js 20.x or higher (up to 24.x)
- npm 6.x or higher
- MySQL database server

## Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

   - Copy `.env.example` to `.env`
   - Update the following variables:

     ```
     HOST=0.0.0.0
     PORT=1337

     # Generate secure secrets for production
     APP_KEYS=your-app-keys
     API_TOKEN_SALT=your-api-token-salt
     ADMIN_JWT_SECRET=your-admin-jwt-secret
     TRANSFER_TOKEN_SALT=your-transfer-token-salt
     ENCRYPTION_KEY=your-encryption-key
     JWT_SECRET=your-jwt-secret

     # Database configuration
     DATABASE_CLIENT=mysql
     DATABASE_HOST=127.0.0.1
     DATABASE_PORT=3306
     DATABASE_NAME=nandos
     DATABASE_USERNAME=root
     DATABASE_PASSWORD=your-database-password
     DATABASE_SSL=false
     ```

4. Create the MySQL database:

```bash
mysql -u root -p
CREATE DATABASE nandos;
```

## Development

Start the application in development mode with auto-reload:

```bash
npm run develop
```

The admin panel will be available at `http://localhost:1337/admin`

## Production

Build and start the application:

```bash
npm run build
npm run start
```

## Available Scripts

- `npm run develop` - Start development server with auto-reload
- `npm run dev` - Alias for develop
- `npm run start` - Start production server
- `npm run build` - Build admin panel
- `npm run strapi` - Run Strapi CLI commands
- `npm run console` - Open Strapi console
- `npm run deploy` - Deploy to Strapi Cloud
- `npm run upgrade` - Upgrade Strapi to latest version
- `npm run upgrade:dry` - Dry run of Strapi upgrade

## Content Types

### Banner Text

Localized banner text associated with specific countries.

- **Fields**: text (string), country (relation)
- **i18n**: Enabled

### Carousel Item

Media carousel items with order URLs for each country.

- **Fields**: media (images/videos/files), orderNowUrl (string), country (relation)
- **i18n**: Enabled

### Country

Country configuration for multi-region support.

- **Fields**: code (unique string), name (unique string), gold_standard_chicken_view (relation)

### Gold Standard Chicken View

Display settings for the Gold Standard Chicken feature.

- **Fields**: isApp (boolean), isIGC (boolean), country (relation)

### News Article

News articles with rich text content and images.

- **Fields**: title (string), content (richtext), imageUrl (media), country (relation)
- **i18n**: Enabled

### Term

Terms and conditions with date ranges.

- **Fields**: title (string), startDate (date), endDate (date), content (richtext), country (relation)
- **i18n**: Enabled

## Features

- **Multi-country Support**: Content can be associated with specific countries
- **Internationalization (i18n)**: Most content types support multiple languages
- **Draft & Publish**: All content types support draft/publish workflow
- **Media Management**: Support for images, videos, and files
- **Rich Text Editor**: For news articles and terms content
- **User Permissions**: Built-in authentication and authorization via Strapi

## API Endpoints

After starting the server, API endpoints are available at:

- `http://localhost:1337/api/banner-texts`
- `http://localhost:1337/api/carousel-items`
- `http://localhost:1337/api/countries`
- `http://localhost:1337/api/gold-standard-chicken-views`
- `http://localhost:1337/api/news-articles`
- `http://localhost:1337/api/terms`

## Database Support

The application supports multiple database clients configured via environment variables:

- MySQL (default)
- PostgreSQL
- SQLite (for development)

## Resources

- [Strapi Documentation](https://docs.strapi.io)
- [Strapi CLI Reference](https://docs.strapi.io/dev-docs/cli)
- [Strapi Deployment Guide](https://docs.strapi.io/dev-docs/deployment)
