const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authMiddleware, roleMiddleware } = require('../utils/authMiddleware');

router.use(authMiddleware);

router.get('/', eventController.getEvents);
router.post('/', roleMiddleware(['Event Manager']), eventController.createEvent);

router.get('/:id', eventController.getEventDetail);

router.post('/:id/locations', roleMiddleware(['Event Manager']), eventController.addLocation);
router.delete('/:id/locations/:locId', roleMiddleware(['Event Manager']), eventController.deleteLocation);

module.exports = router;
