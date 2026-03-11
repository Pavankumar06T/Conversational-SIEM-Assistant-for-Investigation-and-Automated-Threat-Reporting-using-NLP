const express = require('express');
const router = express.Router();
const { getLiveStats, getDashboardStats, getLiveAlerts } = require('../services/wazuhService');
const { getMockDashboardStats, getMockAlerts } = require('../services/mockDataService');

router.get('/dashboard/live-stats', async (req, res, next) => {
    try {
        const dataMode = process.env.DATA_MODE || 'live';

        if (dataMode === 'mock') {
            const mockStats = getMockDashboardStats();
            return res.json(mockStats);
        }

        // Live mode
        const stats = await getDashboardStats();
        // Return stats with live mode indicator even if it fell back to empty offline
        res.json({ ...stats, mode: 'live' });
    } catch (error) {
        next(error);
    }
});

router.get('/alerts', async (req, res, next) => {
    try {
        const dataMode = process.env.DATA_MODE || 'live';

        if (dataMode === 'mock') {
            const mockAlerts = getMockAlerts();
            return res.json({ alerts: mockAlerts });
        }

        const alerts = await getLiveAlerts();
        res.json({ alerts });
    } catch (error) {
        next(error);
    }
});

// Endpoint to toggle Simulation vs Live mode dynamically from the frontend
router.post('/settings/mode', (req, res) => {
    const { mode } = req.body;
    if (mode === 'live' || mode === 'mock') {
        process.env.DATA_MODE = mode;
        res.json({ success: true, mode: process.env.DATA_MODE });
    } else {
        res.status(400).json({ success: false, message: "Invalid mode. Must be 'live' or 'mock'." });
    }
});

module.exports = router;
