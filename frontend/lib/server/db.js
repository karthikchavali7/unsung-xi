import mongoose from 'mongoose';

// One connection per serverless instance, reused across requests.
const cached = global.__unsungMongo || (global.__unsungMongo = { conn: null, promise: null });

export function hasDatabase() {
  return Boolean(process.env.MONGODB_URI);
}

export async function connect() {
  if (!hasDatabase()) throw new Error('MONGODB_URI is not set');
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
      .then(m => m)
      .catch(err => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
