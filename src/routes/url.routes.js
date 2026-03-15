const { Router } = require('express');
const { createUrl, listMyUrls, getUrlStats, deleteUrl } = require('../controllers/url.controller');
const authMiddleware = require('../middlewares/auth');

const router = Router();

// Public: anyone can shorten a URL
router.post('/', createUrl);

// Protected: requires authentication
router.get('/my', authMiddleware, listMyUrls);
router.get('/:code/stats', authMiddleware, getUrlStats);
router.delete('/:code', authMiddleware, deleteUrl);

module.exports = router;
