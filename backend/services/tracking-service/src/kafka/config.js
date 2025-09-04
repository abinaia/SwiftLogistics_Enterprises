const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'tracking-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  retry: {
    initialRetryTime: 100,
    retries: 3
  }
});

module.exports = { kafka };
