# WarehouseOS — System Design

## 1. Project Overview

WarehouseOS is a web-based Warehouse Management System designed to manage warehouse storage locations, pallet movements, shuttle status and occupancy information.

The application uses a React and TypeScript frontend with a Django REST Framework backend and SQLite database.

The system supports three roles:

- **Admin:** Full system access, including user management.
- **Auditor:** Read-only access to warehouse information and occupancy history.
- **Technician:** Pallet loading and unloading operations.

## 2. Architecture

The application follows a client-server architecture.

```text
+-----------------------------+
|       React Frontend        |
|                             |
| Dashboard                   |
| Warehouse Map               |
| Pallet Management           |
| Shuttle Status              |
| Occupancy History           |
| User Management             |
+--------------+--------------+
               |
               | HTTP / REST API
               | Session Authentication
               v
+-----------------------------+
|    Django REST Framework    |
|                             |
| Authentication              |
| Role-based Permissions      |
| API Views and Serializers   |
| Warehouse Services          |
+--------------+--------------+
               |
               v
+-----------------------------+
|        SQLite Database      |
|                             |
| Users and Profiles          |
| Locations                   |
| Pallets                     |
| Shuttle                     |
| Occupancy History           |
| Pallet Movements            |
+-----------------------------+
```

## 3. Technology Decisions

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| TypeScript | Type safety and maintainability |
| Vite | Frontend development and production build |
| Axios | Communication with backend APIs |
| Django | Backend application framework |
| Django REST Framework | REST API development |
| SQLite | Relational database |
| Playwright | End-to-end browser testing |

SQLite was selected to keep the project lightweight and easy to deploy. Its database location can be configured using `SQLITE_PATH`.

## 4. Warehouse Layout

The warehouse uses a 5×5 grid.

- Total grid positions: 25
- Transfer point: A1
- Storage locations: 24
- Storage capacity: 24 pallets
- Maximum pallets per storage location: 1

A1 is used as a transfer point and is not counted as a storage location.

### Location States

| State | Display |
|---|---|
| Available | Green |
| Occupied | Red |

The warehouse map also provides a textual state indicator and allows users to inspect occupied locations and their pallet details.

## 5. Pallet Operations

### Loading

1. A technician or admin opens Pallet Management.
2. The user enters the pallet number, barcode, product name and quantity.
3. The user selects an available destination.
4. The frontend submits the request to the backend.
5. The backend validates the destination and creates the pallet record.
6. The warehouse occupancy and movement records are updated.

### Unloading

1. A technician or admin selects an occupied storage location.
2. The user requests unloading.
3. The backend removes the pallet from its storage location.
4. The pallet is returned to the A1 transfer point.
5. The warehouse occupancy and movement records are updated.

Warehouse operations are handled through backend service functions and database transactions.

## 6. Authentication and Authorization

The application uses Django session authentication.

The frontend retrieves the CSRF token before login and sends authenticated API requests using session cookies.

Role-based access is enforced by backend permissions rather than relying only on frontend navigation.

| Feature | Admin | Auditor | Technician |
|---|---|---|---|
| View warehouse map | Yes | Yes | Yes |
| View pallet information | Yes | Yes | Yes |
| Load pallets | Yes | No | Yes |
| Unload pallets | Yes | No | Yes |
| View occupancy history | Yes | Yes | No |
| Manage users | Yes | No | No |

## 7. Data Model

The backend uses the following main models:

### User and Profile

- Django User stores authentication information.
- Profile stores the user's application role.

### Location

Stores warehouse location identifiers and location information.

### Pallet

Stores pallet number, barcode, product name, quantity and storage location.

### Shuttle

Stores the shuttle identifier, operational status and battery level.

### OccupancyHistory

Stores daily occupied and free storage counts for dashboard reporting.

### PalletMovement

Stores pallet movement records for operational tracking.

## 8. Data Refresh Strategy

The frontend periodically requests updated warehouse information from the backend.

A five-second polling interval is used to refresh relevant data so that changes made by another user can appear without manually reloading the page.

The backend remains the source of truth for warehouse occupancy and pallet placement.

## 9. Occupancy History

The Auditor Dashboard displays current occupancy statistics and a seven-day occupancy chart.

The warehouse has 24 storage locations.

For each date:

`Free Locations = 24 - Occupied Locations`

`Occupancy Percentage = (Occupied Locations / 24) × 100`

The sample history command generates reproducible demonstration values for the previous six days. The current date's snapshot is calculated from the actual number of pallets in the database when the command runs.

This distinguishes demonstration history from the current operational state.

## 10. Shuttle Status

The system stores one shuttle record with:

- Shuttle ID
- Current status
- Battery percentage

The frontend retrieves shuttle information from the backend API.

## 11. API Design

The frontend communicates with the backend using REST API endpoints.

The main API groups are:

- Authentication and user management
- Warehouse locations
- Pallet inventory
- Pallet loading and unloading
- Shuttle status
- Occupancy statistics and history
- Pallet movement records

The backend validates requests and enforces permissions before modifying warehouse data.

## 12. Testing Strategy

Playwright end-to-end tests cover:

- Login page availability
- Rejection of invalid credentials
- Admin login and navigation
- Auditor login and restricted navigation
- Technician login and permitted pallet management access

Django system checks and backend tests can be run using:

```bash
python manage.py check
python manage.py test
```

Frontend build:

```bash
npm run build
```

End-to-end tests:

```bash
npm test
```

## 13. Future Improvements

Potential improvements include:

- More detailed movement history and audit logs
- Real-time updates using WebSockets
- Multiple shuttle support
- Advanced inventory reporting
- More comprehensive automated backend tests
- Database backups and operational monitoring

