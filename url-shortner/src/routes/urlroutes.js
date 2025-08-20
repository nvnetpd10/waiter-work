const express = require('express');
const router = express.Router();
const { createShortUrl, redirectToOriginal, getUrlInfo } = require('../controllers/urlcontrollers.js');

// POST /api/shorten  -> create short url
router.post('/api/shorten', createShortUrl);

// GET /:id -> redirect (this should be mounted before any catch-alls)
router.get('/:id', redirectToOriginal);

// GET /api/info/:id -> meta/analytics
router.get('/api/info/:id', getUrlInfo);

module.exports = router;
