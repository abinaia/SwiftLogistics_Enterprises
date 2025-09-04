const { kafka } = require('./config');

let consumer = null;

const initializeConsumer = async () => {
  try {
    consumer = kafka.consumer({ groupId: 'tracking-service-group' });
    await consumer.connect();
    console.log('Kafka consumer connected');
  } catch (error) {
    console.log('Kafka consumer connection failed:', error.message);
    consumer = null;
  }
};

const subscribeToEvents = async (topics, handler) => {
  if (!consumer) {
    await initializeConsumer();
  }
  
  if (!consumer) {
    console.log('Kafka not available, skipping subscription');
    return;
  }

  await consumer.subscribe({ topics });
  
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      await handler(topic, event);
    },
  });
};

module.exports = { subscribeToEvents, initializeConsumer };
