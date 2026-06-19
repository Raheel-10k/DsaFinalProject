const express = require('express');
const router = express.Router();
const networkController = require('../controllers/networkController');
const { authMiddleware, roleMiddleware } = require('../utils/authMiddleware');

router.use(authMiddleware);
// Only Network Engineers can add edges and optimize
router.use(roleMiddleware(['Network Engineer']));

router.post('/:id/connections', networkController.addConnection);
router.delete('/:id/connections/:connId', networkController.deleteConnection);

router.get('/:id/optimize', networkController.optimizeNetwork);

module.exports = router;
