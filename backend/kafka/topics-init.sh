#!/bin/bash

# Wait for Kafka to be ready
echo "Waiting for Kafka to be ready..."
sleep 30

# Create topics
echo "Creating Kafka topics..."

# User events topic
docker exec swiftlogistics-kafka kafka-topics --create --topic user-events --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

# Order events topic  
docker exec swiftlogistics-kafka kafka-topics --create --topic order-events --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

# Tracking events topic
docker exec swiftlogistics-kafka kafka-topics --create --topic tracking-events --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

# Route events topic
docker exec swiftlogistics-kafka kafka-topics --create --topic route-events --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

# Notification events topic
docker exec swiftlogistics-kafka kafka-topics --create --topic notification-events --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

echo "Kafka topics created successfully!"

# List topics to verify
echo "Current topics:"
docker exec swiftlogistics-kafka kafka-topics --list --bootstrap-server localhost:9092
