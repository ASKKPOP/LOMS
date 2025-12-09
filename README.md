# LOMS - Logistics & Inventory Management System

LOMS is a comprehensive web-based solution designed to streamline logistics operations, inventory tracking, and staff management. It is built with a modern tech stack ensuring scalability, reliability, and ease of deployment via Docker.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [Database Schema & Data Flow](#database-schema--data-flow)
- [Detailed Features & Workflows](#detailed-features--workflows)
  - [1. Inventory Management](#1-inventory-management)
  - [2. Shipment Management](#2-shipment-management)
  - [3. Staff Time Tracking](#3-staff-time-tracking)
- [Project Plan & Roadmap](#project-plan--roadmap)
- [Installation & Setup](#installation--setup)

---

## 🏗 System Architecture

The application is built using a **Next.js** (React) frontend integrated with server-side logic using **Server Actions**, connecting to a **PostgreSQL** database via **Prisma ORM**. The entire stack is containerized using **Docker**.

### Architecture Diagram

```mermaid
graph TD
    User[User / Staff / Admin] -->|Browser| NextJS[Next.js App Container]
    
    subgraph "Next.js Application"
        UI[React UI Components]
        Router[App Router]
        Actions[Server Actions API]
    end
    
    NextJS -->|Port 3000| UI
    UI -->|Interacts| Actions
    Actions -->|Queries| Prisma[Prisma Client]
    
    subgraph "Data Layer"
        Prisma -->|TCP/5432| DB[(PostgreSQL Database)]
        Actions -->|File System| Uploads[Local Uploads / Volume]
    end
```

### Tech Stack Details
- **Frontend**: Next.js 15+ (App Router), Tailwind CSS, Lucide Icons.
- **Backend**: Next.js Server Actions (No separate API server required).
- **Database**: PostgreSQL 15.
- **ORM**: Prisma (Type-safe database access).
- **Infrastructure**: Docker & Docker Compose.

---

## 💾 Database Schema & Data Flow

The system relies on a relational database model to ensure data integrity across inventory, shipments, and staff logs.

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ DAILY_COUNT : submits
    USER ||--o{ TIME_ENTRY : logs
    
    USER {
        string id PK
        string email
        string firstName
        string lastName
        enum role "ADMIN | STAFF"
    }

    INVENTORY_ITEM {
        string id PK
        string type "CAR | TRUCK | MIXED"
        int count
        dateTime updatedAt
    }

    DAILY_COUNT {
        string id PK
        dateTime date
        int carCount
        int truckCount
        int mixedCount
        string userId FK
    }

    SHIPMENT ||--o{ DOCUMENT : contains
    SHIPMENT {
        string id PK
        string containerNumber
        string sealNumber
        string status "LOADING | COMPLETED | SHIPPED"
        dateTime date
    }

    DOCUMENT {
        string id PK
        string name
        string url
        string type "INVOICE | FORM_6..."
    }

    TIME_ENTRY {
        string id PK
        dateTime clockIn
        dateTime clockOut
        string userId FK
    }
```

---

## 🚀 Detailed Features & Workflows

### 1. Inventory Management

**Objective**: Track the daily counts of tires (Car, Truck, Mixed) and maintain a historical record of stock levels.

**Process Flow**:
1.  **View Status**: Admin logs in to the Dashboard to see current "Live" inventory counts.
2.  **Stock Take**: Staff or Admin navigates to `/admin/inventory`.
3.  **Submission**:
    *   User clicks "New Daily Count".
    *   Enters values for Car, Truck, and Mixed tires.
    *   Submits the form.
4.  **System Action**:
    *   A new `DailyCount` record is created in the history log.
    *   The `InventoryItem` table is updated (upserted) with the new live values.
5.  **History**: The "Count History" table displays who submitted the count and when, providing an audit trail.

### 2. Shipment Management

**Objective**: Manage the lifecycle of shipping containers from loading to shipment, including documentation.

**Process Flow**:
1.  **Creation**: Admin creates a new shipment with `Container Number`, `Seal Number`, `Weight`, and `Shipping Line`.
2.  **Status Tracking**:
    *   Initial Status: **LOADING** (Yellow indicator).
    *   Updates: Status changed to **COMPLETED**, **VGM SUBMITTED**, or **SHIPPED** via dropdown.
3.  **Documentation**:
    *   Admin selects a shipment.
    *   Uploads PDF/Image files (e.g., Invoice, Form 6, OBL).
    *   Files are stored in the `./public/uploads` directory (mapped to Docker volume).
    *   Links appear next to the shipment for easy access.

### 3. Staff Time Tracking

**Objective**: Simple and efficient clock-in/out system for employees without complex logins.

**Process Flow**:
1.  **Staff Portal**: Employee accesses `/staff/clock` (can be loaded on a tablet at the entrance).
2.  **Clock In**:
    *   Selects name from the dropdown list.
    *   Clicks **"Clock In"**.
    *   System records `clockIn` timestamp in `TimeEntry`.
3.  **Status Check**: The screen immediately shows "CLOCKED IN" and the start time.
4.  **Clock Out**:
    *   Employee selects name again at end of shift.
    *   Clicks **"Clock Out"**.
    *   System updates the record with `clockOut` timestamp.
5.  **Admin Review**: Admin views `/admin/staff` to see:
    *   Who is currently active.
    *   Calculated duration of recent shifts (e.g., "8h 30m").

---

## 📅 Project Plan & Roadmap

The development process followed a structured plan to ensure all requirements were met.

### Phase 1: Initialization & Infrastructure (✅ Completed)
- [x] Set up Next.js 15+ environment with TypeScript.
- [x] Configure Tailwind CSS and UI components (Shadcn/UI style).
- [x] Establish Docker environment (`Dockerfile`, `docker-compose`).
- [x] Initialize PostgreSQL database connection.

### Phase 2: Core Architecture (✅ Completed)
- [x] Design Database Schema (Prisma).
- [x] Implement `AdminLayout` with responsive sidebar.
- [x] Create reusable components (`Button`, `Card`, `Table`).

### Phase 3: Feature Development (✅ Completed)
- [x] **Inventory Module**: Live counts, history, server actions.
- [x] **Shipment Module**: Container CRUD, status workflow, file uploads.
- [x] **Staff Module**: Clock-in interface, admin reporting, duration calculation.

### Phase 4: Polish & Deployment (✅ Completed)
- [x] Dashboard aggregation (combining all data sources).
- [x] Landing page design.
- [x] Final Docker integration testing.

---

## 🛠 Installation & Setup

### Prerequisites
- **Docker** & **Docker Compose** (Recommended)
- **Node.js 18+** (Only for local development without Docker)

### Option A: Run with Docker (Recommended)

This is the easiest way to run the entire stack (App + Database).

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/ASKKPOP/LOMS.git
    cd LOMS
    ```

2.  **Start the containers**:
    ```bash
    docker-compose up --build
    ```
    *This creates the database, runs migrations (if configured in entrypoint, otherwise see step 3), and starts the app.*

3.  **Initialize Database** (One-time setup):
    Open a new terminal window while Docker is running:
    ```bash
    # Run migrations inside the container network or from local if node is installed
    # Method 1 (Local Node installed):
    DATABASE_URL="postgresql://loms:loms_secret@localhost:5432/loms_db?schema=public" npx prisma migrate dev --name init

    # Method 2 (Via Docker container):
    docker exec -it loms-app npx prisma migrate deploy
    ```

4.  **Access the App**:
    - App: [http://localhost:3000](http://localhost:3000)

### Option B: Local Development

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start Database**:
    You still need a database. You can use the docker-compose file just for the DB:
    ```bash
    docker-compose up -d db
    ```

3.  **Setup Environment**:
    Create a `.env` file (if not exists) with:
    ```env
    DATABASE_URL="postgresql://loms:loms_secret@localhost:5432/loms_db?schema=public"
    ```

4.  **Run Migrations**:
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Run Dev Server**:
    ```bash
    npm run dev
    ```

---

## 🔒 Security & Roles

- **Admin Role**: Full access to Dashboard, Inventory editing, Shipment management, and Staff reports.
- **Staff Role**: Limited access to the Staff Portal for clock-in/out.

*(Note: For this initial version, role-based access control is implemented via UI separation. Integration with a robust auth provider like NextAuth.js is recommended for production).*
