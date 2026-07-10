# Booking Platform API

A REST API built with **NestJS** and **TypeScript** for managing services and customer bookings. Built as part of the EN2H Software Engineer Intern (NestJS) technical assessment.

## Project Overview

This API allows:
- Users to **register** and **login** using JWT authentication
- **Authenticated users** to manage services (create, update, delete, list, view)
- **Customers** to create bookings without authentication, and staff to manage booking status

### Tech Stack
- **Framework:** NestJS + TypeScript
- **Database:** SQLite (via TypeORM, driver: `better-sqlite3`)
- **Auth:** JWT (Passport)
- **Validation:** class-validator / class-transformer
- **API Docs:** Swagger (OpenAPI)

## Project Structure

src/
- auth/          Register, Login, JWT strategy and guard
- catalog/        Service management (CRUD)
- bookings/       Booking management (CRUD, status update, cancel)
- common/         Global exception filter
- database/       TypeORM data source and migrations
- app.module.ts
- main.ts

## Installation Steps

1. Clone the repository:
   git clone <repository-url>
   cd booking-platform

2. Install dependencies:
   npm install

3. Copy the example environment file and adjust values if needed:
   cp .env.example .env

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

- PORT: Port the API listens on (default 3000)
- DB_DATABASE: SQLite database file name (default booking_platform.sqlite)
- JWT_SECRET: Secret key used to sign JWT tokens
- JWT_EXPIRES_IN: JWT token expiry duration (default 3600s)

## Database Setup

This project uses SQLite with TypeORM, so no external database server is required.

The database file (booking_platform.sqlite) is created automatically the first time migrations are run (see below).

## Running Migrations

Migrations are the source of truth for the database schema (synchronize is disabled).

- Run all pending migrations: npm run migration:run
- Generate a new migration after changing an entity: npm run migration:generate -- src/database/migrations/MigrationName
- Revert the last migration: npm run migration:revert

## Running the Application

Development (watch mode): npm run start:dev

Production build:
npm run build
npm run start:prod

Once running, the API is available at:
- Base URL: http://localhost:3000
- Swagger Docs: http://localhost:3000/api/docs

## API Documentation

Full interactive API documentation (Swagger) is available at /api/docs once the app is running. It includes all endpoints, request/response schemas, and a built-in "Authorize" button to test protected routes with a JWT token.

### Endpoints Summary

**Auth**
- POST /auth/register - Register a new user
- POST /auth/login - Login and receive a JWT access token

**Services (JWT required)**
- POST /services - Create a service
- GET /services - List all services
- GET /services/:id - Get a service by ID
- PATCH /services/:id - Update a service
- DELETE /services/:id - Delete a service

**Bookings**
- POST /bookings - Create a booking (public, no auth required)
- GET /bookings - List all bookings, optional ?status= filter (JWT required)
- GET /bookings/:id - Get a booking by ID (JWT required)
- PATCH /bookings/:id/status - Update booking status (JWT required)
- PATCH /bookings/:id/cancel - Cancel a booking (JWT required)

## Business Rules Implemented

- A booking must belong to an existing service
- Booking dates cannot be in the past
- Cancelled bookings cannot be marked as completed
- Only authenticated users can manage services
- Customers can create bookings without authentication
- Duplicate bookings for the same service, date, and time are rejected

## Assumptions Made

- Since the assignment did not specify authorization roles beyond "authenticated users," any registered/logged-in user is treated as having full access to manage services and bookings (no separate admin/staff role was introduced).
- bookingDate is stored as a date-only string (YYYY-MM-DD) and bookingTime as a 24-hour HH:mm string, kept as separate fields as specified in the booking model.
- SQLite was chosen over PostgreSQL for ease of setup and review, since no external database server needs to be installed.
- A COMPLETED status was added to the BookingStatus enum (in addition to PENDING, CONFIRMED, CANCELLED) since the business rule "cancelled bookings cannot be marked as completed" implies a completed state exists.

## Future Improvements

- Role-based access control (e.g. distinguishing admin/staff from regular users)
- Refresh token support for longer-lived sessions
- Pagination and search/filter for the bookings and services list endpoints
- Unit and e2e test coverage
- Docker support for containerized deployment
- Switch to PostgreSQL for production use