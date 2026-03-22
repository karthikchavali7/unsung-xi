const express = require('express');
const router = express.Router();
const { getLive, triggerSync } = require('../controllers/liveController');

router.get('/', getLive);
router.post('/sync', triggerSync);

module.exports = router;