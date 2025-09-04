# Kafka Setup for SwiftLogistics

This directory contains the Kafka configuration for the SwiftLogistics middleware architecture.

## Prerequisites

- Docker and Docker Compose installed
- Ports 2181 (Zookeeper), 9092 (Kafka), and 5432 (PostgreSQL) available

## Quick Start

1. **Start the infrastructure:**
   ```bash
   docker-compose up -d
   ```

2. **Initialize topics:**
   ```bash
   # On Linux/Mac:
   chmod +x topics-init.sh
   ./topics-init.sh
   
   # On Windows (PowerShell):
   bash topics-init.sh
   ```

3. **Verify setup:**
   ```bash
   # Check running containers
   docker-compose ps
   
   # Check Kafka topics
   docker exec swiftlogistics-kafka kafka-topics --list --bootstrap-server localhost:9092
   ```

## Topics

- **user-events**: Authentication and user management events
- **order-events**: Order lifecycle events
- **tracking-events**: Real-time tracking and location updates
- **route-events**: Route optimization and vehicle management
- **notification-events**: Push notifications and alerts

## Architecture

The Kafka cluster serves as the central event bus for asynchronous communication between microservices:

- **Producers**: Auth Service, Order Service, Tracking Service
- **Consumers**: All services consume relevant events for real-time updates
- **Fallback**: In-memory EventEmitter when Kafka is unavailable

## Environment Variables

Set these in your service `.env` files:

```
KAFKA_BROKER=localhost:9092
DB_HOST=localhost
DB_PORT=5432
DB_NAME=swiftlogistics
DB_USER=postgres
DB_PASSWORD=password
```

## Troubleshooting

- If Kafka fails to start, ensure ports are not in use
- Check logs: `docker-compose logs kafka`
- Restart services: `docker-compose restart`
