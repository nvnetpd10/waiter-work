const Url = require('../models/url');
const { customAlphabet } = require('nanoid');
const { isValidUrl, sanitizeCustomAlias } = require('../utils/validators');

const SHORT_ID_LENGTH = Number(process.env.SHORT_ID_LENGTH) || 8;
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', SHORT_ID_LENGTH);

async function createShortUrl(req, res) {
  try {
    const { originalUrl, customAlias, expiresAt } = req.body;

    if (!originalUrl || !isValidUrl(originalUrl)) {
      return res.status(400).json({ error: 'Valid originalUrl is required.' });
    }

    let shortId;

    if (customAlias) {
      const alias = sanitizeCustomAlias(customAlias);
      if (!alias) return res.status(400).json({ error: 'Invalid customAlias.' });

      // ensure uniqueness
      const existing = await Url.findOne({ shortId: alias });
      if (existing) return res.status(409).json({ error: 'customAlias already in use.' });

      shortId = alias;
    } else {
      // generate until unique (very low collision probability)
      let found = false;
      let attempts = 0;
      while (!found && attempts < 5) {
        const candidate = nanoid();
        const existing = await Url.findOne({ shortId: candidate });
        if (!existing) {
          shortId = candidate;
          found = true;
        }
        attempts++;
      }
      if (!shortId) {
        // fallback: use timestamp + random
        shortId = Date.now().toString(36) + nanoid(4);
      }
    }

    const doc = new Url({
      shortId,
      originalUrl,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    await doc.save();

    const shortUrl = `${process.env.BASE_URL.replace(/\/$/, '')}/${shortId}`;
    res.status(201).json({
      shortId,
      shortUrl,
      originalUrl,
      expiresAt: doc.expiresAt
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function redirectToOriginal(req, res) {
  try {
    const { id } = req.params;
    const doc = await Url.findOne({ shortId: id });

    if (!doc) return res.status(404).send('Short URL not found.');

    if (doc.expiresAt && doc.expiresAt < new Date()) {
      return res.status(410).send('This link has expired.');
    }

    // increment clicks (atomic)
    await Url.updateOne({ _id: doc._id }, { $inc: { clicks: 1 } });

    // Could add referrer or user-agent logging here if desired
    res.redirect(doc.originalUrl);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
}

async function getUrlInfo(req, res) {
  try {
    const { id } = req.params;
    const doc = await Url.findOne({ shortId: id }).lean();
    if (!doc) return res.status(404).json({ error: 'Not found' });

    // hide internal Mongo fields if you want
    const { _id, __v, ...rest } = doc;
    res.json(rest);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createShortUrl, redirectToOriginal, getUrlInfo };

