# SwiftLogistics Backend

This directory contains the backend implementation of the SwiftLogistics middleware architecture, designed for the IS3108/SCS3203 Middleware Architecture assignment.

## Architecture Overview

The backend implements a microservices architecture with the following components:

### Microservices

1. **Auth Service** (Port 3001) - User authentication and authorization
2. **Order Service** (Port 3002) - Order management and external system integration  
3. **Tracking Service** (Port 3003) - Real-time tracking and location updates

### External System Mocks

1. **Mock CMS** (Port 3010) - SOAP-based Client Management System
2. **Mock ROS** (Port 3011) - REST-based Route Optimization System
3. **Mock WMS** (Port 3012) - TCP-based Warehouse Management System

### Infrastructure

- **PostgreSQL** - Primary database for all services
- **Apache Kafka** - Event streaming and asynchronous communication
- **Docker** - Containerized infrastructure components

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- Docker and Docker Compose
- PostgreSQL (or use Docker)

### 1. Start Infrastructure

```bash
cd kafka
docker-compose up -d
./topics-init.sh  # or bash topics-init.sh on Windows
```

### 2. Install Dependencies

```bash
# Auth Service
cd services/auth-service
npm install

# Order Service  
cd ../order-service
npm install

# Tracking Service
cd ../tracking-service
npm install
```

### 3. Start Services

```bash
# Terminal 1 - Auth Service
cd services/auth-service
npm start

# Terminal 2 - Order Service
cd services/order-service  
npm start

# Terminal 3 - Tracking Service
cd services/tracking-service
npm start
```

### 4. Start Mock Systems

```bash
# Terminal 4 - Mock CMS (SOAP)
cd mocks/mock-cms
node server.js

# Terminal 5 - Mock ROS (REST)
cd mocks/mock-ros
node server.js

# Terminal 6 - Mock WMS (TCP)
cd mocks/mock-wms
node server.js
```

## API Endpoints

### Auth Service (3001)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Order Service (3002)
- `POST /api/orders` - Create order
- `GET /api/orders` - Get orders  
- `GET /api/orders/:id` - Get order by ID
- `PATCH /api/orders/:id/status` - Update order status

### Tracking Service (3003)
- `GET /api/tracking/:orderId` - Get tracking info
- `POST /api/tracking/:orderId/location` - Update location
- `GET /api/tracking/:orderId/history` - Get tracking history

## External System Integration

### CMS Integration (SOAP)
The Order Service integrates with the legacy CMS via SOAP XML protocol:
```javascript
const cmsAdapter = new CMSAdapter();
await cmsAdapter.submitOrder(order);
```

### ROS Integration (REST)
Route optimization via RESTful API:
```javascript
const rosAdapter = new ROSAdapter();
await rosAdapter.addDeliveryPoint(order);
```

### WMS Integration (TCP)
Warehouse management via proprietary TCP protocol:
```javascript
const wmsAdapter = new WMSAdapter();
await wmsAdapter.addPackage(order);
```

## Event-Driven Architecture

The system uses Kafka for asynchronous communication with fallback to in-memory EventEmitter:

### Topics
- `user-events` - Authentication events
- `order-events` - Order lifecycle events  
- `tracking-events` - Location and tracking updates
- `route-events` - Route optimization events
- `notification-events` - Push notifications

### Event Flow
```
Order Created → CMS/ROS/WMS Integration → Status Updates → Real-time Notifications
```

## Environment Variables

Create `.env` files in each service directory:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=swiftlogistics
DB_USER=postgres
DB_PASSWORD=password

# Kafka  
KAFKA_BROKER=localhost:9092

# Auth
JWT_SECRET=your-secret-key

# External Systems
CMS_SOAP_URL=http://localhost:3010/cms/soap
ROS_REST_URL=http://localhost:3011/api
WMS_HOST=localhost
WMS_PORT=3012
```

## Database Schema

The system uses PostgreSQL with the following main tables:
- `users` - User authentication and profiles
- `orders` - Order management
- `order_items` - Order line items
- `drivers` - Driver information
- `tracking_events` - Tracking history
- `order_locations` - GPS coordinates

## Testing

```bash
# Run tests for all services
npm test

# Test API endpoints
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"client@test.com","password":"password"}'
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3001-3003, 3010-3012, 5432, 9092 are available
2. **Database connection**: Check PostgreSQL is running and credentials are correct
3. **Kafka issues**: Restart Kafka containers: `docker-compose restart kafka`
4. **External system timeouts**: Check mock services are running

### Logs

Check service logs for detailed error information:
```bash
# Docker logs
docker-compose logs kafka postgres

# Service logs  
npm start  # Will show console output
```

## Architecture Patterns Used

1. **Microservices** - Modular, independently deployable services
2. **Event Sourcing** - Kafka event streaming for state management
3. **CQRS** - Command Query Responsibility Segregation
4. **Adapter Pattern** - External system integration adapters
5. **Circuit Breaker** - Graceful degradation when external systems fail
6. **API Gateway** - (Frontend routes through services)

## Security Considerations

- JWT-based authentication with token expiration
- HTTPS for production deployments
- Input validation and sanitization
- Database connection encryption
- Role-based access control (RBAC)
- Rate limiting for API endpoints

---

*Built for IS3108/SCS3203 Middleware Architecture Assignment*
