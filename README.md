# WarehouseOS — Frontend

WarehouseOS is a warehouse management interface built with React and TypeScript. It provides role-based access to warehouse operations, pallet management, shuttle status, occupancy monitoring and user management.

## Technology Stack

- React
- TypeScript
- Vite
- Axios
- Lucide React
- Playwright

## Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the API URL

Create a `.env` file in the frontend root:

```env
VITE_API_BASE_URL=http://localhost:8000
```

For deployment, replace the URL with the deployed backend HTTPS URL.

### 3. Start the development server

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173/`

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build production files |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run Playwright end-to-end tests |

## Application Features

- Login and session management
- Role-based navigation
- Warehouse grid with occupied and free locations
- Pallet loading and unloading
- Pallet inventory and details
- Shuttle status monitoring
- Current warehouse occupancy statistics
- Seven-day occupancy history
- Admin user management
- Automatic data refresh

## User Roles

| Role | Access |
|---|---|
| Admin | Full access, including user management |
| Auditor | Read-only warehouse inspection and occupancy history |
| Technician | Pallet loading and unloading operations |

## End-to-End Testing

Install the Playwright browser if it is not already installed:

```bash
npx playwright install chromium
```

Set the evaluation account environment variables in the terminal before running the tests:

```cmd
set EVAL_ADMIN_USERNAME=demo_admin
set EVAL_ADMIN_PASSWORD=your-private-admin-password
set EVAL_AUDITOR_USERNAME=demo_auditor
set EVAL_AUDITOR_PASSWORD=your-private-auditor-password
set EVAL_TECHNICIAN_USERNAME=demo_technician
set EVAL_TECHNICIAN_PASSWORD=your-private-technician-password
```

Start the backend and frontend servers, then run:

```bash
npm test
```

The Playwright configuration generates a JSON report at:

`test-results/results.json`

## Production Build

```bash
npm run build
```

The production build is generated in the `dist` directory.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |
| `UI_BASE_URL` | Base URL used by Playwright tests |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Optional JSON report output path |

Never commit real credentials or private environment files.
