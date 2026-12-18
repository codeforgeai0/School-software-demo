# School Management Demo - Part 1

Part 1 includes school administration, role-based login, student management, teacher management, classes, sections, school setup, and PWA offline caching.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@school.demo | Admin@123 |
| Principal | principal@school.demo | Principal@123 |
| Teacher | teacher@school.demo | Teacher@123 |

## Run

```powershell
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5173`.

## Build

```powershell
npm.cmd run build
npm.cmd run preview
```

## Offline Data

Part 1 uses IndexedDB through Dexie for demo data. It currently works locally without a server and can be installed as a PWA. Online PostgreSQL/API synchronization is reserved for the next architecture phase.
