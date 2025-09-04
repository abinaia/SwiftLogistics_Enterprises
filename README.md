# SwiftLogistics - Middleware Architecture Solution

## 🚚 Project Overview

SwiftLogistics is a comprehensive middleware architecture solution designed for the **IS3108/SCS3203 Middleware Architecture Assignment**. This project implements a modern, scalable logistics platform that integrates heterogeneous systems through event-driven microservices architecture.

### Business Scenario
Swift Logistics (Pvt) Ltd. is modernizing their delivery operations by replacing siloed, manual systems with an integrated platform called "SwiftTrack" that seamlessly connects:

- **CMS (Client Management System)** - Legacy SOAP-based system
- **ROS (Route Optimization System)** - Modern REST API service  
- **WMS (Warehouse Management System)** - Proprietary TCP/IP messaging

## 🏗️ Architecture Overview

### Microservices Backend
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Auth Service  │    │  Order Service  │    │Tracking Service │
│    (Port 3001)  │    │   (Port 3002)   │    │   (Port 3003)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Apache Kafka   │
                    │  Event Streaming│
                    └─────────────────┘
```

### External System Integration
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mock CMS      │    │   Mock ROS      │    │   Mock WMS      │
│  (SOAP/XML)     │    │  (REST/JSON)    │    │   (TCP/IP)      │
│  Port 3010      │    │   Port 3011     │    │  Port 3012      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Frontend Applications
```
┌─────────────────┐              ┌─────────────────┐
│  Client Portal  │              │   Driver App    │
│  (React Web)    │              │(React Native)   │
│                 │              │                 │
└─────────────────┘              └─────────────────┘
```

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 16+ and npm
- Docker and Docker Compose
- PostgreSQL
- Git

### 1. Clone and Setup
```bash
git clone <repository-url>
cd SwiftLogistics

# Start infrastructure
cd backend/kafka
docker-compose up -d
bash topics-init.sh
```

### 2. Backend Services
```bash
# Install dependencies for all services
cd backend/services/auth-service && npm install
cd ../order-service && npm install  
cd ../tracking-service && npm install

# Start services (in separate terminals)
cd auth-service && npm start     # Port 3001
cd order-service && npm start    # Port 3002
cd tracking-service && npm start # Port 3003
```

### 3. Mock External Systems
```bash
# Start mock services (in separate terminals)
cd backend/mocks/mock-cms && node server.js  # Port 3010
cd backend/mocks/mock-ros && node server.js  # Port 3011
cd backend/mocks/mock-wms && node server.js  # Port 3012
```

### 4. Frontend (Optional)
```bash
# Client Portal
cd frontend/client-portal
npm install && npm start  # Port 3000

# Driver App (React Native setup required)
cd frontend/driver-app
npm install
npx react-native run-android  # or run-ios
```

## 🔧 Key Features Implemented

### ✅ Microservices Architecture
- **Auth Service**: JWT-based authentication, user management
- **Order Service**: Order processing, external system integration
- **Tracking Service**: Real-time location tracking, WebSocket updates

### ✅ External System Integration
- **SOAP Integration**: Legacy CMS via XML messaging
- **REST Integration**: Modern ROS via JSON API
- **TCP Integration**: WMS via proprietary protocol

### ✅ Event-Driven Communication
- **Apache Kafka**: Asynchronous messaging between services
- **Event Topics**: user-events, order-events, tracking-events
- **Fallback**: In-memory EventEmitter when Kafka unavailable

### ✅ Real-Time Features
- **WebSocket**: Live order tracking updates
- **Location Streaming**: GPS coordinate updates
- **Push Notifications**: Status change alerts

### ✅ Database Design
- **PostgreSQL**: Relational data storage
- **Schema**: Users, Orders, Tracking, Drivers
- **Migrations**: Version-controlled database changes

## 📋 API Documentation

### Authentication Endpoints
```
POST /api/auth/register  - User registration
POST /api/auth/login     - User login
GET  /api/auth/me        - Get current user
```

### Order Management
```
POST   /api/orders           - Create new order
GET    /api/orders           - List orders
GET    /api/orders/:id       - Get order details
PATCH  /api/orders/:id/status - Update order status
```

### Tracking & Location
```
GET  /api/tracking/:orderId           - Get tracking info
POST /api/tracking/:orderId/location  - Update location
GET  /api/tracking/:orderId/history   - Get tracking history
```

## 🔐 Security Implementation

- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Joi schema validation
- **CORS Protection**: Cross-origin request filtering
- **Environment Variables**: Sensitive data protection
- **Role-Based Access**: Client/Driver/Admin permissions

## 🏛️ Architectural Patterns

### 1. **Microservices Pattern**
- Service decomposition by business capability
- Independent deployment and scaling
- Technology diversity (Node.js, PostgreSQL, Kafka)

### 2. **Event Sourcing**
- Kafka event streaming for state changes
- Event replay capability
- Audit trail maintenance

### 3. **Adapter Pattern**
- External system integration adapters
- Protocol translation (SOAP, REST, TCP)
- Consistent internal interfaces

### 4. **CQRS (Command Query Responsibility Segregation)**
- Separate read/write operations
- Optimized query performance
- Event-driven updates

### 5. **Circuit Breaker**
- Graceful external system failure handling
- Fallback mechanisms
- System resilience

## 🗂️ Project Structure

```
SwiftLogistics/
├── backend/
│   ├── services/
│   │   ├── auth-service/     # Authentication microservice
│   │   ├── order-service/    # Order management + integration
│   │   └── tracking-service/ # Real-time tracking
│   ├── mocks/
│   │   ├── mock-cms/         # SOAP CMS simulation
│   │   ├── mock-ros/         # REST ROS simulation
│   │   └── mock-wms/         # TCP WMS simulation
│   ├── kafka/                # Event streaming setup
│   └── database/             # PostgreSQL schemas
├── frontend/
│   ├── client-portal/        # React web application
│   └── driver-app/           # React Native mobile app
└── README.md
```

## 🧪 Testing Instructions

### API Testing
```bash
# Test authentication
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"client@test.com","password":"password"}'

# Test order creation  
curl -X POST http://localhost:3002/api/orders \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": 1,
    "deliveryAddress": {"street": "123 Main St", "city": "Colombo"},
    "items": [{"productName": "Widget", "quantity": 2}]
  }'
```

### System Integration Test
1. Create order through Order Service
2. Verify CMS, ROS, WMS mock integrations
3. Check Kafka event publishing
4. Confirm real-time tracking updates

## 📊 Demo Scenario

1. **Client Login**: Use `client@test.com / password`
2. **Create Order**: Submit delivery order via API
3. **System Integration**: Watch order flow through CMS→ROS→WMS
4. **Real-Time Tracking**: Monitor WebSocket updates
5. **Driver App**: Login as `driver@test.com / password`
6. **Location Updates**: Send GPS coordinates
7. **Live Dashboard**: See real-time tracking on client portal

## 🔄 Event Flow Example

```
1. Client creates order
   ↓
2. Order Service publishes ORDER_CREATED event
   ↓  
3. External systems integration (CMS/ROS/WMS)
   ↓
4. Order status updates via Kafka
   ↓
5. Tracking Service consumes events
   ↓
6. Real-time WebSocket notifications
   ↓
7. Client portal shows live updates
```

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Apache Kafka** - Message streaming
- **Socket.io** - WebSocket communication
- **JWT** - Authentication
- **Docker** - Containerization

### Frontend  
- **React** - Web application
- **React Native** - Mobile application
- **Axios** - HTTP client
- **Socket.io-client** - Real-time updates

### Integration
- **SOAP** - Legacy system protocol
- **REST** - Modern API communication
- **TCP/IP** - Custom messaging protocol

## 🚨 Known Limitations

- Mock systems simulate external integrations
- Simplified authentication (production would need OAuth2)
- Basic error handling (production needs comprehensive logging)
- Limited scalability testing
- Minimal UI/UX (focus on architecture)

## 👥 Assignment Requirements Coverage

✅ **Middleware Architecture Design**: Microservices with event-driven communication  
✅ **Heterogeneous Integration**: SOAP, REST, TCP protocol adapters  
✅ **Asynchronous Processing**: Kafka message streaming with fallback  
✅ **Real-Time Features**: WebSocket-based live tracking  
✅ **Transaction Management**: Distributed transaction handling  
✅ **Scalability**: Horizontally scalable microservices  
✅ **Security**: JWT authentication, input validation, CORS  
✅ **Open Source**: All technologies are open source  

---

**Assignment**: IS3108/SCS3203 Middleware Architecture  
**Team**: SwiftLogistics Development Team  
**Date**: September 2025
