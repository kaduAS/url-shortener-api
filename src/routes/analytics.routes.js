const express = require('express');
const router = express.Router();
const { getUrlAnalytics, getSummary } = require('../controllers/analytics.controller');

// GET /api/analytics/summary — overall stats
router.get('/summary', getSummary);

// GET /api/analytics/:shortCode — stats for a specific URL
router.get('/:shortCode', getUrlAnalytics);

module.exports = router;
