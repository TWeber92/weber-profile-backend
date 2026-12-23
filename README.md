# weber-profile-backend

A Cloudflare Worker that provides the profile projects used by [Tad Weber's portfolio](https://tweber92.github.io/). It reads project data from Postgres, stores synchronized schema snapshots in OORT S3-compatible storage, and serves those snapshots to the frontend.

## Features

- Fetches project schema snapshots from OORT
- Synchronizes project table data from Postgres through Cloudflare Hyperdrive
- Recreates and seeds the supported project databases
- Provides HTTP Basic authentication for direct schema uploads
- Applies per-IP rate limiting to project reads
- Automatically resets and synchronizes the databases at midnight UTC
- Supports Cloudflare deployment and local Wrangler development

## Supported Projects

| Project name | Postgres schema | Tables |
|---|---|---|
| `authors-novels` | `author_novel` | `authors`, `novels` |
| `cab-booking` | `cab_booking` | `cabs`, `bookings` |
| `maven-library` | `library` | `members`, `books` |
| `spring-security` | `security` | `customers` |

Project names and table definitions are configured in [ProjectTables.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-enum/ProjectTables.js).

## Architecture

```text
Cloudflare Worker
  └── Request Router
      ├── Project routes
      ├── Reset route
      └── Scheduled cron handler
           ↓
      Controllers
           ↓
      Services
           ↓
      Repositories
           ├── Hyperdrive-backed Postgres
           └── OORT S3-compatible storage
```

Main components:

- [Main.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/Main.js) builds the application dependencies
- [weber-profile-controller/](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-controller) orchestrates requests
- [weber-profile-service/](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-service) contains business logic
- [weber-profile-repository/](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-repository) reads and writes OORT objects
- [OORTStorageClient.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-client/OORTStorageClient.js) wraps the AWS SDK S3 client
- [ProjectTables.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-enum/ProjectTables.js) defines supported projects and columns
- [resources/schemas/](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/resources/schemas) contains the Postgres reset and seed scripts

## API

All API responses use JSON and include the configured CORS headers.

### Get a project schema

```http
GET /api/v1/project?projectName=authors-novels
```

This endpoint reads `schemas/<projectName>.json` from OORT.

It is restricted to the following Origins:

- `http://localhost:5500`
- `https://tweber92.github.io`

Project reads are limited to 20 requests per IP within a 60-second rolling window.

### Synchronize a project from Postgres

```http
PUT /api/v1/project
Content-Type: application/json

{
  "projectName": "authors-novels"
}
```

The Worker connects to Postgres through Hyperdrive, reads the configured tables, wraps the rows in schema objects, and writes `schemas/authors-novels.json` to OORT.

Supported project names are required to match [ProjectTables.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/src/weber-profile-enum/ProjectTables.js).

### Upload a project schema directly

```http
POST /api/v1/project
Authorization: Basic <base64-username-password>
Content-Type: application/json

{
  "projectName": "authors-novels",
  "schemaData": [
    {
      "name": "authors",
      "columns": ["id", "name"],
      "rows": []
    }
  ]
}
```

The Basic authentication credentials must match `BASIC_ADMIN` and `BASIC_PASS`.

### Reset all project databases

```http
PUT /api/v1/reset
```

This endpoint:

1. Drops and recreates each supported database schema
2. Seeds the reset SQL scripts
3. Synchronizes all four projects back to OORT

The reset is also triggered automatically by the configured daily cron.

## Scheduled Synchronization

[wrangler.toml](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/wrangler.toml) schedules the reset and synchronization handler for:

```text
0 0 * * *
```

This is midnight UTC daily.

## Configuration

Configure the following Cloudflare Worker bindings and secrets.

### Wrangler binding

```toml
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "<your-hyperdrive-id>"
```

### Required Worker variables

| Name | Purpose |
|---|---|
| `HYPERDRIVE` | Cloudflare Hyperdrive binding providing the Postgres connection string |
| `FULA_JWT` | Authentication token used by the OORT S3 client |
| `OORT_BUCKET_2` | OORT bucket used for schema and rate-limit objects |
| `BASIC_ADMIN` | Username accepted by the POST project route |
| `BASIC_PASS` | Password accepted by the POST project route |

Set secrets from the repository root:

```bash
npx wrangler secret put FULA_JWT
npx wrangler secret put OORT_BUCKET_2
npx wrangler secret put BASIC_ADMIN
npx wrangler secret put BASIC_PASS
```

Do not commit credentials or Worker secrets.

## Local Development

Install dependencies:

```bash
npm install
```

Start the Cloudflare Worker locally:

```bash
npm run dev
```

Or run Wrangler directly:

```bash
npx wrangler dev
```

Deploy manually:

```bash
npm run deploy
```

### Running the scheduled reset locally

```bash
npm run test:scheduled
```

Wrangler's test-scheduled mode verifies the scheduled reset handler.

## Tests

Run the Node unit tests:

```bash
npm run test:unit
```

The current unit suite covers the project service and repository behavior in [ProjectService.test.js](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/tests/ProjectService.test.js).

## Deployment

The [deploy workflow](/C:/Dev/JavaScriptProjects/Backend/weber-profile-backend/.github/workflows/deploy.yml) deploys the Worker whenever changes are pushed to `main`.

The workflow requires these GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Worker bindings and runtime secrets must be configured in Cloudflare separately.

## Repository Layout

```text
weber-profile-backend/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── resources/schemas/       # Postgres reset and seed SQL
│   ├── weber-profile-client/    # OORT S3-compatible client
│   ├── weber-profile-controller/# HTTP request orchestration
│   ├── weber-profile-entity/    # Project response shape
│   ├── weber-profile-enum/      # Supported project/table configuration
│   ├── weber-profile-exception/ # Typed application errors
│   ├── weber-profile-repository/# OORT storage access
│   ├── weber-profile-service/   # Business logic
│   ├── weber-profile-utilities/ # Logging
│   └── Main.js                  # Dependency composition
├── tests/
│   └── ProjectService.test.js
├── weber-profile-proxy/
│   ├── functions/               # Route handlers
│   └── index.js                 # Worker fetch and scheduled handlers
├── package.json
├── package-lock.json
└── wrangler.toml
```
