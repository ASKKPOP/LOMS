# LOMS - Logistics & Inventory Management System

A custom web application for inventory tracking, shipment management, and employee time tracking.

## Features

1. **Inventory Management**
   - Track Car, Truck, and Mixed tire counts.
   - Submit daily counts from staff.
   - Automatic total calculation and history log.

2. **Shipment Management**
   - Track Containers (Loading, Completed, Shipped).
   - Manage documents (Invoice, Form 6, etc.).
   - Upload attachments.

3. **Employee System**
   - Simple Staff Clock-In/Out portal.
   - Admin view for timesheets and user management.

4. **Cloud-Ready**
   - Dockerized for easy deployment.
   - Mobile-responsive UI.

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
- Node.js 18+ (optional, for local dev without Docker).

### Quick Start (Docker)

1. Start the application and database:
   ```bash
   docker-compose up --build
   ```

2. Access the application:
   - **Homepage**: http://localhost:3000
   - **Admin Dashboard**: http://localhost:3000/admin/dashboard
   - **Staff Portal**: http://localhost:3000/staff/clock

3. Default Database:
   - The system uses a PostgreSQL database running in a Docker container.
   - Data is persisted in the `postgres_data` volume.

### Development Setup (Local)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the database (using Docker):
   ```bash
   docker-compose up -d db
   ```

3. Initialize the database schema:
   ```bash
   npx prisma migrate dev --name init
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure

- `src/app/admin`: Admin dashboard pages (Inventory, Shipments, Staff).
- `src/app/staff`: Staff portal pages.
- `src/app/actions`: Server Actions for database operations.
- `src/components`: Reusable UI components.
- `prisma/schema.prisma`: Database schema definition.

## Technologies

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Icons**: Lucide React
