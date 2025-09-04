const EventEmitter = require('events');

// In-memory event bus as fallback when Kafka is not available
class EventBus extends EventEmitter {}

const eventBus = new EventBus();

module.exports = eventBus;
