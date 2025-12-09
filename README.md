# LOMS - Logistics & Inventory Management System

LOMS (Logistics & Inventory Management System) is a specialized web application engineered to digitize and automate the core operational workflows of a logistics facility. It replaces manual paper trails with a centralized, digital dashboard for inventory tracking, shipment lifecycle management, and staff time-keeping.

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

The application is architected as a containerized micro-service, although currently deployed as a monolith for simplicity. It utilizes **Next.js 15** for both the frontend UI and the backend API (via Server Actions), ensuring type safety and performance.

### Architecture Diagram

```mermaid
graph TD
    User[User / Staff / Admin] -->|HTTPS/Browser| NextJS[Next.js App Container]
    
    subgraph "Docker Host"
        subgraph "Next.js Application"
            UI[React UI Components]
            Router[App Router]
            Actions[Server Actions API]
            Utils[Utility Functions]
        end
        
        subgraph "Data Persistence"
            Prisma[Prisma Client ORM]
            DB[(PostgreSQL Database)]
            Volume[Docker Volume: uploads/]
        end
    end
    
    NextJS -->|Port 3000| UI
    UI -->|Invoke| Actions
    Actions -->|Query| Prisma
    Prisma -->|TCP/5432| DB
    Actions -->|Read/Write| Volume
```

### Tech Stack Details
- **Frontend**: Next.js 15+ (App Router), Tailwind CSS for styling, Lucide React for iconography.
- **Backend**: Next.js Server Actions (replacing traditional REST API endpoints).
- **Database**: PostgreSQL 15 (Robust relational database).
- **ORM**: Prisma (Schema definition, migrations, and type-safe queries).
- **Infrastructure**: Docker & Docker Compose (Containerization for "Write Once, Run Anywhere").

---

## 💾 Database Schema & Data Flow

The database is normalized to handling distinct operational domains while maintaining relationships for auditing (e.g., *User X* updated *Inventory Y*).

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ DAILY_COUNT : submits
    USER ||--o{ TIME_ENTRY : logs
    
    USER {
        string id PK "UUID"
        string email "Unique"
        string firstName
        string lastName
        enum role "ADMIN | STAFF"
    }

    INVENTORY_ITEM {
        string id PK "UUID"
        string type "Unique: CAR | TRUCK | MIXED"
        int count "Current Stock Level"
        dateTime updatedAt "Last Modified"
    }

    DAILY_COUNT {
        string id PK "UUID"
        dateTime date "Submission Date"
        int carCount "Snapshot Value"
        int truckCount "Snapshot Value"
        int mixedCount "Snapshot Value"
        string userId FK "Submitter"
    }

    SHIPMENT ||--o{ DOCUMENT : contains
    SHIPMENT {
        string id PK "UUID"
        string containerNumber "Unique ID"
        string sealNumber
        string status "LOADING | COMPLETED | VGM_SUBMITTED | SHIPPED"
        dateTime date "Booking Date"
        float weight
    }

    DOCUMENT {
        string id PK "UUID"
        string name "Original Filename"
        string url "Relative Path"
        string type "INVOICE | FORM_6 | OBL | COI"
        string shipmentId FK
    }

    TIME_ENTRY {
        string id PK "UUID"
        dateTime clockIn "Start Time"
        dateTime clockOut "End Time (Nullable)"
        string userId FK "Employee"
    }
```

---

## 🚀 Detailed Features & Workflows

### 1. Inventory Management

**Objective**: To maintain an accurate, real-time count of tire inventory categorized by type, while preserving a historical audit trail of daily stock takes.

**Process Flow**:
1.  **Dashboard Overview**: The admin lands on the dashboard to see the `InventoryItem` table's current values (Live View).
2.  **Daily Submission**:
    *   Staff navigates to `/admin/inventory`.
    *   Clicks **New Daily Count**.
    *   Inputs physical counts for `Car`, `Truck`, and `Mixed` tires.
3.  **Data Processing**:
    *   **Audit**: A `DailyCount` record is inserted with the timestamp and submitter ID.
    *   **Update**: The `InventoryItem` table is updated via an `upsert` operation to reflect the new current reality.
4.  **Reporting**: Historical data is visualized in a table, allowing management to track stock trends over time.

### 2. Shipment Management

**Objective**: To track the lifecycle of export containers and centralize all related shipping documentation.

**Process Flow**:
1.  **Booking Entry**: Admin initiates a shipment record (`/admin/shipments`) with the `Container Number` and `Booking Date`.
2.  **Lifecycle Tracking**:
    *   **LOADING**: Container has arrived and is being stuffed.
    *   **COMPLETED**: Loading finished, seal applied.
    *   **VGM SUBMITTED**: Verified Gross Mass submitted to the shipping line.
    *   **SHIPPED**: Container has left the facility / is on board.
3.  **Document Management**:
    *   Users upload critical files (Invoice, Form 6, OBL).
    *   Files are renamed with a timestamp to prevent collisions and saved to the `public/uploads` volume.
    *   Metadata is stored in the `Document` table linked to the `Shipment`.

### 3. Staff Time Tracking

**Objective**: To provide a friction-less clock-in experience for non-technical warehouse staff.

**Process Flow**:
1.  **Kiosk Mode**: The `/staff/clock` page is designed to run on a shared tablet.
2.  **Clock In**:
    *   Staff member selects their name from a pre-populated list (derived from `User` table where role=STAFF).
    *   System checks for any open (un-closed) time entries.
    *   If none, a new `TimeEntry` is created with `clockIn = NOW()`.
3.  **Clock Out**:
    *   Staff selects name.
    *   System finds the open entry and updates `clockOut = NOW()`.
4.  **Payroll View**: Admin can view the `Staff Management` page to see calculated durations for all shifts, aiding in payroll processing.

---

## 📅 Project Plan & Roadmap

The development followed a phased "Frame-based" approach, utilizing the structure of a proven admin dashboard template while implementing custom business logic.

### Phase 1: Initialization & Infrastructure (✅ Completed)
- [x] **Project Scaffold**: Next.js 15 + TypeScript + Tailwind.
- [x] **Containerization**: Dockerfile optimized for production (Multi-stage build).
- [x] **Database Setup**: PostgreSQL instance via Docker Compose.

### Phase 2: Core Architecture (✅ Completed)
- [x] **Layout Implementation**: Responsive `AdminLayout` sidebar and header.
- [x] **Schema Design**: Defined relational models in Prisma.
- [x] **Component Library**: Developed atomic components (`Button`, `Badge`, `Input`).

### Phase 3: Feature Development (✅ Completed)
- [x] **Inventory Module**:
    - [x] Live Stock Tracking.
    - [x] Historical Reporting.
- [x] **Shipment Module**:
    - [x] Container CRUD operations.
    - [x] File Upload System (Local Volume).
    - [x] Status Workflow Logic.
- [x] **Staff Module**:
    - [x] Kiosk Clock-in Interface.
    - [x] Timesheet Calculation Logic.

### Phase 4: Integration & Polish (✅ Completed)
- [x] **Dashboard Aggregation**: Unified view of key metrics.
- [x] **Deployment Prep**: Environment configuration and build optimization.

---

## 🛠 Installation & Setup

### Prerequisites
- **Docker** & **Docker Compose** (Recommended)
- **Node.js 18+** (Only for local development without Docker)

### Option A: Run with Docker (Recommended)

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/ASKKPOP/LOMS.git
    cd LOMS
    ```

2.  **Start the containers**:
    ```bash
    docker-compose up --build
    ```

3.  **Initialize Database** (One-time setup):
    ```bash
    # Run migrations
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
    ```bash
    docker-compose up -d db
    ```

3.  **Setup Environment**:
    Create a `.env` file:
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
- **Staff Role**: Restricted access, primarily for the Clock-in/out Kiosk.
