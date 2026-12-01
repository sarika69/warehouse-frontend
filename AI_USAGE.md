# WarehouseOS — AI Usage Disclosure

## 1. Overview

AI tools were used as development assistance during the planning, implementation, debugging and documentation of WarehouseOS.

The candidate remained responsible for reviewing the suggested solutions, integrating code into the project, testing the application and verifying the final behaviour.

## 2. Areas Where AI Assistance Was Used

### Project Planning and Architecture
- Assistance understanding the assessment requirements.
- Breaking the application into frontend, backend, database and testing tasks.
- Discussing the warehouse grid, user roles and API structure.

### Backend Development
- Guidance implementing Django models, serializers, views and API endpoints.
- Assistance with session authentication and role-based permissions.
- Guidance implementing pallet loading, unloading and occupancy history.
- Help configuring SQLite and environment variables.

### Frontend Development
- Assistance with React and TypeScript implementation.
- Guidance connecting frontend components to backend APIs using Axios.
- Help implementing role-based navigation and warehouse operations.
- Assistance with debugging TypeScript and frontend integration issues.

### Testing
- Guidance setting up Playwright.
- Assistance preparing end-to-end tests for login and role-based navigation.
- Help interpreting test failures and correcting configuration issues.

### Documentation
- Assistance preparing README files and system design documentation.
- Guidance documenting installation, environment configuration, API endpoints and testing commands.

## 3. Human Review and Validation

AI-generated suggestions were reviewed and adapted during implementation.

The candidate:
- Created and configured the project in the local development environment.
- Integrated the backend and frontend.
- Ran Django system checks.
- Tested API access and role-based permissions.
- Tested login and warehouse functionality through the application.
- Executed the Playwright end-to-end test suite and verified that all five tests passed.
- Reviewed and updated project configuration and documentation.

## 4. Testing Evidence

The following validations were completed during development:

| Validation | Result |
|---|---|
| Django system check | Passed |
| Frontend production build | Passed |
| Admin login E2E test | Passed |
| Auditor login E2E test | Passed |
| Technician login E2E test | Passed |
| Invalid login E2E test | Passed |
| Login page E2E test | Passed |

## 5. Limitations and Responsibility

AI assistance does not replace the candidate's responsibility for understanding, reviewing and maintaining the application.

The candidate is responsible for explaining the architecture, implementation choices, permissions, database design and testing results during evaluation.

