// One-off clean-up for heroes the old sync saved more than once.
// Old synced records have no cricapiId, so duplicates are found by
// player + teams + result among records with submittedBy 'cricapi-sync'.
// In each group it keeps the record with the most votes (oldest on a tie).
//
// Run from frontend/ with MONGODB_URI set in your shell:
//   node scripts/dedupe-synced.js          # dry run: only lists what it would delete
//   node scripts/dedupe-synced.js --apply  # deletes the extra copies
const mongoose = require('mongoose');
const Match = mongoose.model('Match', new mongoose.Schema({}, { strict: false, collection: 'matches' }));

async function main() {
  const apply = process.argv.includes('--apply');
  await mongoose.connect(process.env.MONGODB_URI);

  const groups = await Match.aggregate([
    { $match: { submittedBy: 'cricapi-sync', cricapiId: { $exists: false } } },
    { $sort: { votes: -1, createdAt: 1 } },
    {
      $group: {
        _id: { player: '$player', teams: '$teams', result: '$result' },
        ids: { $push: '$_id' },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]);

  const extra = groups.flatMap(g => g.ids.slice(1));
  groups.forEach(g =>
    console.log(`${g._id.player} | ${g._id.teams}: ${g.count} copies, removing ${g.count - 1}`));
  console.log(`${extra.length} duplicate record(s) found.`);

  if (apply && extra.length) {
    const { deletedCount } = await Match.deleteMany({ _id: { $in: extra } });
    console.log(`Deleted ${deletedCount}.`);
  } else if (extra.length) {
    console.log('Dry run only. Re-run with --apply to delete them.');
  }

  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
