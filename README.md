# BAKLAY-Butuan

The name Baklay Butuan gives the brand a distinctly Bisaya identity. We can build around the idea of setting out, going places, and experiencing the city, rather than making the app feel like an international booking platform.

## Technology Stack

- Nuxt 4
- Vue 3
- TypeScript
- Pinia
- JSON Server
- Node.js 24
- npm

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Asp-028/BAKLAY-Butuan.git
cd BAKLAY-Butuan
git switch develop
```

### 2. Install dependencies

Make sure a compatible Node.js 24 version is installed.

```bash
node -v
npm -v
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Do not commit the `.env` file to GitHub.

### 4. Start the mock API

Open a terminal and run:

```bash
npm run mock
```

Mock API: http://localhost:3001

### 5. Start the frontend

Open another terminal and run:

```bash
npm run dev
```

Frontend: http://localhost:3000

For Windows PowerShell users experiencing npm script execution restrictions, use `npm.cmd` instead of `npm`.

## Project Structure

```text
BAKLAY-Butuan/
├── app/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   ├── services/
│   ├── stores/
│   ├── types/
│   └── app.vue
├── mock/
│   └── db.json
├── public/
├── .env.example
├── .gitignore
├── nuxt.config.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Git Branches

| Branch | Purpose |
|---|---|
| main | Stable project version |
| develop | Shared development branch |
| feature/frontend-ui | Frontend UI and design |
| feature/frontend-integration | Frontend functionality and API integration |

Develop features in their assigned branches and submit pull requests to `develop`.

## Production Build

```bash
npm run build
```

## Known Issues

During initial setup, npm reported 10 dependency vulnerabilities (9 moderate and 1 high), an esbuild installation script approval warning, and a CSS source map deprecation warning.

The initial production build completed successfully. These dependency and configuration warnings remain subject to review before production deployment.

Avoid forced dependency upgrades without reviewing compatibility.