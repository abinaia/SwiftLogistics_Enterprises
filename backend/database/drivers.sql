-- Drivers table schema
CREATE TABLE IF NOT EXISTS drivers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    license_number VARCHAR(50) UNIQUE NOT NULL,
    license_expiry DATE NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL CHECK (vehicle_type IN ('motorcycle', 'van', 'truck')),
    vehicle_plate VARCHAR(20) NOT NULL,
    vehicle_capacity INTEGER NOT NULL,
    phone VARCHAR(20) NOT NULL,
    emergency_contact JSONB,
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'busy', 'offline', 'maintenance')),
    current_location JSONB,
    shift_start TIME,
    shift_end TIME,
    rating DECIMAL(3,2) DEFAULT 5.00,
    total_deliveries INTEGER DEFAULT 0,
    joined_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver routes table
CREATE TABLE IF NOT EXISTS driver_routes (
    id SERIAL PRIMARY KEY,
    driver_id INTEGER NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    route_date DATE NOT NULL,
    route_data JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'cancelled')),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    total_distance DECIMAL(10,2),
    total_duration INTEGER, -- minutes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver performance metrics
CREATE TABLE IF NOT EXISTS driver_metrics (
    id SERIAL PRIMARY KEY,
    driver_id INTEGER NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,
    deliveries_completed INTEGER DEFAULT 0,
    deliveries_failed INTEGER DEFAULT 0,
    average_delivery_time INTEGER, -- minutes
    customer_rating DECIMAL(3,2),
    fuel_efficiency DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_drivers_user_id ON drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_vehicle_type ON drivers(vehicle_type);
CREATE INDEX IF NOT EXISTS idx_drivers_license ON drivers(license_number);
CREATE INDEX IF NOT EXISTS idx_driver_routes_driver_id ON driver_routes(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_routes_date ON driver_routes(route_date);
CREATE INDEX IF NOT EXISTS idx_driver_metrics_driver_id ON driver_metrics(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_metrics_date ON driver_metrics(metric_date);

-- Update timestamp trigger for drivers
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
