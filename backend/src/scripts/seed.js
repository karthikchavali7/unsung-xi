require('dotenv').config();
const mongoose = require('mongoose');
const Match = require('../models/Match');
const { computeHeroScore, computeSignals } = require('../utils/heroScore');

const seedData = [
  {
    player: 'Ravindra Jadeja', format: 'Test', teams: 'India vs Australia',
    result: 'India won by 9 wickets', runs: 12, ballsFaced: 30,
    partnershipRuns: 35, wasTopScorer: false,
    overs: 18, runsConceded: 42, wickets: 0, dotBalls: 68,
    catches: 2, runOuts: 1,
    why: 'Bowled 18 tight overs with economy 2.3. Australia could never accelerate. Two stunning catches in slips sealed it.',
    votes: 47,
  },
  {
    player: 'Mohammed Siraj', format: 'ODI', teams: 'India vs South Africa',
    result: 'India won by 3 runs', runs: 0, ballsFaced: 0,
    partnershipRuns: 0, wasTopScorer: false,
    overs: 9, runsConceded: 38, wickets: 1, dotBalls: 32,
    catches: 0, runOuts: 1,
    why: 'Conceded just 38 in 9 overs when SA needed 12 an over. His dots in the death created panic.',
    votes: 31,
  },
  {
    player: 'Axar Patel', format: 'T20I', teams: 'India vs England',
    result: 'India won by 7 wickets', runs: 28, ballsFaced: 24,
    partnershipRuns: 28, wasTopScorer: false,
    overs: 4, runsConceded: 22, wickets: 0, dotBalls: 12,
    catches: 1, runOuts: 0,
    why: 'Held one end while Rohit attacked. Partnership of 55 in 6 overs changed the chase.',
    votes: 22,
  },
  {
    player: 'Shardul Thakur', format: 'IPL', teams: 'CSK vs MI',
    result: 'CSK won by 4 wickets', runs: 18, ballsFaced: 10,
    partnershipRuns: 18, wasTopScorer: false,
    overs: 3, runsConceded: 21, wickets: 0, dotBalls: 9,
    catches: 0, runOuts: 1,
    why: 'The run-out in over 17 when MI were going at 14 an over changed everything.',
    votes: 18,
  },
  {
    player: 'Washington Sundar', format: 'Test', teams: 'India vs England',
    result: 'India won by an innings and 25 runs', runs: 96, ballsFaced: 168,
    partnershipRuns: 96, wasTopScorer: false,
    overs: 22, runsConceded: 58, wickets: 2, dotBalls: 80,
    catches: 1, runOuts: 0,
    why: 'His 96 with Shardul rescued India from 146/6. Then bowled tight to deny England any momentum.',
    votes: 38,
  },
  {
    player: 'Deepak Chahar', format: 'ODI', teams: 'India vs Bangladesh',
    result: 'India won by 6 wickets', runs: 0, ballsFaced: 0,
    partnershipRuns: 0, wasTopScorer: false,
    overs: 10, runsConceded: 41, wickets: 1, dotBalls: 38,
    catches: 0, runOuts: 0,
    why: 'Economy of 4.1 in a 50-over game strangled the top order. Only 1 wicket but Bangladesh never got going.',
    votes: 14,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Match.deleteMany({});

  for (const d of seedData) {
    const { total, breakdown } = computeHeroScore(d);
    const signals = computeSignals(d);
    await Match.create({ ...d, heroScore: total, heroBreakdown: breakdown, signals });
  }

  console.log(`Seeded ${seedData.length} matches`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
