const express = require('express');
const router = express.Router();
const magicController = require('./magic.controller');
const authMiddleware = require('../../middleware/auth');

// GET /api/magic/assets - Fetches full keyword-to-asset map
router.get('/assets', authMiddleware, magicController.getAssets);

// POST /api/magic/assets - Adds a new keyword-to-asset mapping
router.post('/assets', authMiddleware, magicController.createAsset);

// GET /api/magic/assets/:keyword - Fetches asset for one specific keyword
router.get('/assets/:keyword', authMiddleware, magicController.getAssetByKeyword);

// POST /api/magic/triggers/log - Logs a graphic trigger event
router.post('/triggers/log', authMiddleware, magicController.logTrigger);

module.exports = router;
