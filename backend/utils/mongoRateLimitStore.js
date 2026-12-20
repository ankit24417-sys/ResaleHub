import mongoose from 'mongoose';
import RateLimitBucket from '../models/RateLimitBucket.js';

/**
 * Shared MongoDB-backed Store for express-rate-limit so rate limits persist and
 * synchronize across multi-instance / serverless deployments (Vercel, workers).
 */
export class MongoRateLimitStore {
  constructor(prefix = 'rl') {
    this.prefix = prefix;
    this.windowMs = 60_000;
    this.localKeys = false;
    this.fallback = new Map();
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  buildKey(key) {
    return `${this.prefix}:${key}`.slice(0, 256);
  }

  async get(key) {
    const fullKey = this.buildKey(key);
    if (mongoose.connection.readyState !== 1) {
      const mem = this.fallback.get(fullKey);
      if (!mem || mem.resetTime <= Date.now()) return undefined;
      return { totalHits: mem.totalHits, resetTime: new Date(mem.resetTime) };
    }

    const doc = await RateLimitBucket.collection.findOne({ key: fullKey });
    if (!doc || !doc.resetTime || new Date(doc.resetTime).getTime() <= Date.now()) {
      return undefined;
    }
    return { totalHits: doc.totalHits, resetTime: new Date(doc.resetTime) };
  }

  async increment(key) {
    const fullKey = this.buildKey(key);
    const now = new Date();
    const nextReset = new Date(now.getTime() + this.windowMs);

    if (mongoose.connection.readyState !== 1) {
      const existing = this.fallback.get(fullKey);
      if (!existing || existing.resetTime <= now.getTime()) {
        const entry = { totalHits: 1, resetTime: nextReset.getTime() };
        this.fallback.set(fullKey, entry);
        return { totalHits: 1, resetTime: nextReset };
      }
      existing.totalHits += 1;
      return { totalHits: existing.totalHits, resetTime: new Date(existing.resetTime) };
    }

    const pipeline = [
      {
        $set: {
          key: fullKey,
          totalHits: {
            $cond: [
              { $lte: [{ $ifNull: ['$resetTime', new Date(0)] }, now] },
              1,
              { $add: [{ $ifNull: ['$totalHits', 0] }, 1] },
            ],
          },
          resetTime: {
            $cond: [
              { $lte: [{ $ifNull: ['$resetTime', new Date(0)] }, now] },
              nextReset,
              '$resetTime',
            ],
          },
        },
      },
    ];

    try {
      const result = await RateLimitBucket.collection.findOneAndUpdate(
        { key: fullKey },
        pipeline,
        { upsert: true, returnDocument: 'after' }
      );
      const updated = result?.value ?? result;

      return {
        totalHits: Math.max(1, Number(updated?.totalHits || 1)),
        resetTime: updated?.resetTime ? new Date(updated.resetTime) : nextReset,
      };
    } catch (err) {
      if (err?.code === 11000) {
        const retried = await RateLimitBucket.collection.findOneAndUpdate(
          { key: fullKey },
          { $inc: { totalHits: 1 } },
          { returnDocument: 'after' }
        );
        const doc = retried?.value ?? retried;
        return {
          totalHits: Math.max(1, Number(doc?.totalHits || 1)),
          resetTime: doc?.resetTime ? new Date(doc.resetTime) : nextReset,
        };
      }
      throw err;
    }
  }

  async decrement(key) {
    const fullKey = this.buildKey(key);
    if (mongoose.connection.readyState !== 1) {
      const mem = this.fallback.get(fullKey);
      if (mem && mem.totalHits > 0) mem.totalHits -= 1;
      return;
    }

    await RateLimitBucket.collection.updateOne(
      { key: fullKey, totalHits: { $gt: 0 } },
      { $inc: { totalHits: -1 } }
    );
  }

  async resetKey(key) {
    const fullKey = this.buildKey(key);
    this.fallback.delete(fullKey);
    if (mongoose.connection.readyState === 1) {
      await RateLimitBucket.collection.deleteOne({ key: fullKey });
    }
  }
}
