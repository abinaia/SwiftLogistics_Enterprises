const { kafka } = require('./config');

let producer = null;

const initializeProducer = async () => {
  try {
    producer = kafka.producer();
    await producer.connect();
    console.log('Kafka producer connected');
  } catch (error) {
    console.log('Kafka producer connection failed:', error.message);
    producer = null;
  }
};

const publishEvent = async (topic, event) => {
  if (!producer) {
    await initializeProducer();
  }
  
  if (!producer) {
    throw new Error('Kafka not available');
  }

  await producer.send({
    topic,
    messages: [{
      value: JSON.stringify(event),
      timestamp: Date.now()
    }]
  });
};

module.exports = { publishEvent, initializeProducer };
