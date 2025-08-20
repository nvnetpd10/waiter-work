const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
  shortId: { type: String, required: true, unique: true, index: true },
  originalUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: null },
  clicks: { type: Number, default: 0 },
  meta: {
    // optional extra fields
    title: String,
    description: String
  }
});

// TTL index only if expiresAt is set; we will still check expiry on redirect
urlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { expiresAt: { $type: 'date' } } });

module.exports = mongoose.model('Url', urlSchema);
