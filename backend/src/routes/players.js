const express = require('express');
const router = express.Router();
const { getLeaderboard, getPlayer } = require('../controllers/playerController');

router.get('/leaderboard', getLeaderboard);
router.get('/:name', getPlayer);

module.exports = router;
