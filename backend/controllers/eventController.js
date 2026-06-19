const EventNetwork = require('../models/EventNetwork');

exports.getEvents = (req, res) => {
  try {
    const events = EventNetwork.getEvents(req.user.id, req.user.role);
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getEventDetail = (req, res) => {
  try {
    const event = EventNetwork.getEventById(req.params.id);
    res.json(event);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

exports.createEvent = (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Event name required' });
    const newEvent = EventNetwork.createEvent(name, req.user.id);
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addLocation = (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Location name required' });
    const newLoc = EventNetwork.addLocation(req.params.id, name);
    res.status(201).json(newLoc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteLocation = (req, res) => {
  try {
    EventNetwork.deleteLocation(req.params.locId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
