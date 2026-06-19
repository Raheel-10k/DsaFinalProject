const EventNetwork = require('../models/EventNetwork');
const { runPrimsAlgorithm } = require('../utils/primsAlgorithm');

exports.addConnection = (req, res) => {
  try {
    const { from, to, cost } = req.body;
    if (!from || !to || cost === undefined) return res.status(400).json({ message: 'Missing fields' });
    const newConn = EventNetwork.addConnection(req.params.id, from, to, cost);
    res.status(201).json(newConn);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteConnection = (req, res) => {
  try {
    EventNetwork.deleteConnection(req.params.connId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.optimizeNetwork = (req, res) => {
  try {
    const eventId = req.params.id;
    const eventData = EventNetwork.getEventById(eventId);
    
    if (eventData.locations.length < 2) {
      return res.status(400).json({ message: 'At least 2 locations required to form a network' });
    }

    const report = runPrimsAlgorithm(eventData.locations, eventData.connections);
    res.json(report);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
