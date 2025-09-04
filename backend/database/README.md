# SwiftLogistics Database Schema

This directory contains the PostgreSQL database schemas for the SwiftLogistics middleware architecture.

## Tables Overview

### Core Tables

1. **users** - User authentication and profile information
2. **orders** - Order management and tracking
3. **order_items** - Individual items within orders
4. **drivers** - Driver profiles and vehicle information

### Tracking Tables

5. **tracking_events** - Order tracking events and status changes
6. **order_locations** - GPS coordinates and location updates
7. **driver_routes** - Daily route assignments
8. **driver_metrics** - Performance tracking for drivers

## Setup Instructions

### Using Docker (Recommended)

The database is automatically set up when running the Kafka docker-compose:

```bash
cd ../kafka
docker-compose up -d postgres
```

### Manual Setup

1. **Create Database:**
   ```sql
   CREATE DATABASE swiftlogistics;
   ```

2. **Run Schema Files:**
   ```bash
   psql -U postgres -d swiftlogistics -f users.sql
   psql -U postgres -d swiftlogistics -f orders.sql
   psql -U postgres -d swiftlogistics -f drivers.sql
   ```

## Connection Details

- **Host**: localhost
- **Port**: 5432
- **Database**: swiftlogistics
- **Username**: postgres
- **Password**: password

## Environment Variables

Set these in your service `.env` files:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=swiftlogistics
DB_USER=postgres
DB_PASSWORD=password
```

## Relationships

```
users (1) ←→ (1) drivers
users (1) ←→ (∞) orders
orders (1) ←→ (∞) order_items
orders (1) ←→ (∞) tracking_events
orders (1) ←→ (∞) order_locations
drivers (1) ←→ (∞) driver_routes
drivers (1) ←→ (∞) driver_metrics
```

## Sample Data

The init.sql file includes sample users for testing:

- **Client**: client@test.com / password
- **Driver**: driver@test.com / password  
- **Admin**: admin@test.com / password

## Backup and Migration

```bash
# Backup
pg_dump -U postgres swiftlogistics > backup.sql

# Restore
psql -U postgres -d swiftlogistics < backup.sql
```
