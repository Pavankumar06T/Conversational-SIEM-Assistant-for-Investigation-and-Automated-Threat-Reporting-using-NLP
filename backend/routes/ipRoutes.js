const express = require('express');
const router = express.Router();
const { checkIP } = require('../services/virusTotalService');

router.post('/check-ip', async (req, res, next) => {
    try {
        const { ip } = req.body;
        if (!ip) {
            res.status(400);
            throw new Error('IP is required');
        }
        const stats = await checkIP(ip);
        res.json({ message: `IP Scan complete. Malicious vendors found: ${stats.malicious}. Harmless: ${stats.harmless}` });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
