const express = require('express');
const router = express.Router();
const {
  getMatches,
  getMatch,
  createMatch,
  voteMatch,
  deleteMatch,
} = require('../controllers/matchController');

router.get('/', getMatches);
router.get('/:id', getMatch);
router.post('/', createMatch);
router.patch('/:id/vote', voteMatch);
router.delete('/:id', deleteMatch);

module.exports = router;
