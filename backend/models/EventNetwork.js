const { readDB, writeDB } = require('../db/index');
const { v4: uuidv4 } = require('uuid');

class EventNetwork {
  static createEvent(name, createdBy) {
    const db = readDB();
    const newEvent = { id: uuidv4(), name, createdBy, createdAt: new Date().toISOString() };
    db.events.push(newEvent);
    writeDB(db);
    return newEvent;
  }

  static getEvents(userId, role) {
    const db = readDB();
    if (role === 'Event Manager') {
      return db.events.filter(e => e.createdBy === userId);
    }
    // Network engineers can see all events to manage their networks
    return db.events;
  }

  static getEventById(eventId) {
    const db = readDB();
    const event = db.events.find(e => e.id === eventId);
    if (!event) throw new Error('Event not found');
    
    const locations = db.locations.filter(l => l.eventId === eventId);
    const connections = db.connections.filter(c => c.eventId === eventId);
    
    return { ...event, locations, connections };
  }

  static addLocation(eventId, name) {
    const db = readDB();
    const newLoc = { id: uuidv4(), eventId, name };
    db.locations.push(newLoc);
    writeDB(db);
    return newLoc;
  }

  static deleteLocation(id) {
    const db = readDB();
    db.locations = db.locations.filter(l => l.id !== id);
    db.connections = db.connections.filter(c => c.from !== id && c.to !== id);
    writeDB(db);
  }

  static addConnection(eventId, from, to, cost) {
    const db = readDB();
    const newConn = { id: uuidv4(), eventId, from, to, cost: parseFloat(cost) };
    db.connections.push(newConn);
    writeDB(db);
    return newConn;
  }

  static deleteConnection(id) {
    const db = readDB();
    db.connections = db.connections.filter(c => c.id !== id);
    writeDB(db);
  }
}

module.exports = EventNetwork;
