'use strict'

const { EventEmitter } = require('node:events')

/**
 * In-process event bus for the event-driven workflow.
 * Publish app events here; register listeners (e.g. activity log,
 * notifications) in src/events/listeners and attach them on startup.
 */
const eventBus = new EventEmitter()

// Avoid warnings if many listeners attach to a single event.
eventBus.setMaxListeners(50)

module.exports = eventBus
