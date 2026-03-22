require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { startSync } = require('./services/syncService');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Unsung XI API running on port ${PORT}`);
    startSync();
  });
});