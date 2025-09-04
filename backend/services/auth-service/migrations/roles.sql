-- Roles table for extended role management
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default roles
INSERT INTO roles (name, description, permissions) VALUES 
('client', 'E-commerce client', '{"orders": ["create", "read"], "tracking": ["read"]}'),
('driver', 'Delivery driver', '{"orders": ["read", "update"], "routes": ["read"], "deliveries": ["create", "update"]}'),
('admin', 'System administrator', '{"all": ["create", "read", "update", "delete"]}')
ON CONFLICT (name) DO NOTHING;
